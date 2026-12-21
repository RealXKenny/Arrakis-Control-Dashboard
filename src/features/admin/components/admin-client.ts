'use client';

export const adminInputClass =
  'min-h-11 rounded-md border border-sand-200/20 bg-obsidian-900 px-3 text-sand-50 focus-visible:outline-2 focus-visible:outline-spice-300';

export type AdminResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: string; error: string; stepUp?: 'verify-code' | 'enrol' | 'sign-in-again' };

const STEP_UP_CODES: Record<string, 'verify-code' | 'enrol' | 'sign-in-again'> = {
  STEP_UP_VERIFY_CODE: 'verify-code',
  STEP_UP_ENROL: 'enrol',
  STEP_UP_SIGN_IN_AGAIN: 'sign-in-again',
};

/** Same-origin JSON call for the admin screens; step-up refusals come back as a typed reason. */
export async function adminFetch<T>(url: string, body?: unknown, timeoutMs = 15_000): Promise<AdminResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      cache: 'no-store',
      signal: controller.signal,
      // FormData (photo uploads) sets its own multipart boundary; everything else is JSON.
      headers: body === undefined || body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
    const raw = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (!response.ok) {
      const code = typeof raw?.code === 'string' ? raw.code : 'ERROR';
      return {
        ok: false,
        status: response.status,
        code,
        error: typeof raw?.error === 'string' ? raw.error : 'The request failed. Try again.',
        stepUp: STEP_UP_CODES[code],
      };
    }
    return { ok: true, data: raw as T };
  } catch {
    return {
      ok: false,
      status: 0,
      code: 'NETWORK',
      error: controller.signal.aborted
        ? 'The request timed out. Reload to check.'
        : 'The dashboard could not be reached.',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Same-origin file download for the admin screens (such as a CSV): the browser saves the answer under the server's
 * file name. Refusals come back like adminFetch's, step-up reasons included, so the caller can ask and try again.
 */
export async function adminDownload(url: string, timeoutMs = 30_000): Promise<AdminResult<null>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) {
      const raw = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      const code = typeof raw?.code === 'string' ? raw.code : 'ERROR';
      return {
        ok: false,
        status: response.status,
        code,
        error: typeof raw?.error === 'string' ? raw.error : 'The download failed. Try again.',
        stepUp: STEP_UP_CODES[code],
      };
    }
    const name = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') ?? '')?.[1] ?? 'download';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await response.blob());
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      status: 0,
      code: 'NETWORK',
      error: controller.signal.aborted ? 'The download timed out. Try again.' : 'The dashboard could not be reached.',
    };
  } finally {
    clearTimeout(timer);
  }
}
