import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import { requireStepUp } from '../../admin/server/step-up';
import { requireStaffApi, type StaffAccess } from '../../staff/server/access';
import { REDIS_PATTERN, type PostgresRequest } from '../model';
import { csvFileName, postgresRowsCsv, redisValueCsv } from '../csv';
import {
  markWatching,
  postgresBotState,
  postgresRequestSchema,
  queuePostgresRequest,
  readPostgresRequest,
} from './postgres-queue';
import { readRedisValue, redisOverview, scanRedisKeys } from './redis-browser';

/**
 * `/api/v2/staff/database/*`: the owner database viewer. Owners only, read-only. Listing keys and tables needs only
 * the owner tier; opening a value or a page of rows also needs the admin step-up (an authenticator code, or a sign-in
 * within 15 minutes) and is written to the audit log with the key or table name, never the data. `format=csv` downloads
 * the value or the page of rows on screen as a CSV file, with the same step-up and its own audit event; hidden values
 * stay `[hidden]` in the file.
 */

function audit(access: StaffAccess, event: string, data: Record<string, unknown>) {
  void recordAudit({ event, outcome: 'success', actor: access.session.user.id, data });
}

/** A CSV download: never cached, always saved as a file. */
function csv(body: string, name: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${csvFileName(name)}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

const wantsCsv = (params: URLSearchParams) => params.get('format') === 'csv';

const cursor = z.string().regex(/^\d{1,6}(?::\d{1,20})?$|^\d{1,20}$/);
const key = z.string().min(1).max(1_024);

export async function getRedisDatabase(request: Request) {
  const access = await requireStaffApi('owner', undefined, 120);
  const params = new URL(request.url).searchParams;
  if (params.has('key')) {
    await requireStepUp(access.session, access.sessionId);
    const name = key.safeParse(params.get('key'));
    if (!name.success) throw new AppError('That key name is not valid.', 400, 'INVALID_KEY', true);
    const view = await readRedisValue(name.data);
    if (wantsCsv(params)) {
      audit(access, 'owner.database_redis_csv', { key: name.data.slice(0, 200) });
      return csv(redisValueCsv(view), name.data);
    }
    audit(access, 'owner.database_redis_key', { key: name.data.slice(0, 200) });
    return json(view);
  }
  if (params.has('pattern')) {
    const pattern = z
      .string()
      .regex(REDIS_PATTERN)
      .safeParse(params.get('pattern') || '*');
    const from = cursor.safeParse(params.get('cursor') || '0');
    if (!pattern.success || !from.success)
      throw new AppError('Use a key pattern such as arrakis:{staff}:*', 400, 'INVALID_PATTERN', true);
    return json(await scanRedisKeys(pattern.data, from.data));
  }
  return json(await redisOverview());
}

export async function getPostgresDatabase(request: Request) {
  const access = await requireStaffApi('owner', undefined, 120);
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  if (id !== null) {
    // A download needs the same step-up as showing the rows did, checked again now.
    if (wantsCsv(params)) await requireStepUp(access.session, access.sessionId);
    const parsed = z.string().uuid().safeParse(id);
    const state = parsed.success ? await readPostgresRequest(parsed.data, access.session.user.id) : null;
    if (!state) throw new AppError('That request has expired. Ask again.', 404, 'NOT_FOUND', true);
    if (wantsCsv(params)) {
      const result = state.result;
      if (state.status !== 'done' || result?.kind !== 'rows')
        throw new AppError('Show the rows first, then download them.', 409, 'NO_ROWS', true);
      const table = `${result.schema}.${result.table}`;
      audit(access, 'owner.database_postgres_csv', { table, rows: result.rows.length, offset: result.offset });
      return csv(postgresRowsCsv(result), `${table}-rows-${result.offset + 1}-${result.offset + result.rows.length}`);
    }
    return json({ request: state, bot: await postgresBotState() });
  }
  await markWatching();
  return json({ bot: await postgresBotState() });
}

const postgresAsk = z.object({ request: postgresRequestSchema }).strict();

export async function postPostgresDatabase(request: Request) {
  const access = await requireStaffApi('owner', request, 60);
  const input = (await readJson(request, postgresAsk, 2_048)) as { request: PostgresRequest };
  if (input.request.kind === 'rows') {
    await requireStepUp(access.session, access.sessionId);
    audit(access, 'owner.database_postgres_rows', {
      table: `${input.request.schema}.${input.request.table}`,
      filtered: input.request.filter !== null,
    });
  }
  const id = await queuePostgresRequest(access.session.user.id, input.request);
  return json({ id, bot: await postgresBotState() }, 202);
}
