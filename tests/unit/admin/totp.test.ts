import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  hashRecoveryCode,
  newRecoveryCodes,
  normalizeRecoveryCode,
  otpauthUri,
  totpCode,
  verifyTotp,
} from '../../../src/features/admin/server/totp';

// RFC 6238 appendix B, SHA-1 secret "12345678901234567890".
const RFC_SECRET = Buffer.from('12345678901234567890');

describe('TOTP', () => {
  it('matches the RFC 6238 SHA-1 test vectors (last six digits)', () => {
    expect(totpCode(RFC_SECRET, Math.floor(59 / 30))).toBe('287082');
    expect(totpCode(RFC_SECRET, Math.floor(1111111109 / 30))).toBe('081804');
    expect(totpCode(RFC_SECRET, Math.floor(1234567890 / 30))).toBe('005924');
    expect(totpCode(RFC_SECRET, Math.floor(2000000000 / 30))).toBe('279037');
  });

  it('round-trips base32 and accepts one step of drift only', () => {
    const secret = base32Encode(RFC_SECRET);
    expect(base32Decode(secret)?.equals(RFC_SECRET)).toBe(true);
    expect(base32Decode('not base32!')).toBeNull();
    const now = 1234567890 * 1000;
    const step = Math.floor(1234567890 / 30);
    expect(verifyTotp(secret, totpCode(RFC_SECRET, step), now)).toBe(step);
    expect(verifyTotp(secret, totpCode(RFC_SECRET, step + 1), now)).toBe(step + 1);
    expect(verifyTotp(secret, totpCode(RFC_SECRET, step - 2), now)).toBeNull();
    expect(verifyTotp(secret, '12345', now)).toBeNull();
  });

  it('builds an otpauth URI without leaking extra data', () => {
    const uri = otpauthUri('ABCDEFGH', 'kenny');
    expect(uri.startsWith('otpauth://totp/Arrakis%20Control%3Akenny?')).toBe(true);
    expect(new URL(uri).searchParams.get('secret')).toBe('ABCDEFGH');
  });

  it('creates distinct recovery codes that normalise before hashing', () => {
    const codes = newRecoveryCodes();
    expect(new Set(codes).size).toBe(10);
    for (const code of codes) expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    const normal = normalizeRecoveryCode(codes[0].toLowerCase());
    expect(normal).toBe(codes[0].replace(/-/g, ''));
    expect(hashRecoveryCode(normal!)).toMatch(/^[a-f0-9]{64}$/);
    expect(normalizeRecoveryCode('short')).toBeNull();
  });
});
