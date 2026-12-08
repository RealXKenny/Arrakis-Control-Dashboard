import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { safeNextPath } from '../../features/auth/schemas';
import { signInNotice } from '../../features/auth/notices';
import { currentSession } from '../../features/auth/server/session';
import { LoginPanel } from '../../features/auth/components/login-panel';
import { Phrase } from '../../lib/i18n/context';
import { getDiscordInviteUrl } from '../../config/env';
import { DiscordIcon } from '../../components/icons';
import { LogoMark } from '../../components/brand/logo';

export const metadata: Metadata = { title: 'Sign in' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The Console's login screen: a dimmed Hagga Basin backdrop and one centered panel (styles in console.css). */
export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const next = safeNextPath(first(params.next));
  // Already signed in: never ask again.
  if (await currentSession().catch(() => null)) redirect(next);

  const error = first(params.error);
  const notice = signInNotice(error);
  const invite = getDiscordInviteUrl();

  return (
    <div className="sign-in-screen">
      <section className="sign-in-panel" aria-labelledby="sign-in-title">
        <h1 id="sign-in-title">
          <Phrase>{'Arrakis Control'}</Phrase>
        </h1>
        <LogoMark className="sign-in-mark" />
        <p className="sign-in-tagline">
          <Phrase>Enter the sietch</Phrase>
        </p>
        <LoginPanel
          next={next}
          initialTab={first(params.tab) === 'register' ? 'register' : 'login'}
          notice={notice}
          invite={error === 'guild' ? invite : undefined}
        />
        <footer className="sign-in-footer">
          <p>
            <Phrase>
              Sign in to command your holdings, market listings, vehicles and bases. Your session stays open for 30 days
              until you sign out.
            </Phrase>
          </p>
          {invite && (
            <a href={invite} target="_blank" rel="noreferrer">
              <DiscordIcon className="size-4" />
              <Phrase>{'Join our Discord'}</Phrase>
            </a>
          )}
        </footer>
      </section>
    </div>
  );
}
