'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, adminInputClass } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';

type Library = {
  placeables: string[];
  pieces: string[];
  learnedFrom: { baseId: number | string; name: string; exportedAt: string }[];
  consoleVersion: string | null;
  gameBuild: string | null;
};
type Learned = { newPlaceables: string[]; newPieces: string[]; library: Library };
type Pending = { baseId: number } | { backup: unknown };

/** Teach the base backup converter new piece types from a live base or an uploaded backup file. */
export function AdminBaseBackups() {
  const [library, setLibrary] = useState<Library | null>(null);
  const [baseId, setBaseId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);
  const [pending, setPending] = useState<Pending | null>(null);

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

  function fromBase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(baseId.trim());
    if (!Number.isSafeInteger(id) || id < 1) return setError('Enter a base ID from the Console.');
    void learn({ baseId: id });
  }

  async function fromFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return setError('The file is larger than 8 MiB.');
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
        <h2 className="text-lg">Teach new piece types</h2>
        <p className="max-w-prose text-sm text-sand-300">
          The converter copies each piece and placeable from a real backup of this server. When a member&apos;s base
          uses a type it has not seen, learn from any base that has it. Learning also refreshes the game version stamped
          on converted files, so do it once after every game update.
        </p>
        <form onSubmit={fromBase} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            Base ID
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
          Or upload a base backup file (…_base-backup_….json)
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
      {library && (
        <Card as="section" className="panel grid gap-3 p-5 text-sm">
          <h2 className="text-lg">Known types</h2>
          <p className="text-sand-300">
            {library.placeables.length} placeables and {library.pieces.length} building pieces. Game build{' '}
            {library.gameBuild ?? 'unknown'}, Console {library.consoleVersion ?? 'unknown'}.
          </p>
          <details>
            <summary className="cursor-pointer text-sand-200">Show all types</summary>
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
