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

/** What a member can check once signed in; labels and lines are fixed page text, not data. */
const HIGHLIGHTS = [
  { term: 'Live map', detail: 'Hagga Basin and the Deep Desert, with live markers.' },
  { term: 'Character', detail: 'Your level, Solari, bases and vehicles in one place.' },
  { term: 'Guilds', detail: 'Recruitment, operations and the base marketplace.' },
] as const;

/**
 * The public entry: the Hagga Basin backdrop as a full-bleed scene, the product named large on the left and the
 * sign-in panel on the right (stacked on phones). Styles live in console.css under "Sign-in scene".
 */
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
      <div className="sign-in-stage">
        <header className="sign-in-hero">
          <LogoMark className="sign-in-mark" />
          <h1 id="sign-in-title" className="sign-in-title">
            <Phrase>{'Arrakis Control'}</Phrase>
          </h1>
          <p className="sign-in-lead">
            <Phrase>Check the storm, your character and your bases before you drop in.</Phrase>
          </p>
          <dl className="sign-in-highlights">
            {HIGHLIGHTS.map((item) => (
              <div key={item.term}>
                <dt>
                  <Phrase>{item.term}</Phrase>
                </dt>
                <dd>
                  <Phrase>{item.detail}</Phrase>
                </dd>
              </div>
            ))}
          </dl>
        </header>
        <section className="sign-in-panel" aria-labelledby="sign-in-panel-title">
          <h2 id="sign-in-panel-title" className="sign-in-panel-title">
            <Phrase>Enter the sietch</Phrase>
          </h2>
          <LoginPanel
            next={next}
            initialTab={first(params.tab) === 'register' ? 'register' : 'login'}
            notice={notice}
            invite={error === 'guild' ? invite : undefined}
          />
          <footer className="sign-in-footer">
            <p>
              <Phrase>
                Sign in to command your holdings, market listings, vehicles and bases. Your session stays open for 30
                days until you sign out.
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
    </div>
  );
}
