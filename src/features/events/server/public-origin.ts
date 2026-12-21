import '../../../lib/assert-server';
import { headers } from 'next/headers';
import { getServerEnv } from '../../../config/env';

/** Public origin for calendar links: `APP_URL`, or the address the member used when it is not set. */
export async function publicOrigin(): Promise<string> {
  const configured = getServerEnv().APP_URL;
  if (configured) return new URL(configured).origin;
  const requestHeaders = await headers();
  const proto = requestHeaders.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  return `${proto}://${requestHeaders.get('host') ?? 'localhost'}`;
}
