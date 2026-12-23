import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { AppError } from '../../../lib/errors';
import { isAdministrator } from '../../admin/server/authorization';
import { isToolName, runTool } from './store';

type Context = { params: Promise<{ tool: string }> };

async function context(ctx: Context, action: 'read' | 'write') {
  const session = await requireApiSession();
  const { tool } = await ctx.params;
  if (!isToolName(tool) || tool === 'ratings') throw new AppError('Not found.', 404, 'CLUBS_NOT_FOUND', true);
  const limit = await checkRateLimit(`clubs:${action}:${session.user.id}`, {
    limit: action === 'read' ? 60 : 30,
    windowMs: 60_000,
  });
  if (!limit.allowed) throw new AppError('Too many requests. Try again shortly.', 429, 'CLUBS_LIMITED', true);
  const staff = await isAdministrator(session).catch(() => false);
  return { tool, actor: { id: session.user.id, name: session.user.username, staff } };
}

const listAction = { builds: 'list', clips: 'top', loans: 'list', tournaments: 'list' } as const;

export async function getClub(_request: Request, ctx: Context) {
  const { tool, actor } = await context(ctx, 'read');
  const result = await runTool(tool, { action: listAction[tool as keyof typeof listAction] }, actor);
  return json({ ok: true, data: result.tool.view(result.data, actor) });
}

export async function postClub(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const { tool, actor } = await context(ctx, 'write');
  const bytes = await readBoundedBody(request, 8_192);
  let raw: unknown;
  try {
    raw = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    raw = null;
  }
  const result = await runTool(tool, raw, actor);
  return json({ ok: true, data: result.tool.view(result.data, actor) });
}
