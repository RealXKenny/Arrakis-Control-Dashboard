import '../../../lib/assert-server';
import { randomBytes, randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { applyJob, jobBoardSchema, JobRefused, type JobBoard, type JobInput, type JobPerson } from '../model';

export const JOBS_KEY = 'arrakis:jobs:board';
const READ = `
-- jobs-read
return redis.call('GET', KEYS[1]) or ''
`;
const SAVE = `
-- jobs-save
local old = redis.call('GET', KEYS[1])
if old then
  local ok, board = pcall(cjson.decode, old)
  if not ok or board.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;
function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The jobs board is unavailable.', 503, 'JOBS_UNAVAILABLE', true);
  return redis;
}

export async function readJobs(): Promise<JobBoard> {
  const raw = await storage().eval(READ, [JOBS_KEY], []);
  if (raw === '') return { revision: '', jobs: [] };
  return jobBoardSchema.parse(JSON.parse(String(raw)));
}

/** Applies one change against fresh state; a lost race is retried, so two members never overwrite each other. */
export async function changeJobs(input: JobInput, actor: JobPerson & { staff?: boolean }): Promise<JobBoard> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await readJobs();
    let jobs;
    try {
      jobs = applyJob(current.jobs, input, actor, Date.now(), () => randomBytes(4).toString('hex'));
    } catch (error) {
      if (error instanceof JobRefused) throw new AppError(error.message, 409, 'JOB_REFUSED', true);
      throw error;
    }
    const next = jobBoardSchema.parse({ revision: randomUUID(), jobs });
    const result = await storage().eval(SAVE, [JOBS_KEY], [current.revision, JSON.stringify(next)]);
    if (result === 'ok') return next;
  }
  throw new AppError('The jobs board is busy. Try again.', 409, 'JOBS_BUSY', true);
}
