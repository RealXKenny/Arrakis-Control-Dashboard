import { createHash, generateKeyPairSync, randomBytes, sign, type KeyObject } from 'node:crypto';

/**
 * A software WebAuthn authenticator for tests (#138): real key pairs, real CBOR and real signatures, so the server's
 * verification is exercised exactly as a browser and a security key would drive it.
 */
type Cbor = number | Buffer | string | boolean | null | Cbor[] | Map<Cbor, Cbor>;

function head(major: number, value: number): Buffer {
  if (value < 24) return Buffer.from([(major << 5) | value]);
  if (value < 256) return Buffer.from([(major << 5) | 24, value]);
  if (value < 65_536) {
    const out = Buffer.alloc(3);
    out[0] = (major << 5) | 25;
    out.writeUInt16BE(value, 1);
    return out;
  }
  const out = Buffer.alloc(5);
  out[0] = (major << 5) | 26;
  out.writeUInt32BE(value, 1);
  return out;
}

export function encodeCbor(value: Cbor): Buffer {
  if (typeof value === 'number') return value >= 0 ? head(0, value) : head(1, -1 - value);
  if (Buffer.isBuffer(value)) return Buffer.concat([head(2, value.length), value]);
  if (typeof value === 'string') {
    const bytes = Buffer.from(value, 'utf8');
    return Buffer.concat([head(3, bytes.length), bytes]);
  }
  if (Array.isArray(value)) return Buffer.concat([head(4, value.length), ...value.map(encodeCbor)]);
  if (value instanceof Map)
    return Buffer.concat([head(5, value.size), ...[...value].flatMap(([k, v]) => [encodeCbor(k), encodeCbor(v)])]);
  if (value === false) return Buffer.from([0xf4]);
  if (value === true) return Buffer.from([0xf5]);
  return Buffer.from([0xf6]);
}

const b64 = (bytes: Buffer) => bytes.toString('base64url');
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest();

export type SoftAlg = -7 | -8 | -257;

function coseKey(alg: SoftAlg, publicKey: KeyObject): Map<Cbor, Cbor> {
  const jwk = publicKey.export({ format: 'jwk' }) as Record<string, string>;
  const bytes = (field: string) => Buffer.from(jwk[field]!, 'base64url');
  if (alg === -7)
    return new Map<Cbor, Cbor>([
      [1, 2],
      [3, -7],
      [-1, 1],
      [-2, bytes('x')],
      [-3, bytes('y')],
    ]);
  if (alg === -8)
    return new Map<Cbor, Cbor>([
      [1, 1],
      [3, -8],
      [-1, 6],
      [-2, bytes('x')],
    ]);
  return new Map<Cbor, Cbor>([
    [1, 3],
    [3, -257],
    [-1, bytes('n')],
    [-2, bytes('e')],
  ]);
}

export class SoftAuthenticator {
  readonly credentialId = randomBytes(32);
  readonly privateKey: KeyObject;
  readonly publicKey: KeyObject;
  counter = 0;

  constructor(
    readonly alg: SoftAlg = -7,
    /** Synced passkeys never count; security keys do. */
    readonly counts = false,
  ) {
    const pair =
      alg === -7
        ? generateKeyPairSync('ec', { namedCurve: 'P-256' })
        : alg === -8
          ? generateKeyPairSync('ed25519')
          : generateKeyPairSync('rsa', { modulusLength: 2048 });
    this.privateKey = pair.privateKey;
    this.publicKey = pair.publicKey;
  }

  get id(): string {
    return b64(this.credentialId);
  }

  private authData(rpId: string, flags: number, attested: boolean): Buffer {
    const parts: Buffer[] = [];
    if (this.counts) this.counter += 1;
    const count = Buffer.alloc(4);
    count.writeUInt32BE(this.counter);
    parts.push(sha256(rpId), Buffer.from([flags]), count);
    if (attested) {
      const idLength = Buffer.alloc(2);
      idLength.writeUInt16BE(this.credentialId.length);
      parts.push(Buffer.alloc(16), idLength, this.credentialId, encodeCbor(coseKey(this.alg, this.publicKey)));
    }
    return Buffer.concat(parts);
  }

  /** The browser's `create()` answer for the given options. */
  create(
    options: { challenge: string; rp: { id: string } },
    origin: string,
    overrides: { type?: string; flags?: number; rpId?: string } = {},
  ) {
    const clientData = Buffer.from(
      JSON.stringify({ type: overrides.type ?? 'webauthn.create', challenge: options.challenge, origin }),
    );
    const authData = this.authData(overrides.rpId ?? options.rp.id, overrides.flags ?? 0x45, true);
    const attestationObject = encodeCbor(
      new Map<Cbor, Cbor>([
        ['fmt', 'none'],
        ['attStmt', new Map()],
        ['authData', authData],
      ]),
    );
    return { id: this.id, clientDataJSON: b64(clientData), attestationObject: b64(attestationObject) };
  }

  /** The browser's `get()` answer for the given options. */
  get(
    options: { challenge: string; rpId: string },
    origin: string,
    overrides: { type?: string; flags?: number; rpId?: string; key?: KeyObject } = {},
  ) {
    const clientData = Buffer.from(
      JSON.stringify({ type: overrides.type ?? 'webauthn.get', challenge: options.challenge, origin }),
    );
    const authData = this.authData(overrides.rpId ?? options.rpId, overrides.flags ?? 0x05, false);
    const signed = Buffer.concat([authData, sha256(clientData)]);
    const signature = sign(this.alg === -8 ? null : 'sha256', signed, overrides.key ?? this.privateKey);
    return {
      id: this.id,
      clientDataJSON: b64(clientData),
      authenticatorData: b64(authData),
      signature: b64(signature),
    };
  }
}
