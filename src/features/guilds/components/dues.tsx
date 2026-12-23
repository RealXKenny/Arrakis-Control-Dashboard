'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { CheckField, Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { guildRequest } from '../client-api';
import { activityReport } from '../activity';
import type { Dues, DuesInput } from '../dues';
import type { OperationsView } from '../operations';

export function GuildDues({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/dues`;
  const [view, setView] = useState<{ dues: Dues; canEdit: boolean } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const month = new Date().toISOString().slice(0, 7);

  async function send(input?: DuesInput) {
    setBusy(true);
    setError('');
    try {
      setView((await guildRequest(url, input)) as { dues: Dues; canEdit: boolean });
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load guild dues.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (view && (await send({ action: 'add', revision: view.dues.revision, name }))) setName('');
  }

  return (
    <Card as="section" className="panel flex flex-col gap-3 p-5" aria-label={tr('Guild dues')}>
      <h2 className="text-lg">
        <Phrase>{'Guild dues'}</Phrase>
      </h2>
      <FormMessage error={error && tr(error)} />
      {view === null ? (
        !error && <SkeletonStatus>{tr('Loading guild dues')}</SkeletonStatus>
      ) : (
        <>
          <p className="text-sm text-sand-400">
            <Phrase>{'Dues each month:'}</Phrase> {view.dues.amount || tr('Not set')} · {month}
          </p>
          {view.canEdit && (
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const amount = String(new FormData(event.currentTarget).get('amount') ?? '');
                void send({ action: 'amount', revision: view.dues.revision, amount });
              }}
            >
              <Field label={tr('Dues amount')}>
                <input name="amount" className={inputClass} maxLength={60} defaultValue={view.dues.amount} />
              </Field>
              <Button type="submit" className="btn btn-secondary min-h-11" disabled={busy}>
                <Phrase>{'Save dues amount'}</Phrase>
              </Button>
            </form>
          )}
          <ul className="flex flex-col gap-2 text-sm">
            {view.dues.members.map((member) => (
              <li key={member.name} className="flex flex-wrap items-center gap-3">
                {view.canEdit ? (
                  <>
                    <CheckField
                      label={member.name}
                      checked={member.paid.includes(month)}
                      onChange={(paid) =>
                        void send({ action: 'paid', revision: view.dues.revision, name: member.name, month, paid })
                      }
                    />
                    <Button
                      type="button"
                      className="btn btn-secondary min-h-11"
                      disabled={busy}
                      aria-label={`${tr('Remove')}: ${member.name}`}
                      onClick={() => void send({ action: 'remove', revision: view.dues.revision, name: member.name })}
                    >
                      <Phrase>{'Remove'}</Phrase>
                    </Button>
                  </>
                ) : (
                  <span>
                    {member.name}: {tr(member.paid.includes(month) ? 'Paid' : 'Not paid')}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {view.canEdit && (
            <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => void add(event)}>
              <Field label={tr('Name on the dues list')}>
                <input
                  className={inputClass}
                  required
                  maxLength={60}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </Field>
              <Button type="submit" className="btn btn-secondary min-h-11" disabled={busy}>
                <Phrase>{'Add to dues list'}</Phrase>
              </Button>
            </form>
          )}
        </>
      )}
    </Card>
  );
}

/** Read on request, so opening the guild page does not load operations twice. */
export function GuildActivity({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const [report, setReport] = useState<ReturnType<typeof activityReport> | null>(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const view = (await guildRequest(`/api/v2/guilds/${encodeURIComponent(guildId)}/operations`)) as OperationsView;
      setReport(activityReport(view.operations));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load guild activity.');
    }
  }

  return (
    <Card as="section" className="panel flex flex-col gap-3 p-5" aria-label={tr('Guild activity')}>
      <h2 className="text-lg">
        <Phrase>{'Guild activity'}</Phrase>
      </h2>
      <p className="text-sm text-sand-400">
        <Phrase>{'Sign-ups for the operations currently listed.'}</Phrase>
      </p>
      <Button type="button" className="btn btn-secondary min-h-11 self-start" onClick={() => void load()}>
        <Phrase>{'Show activity'}</Phrase>
      </Button>
      <FormMessage error={error && tr(error)} />
      {report && (
        <>
          <p className="text-sm">
            <Phrase>{'Operations listed:'}</Phrase> {report.operations}
          </p>
          <ol className="text-sm">
            {report.members.map((member) => (
              <li key={member.name} className="break-words">
                {member.name}: {member.signups}
              </li>
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}
