import '../../lib/assert-server';
import { readPersonalTasks } from '../tasks/server/store';
import { listCommunityEvents } from '../events/server/store';
import { readJobs } from '../jobs/server/store';
import { runTool } from '../clubs/server/store';
import { loansTool } from '../clubs/loans';
import { buildWeek, type Week } from './model';

const optional = <T>(load: () => Promise<T>) => load().catch(() => null);

/** Reads only the signed-in member's own things, plus the published events everyone sees. */
export async function readWeek(user: { id: string; username?: string }, now = Date.now()): Promise<Week> {
  const actor = { id: user.id, name: user.username ?? 'Member', staff: false };
  const [tasks, events, jobs, loans] = await Promise.all([
    optional(async () => (await readPersonalTasks(user.id)).tasks),
    optional(() => listCommunityEvents()),
    optional(async () =>
      (await readJobs()).jobs.map((job) => ({
        ...job,
        mine: job.worker?.id === user.id || job.poster.id === user.id,
      })),
    ),
    optional(async () => {
      const { data } = await runTool('loans', { action: 'list' }, actor);
      const state = loansTool.state.parse(data);
      return state.loans
        .filter((loan) => loan.lender.id === user.id || loan.borrower.id === user.id)
        .map((loan) => ({
          other: loan.lender.id === user.id ? loan.borrower.name : loan.lender.name,
          owed: loan.amount - loan.repaid,
          due: loan.due ?? null,
          status: loan.status,
        }));
    }),
  ]);
  return buildWeek({ tasks, events, jobs, loans }, now);
}
