'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getClientAddress } from '../../lib/security/rate-limit';
import { loginSchema, safeNextPath } from './schemas';
import { claimsFromEmailSignIn, endSession, startSession } from './server/sign-in';
import { countryFrom } from './server/sign-in-alerts';

export type LoginState = { error?: string };

// Dev note: a server action is just a form with a security clearance.

export async function credentialsSignInAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) return { error: 'Enter a valid email address and your password.' };
  const requestHeaders = await headers();
  const address = getClientAddress({
    headers: { 'x-forwarded-for': requestHeaders.get('x-forwarded-for') ?? undefined },
  });
  const claims = await claimsFromEmailSignIn(parsed.data.email, parsed.data.password, address);
  if (!claims) return { error: 'Incorrect email or password, or your Discord access has changed.' };
  await startSession(claims, undefined, {
    userAgent: requestHeaders.get('user-agent'),
    country: countryFrom((name) => requestHeaders.get(name)),
  });
  redirect(safeNextPath(formData.get('next')));
}

export async function signOutAction(): Promise<void> {
  await endSession();
  redirect('/');
}
