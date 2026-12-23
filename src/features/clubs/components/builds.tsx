'use client';
import { useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { CheckField, Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useClub } from './use-club';

type Build = {
  id: string;
  kind: 'gear' | 'skills' | 'vehicle';
  name: string;
  items: string;
  shared: boolean;
  owner: string;
  mine: boolean;
  history: { items: string; at: number }[];
};
const KINDS = { gear: 'Gear', skills: 'Skills', vehicle: 'Vehicle loadout' } as const;
const blank = { id: '', kind: 'gear' as Build['kind'], name: '', items: '', shared: false };

export function Builds() {
  const tr = usePhrase();
  const { view, error, busy, send } = useClub<{ builds: Build[] }>('builds');
  const [draft, setDraft] = useState(blank);
  const [picked, setPicked] = useState<string[]>([]);

  async function save(event: FormEvent) {
    event.preventDefault();
    const { id, ...fields } = draft;
    if (await send({ action: 'save', ...(id ? { id } : {}), ...fields })) setDraft(blank);
  }
  const compared = view?.builds.filter((build) => picked.includes(build.id)) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      <Card as="section" className="panel p-5" aria-label={tr('Save a build')}>
        <form className="flex flex-col gap-3" onSubmit={(event) => void save(event)}>
          <Field label={tr('Build type')}>
            <select
              className={inputClass}
              value={draft.kind}
              onChange={(e) => setDraft({ ...draft, kind: e.target.value as Build['kind'] })}
            >
              {Object.entries(KINDS).map(([value, label]) => (
                <option key={value} value={value}>
                  {tr(label)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tr('Build name')}>
            <input
              className={inputClass}
              required
              maxLength={60}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <Field label={tr('One item or skill per line')}>
            <textarea
              className={inputClass}
              required
              rows={6}
              maxLength={800}
              value={draft.items}
              onChange={(e) => setDraft({ ...draft, items: e.target.value })}
            />
          </Field>
          <CheckField
            label={tr('Share with other members')}
            checked={draft.shared}
            onChange={(shared) => setDraft({ ...draft, shared })}
          />
          <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
            <Phrase>{'Save build'}</Phrase>
          </Button>
        </form>
      </Card>
      {compared.length === 2 && (
        <Card as="section" className="panel grid gap-4 p-5 sm:grid-cols-2" aria-label={tr('Comparison')}>
          {compared.map((build) => (
            <div key={build.id}>
              <h2 className="text-lg break-words">{build.name}</h2>
              <p className="whitespace-pre-wrap break-words text-sm">{build.items}</p>
            </div>
          ))}
        </Card>
      )}
      {view === null && !error && <SkeletonStatus>{tr('Loading builds')}</SkeletonStatus>}
      {view?.builds.length === 0 && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No builds yet.'}</Phrase>
        </p>
      )}
      {view?.builds.map((build) => (
        <Card as="article" key={build.id} className="panel flex flex-col gap-2 p-5">
          <h2 className="text-lg break-words">{build.name}</h2>
          <p className="text-xs text-sand-400">
            {tr(KINDS[build.kind])} · {build.owner}
          </p>
          <p className="whitespace-pre-wrap break-words text-sm">{build.items}</p>
          <CheckField
            label={`${tr('Compare')}: ${build.name}`}
            checked={picked.includes(build.id)}
            onChange={(on) => setPicked(on ? [...picked, build.id].slice(-2) : picked.filter((id) => id !== build.id))}
          />
          {build.history.length > 0 && (
            <details className="text-sm">
              <summary>
                <Phrase>{'Earlier versions'}</Phrase>
              </summary>
              {build.history.map((old) => (
                <p key={old.at} className="mt-2 whitespace-pre-wrap break-words text-sand-400">
                  {new Date(old.at).toISOString().slice(0, 10)}
                  {'\n'}
                  {old.items}
                </p>
              ))}
            </details>
          )}
          {build.mine && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                className="btn btn-secondary min-h-11"
                onClick={() =>
                  setDraft({
                    id: build.id,
                    kind: build.kind,
                    name: build.name,
                    items: build.items,
                    shared: build.shared,
                  })
                }
              >
                <Phrase>{'Edit'}</Phrase>
              </Button>
              <Button
                type="button"
                className="btn btn-secondary min-h-11"
                disabled={busy}
                onClick={() => void send({ action: 'delete', id: build.id })}
              >
                <Phrase>{'Remove'}</Phrase>
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
