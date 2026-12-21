'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, adminInputClass } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { usePhrase } from '../../../lib/i18n/context';

type Library = {
  placeables: string[];
  pieces: string[];
  learnedFrom: { baseId: number | string; name: string; exportedAt: string }[];
  consoleVersion: string | null;
  gameBuild: string | null;
  autoLearn?: {
    basesKnown: number;
    basesLearned: number;
    basesFailed: number;
    failures: { reason: string; count: number }[];
    lastRunAt: string | null;
    lastLearnedAt: string | null;
    lastNewTypes: string[];
    lastError: string | null;
    recentFailures?: { base: string; at: string; reason: string; console: string | null }[];
    keyActions?: string[];
    keySetup?: string;
  };
};
type KeyCheck = {
  ok: boolean;
  setup: string | null;
  actions: {
    action: string;
    state: 'granted' | 'missing' | 'unsupported' | 'invalid-key' | 'unknown';
    console: string | null;
  }[];
};
const KEY_STATE: Record<KeyCheck['actions'][number]['state'], string> = {
  granted: 'granted',
  missing: 'missing: tick it under Bases › Custom',
  unsupported: 'this Console does not have the route (update the Console)',
  'invalid-key': 'the Console refused the key itself (DUNE_API_KEY wrong, disabled or expired)',
  unknown: 'could not be checked',
};
type Learned = { newPlaceables: string[]; newPieces: string[]; library: Library };
type Pending = { baseId: number } | { backup: unknown };

/** Teach the base backup converter new piece types from a live base or an uploaded backup file. */
export function AdminBaseBackups() {
  const trPhrase = usePhrase();
  const [library, setLibrary] = useState<Library | null>(null);
  const [baseId, setBaseId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [keyCheck, setKeyCheck] = useState<KeyCheck | null>(null);
  const [checking, setChecking] = useState(false);

  const load = useCallback(async () => {
    const result = await adminFetch<Library>('/api/v2/admin/base-backups');
    if (result.ok === false) setError(result.error);
    else setLibrary(result.data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function learn(body: Pending) {
    setBusy(true);
    setError('');
    setMessage('');
    setPending(body);
    const result = await adminFetch<Learned>('/api/v2/admin/base-backups', body, 90_000);
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp(result.stepUp);
      else setError(result.error);
      return;
    }
    setStepUp(null);
    setPending(null);
    setLibrary(result.data.library);
    const added = [...result.data.newPlaceables, ...result.data.newPieces];
    setMessage(
      added.length
        ? `Learned ${added.length} new type${added.length === 1 ? '' : 's'}: ${added.join(', ')}.`
        : 'No new types in that base. The game version was refreshed.',
    );
  }

  async function checkKey() {
    setChecking(true);
    setError('');
    const result = await adminFetch<KeyCheck>('/api/v2/admin/base-backups?check=key', undefined, 90_000);
    setChecking(false);
    if (result.ok === false) setError(result.error);
    else setKeyCheck(result.data);
  }

  function fromBase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(baseId.trim());
    if (!Number.isSafeInteger(id) || id < 1) return setError('Enter a base ID from the Console.');
    void learn({ baseId: id });
  }

  async function fromFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 64 * 1024 * 1024) return setError('The file is larger than 64 MiB.');
    try {
      void learn({ backup: JSON.parse(await file.text()) });
    } catch {
      setError('The file could not be read as JSON.');
    }
  }

  return (
    <div className="grid gap-6">
      {stepUp && pending && <StepUpPrompt reason={stepUp} onVerified={() => void learn(pending)} />}
      <Card as="section" className="panel grid gap-4 p-5">
        <h2 className="text-lg">{trPhrase('Teach new piece types')}</h2>
        <p className="max-w-prose text-sm text-sand-300">
          The converter copies each piece and placeable from a real backup of this server and learns on its own: base on
          the server is exported from the Console and learned (new bases within a few minutes), a member&apos;s base
          with unknown pieces is learned from at once, and a game update is picked up the first time an import is
          refused for it. Use this only to learn from a particular base right away.
        </p>
        <form onSubmit={fromBase} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            {trPhrase('Base ID')}
            <input
              className={adminInputClass}
              inputMode="numeric"
              value={baseId}
              onChange={(event) => setBaseId(event.currentTarget.value)}
            />
          </label>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'Learning…' : 'Learn from live base'}
          </Button>
        </form>
        <label className="grid gap-1 text-sm">
          {trPhrase('Or upload a base backup file (…_base-backup_….json)')}
          <input
            type="file"
            accept="application/json,.json"
            disabled={busy}
            className="text-sm"
            onChange={(event) => void fromFile(event.currentTarget.files?.[0])}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-status-danger">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-sand-100">
            {message}
          </p>
        )}
      </Card>
      <Card as="section" className="panel grid gap-3 p-5 text-sm">
        <h2 className="text-lg">{trPhrase('Console API key')}</h2>
        <p className="max-w-prose text-sand-300">
          Base backups need these permissions on the dashboard&apos;s Console API key:{' '}
          {(library?.autoLearn?.keyActions ?? ['bases:read', 'bases:export-backup', 'bases:import-backup']).join(', ')}.{' '}
          {library?.autoLearn?.keySetup}
        </p>
        <div>
          <Button type="button" onClick={() => void checkKey()} disabled={checking}>
            {checking ? 'Checking…' : 'Check the key'}
          </Button>
        </div>
        {keyCheck && (
          <ul className="grid gap-0.5 font-mono text-xs" aria-label={trPhrase('Key permissions')}>
            {keyCheck.actions.map((entry) => (
              <li key={entry.action} className={entry.state === 'granted' ? 'text-sand-100' : 'text-status-danger'}>
                {entry.action}: {KEY_STATE[entry.state]}
                {entry.console && entry.state !== 'granted' ? ` (Console: ${entry.console})` : ''}
              </li>
            ))}
          </ul>
        )}
        {keyCheck?.ok && <p role="status">The key has every permission base backups need.</p>}
      </Card>
      {library && (
        <Card as="section" className="panel grid gap-3 p-5 text-sm">
          <h2 className="text-lg">{trPhrase('Known types')}</h2>
          <p className="text-sand-300">
            {library.placeables.length} placeables and {library.pieces.length} building pieces. Game build{' '}
            {library.gameBuild ?? 'unknown'}, Console {library.consoleVersion ?? 'unknown'}.
          </p>
          {library.autoLearn && (
            <div className="grid gap-1 text-sand-300">
              <p>
                Automatic learning: {library.autoLearn.basesLearned} of {library.autoLearn.basesKnown} bases learned
                {library.autoLearn.basesFailed > 0 ? `, ${library.autoLearn.basesFailed} could not be exported` : ''}
                {library.autoLearn.lastLearnedAt ? `, last learned ${library.autoLearn.lastLearnedAt}` : ''}
                {library.autoLearn.lastRunAt ? `, last run ${library.autoLearn.lastRunAt}` : ', not run yet'}.
                {library.autoLearn.lastNewTypes.length > 0 &&
                  ` Newest types: ${library.autoLearn.lastNewTypes.slice(0, 10).join(', ')}.`}
              </p>
              {library.autoLearn.failures.length > 0 && (
                <ul className="grid list-disc gap-0.5 pl-5 text-xs">
                  {library.autoLearn.failures.map((failure) => (
                    <li key={failure.reason}>
                      {failure.count} {failure.count === 1 ? 'base' : 'bases'}: {failure.reason}
                    </li>
                  ))}
                </ul>
              )}
              {library.autoLearn.lastError && (
                <p className="text-xs text-status-danger">Last run: {library.autoLearn.lastError}</p>
              )}
              {library.autoLearn.recentFailures && library.autoLearn.recentFailures.length > 0 && (
                <details>
                  <summary className="cursor-pointer text-xs text-sand-200">
                    {trPhrase('What the Console answered')}
                  </summary>
                  <ul className="mt-1 grid gap-0.5 pl-1 font-mono text-xs">
                    {library.autoLearn.recentFailures.map((failure) => (
                      <li key={failure.base}>
                        {failure.at} {failure.base}: {failure.console ?? failure.reason}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
          <details>
            <summary className="cursor-pointer text-sand-200">{trPhrase('Show all types')}</summary>
            <p className="mt-2 font-mono text-xs break-all text-sand-400">
              {[...library.placeables, ...library.pieces].join(', ')}
            </p>
          </details>
          {library.learnedFrom.length > 0 && (
            <ul className="grid gap-1 text-xs text-sand-400">
              {library.learnedFrom.map((source, index) => (
                <li key={`${source.exportedAt}-${index}`}>
                  {source.name || `Base ${source.baseId}`} · {source.exportedAt}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
