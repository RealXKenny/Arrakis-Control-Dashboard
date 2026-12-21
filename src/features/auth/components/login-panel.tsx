'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { focusRing } from '../../../components/ui/control-styles';

import { useActionState, useState } from 'react';
import { credentialsSignInAction, type LoginState } from '../actions';
import { AuthField } from './auth-field';
import { DiscordIcon } from '../../../components/icons';

type Tab = 'login' | 'register';

function DiscordButton({ next, label }: { next: string; label: string }) {
  return (
    // A plain link, not a form: the sign-in route redirects to Discord, and `form-action 'self'` would block that.
    <a
      href={`/api/auth/signin/discord?next=${encodeURIComponent(next)}`}
      className={`btn btn-primary w-full ${focusRing}`}
    >
      <DiscordIcon className="size-5" />
      {label}
    </a>
  );
}

/** The legal pages, right under the Discord button. Plain same-tab links: both pages open without signing in. */
function LegalLinks() {
  const tr = usePhrase();
  return (
    <nav aria-label={tr('Legal')} className="sign-in-legal">
      <a href="/terms" className={focusRing}>
        <Phrase>{'Terms of Service'}</Phrase>
      </a>
      <span aria-hidden="true">·</span>
      <a href="/privacy-policy" className={focusRing}>
        <Phrase>{'Privacy Policy'}</Phrase>
      </a>
    </nav>
  );
}

function CredentialsForm({ next }: { next: string }) {
  const tr = usePhrase();
  const [state, action, pending] = useActionState<LoginState, FormData>(credentialsSignInAction, {});
  return (
    <form action={action} noValidate>
      <input type="hidden" name="next" value={next} />
      <AuthField
        label={tr('Email')}
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder={tr('you@example.com')}
      />
      <AuthField label={tr('Password')} name="password" type="password" autoComplete="current-password" required />
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-950/40 px-3 py-2 text-sm text-red-200">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="btn btn-ghost w-full disabled:opacity-60">
        {pending ? <Phrase>{'Signing in…'}</Phrase> : <Phrase>{'Sign in with email'}</Phrase>}
      </Button>
    </form>
  );
}

export function LoginPanel({
  next,
  initialTab,
  notice,
  invite,
}: {
  next: string;
  initialTab: Tab;
  notice?: string;
  /** Discord invite offered with the notice when the member is not in the server yet. */
  invite?: string;
}) {
  const tr = usePhrase();
  const [tab, setTab] = useState<Tab>(initialTab);

  return (
    <>
      <div role="tablist" aria-label={tr('Account access')} className="console-tabs">
        <Button
          type="button"
          role="tab"
          id="tab-login"
          aria-selected={tab === 'login'}
          aria-controls="panel-login"
          onClick={() => setTab('login')}
        >
          <Phrase>{'Sign in'}</Phrase>
        </Button>
        <Button
          type="button"
          role="tab"
          id="tab-register"
          aria-selected={tab === 'register'}
          aria-controls="panel-register"
          onClick={() => setTab('register')}
        >
          <Phrase>{'Sign up'}</Phrase>
        </Button>
      </div>

      {notice && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/40 px-3 py-2 text-left text-sm text-red-200"
        >
          {notice}
          {invite && (
            <>
              {' '}
              <a href={invite} rel="noreferrer" className="font-medium text-red-100 underline">
                <Phrase>{'Join our Discord'}</Phrase>
              </a>
            </>
          )}
        </p>
      )}

      {tab === 'login' ? (
        <div role="tabpanel" id="panel-login" aria-labelledby="tab-login">
          <DiscordButton next={next} label={tr('Continue with Discord')} />
          <LegalLinks />
          <p className="sign-in-divider">
            <Phrase>{'or use your email'}</Phrase>
          </p>
          <CredentialsForm next={next} />
        </div>
      ) : (
        <div role="tabpanel" id="panel-register" aria-labelledby="tab-register">
          <p className="text-sm leading-relaxed">
            <Phrase>
              {
                'New to Arrakis Control? Registration runs through Discord so we can confirm your guild role and your verified email.'
              }
            </Phrase>
          </p>
          <ol className="sign-in-steps">
            {['Authorize with Discord', 'We verify your guild role', 'Set a password for email sign-in'].map((step) => (
              <li key={step}>
                <Phrase>{step}</Phrase>
              </li>
            ))}
          </ol>
          <DiscordButton next={next} label={tr('Sign up with Discord')} />
          <LegalLinks />
        </div>
      )}
    </>
  );
}
