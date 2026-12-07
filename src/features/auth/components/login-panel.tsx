'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { focusRing } from '../../../components/ui/control-styles';
import { Card } from '../../../components/ui/card';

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

function CredentialsForm({ next }: { next: string }) {
  const tr = usePhrase();
  const [state, action, pending] = useActionState<LoginState, FormData>(credentialsSignInAction, {});
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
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
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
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
  const tabClass = (value: Tab) =>
    `flex-1 border-b-2 py-3 text-[0.6875rem] font-bold uppercase tracking-[0.2em] ${
      tab === value ? 'border-spice-500 text-spice-400' : 'border-transparent text-sand-400 hover:text-sand-100'
    }`;

  return (
    <Card as="section" aria-labelledby="auth-title" className="panel flex flex-col gap-6 p-6 sm:p-8 lg:col-span-3">
      <h2 id="auth-title" className="sr-only">
        <Phrase>{'Account access'}</Phrase>
      </h2>
      <div role="tablist" aria-label={tr('Account access')} className="flex border-b border-sand-200/10">
        <Button
          type="button"
          role="tab"
          id="tab-login"
          aria-selected={tab === 'login'}
          aria-controls="panel-login"
          className={tabClass('login')}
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
          className={tabClass('register')}
          onClick={() => setTab('register')}
        >
          <Phrase>{'Sign up'}</Phrase>
        </Button>
      </div>

      {notice && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
          {notice}
          {invite && (
            <>
              {' '}
              <a href={invite} target="_blank" rel="noreferrer" className="font-medium text-red-100 underline">
                <Phrase>{'Join our Discord'}</Phrase>
              </a>
            </>
          )}
        </p>
      )}

      {tab === 'login' ? (
        <div role="tabpanel" id="panel-login" aria-labelledby="tab-login" className="flex flex-col gap-6">
          <DiscordButton next={next} label={tr('Continue with Discord')} />
          <div className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.2em] text-sand-600">
            <span className="h-px flex-1 bg-sand-200/10" />
            <Phrase>{'or use your email'}</Phrase>
            <span className="h-px flex-1 bg-sand-200/10" />
          </div>
          <CredentialsForm next={next} />
        </div>
      ) : (
        <div role="tabpanel" id="panel-register" aria-labelledby="tab-register" className="flex flex-col gap-6">
          <p className="text-sm leading-relaxed text-sand-300">
            <Phrase>
              {
                'New to Arrakis Control? Registration runs through Discord so we can confirm your guild role and your verified email.'
              }
            </Phrase>
          </p>
          <DiscordButton next={next} label={tr('Sign up with Discord')} />
          <ol className="grid gap-3 sm:grid-cols-3">
            {['Authorize with Discord', 'We verify your guild role', 'Set a password for email sign-in'].map(
              (step, index) => (
                <li
                  key={step}
                  className="rounded-xl border border-sand-200/10 bg-obsidian-900/60 p-3 text-xs text-sand-300"
                >
                  <span className="mb-1 block font-mono text-spice-400">0{index + 1}</span>
                  {step}
                </li>
              ),
            )}
          </ol>
        </div>
      )}
    </Card>
  );
}
