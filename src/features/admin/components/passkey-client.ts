'use client';
import { adminFetch } from './admin-client';

/**
 * Browser half of staff passkeys (#138). The server sends WebAuthn options as JSON with base64url byte fields; these
 * helpers turn them into the ArrayBuffers `navigator.credentials` wants and turn the answer back into base64url JSON.
 * The JSON helpers (`PublicKeyCredential.parseCreationOptionsFromJSON`, `toJSON()`) are not in every supported
 * browser yet, so the conversion is done here.
 */

type CreationJson = {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: { type: 'public-key'; alg: number }[];
  timeout: number;
  attestation: AttestationConveyancePreference;
  authenticatorSelection: AuthenticatorSelectionCriteria;
  excludeCredentials: { type: 'public-key'; id: string }[];
};
type RequestJson = {
  challenge: string;
  rpId: string;
  timeout: number;
  userVerification: UserVerificationRequirement;
  allowCredentials: { type: 'public-key'; id: string }[];
};

function toBytes(value: string): ArrayBuffer {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function fromBytes(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** True when this browser can use passkeys at all (secure context with the WebAuthn API). */
export function passkeysSupported(): boolean {
  return typeof window !== 'undefined' && window.isSecureContext && typeof window.PublicKeyCredential === 'function';
}

/**
 * A short, member-facing reason for a failed browser prompt. `NotAllowedError` covers both "cancelled" and "timed out"
 * (browsers do not say which, on purpose); `SecurityError` means the address cannot hold passkeys, such as an IP
 * address instead of the dashboard's domain.
 */
export function passkeyPromptError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError') return 'The passkey prompt was cancelled or timed out.';
  if (name === 'InvalidStateError') return 'That passkey is already on your account.';
  if (name === 'SecurityError') return 'Passkeys only work on the dashboard’s own web address.';
  if (name === 'AbortError') return 'The passkey prompt was closed.';
  return 'This browser could not use a passkey.';
}

export async function createPasskey(options: CreationJson) {
  const credential = (await navigator.credentials.create({
    publicKey: {
      ...options,
      challenge: toBytes(options.challenge),
      user: { ...options.user, id: toBytes(options.user.id) },
      excludeCredentials: options.excludeCredentials.map((entry) => ({ ...entry, id: toBytes(entry.id) })),
    },
  })) as PublicKeyCredential | null;
  if (!credential) throw new DOMException('No passkey', 'NotAllowedError');
  const response = credential.response as AuthenticatorAttestationResponse;
  return {
    id: fromBytes(credential.rawId),
    clientDataJSON: fromBytes(response.clientDataJSON),
    attestationObject: fromBytes(response.attestationObject),
  };
}

export async function getPasskeyAssertion(options: RequestJson) {
  const credential = (await navigator.credentials.get({
    publicKey: {
      ...options,
      challenge: toBytes(options.challenge),
      allowCredentials: options.allowCredentials.map((entry) => ({ ...entry, id: toBytes(entry.id) })),
    },
  })) as PublicKeyCredential | null;
  if (!credential) throw new DOMException('No passkey', 'NotAllowedError');
  const response = credential.response as AuthenticatorAssertionResponse;
  return {
    id: fromBytes(credential.rawId),
    clientDataJSON: fromBytes(response.clientDataJSON),
    authenticatorData: fromBytes(response.authenticatorData),
    signature: fromBytes(response.signature),
  };
}

export type PasskeySummary = { id: string; name: string; createdAt: number; lastUsedAt: number | null };

const SECURITY_URL = '/api/v2/admin/security';

/**
 * Opens the step-up with a passkey: asks the server for a challenge, lets the browser prompt, sends the answer back.
 * Returns null on success, else a message to show.
 */
export async function confirmWithPasskey(): Promise<string | null> {
  const options = await adminFetch<{ options: RequestJson }>(SECURITY_URL, {
    action: 'passkey-options',
    purpose: 'verify',
  });
  if (options.ok === false) return options.error;
  let credential;
  try {
    credential = await getPasskeyAssertion(options.data.options);
  } catch (error) {
    return passkeyPromptError(error);
  }
  const result = await adminFetch(SECURITY_URL, { action: 'passkey-verify', credential });
  return result.ok === false ? result.error : null;
}

/** Adds a passkey to the member's account; returns null on success, else a message (step-up refusals included). */
export async function addPasskey(name: string): Promise<{ error: string; stepUp?: boolean } | null> {
  const options = await adminFetch<{ options: CreationJson }>(SECURITY_URL, {
    action: 'passkey-options',
    purpose: 'register',
  });
  if (options.ok === false) return { error: options.error, stepUp: options.stepUp === 'verify-code' };
  let credential;
  try {
    credential = await createPasskey(options.data.options);
  } catch (error) {
    return { error: passkeyPromptError(error) };
  }
  const result = await adminFetch(SECURITY_URL, { action: 'passkey-add', name, credential });
  return result.ok === false ? { error: result.error, stepUp: result.stepUp === 'verify-code' } : null;
}
