import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';
/** Browser client for `/api/v2/bank`. Everything is validated again on the server; this only transports. */
export async function bankCall<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v2/bank${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw Object.assign(new Error('Could not reach the server. Check your connection and try again.'), {
      code: 'NETWORK',
    });
  }
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string } & T;
  if (!response.ok || data.ok === false)
    throw Object.assign(new Error(data.error ?? 'Something went wrong. Please try again.'), {
      code: data.code ?? 'ERROR',
    });
  return data;
}

export const formatSolaris = (value: string | number, locale: Locale = 'en') => {
  try {
    return new Intl.NumberFormat(INTL_TAGS[locale]).format(BigInt(value));
  } catch {
    return '0';
  }
};
