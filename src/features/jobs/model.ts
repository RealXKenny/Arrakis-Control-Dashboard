import { z } from 'zod';

/**
 * The community jobs board: contracts members offer (roadmap b162, d222) and crafting orders (b163, d223), shared by
 * the dashboard and the bot's `/job`. A reward is words only: nothing is held or paid by the board.
 */
export const JOB_KINDS = ['contract', 'order'] as const;
export type JobKind = (typeof JOB_KINDS)[number];
export const JOB_LIMIT = 100;
export const OPEN_JOBS_PER_MEMBER = 5;
const FINISHED_KEPT_MS = 30 * 24 * 60 * 60_000;

const person = z.object({ id: z.string().regex(/^\d{15,25}$/), name: z.string().min(1).max(100) });
export const jobSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{6,12}$/),
  kind: z.enum(JOB_KINDS),
  title: z.string().min(1).max(80),
  details: z.string().max(500),
  reward: z.string().max(80),
  poster: person,
  worker: person.nullable(),
  status: z.enum(['open', 'taken', 'done', 'cancelled']),
  updatedAt: z.number(),
});
export type Job = z.infer<typeof jobSchema>;
export type JobPerson = z.infer<typeof person>;
export const jobBoardSchema = z.object({ revision: z.string(), jobs: z.array(jobSchema).max(JOB_LIMIT) });
export type JobBoard = z.infer<typeof jobBoardSchema>;

const jobId = jobSchema.shape.id;
export const jobInputSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('post'),
      kind: z.enum(JOB_KINDS),
      title: z.string().trim().min(1).max(80),
      details: z.string().trim().max(500).default(''),
      reward: z.string().trim().max(80).default(''),
    })
    .strict(),
  z.object({ action: z.literal('take'), id: jobId }).strict(),
  z.object({ action: z.literal('release'), id: jobId }).strict(),
  z.object({ action: z.literal('done'), id: jobId }).strict(),
  z.object({ action: z.literal('cancel'), id: jobId }).strict(),
]);
export type JobInput = z.infer<typeof jobInputSchema>;

export class JobRefused extends Error {}

/** One change to the board, or a JobRefused saying why in words a member can act on. */
export function applyJob(
  jobs: readonly Job[],
  input: JobInput,
  actor: JobPerson & { staff?: boolean },
  now: number,
  newId: () => string,
): Job[] {
  const kept = jobs.filter(
    (job) => job.status === 'open' || job.status === 'taken' || now - job.updatedAt < FINISHED_KEPT_MS,
  );
  const who = { id: actor.id, name: actor.name };
  if (input.action === 'post') {
    const running = kept.filter((job) => job.poster.id === actor.id && ['open', 'taken'].includes(job.status));
    if (running.length >= OPEN_JOBS_PER_MEMBER) throw new JobRefused('You already have five jobs running.');
    let others = kept;
    if (others.length >= JOB_LIMIT) {
      const finished = others
        .filter((job) => job.status === 'done' || job.status === 'cancelled')
        .sort((a, b) => a.updatedAt - b.updatedAt)[0];
      if (!finished) throw new JobRefused('The jobs board is full.');
      others = others.filter((job) => job !== finished);
    }
    const { action: _action, ...fields } = input;
    return [{ ...fields, id: newId(), poster: who, worker: null, status: 'open', updatedAt: now }, ...others];
  }
  const job = kept.find((entry) => entry.id === input.id);
  if (!job) throw new JobRefused('That job no longer exists.');
  const poster = job.poster.id === actor.id;
  const worker = job.worker?.id === actor.id;
  let next: Job;
  if (input.action === 'take') {
    if (poster) throw new JobRefused('You cannot take your own job.');
    if (job.status !== 'open') throw new JobRefused('That job is not open.');
    next = { ...job, status: 'taken', worker: who, updatedAt: now };
  } else if (input.action === 'release') {
    if (job.status !== 'taken' || !(worker || poster)) throw new JobRefused('Only the poster or worker can do that.');
    next = { ...job, status: 'open', worker: null, updatedAt: now };
  } else if (input.action === 'done') {
    if (!poster) throw new JobRefused('Only the poster can mark a job done.');
    if (job.status !== 'taken') throw new JobRefused('Nobody has taken that job yet.');
    next = { ...job, status: 'done', updatedAt: now };
  } else {
    if (!poster && !actor.staff) throw new JobRefused('Only the poster or staff can cancel a job.');
    if (job.status === 'done' || job.status === 'cancelled') throw new JobRefused('That job is already finished.');
    next = { ...job, status: 'cancelled', updatedAt: now };
  }
  return kept.map((entry) => (entry === job ? next : entry));
}
