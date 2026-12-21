import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { adminKeys } from '../../../lib/redis/keys';
import { openSecret, sealSecret } from '../../auth/server/password';
import { sessionDigest } from '../../auth/server/session-store';
import {
  TOTP_PERIOD_SECONDS,
  hashRecoveryCode,
  newRecoveryCodes,
  newTotpSecret,
  normalizeRecoveryCode,
  verifyTotp,
} from './totp';

/**
 * Optional two-step verification for administrators (#25): an authenticator app (TOTP) with single-use recovery
 * codes. The secret is sealed with AES-256-GCM under a purpose key derived from AUTH_SECRET; recovery codes are kept
 * only as SHA-256 hashes. A verified code opens a 15-minute step-up window for the current session only.
 */
const SEAL_PURPOSE = 'admin-two-step';
export const STEP_UP_SECONDS = 15 * 60;
const PENDING_SECONDS = 10 * 60;

type StoredTwoStep = { v: 1; secret: string; recovery: string[]; enrolledAt: number };

export type Kv = {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, options?: { ex?: number; nx?: boolean }): Promise<boolean>;
  del(key: string): Promise<void>;
};

const globals = globalThis as typeof globalThis & {
  arrakisAdminMemory?: Map<string, { value: unknown; expiresAt: number }>;
};

/** Redis when configured; an in-process map only in development without Redis. Shared with `passkeys.ts`. */
export function kv(): Kv {
  const redis = getRedisClient();
  if (redis)
    return {
      get: (key) => redis.get(key),
      set: async (key, value, options) => (await redis.set(key, value, options ?? {})) !== null,
      del: async (key) => void (await redis.del(key)),
    };
  const memory = (globals.arrakisAdminMemory ??= new Map());
  const live = (key: string) => {
    const entry = memory.get(key);
    if (entry && entry.expiresAt <= Date.now()) memory.delete(key);
    return memory.get(key);
  };
  return {
    get: async (key) => live(key)?.value ?? null,
    set: async (key, value, options) => {
      if (options?.nx && live(key)) return false;
      memory.set(key, { value, expiresAt: options?.ex ? Date.now() + options.ex * 1000 : Infinity });
      return true;
    },
    del: async (key) => void memory.delete(key),
  };
}

function validStored(value: unknown): value is StoredTwoStep {
  const record = value as Partial<StoredTwoStep> | null;
  return Boolean(
    record &&
    record.v === 1 &&
    typeof record.secret === 'string' &&
    record.secret.length < 512 &&
    Array.isArray(record.recovery) &&
    record.recovery.length <= 10 &&
    record.recovery.every((hash) => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash)) &&
    typeof record.enrolledAt === 'number',
  );
}

async function readStored(userId: string): Promise<StoredTwoStep | null> {
  const value = await kv().get(adminKeys.twoStep(userId));
  return validStored(value) ? value : null;
}

export type TwoStepStatus = { enrolled: boolean; enrolledAt: number | null; recoveryCodesLeft: number };

export async function twoStepStatus(userId: string): Promise<TwoStepStatus> {
  const stored = await readStored(userId);
  return {
    enrolled: Boolean(stored),
    enrolledAt: stored?.enrolledAt ?? null,
    recoveryCodesLeft: stored?.recovery.length ?? 0,
  };
}

/** Starts (or restarts) enrolment. The secret is only shown now; it is saved once a code from the app confirms it. */
export async function beginEnrolment(userId: string): Promise<string> {
  const secret = newTotpSecret();
  await kv().set(adminKeys.twoStepPending(userId), sealSecret(secret, SEAL_PURPOSE), { ex: PENDING_SECONDS });
  return secret;
}

/** Records a time step or recovery code as used; false when it was already used (replay). */
async function consume(userId: string, marker: string): Promise<boolean> {
  return kv().set(adminKeys.usedCode(userId, marker), 1, { nx: true, ex: TOTP_PERIOD_SECONDS * 4 });
}

export async function confirmEnrolment(userId: string, code: string): Promise<string[] | null> {
  const store = kv();
  const pending = await store.get(adminKeys.twoStepPending(userId));
  const secret = typeof pending === 'string' ? openSecret(pending, SEAL_PURPOSE) : null;
  if (!secret) return null;
  const step = verifyTotp(secret, code.trim());
  if (step === null || !(await consume(userId, `t${step}`))) return null;
  const codes = newRecoveryCodes();
  const record: StoredTwoStep = {
    v: 1,
    secret: sealSecret(secret, SEAL_PURPOSE),
    recovery: codes.map((value) => hashRecoveryCode(value.replace(/-/g, ''))),
    enrolledAt: Date.now(),
  };
  await store.set(adminKeys.twoStep(userId), record);
  await store.del(adminKeys.twoStepPending(userId));
  return codes;
}

export type CodeCheck = 'totp' | 'recovery' | null;

/** Checks an authenticator code or a recovery code (which is then spent). */
export async function checkCode(userId: string, input: string): Promise<CodeCheck> {
  const stored = await readStored(userId);
  if (!stored) return null;
  const code = input.trim();
  if (/^\d{6}$/.test(code)) {
    const secret = openSecret(stored.secret, SEAL_PURPOSE);
    const step = secret ? verifyTotp(secret, code) : null;
    return step !== null && (await consume(userId, `t${step}`)) ? 'totp' : null;
  }
  const recovery = normalizeRecoveryCode(code);
  if (!recovery) return null;
  const hash = hashRecoveryCode(recovery);
  if (
    !stored.recovery.includes(hash) ||
    !(await kv().set(adminKeys.usedCode(userId, `r${hash}`), 1, { nx: true, ex: 86_400 }))
  )
    return null;
  const latest = await readStored(userId);
  if (latest)
    await kv().set(adminKeys.twoStep(userId), { ...latest, recovery: latest.recovery.filter((h) => h !== hash) });
  return 'recovery';
}

/**
 * Turns two-step verification off. Passkeys (#138) go with it: they are an alternative to the authenticator code, and
 * the authenticator code must always stay available as the fallback.
 */
export async function removeTwoStep(userId: string): Promise<void> {
  await kv().del(adminKeys.twoStep(userId));
  await kv().del(adminKeys.twoStepPending(userId));
  await kv().del(adminKeys.passkeys(userId));
}

export async function regenerateRecoveryCodes(userId: string): Promise<string[] | null> {
  const stored = await readStored(userId);
  if (!stored) return null;
  const codes = newRecoveryCodes();
  await kv().set(adminKeys.twoStep(userId), {
    ...stored,
    recovery: codes.map((value) => hashRecoveryCode(value.replace(/-/g, ''))),
  });
  return codes;
}

export async function grantStepUp(sessionId: string): Promise<number> {
  await kv().set(adminKeys.stepUp(sessionDigest(sessionId)), Date.now(), { ex: STEP_UP_SECONDS });
  return Date.now() + STEP_UP_SECONDS * 1000;
}

export async function stepUpGrantedAt(sessionId: string): Promise<number | null> {
  const value = await kv().get(adminKeys.stepUp(sessionDigest(sessionId)));
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function clearStepUp(sessionId: string): Promise<void> {
  await kv().del(adminKeys.stepUp(sessionDigest(sessionId)));
}
