'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import type { CommunityXpView, LevelRole, XpBoost } from '../../bot/community-xp';
import { adminFetch, adminInputClass } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';

const URL = '/api/v2/admin/community-xp';

/** A `datetime-local` value in the reader's own time zone. */
function localValue(at: number): string {
  return new Date(at - new Date(at).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** Double XP boosts and level roles for the bot (#88). Every change is saved as one list. */
export function CommunityXpCard() {
  const tr = usePhrase();
  const [view, setView] = useState<CommunityXpView | null>(null);
  const [boosts, setBoosts] = useState<XpBoost[]>([]);
  const [levelRoles, setLevelRoles] = useState<LevelRole[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const show = useCallback((next: CommunityXpView) => {
    setView(next);
    setBoosts(next.boosts);
    setLevelRoles(next.levelRoles);
  }, []);

  useEffect(() => {
    void adminFetch<CommunityXpView>(URL).then((result) => {
      if (result.ok === false) setError(result.error);
      else show(result.data);
    });
  }, [show]);

  async function save() {
    if (!view) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<CommunityXpView>(URL, { revision: view.revision, boosts, levelRoles });
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp(result.stepUp);
      setError(result.error);
      return;
    }
    show(result.data);
    setMessage('Saved.');
  }

  const changeBoost = (id: string, patch: Partial<XpBoost>) =>
    setBoosts((list) => list.map((boost) => (boost.id === id ? { ...boost, ...patch } : boost)));
  const changeRole = (index: number, patch: Partial<LevelRole>) =>
    setLevelRoles((list) => list.map((entry, at) => (at === index ? { ...entry, ...patch } : entry)));
  const freeRole = view?.roles.find((role) => !levelRoles.some((entry) => entry.roleId === role.id));

  return (
    <Card className="mt-4">
      <h2 className="text-lg font-bold text-sand-50">
        <Phrase>{'XP boosts and level roles'}</Phrase>
      </h2>
      {stepUp && (
        <StepUpPrompt
          reason={stepUp}
          onVerified={() => {
            setStepUp(null);
            void save();
          }}
        />
      )}
      <h3 className="mt-4 text-sm font-semibold text-sand-100">
        <Phrase>{'Double XP boosts'}</Phrase>
      </h3>
      <ul className="mt-2 grid gap-2">
        {boosts.map((boost) => (
          <li key={boost.id} className="flex flex-wrap items-end gap-2">
            {(['startsAt', 'endsAt'] as const).map((field) => (
              <label key={field} className="grid gap-1 text-xs text-sand-400">
                <Phrase>{field === 'startsAt' ? 'Starts' : 'Ends'}</Phrase>
                <input
                  type="datetime-local"
                  className={adminInputClass}
                  value={localValue(boost[field])}
                  onChange={(event) => {
                    const at = new Date(event.target.value).getTime();
                    if (Number.isFinite(at)) changeBoost(boost.id, { [field]: at });
                  }}
                />
              </label>
            ))}
            <Button onClick={() => setBoosts((list) => list.filter((item) => item.id !== boost.id))}>
              <Phrase>{'Remove'}</Phrase>
            </Button>
          </li>
        ))}
      </ul>
      <Button
        className="mt-2"
        onClick={() => {
          const startsAt = Math.ceil(Date.now() / 3_600_000) * 3_600_000;
          setBoosts((list) => [...list, { id: crypto.randomUUID(), startsAt, endsAt: startsAt + 48 * 3_600_000 }]);
        }}
      >
        <Phrase>{'Add boost'}</Phrase>
      </Button>
      <h3 className="mt-4 text-sm font-semibold text-sand-100">
        <Phrase>{'Level roles'}</Phrase>
      </h3>
      <ul className="mt-2 grid gap-2">
        {levelRoles.map((entry, index) => (
          <li key={index} className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-xs text-sand-400">
              <Phrase>{'Level'}</Phrase>
              <input
                type="number"
                min={1}
                max={500}
                className={`${adminInputClass} w-24`}
                value={entry.level}
                onChange={(event) => changeRole(index, { level: Number(event.target.value) })}
              />
            </label>
            <label className="grid gap-1 text-xs text-sand-400">
              <Phrase>{'Role'}</Phrase>
              <select
                className={adminInputClass}
                value={entry.roleId}
                onChange={(event) => changeRole(index, { roleId: event.target.value })}
              >
                {view?.roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    @{role.name}
                  </option>
                ))}
              </select>
            </label>
            <Button onClick={() => setLevelRoles((list) => list.filter((_, at) => at !== index))}>
              <Phrase>{'Remove'}</Phrase>
            </Button>
          </li>
        ))}
      </ul>
      <Button
        className="mt-2"
        disabled={!freeRole}
        onClick={() =>
          freeRole &&
          setLevelRoles((list) => [
            ...list,
            { level: Math.max(0, ...list.map((entry) => entry.level)) + 5, roleId: freeRole.id },
          ])
        }
      >
        <Phrase>{'Add level role'}</Phrase>
      </Button>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={() => void save()} disabled={!view || busy}>
          <Phrase>{'Save'}</Phrase>
        </Button>
        <span role="status" className="text-sm text-spice-400">
          {message && tr('Saved.')}
        </span>
        {error && (
          <span role="alert" className="text-sm text-spice-400">
            {tr(error)}
          </span>
        )}
      </div>
    </Card>
  );
}
