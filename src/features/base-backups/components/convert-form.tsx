'use client';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { downloadBlob } from '../../../lib/ui/download';
import { backupLayout } from '../converter/from-backup';
import { useFormat } from '../../../lib/i18n/use-format';

const MAX_BYTES = 64 * 1024 * 1024;
const FILE =
  'w-full min-w-0 max-w-full rounded-[var(--radius-control)] border border-dashed border-sand-200/25 bg-obsidian-900 p-3 text-xs font-normal normal-case tracking-normal text-sand-200 file:mr-3 file:rounded file:border-0 file:bg-spice-500 file:px-3 file:py-2 file:font-bold file:text-obsidian-950 sm:text-sm';

type Converted = {
  fileName: string;
  name: string;
  warnings: string[];
  stats: { pieces: number; placeables: number; entries: number };
  backup: unknown;
};
type ImportRecord = { status: 'pending' | 'imported' | 'failed' | 'unconfirmed'; message: string };

const WARNINGS: Record<string, string> = {
  'totem-yaw': 'The totem faces the same way as the first building piece; the download does not record its facing.',
  landclaim: 'The land claim is centred on the totem; the download does not record the original centre.',
};

async function post<T>(url: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; data: any }> {
  const response = await fetch(url, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  return response.ok && data?.ok !== false ? { ok: true, data: data as T } : { ok: false, data };
}

/** Upload a base download, see what the backup will hold, then send it to the linked character or download it. */
export function ConvertForm() {
  const fmt = useFormat();
  const tr = usePhrase();
  const [file, setFile] = useState<unknown>(null);
  const [result, setResult] = useState<Converted | null>(null);
  const [error, setError] = useState('');
  const [missing, setMissing] = useState<{ placeables: string[]; pieces: string[] } | null>(null);
  const [busy, setBusy] = useState<'convert' | 'import' | null>(null);
  const [imported, setImported] = useState<ImportRecord | null>(null);
  const requestId = useRef('');

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.currentTarget.files?.[0];
    setResult(null);
    setError('');
    setMissing(null);
    setImported(null);
    setFile(null);
    requestId.current = '';
    if (!chosen) return;
    if (chosen.size > MAX_BYTES) return setError(tr('The file is larger than 64 MiB.'));
    let parsed: unknown;
    try {
      // A real base backup goes up as its layout only: items and everything else the rebuild ignores stay here.
      parsed = backupLayout(JSON.parse(await chosen.text()));
    } catch {
      return setError(tr('The file could not be read as JSON.'));
    }
    setBusy('convert');
    try {
      const reply = await post<Converted>('/api/v2/base-backups/convert', { file: parsed });
      if (reply.ok === false) {
        if (reply.data?.code === 'MISSING_TEMPLATES' && reply.data.missing) setMissing(reply.data.missing);
        setError(typeof reply.data?.error === 'string' ? reply.data.error : tr('The conversion failed. Try again.'));
        return;
      }
      setFile(parsed);
      setResult(reply.data);
    } catch {
      setError(tr('The dashboard could not be reached.'));
    } finally {
      setBusy(null);
    }
  }

  async function send() {
    if (!file || busy || imported?.status === 'imported') return;
    requestId.current ||= crypto.randomUUID();
    setBusy('import');
    setError('');
    try {
      const reply = await post<{ record: ImportRecord }>('/api/v2/base-backups/import', {
        requestId: requestId.current,
        file,
      });
      if (reply.ok === false) {
        setError(typeof reply.data?.error === 'string' ? reply.data.error : tr('The import failed. Try again.'));
        return;
      }
      setImported(reply.data.record);
      // A refused import changed nothing, so a new attempt may use a new request id.
      if (reply.data.record.status === 'failed') requestId.current = '';
    } catch {
      setImported({
        status: 'unconfirmed',
        message: tr(
          'The server did not confirm the import. Open your base backup tool in game before you try again, so the base is not added twice.',
        ),
      });
    } finally {
      setBusy(null);
    }
  }

  function download() {
    if (!result) return;
    downloadBlob(new Blob([JSON.stringify(result.backup)], { type: 'application/json' }), result.fileName);
  }

  return (
    <section className="panel grid min-w-0 content-start gap-5 p-5 sm:p-6" aria-busy={busy !== null}>
      <label className="grid gap-2 text-sm font-semibold text-sand-200">
        <Phrase>{'Base download or base backup (.json)'}</Phrase>
        <input
          type="file"
          name="file"
          accept="application/json,.json"
          className={FILE}
          disabled={busy !== null}
          onChange={(event) => void choose(event)}
        />
      </label>
      {busy === 'convert' && (
        <p role="status" className="text-sm text-sand-400">
          <Phrase>{'Converting…'}</Phrase>
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-md border-l-4 border-status-danger bg-status-danger/10 p-3 text-sm text-sand-100"
        >
          <p>{error}</p>
          {missing && (
            <>
              <p className="mt-2 text-sand-300">
                <Phrase>{'Pieces the converter does not know:'}</Phrase>
              </p>
              <p className="mt-1 font-mono text-xs break-all text-sand-300">
                {[...missing.placeables, ...missing.pieces].join(', ')}
              </p>
            </>
          )}
        </div>
      )}
      {result && (
        <div className="grid gap-4">
          <div>
            <h2 className="text-lg text-sand-50">{result.name}</h2>
            <dl className="mt-2 grid grid-cols-2 gap-3 text-sm sm:max-w-sm">
              <div className="rounded-md bg-obsidian-900 p-3">
                <dt className="text-xs text-sand-500">
                  <Phrase>{'Building pieces'}</Phrase>
                </dt>
                <dd className="font-mono text-lg text-sand-50">{fmt.integer(result.stats.pieces)}</dd>
              </div>
              <div className="rounded-md bg-obsidian-900 p-3">
                <dt className="text-xs text-sand-500">
                  <Phrase>{'Placeables'}</Phrase>
                </dt>
                <dd className="font-mono text-lg text-sand-50">{fmt.integer(result.stats.placeables)}</dd>
              </div>
            </dl>
          </div>
          {result.warnings.length > 0 && (
            <ul className="grid list-disc gap-1 pl-5 text-xs text-sand-400">
              {result.warnings.map((code) => (
                <li key={code}>{WARNINGS[code] ? tr(WARNINGS[code]) : code}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="primary"
              disabled={busy !== null || imported?.status === 'imported' || imported?.status === 'unconfirmed'}
              onClick={() => void send()}
            >
              {busy === 'import' ? <Phrase>{'Sending…'}</Phrase> : <Phrase>{'Send to my base backups'}</Phrase>}
            </Button>
            <Button type="button" variant="secondary" disabled={busy !== null} onClick={download}>
              <Phrase>{'Download backup file'}</Phrase>
            </Button>
          </div>
          {imported && (
            <p
              role="status"
              className={`rounded-md p-3 text-sm ${imported.status === 'imported' ? 'bg-status-ok/10 text-sand-100' : 'bg-status-danger/10 text-sand-100'}`}
            >
              {tr(imported.message)}
            </p>
          )}
          <p className="text-xs text-sand-500">
            <Phrase>{'Your linked character gets the backup. Up to 3 imports per day.'}</Phrase>
          </p>
        </div>
      )}
    </section>
  );
}
