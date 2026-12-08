'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import { STAFF_LABELS, type SiteSettings, type StaffGrant } from '../model';
import { staffInputClass, useStaffAction, when } from './staff-ui';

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

function Check({ ok, label, hint }: { ok: boolean; label: string; hint?: string }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <span aria-hidden className={ok ? 'text-ibad-300' : 'text-status-warn'}>
        {ok ? '✓' : '!'}
      </span>
      <span>
        {label}
        <span className="sr-only">{ok ? ' (ok)' : ' (needs attention)'}</span>
        {hint && !ok ? <span className="block text-xs text-sand-400">{hint}</span> : null}
      </span>
    </li>
  );
}

/** Owner overview: who is staff and how the dashboard is protected. */
export function OwnerOverview() {
  const { data, error } = useOwnerSnapshot();
  if (error)
    return (
      <p role="alert" className="text-sm text-status-danger">
        {error}
      </p>
    );
  if (!data) return <p className="text-sm text-sand-300">Loading…</p>;
  const { roles, security, settings } = data;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card as="section" aria-labelledby="tiers-title" className="panel grid gap-3 p-5">
        <h2 id="tiers-title" className="text-lg">
          Staff tiers
        </h2>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-sand-400">Owners by user ID</dt>
          <dd>{roles.ownerUsers}</dd>
          <dt className="text-sand-400">Owner roles</dt>
          <dd>{roles.owner}</dd>
          <dt className="text-sand-400">Administrator roles</dt>
          <dd>{roles.admin}</dd>
          <dt className="text-sand-400">Moderator roles</dt>
          <dd>{roles.moderator}</dd>
          <dt className="text-sand-400">Dashboard grants</dt>
          <dd>{data.grants.length}</dd>
          <dt className="text-sand-400">Event reviewer / backup roles</dt>
          <dd>
            {roles.eventReviewer} / {roles.backupViewer}
          </dd>
        </dl>
        <Link className="text-sm underline underline-offset-4" href="/owner/staff">
          Manage staff
        </Link>
      </Card>
      <Card as="section" aria-labelledby="posture-title" className="panel grid gap-3 p-5">
        <h2 id="posture-title" className="text-lg">
          Security checklist
        </h2>
        <ul className="grid gap-2">
          <Check
            ok={security.ownTwoStep}
            label="Your authenticator app is set up"
            hint="Set it up on the Moderation page."
          />
          <Check
            ok={security.twoStepRequired}
            label="Staff need an authenticator app for every action"
            hint="Turn it on under Security, or set ADMIN_REQUIRE_TWO_STEP=true."
          />
          <Check ok={security.auditStored} label="Audit log is kept in Redis" hint="Set AUDIT_LOG_REDIS=true." />
          <Check
            ok={security.botTokenSet}
            label="Bot token set (needed to verify staff roles)"
            hint="Set DISCORD_BOT_TOKEN."
          />
          <Check
            ok={security.verifiedRoleSet}
            label="Sign-in needs a verified member role"
            hint="Set VERIFIED_MEMBER_ROLE_ID."
          />
          <Check ok={!settings.lockdown} label="Staff tools are unlocked" hint={settings.lockdown?.reason} />
          <Check ok={!settings.maintenance} label="Maintenance mode is off" />
        </ul>
        <Link className="text-sm underline underline-offset-4" href="/owner/security">
          Security settings
        </Link>
      </Card>
    </div>
  );
}

/** Give or take dashboard moderator/administrator access without a Discord role. */
export function OwnerStaff() {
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
          Add staff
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
              <option value="moderator">Moderator</option>
              <option value="admin">Administrator</option>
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
            Give access
          </Button>
        </form>
      </Card>
      <Card as="section" aria-labelledby="grants-title" className="panel grid gap-3 p-5">
        <h2 id="grants-title" className="text-lg">
          Dashboard staff grants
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
                  · {STAFF_LABELS[grant.level]} · since {when(grant.at)}
                  {grant.note ? ` · ${grant.note}` : ''}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={action.busy}
                  onClick={() => void post({ action: 'revoke', id: grant.id }, 'Staff access removed and signed out.')}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {action.feedback}
    </div>
  );
}

/** Owner security switches: mandatory two-step, emergency lockdown, signing out granted staff. */
export function OwnerSecurity() {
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
  if (!data) return <p className="text-sm text-sand-300">Loading…</p>;
  const { settings, security } = data;

  return (
    <div className="grid gap-4">
      <Card as="section" aria-labelledby="twostep-title" className="panel grid gap-3 p-5">
        <h2 id="twostep-title" className="text-lg">
          Require an authenticator app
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
          Emergency lockdown
        </h2>
        <p className="text-sm text-sand-300">
          Takes every staff tool away from moderators and administrators at once, for example if a staff account may be
          compromised. Owners keep access. Unlock when it is safe.
        </p>
        {settings.lockdown ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-status-warn">
              Locked since {when(settings.lockdown.at)}: {settings.lockdown.reason}
            </p>
            <Button
              type="button"
              disabled={action.busy}
              onClick={() => void post({ action: 'unlock' }, 'Staff tools unlocked.')}
            >
              Unlock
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
              Lock staff tools
            </Button>
          </form>
        )}
      </Card>

      <Card as="section" aria-labelledby="signout-title" className="panel grid gap-3 p-5">
        <h2 id="signout-title" className="text-lg">
          Sign out dashboard staff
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
            Sign out granted staff
          </Button>
        </div>
      </Card>

      <Card as="section" aria-labelledby="export-title" className="panel grid gap-3 p-5">
        <h2 id="export-title" className="text-lg">
          Audit log export
        </h2>
        <p className="text-sm text-sand-300">
          {security.auditStored
            ? `Download the newest 500 audit events as JSON. Events are kept for ${security.auditRetentionDays} days.`
            : 'AUDIT_LOG_REDIS is off, so there is nothing stored to export.'}
        </p>
        <div>
          <a className="text-sm underline underline-offset-4" href="/api/v2/staff/audit-export" download>
            Download audit log
          </a>
        </div>
      </Card>
      {action.feedback}
    </div>
  );
}
