import { Card } from '../../components/ui/card';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { safeNextPath } from '../../features/auth/schemas';
import { signInNotice } from '../../features/auth/notices';
import { currentSession } from '../../features/auth/server/session';
import { LoginPanel } from '../../features/auth/components/login-panel';
import { Phrase } from '../../lib/i18n/context';

export const metadata: Metadata = { title: 'Sign in' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const next = safeNextPath(first(params.next));
  // Already signed in: never ask again.
  if (await currentSession().catch(() => null)) redirect(next);

  const error = first(params.error);
  const notice = signInNotice(error);

  return (
    <div className="mx-auto grid w-full max-w-shell gap-6 px-4 py-12 sm:px-6 lg:grid-cols-5 lg:py-20">
      <Card as="section" className="panel flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-2">
        <div className="flex flex-col gap-4">
          <p className="eyebrow">
            <Phrase>{'Arrakis Control'}</Phrase>
          </p>
          <h1 className="text-3xl tracking-monolith">
            <Phrase>Enter the sietch</Phrase>
          </h1>
          <p className="text-sm leading-relaxed text-sand-300">
            <Phrase>
              Sign in to command your holdings, market listings, vehicles and bases. Your session stays open for 30 days
              until you sign out.
            </Phrase>
          </p>
        </div>
        <ul className="grid gap-3 text-xs text-sand-300">
          <li className="border border-sand-200/10 bg-obsidian-900/60 p-3">
            <Phrase>Discord is your identity and guild proof.</Phrase>
          </li>
          <li className="border border-sand-200/10 bg-obsidian-900/60 p-3">
            <Phrase>Add a password afterwards to sign in with your email.</Phrase>
          </li>
        </ul>
      </Card>
      <LoginPanel next={next} initialTab={first(params.tab) === 'register' ? 'register' : 'login'} notice={notice} />
    </div>
  );
}
