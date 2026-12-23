import { describe, expect, it } from 'vitest';
import { applyJob, JobRefused, type Job } from '../../src/features/jobs/model';

const ann = { id: '100000000000000001', name: 'Ann' };
const bo = { id: '100000000000000002', name: 'Bo' };
let next = 0;
const id = () => `job${String(next++).padStart(5, '0')}`;
const post = (jobs: Job[], actor = ann, now = 1) =>
  applyJob(jobs, { action: 'post', kind: 'order', title: 'Ornithopter wing', details: '', reward: '' }, actor, now, id);

describe('jobs board', () => {
  it('runs a job from posting to done, by the right people only', () => {
    let jobs = post([]);
    const job = jobs[0]!.id;
    expect(() => applyJob(jobs, { action: 'take', id: job }, ann, 2, id)).toThrow(JobRefused);
    jobs = applyJob(jobs, { action: 'take', id: job }, bo, 2, id);
    expect(jobs[0]).toMatchObject({ status: 'taken', worker: { name: 'Bo' } });
    expect(() => applyJob(jobs, { action: 'done', id: job }, bo, 3, id)).toThrow('Only the poster');
    jobs = applyJob(jobs, { action: 'done', id: job }, ann, 3, id);
    expect(jobs[0]!.status).toBe('done');
    expect(() => applyJob(jobs, { action: 'cancel', id: job }, ann, 4, id)).toThrow('already finished');
  });

  it('lets a worker release a job and staff cancel it', () => {
    let jobs = post([]);
    const job = jobs[0]!.id;
    jobs = applyJob(jobs, { action: 'take', id: job }, bo, 2, id);
    jobs = applyJob(jobs, { action: 'release', id: job }, bo, 3, id);
    expect(jobs[0]).toMatchObject({ status: 'open', worker: null });
    expect(() => applyJob(jobs, { action: 'cancel', id: job }, bo, 4, id)).toThrow(JobRefused);
    expect(applyJob(jobs, { action: 'cancel', id: job }, { ...bo, staff: true }, 4, id)[0]!.status).toBe('cancelled');
  });

  it('keeps five running jobs per member and drops old finished ones', () => {
    let jobs: Job[] = [];
    for (let index = 0; index < 5; index++) jobs = post(jobs);
    expect(() => post(jobs)).toThrow('five jobs');
    jobs = applyJob(jobs, { action: 'cancel', id: jobs[0]!.id }, ann, 2, id);
    const later = 2 + 31 * 24 * 60 * 60_000;
    expect(post(jobs, ann, later).filter((job) => job.status === 'cancelled')).toHaveLength(0);
  });
});
