'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { guildRequest } from '../../guilds/client-api';
import type { JobInput, JobKind } from '../model';
import type { JobView } from '../server/http';

const KIND_LABELS: Record<JobKind, string> = { contract: 'Contract', order: 'Crafting order' };
const STATUS_LABELS: Record<JobView['status'], string> = {
  open: 'Open',
  taken: 'Taken',
  done: 'Done',
  cancelled: 'Cancelled',
};
const EMPTY = { kind: 'contract' as JobKind, title: '', details: '', reward: '' };

export function JobsBoard() {
  const tr = usePhrase();
  const [jobs, setJobs] = useState<JobView[] | null>(null);
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load(input?: JobInput) {
    setBusy(true);
    setError('');
    try {
      setJobs((await guildRequest('/api/v2/jobs', input)) as JobView[]);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load the jobs board.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once.
  }, []);

  async function post(event: FormEvent) {
    event.preventDefault();
    if (await load({ action: 'post', ...draft })) setDraft(EMPTY);
  }
  const action = (name: 'take' | 'release' | 'done' | 'cancel', label: string, job: JobView) => (
    <Button
      type="button"
      className="btn btn-secondary min-h-11"
      disabled={busy}
      aria-label={`${tr(label)}: ${job.title}`}
      onClick={() => void load({ action: name, id: job.id })}
    >
      <Phrase>{label}</Phrase>
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <Card as="section" className="panel p-5" aria-label={tr('Post a job')}>
        <form className="flex flex-col gap-3" onSubmit={(event) => void post(event)}>
          <Field label={tr('Kind')}>
            <select
              className={inputClass}
              value={draft.kind}
              onChange={(event) => setDraft({ ...draft, kind: event.target.value as JobKind })}
            >
              {Object.entries(KIND_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {tr(label)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tr('What you need')}>
            <input
              className={inputClass}
              required
              maxLength={80}
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            />
          </Field>
          <Field label={tr('Details')}>
            <textarea
              className={inputClass}
              maxLength={500}
              rows={3}
              value={draft.details}
              onChange={(event) => setDraft({ ...draft, details: event.target.value })}
            />
          </Field>
          <Field label={tr('Reward')}>
            <input
              className={inputClass}
              maxLength={80}
              value={draft.reward}
              onChange={(event) => setDraft({ ...draft, reward: event.target.value })}
            />
          </Field>
          <p className="text-sm text-sand-400">
            <Phrase>{'The board does not hold or pay rewards. Settle them between yourselves.'}</Phrase>
          </p>
          <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
            <Phrase>{'Post job'}</Phrase>
          </Button>
        </form>
      </Card>
      <FormMessage error={error && tr(error)} />
      {jobs === null ? (
        !error && <SkeletonStatus>{tr('Loading jobs')}</SkeletonStatus>
      ) : jobs.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No jobs yet. Post the first one.'}</Phrase>
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <Card className="panel flex flex-col gap-2 p-4">
                <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-spice-400">
                  {tr(KIND_LABELS[job.kind])} · {tr(STATUS_LABELS[job.status])}
                </p>
                <h2 className="text-lg break-words">{job.title}</h2>
                {job.details && <p className="whitespace-pre-wrap break-words text-sm">{job.details}</p>}
                {job.reward && (
                  <p className="text-sm break-words">
                    <Phrase>{'Reward'}</Phrase>: {job.reward}
                  </p>
                )}
                <p className="text-sm text-sand-400">
                  {job.posterName}
                  {job.workerName && ` → ${job.workerName}`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {job.status === 'open' && !job.mine && action('take', 'Take job', job)}
                  {job.status === 'taken' && (job.mine || job.working) && action('release', 'Release job', job)}
                  {job.status === 'taken' && job.mine && action('done', 'Mark done', job)}
                  {(job.status === 'open' || job.status === 'taken') &&
                    (job.mine || job.staff) &&
                    action('cancel', 'Cancel job', job)}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
