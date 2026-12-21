'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { adminFetch } from '../../admin/components/admin-client';
import { STAFF_LABELS, type SiteSettings, type StaffGrant, type StaffTier } from '../model';
import { cleanPageTiers, pageTier, STAFF_PAGES, type StaffPageId, type StaffPageTiers } from '../pages';
import { staffInputClass, useStaffAction, when } from './staff-ui';
import { useFormat } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

type Snapshot = {
  grants: Array<StaffGrant & { id: string }>;
  settings: SiteSettings;
  roles: Record<'ownerUsers' | 'owner' | 'admin' | 'moderator' | 'eventReviewer' | 'backupViewer', number>;
  security: {
    twoStepRequiredBySetting: boolean;
    twoStepRequired: boolean;
    ownTwoStep: boolean;
    auditStored: boolean;
    auditStdout: boolean;
    auditRetentionDays: number;
    botTokenSet: boolean;
    verifiedRoleSet: boolean;
    redis: boolean;
  };
};

function useOwnerSnapshot() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const result = await adminFetch<Snapshot>('/api/v2/staff/owner');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setData(result.data);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return { data, setData, error };
}

/** Give or take dashboard moderator/administrator access without a Discord role. */
export function OwnerStaff() {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const { data, setData, error } = useOwnerSnapshot();
  const [id, setId] = useState('');
  const [level, setLevel] = useState<'moderator' | 'admin'>('moderator');
  const [note, setNote] = useState('');
  const action = useStaffAction();
  const post = (body: Record<string, unknown>, done: string) =>
    action.run<Snapshot>('/api/v2/staff/owner', body, (snapshot) => {
      setData(snapshot);
      return done;
    });

  return (
    <div className="grid gap-4">
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      <Card as="section" aria-labelledby="grant-title" className="panel grid gap-3 p-5">
        <h2 id="grant-title" className="text-lg">
          {trPhrase('Add staff')}
        </h2>
        <p className="text-sm text-sand-300">
          Members with the Discord roles in your settings are staff automatically. Use this for anyone who should be
          staff on the dashboard without that Discord role. They must be in the Discord server.
        </p>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void post(
              { action: 'grant', id: id.trim(), level, ...(note.trim() ? { note: note.trim() } : {}) },
              'Staff access given.',
            ).then((result) => {
              if (result.ok) {
                setId('');
                setNote('');
              }
            });
          }}
        >
          <label className="grid gap-1 text-sm">
            <span>Discord user ID</span>
            <input
              className={staffInputClass}
              inputMode="numeric"
              value={id}
              onChange={(event) => setId(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Tier</span>
            <select
              className={staffInputClass}
              value={level}
              onChange={(event) => setLevel(event.target.value === 'admin' ? 'admin' : 'moderator')}
            >
              <option value="moderator">{trPhrase('Moderator')}</option>
              <option value="admin">{trPhrase('Administrator')}</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span>Note (optional)</span>
            <input
              className={staffInputClass}
              value={note}
              maxLength={200}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={action.busy || !/^\d{15,25}$/.test(id.trim())}>
            {trPhrase('Give access')}
          </Button>
        </form>
      </Card>
      <Card as="section" aria-labelledby="grants-title" className="panel grid gap-3 p-5">
        <h2 id="grants-title" className="text-lg">
          {trPhrase('Dashboard staff grants')}
        </h2>
        {data && data.grants.length === 0 && <p className="text-sm text-sand-300">No one has a dashboard grant.</p>}
        {data && data.grants.length > 0 && (
          <ul className="grid gap-2 text-sm">
            {data.grants.map((grant) => (
              <li
                key={grant.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200/10 pt-2"
              >
                <span>
                  <Link className="font-mono underline-offset-4 hover:underline" href={`/mod/members?id=${grant.id}`}>
                    {grant.id}
                  </Link>{' '}
                  · {STAFF_LABELS[grant.level]} · since {when(fmt, grant.at)}
                  {grant.note ? ` · ${grant.note}` : ''}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={action.busy}
                  onClick={() => void post({ action: 'revoke', id: grant.id }, 'Staff access removed and signed out.')}
                >
                  {trPhrase('Remove')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {data && <PageAccess saved={data.settings.pageTiers ?? {}} busy={action.busy} post={post} />}
      {action.feedback}
    </div>
  );
}

const SECTION_TITLES = { moderation: 'Moderation', administration: 'Administration' } as const;

/**
 * Which staff tier opens each staff page (#173). The owner pages are not listed: they always stay owners-only, so an
 * owner can never lock themselves out, and owners open every page below. Saving sends the whole table (with step-up).
 */
function PageAccess({
  saved,
  busy,
  post,
}: {
  saved: StaffPageTiers;
  busy: boolean;
  post: (body: Record<string, unknown>, done: string) => Promise<unknown>;
}) {
  const trPhrase = usePhrase();
  const [draft, setDraft] = useState<StaffPageTiers>(saved);
  // A fresh snapshot (after any save, here or from the grants form) resets the draft to what is stored.
  const savedKey = JSON.stringify(cleanPageTiers(saved));
  const [seen, setSeen] = useState(savedKey);
  if (seen !== savedKey) {
    setSeen(savedKey);
    setDraft(saved);
  }
  const dirty = JSON.stringify(cleanPageTiers(draft)) !== savedKey;
  const set = (id: StaffPageId, tier: StaffTier) => setDraft((current) => ({ ...current, [id]: tier }));

  return (
    <Card as="section" aria-labelledby="page-access-title" className="panel grid gap-3 p-5">
      <h2 id="page-access-title" className="text-lg">
        {trPhrase('Page access')}
      </h2>
      <p className="text-sm text-sand-300">
        Choose the lowest staff tier that can open each staff page. Higher tiers can always open it too. Owner pages
        always stay owners only. Changes apply within a few seconds, without a restart.
      </p>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void post({ action: 'page-tiers', tiers: cleanPageTiers(draft) }, 'Page access saved.');
        }}
      >
        {(['moderation', 'administration'] as const).map((section) => (
          <fieldset key={section} className="grid gap-2">
            <legend className="mb-1 text-sm font-semibold text-sand-100">{SECTION_TITLES[section]}</legend>
            {STAFF_PAGES.filter((page) => page.section === section).map((page) => {
              const tier = pageTier(page.id, draft);
              return (
                <label
                  key={page.id}
                  data-staff-page={page.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200/10 pt-2 text-sm"
                >
                  <span>
                    {page.label} <span className="font-mono text-xs text-sand-400">{page.path}</span>
                    {tier !== page.defaultTier && (
                      <span className="ml-2 text-xs text-status-warn">
                        Changed from {STAFF_LABELS[page.defaultTier]}
                      </span>
                    )}
                  </span>
                  <select
                    className={staffInputClass}
                    value={tier}
                    aria-label={`Lowest tier for ${page.label}`}
                    onChange={(event) =>
                      set(
                        page.id,
                        event.target.value === 'owner'
                          ? 'owner'
                          : event.target.value === 'admin'
                            ? 'admin'
                            : 'moderator',
                      )
                    }
                  >
                    <option value="moderator">{trPhrase('Moderator')}</option>
                    <option value="admin">{trPhrase('Administrator')}</option>
                    <option value="owner">{trPhrase('Owner')}</option>
                  </select>
                </label>
              );
            })}
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || !dirty}>
            {trPhrase('Save page access')}
          </Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => setDraft({})}>
            {trPhrase('Use the defaults')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** Owner security switches: mandatory two-step, emergency lockdown, signing out granted staff. */
export function OwnerSecurity() {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const { data, setData, error } = useOwnerSnapshot();
  const [reason, setReason] = useState('');
  const action = useStaffAction();
  const post = (body: Record<string, unknown>, done: string) =>
    action.run<Snapshot>('/api/v2/staff/owner', body, (snapshot) => {
      setData(snapshot);
      return done;
    });
  if (error)
    return (
      <p role="alert" className="text-sm text-status-danger">
        {error}
      </p>
    );
  if (!data) return <SkeletonStatus>Loading…</SkeletonStatus>;
  const { settings, security } = data;

  return (
    <div className="grid gap-4">
      <Card as="section" aria-labelledby="twostep-title" className="panel grid gap-3 p-5">
        <h2 id="twostep-title" className="text-lg">
          {trPhrase('Require an authenticator app')}
        </h2>
        <p className="text-sm text-sand-300">
          When on, every staff action that changes something needs a code from an authenticator app, not just a recent
          sign-in. Staff set up their app on the Moderation page.
        </p>
        {security.twoStepRequiredBySetting ? (
          <p className="text-sm text-ibad-300">On (ADMIN_REQUIRE_TWO_STEP=true in the server settings).</p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className={`text-sm ${settings.requireTwoStep ? 'text-ibad-300' : 'text-status-warn'}`}>
              {settings.requireTwoStep ? 'On' : 'Off'}
            </p>
            <Button
              type="button"
              disabled={action.busy || (!settings.requireTwoStep && !security.ownTwoStep)}
              onClick={() =>
                void post(
                  { action: 'require-two-step', on: !settings.requireTwoStep },
                  settings.requireTwoStep ? 'Authenticator app no longer required.' : 'Authenticator app now required.',
                )
              }
            >
              {settings.requireTwoStep ? 'Turn off' : 'Turn on'}
            </Button>
            {!settings.requireTwoStep && !security.ownTwoStep && (
              <p className="text-xs text-sand-400">
                Set up your own authenticator app first so you are not locked out.
              </p>
            )}
          </div>
        )}
      </Card>

      <Card as="section" aria-labelledby="lockdown-title" className="panel grid gap-3 p-5">
        <h2 id="lockdown-title" className="text-lg">
          {trPhrase('Emergency lockdown')}
        </h2>
        <p className="text-sm text-sand-300">
          Takes every staff tool away from moderators and administrators at once, for example if a staff account may be
          compromised. Owners keep access. Unlock when it is safe.
        </p>
        {settings.lockdown ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-status-warn">
              Locked since {when(fmt, settings.lockdown.at)}: {settings.lockdown.reason}
            </p>
            <Button
              type="button"
              disabled={action.busy}
              onClick={() => void post({ action: 'unlock' }, 'Staff tools unlocked.')}
            >
              {trPhrase('Unlock')}
            </Button>
          </div>
        ) : (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void post({ action: 'lockdown', reason }, 'Staff tools locked.');
            }}
          >
            <label className="grid min-w-64 flex-1 gap-1 text-sm">
              <span>Reason</span>
              <input
                className={staffInputClass}
                value={reason}
                maxLength={300}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            <Button type="submit" variant="danger" disabled={action.busy || reason.trim().length < 3}>
              {trPhrase('Lock staff tools')}
            </Button>
          </form>
        )}
      </Card>

      <Card as="section" aria-labelledby="signout-title" className="panel grid gap-3 p-5">
        <h2 id="signout-title" className="text-lg">
          {trPhrase('Sign out dashboard staff')}
        </h2>
        <p className="text-sm text-sand-300">
          Signs out everyone with a dashboard staff grant on every device. Staff who have a Discord staff role lose
          access when you take the role away in Discord.
        </p>
        <div>
          <Button
            type="button"
            variant="secondary"
            disabled={action.busy}
            onClick={() => void post({ action: 'sign-out-staff' }, 'Granted staff signed out.')}
          >
            {trPhrase('Sign out granted staff')}
          </Button>
        </div>
      </Card>

      <Card as="section" aria-labelledby="export-title" className="panel grid gap-3 p-5">
        <h2 id="export-title" className="text-lg">
          {trPhrase('Audit log export')}
        </h2>
        <p className="text-sm text-sand-300">
          {security.auditStored
            ? `Download the newest 500 audit events as JSON. Events are kept for ${security.auditRetentionDays} days.`
            : 'AUDIT_LOG_REDIS is off, so there is nothing stored to export.'}
        </p>
        <div>
          <a className="text-sm underline underline-offset-4" href="/api/v2/staff/audit-export" download>
            {trPhrase('Download audit log')}
          </a>
        </div>
      </Card>
      {action.feedback}
    </div>
  );
}
