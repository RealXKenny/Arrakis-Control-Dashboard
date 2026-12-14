import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { importBaseBackup, limitImports } from '../../base-backups/server/http';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Base backup import from Discord (`POST /api/v1/bot/base-backups`): the bot's base import panel. The bot names the
 * member who used the panel and passes the base download or base backup they uploaded; the dashboard converts it
 * exactly as the website's Base Backups page does and sends it to that member's own linked character (fresh Discord
 * adapter link check). The same per-member limits apply on both sides: five attempts a minute, three imports per UTC
 * day, and a reused request id answers with the earlier result instead of importing twice.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const schema = z
  .object({
    userId: z.string().regex(SNOWFLAKE),
    guildId: z.string().regex(SNOWFLAKE),
    username: z.string().max(100).default(''),
    roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
    requestId: z.string().uuid(),
    file: z.record(z.string(), z.unknown()),
  })
  .strict();

/** The website accepts the same 64 MiB: a big base download, or a real base backup of a large base with full storage. */
const MAX_BODY_BYTES = 64 * 1024 * 1024;

/**
 * The route turns Next's body parser off so an upload is only read after the bot's token passed; the stream is
 * counted, never trusted to its Content-Length. Returns TOO_LARGE past 64 MiB and undefined when it is not JSON.
 */
const TOO_LARGE = Symbol('too large');
async function readBody(req: { body?: unknown; headers: Record<string, unknown> } & AsyncIterable<unknown>) {
  if (req.body !== undefined) return req.body;
  const type = String(req.headers['content-type'] ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (type !== 'application/json') return undefined;
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES) return TOO_LARGE;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string);
    size += bytes.byteLength;
    if (size > MAX_BODY_BYTES) return TOO_LARGE;
    chunks.push(bytes);
  }
  try {
    return JSON.parse(Buffer.concat(chunks, size).toString('utf8')) as unknown;
  } catch {
    return undefined;
  }
}

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function pageUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/base-backups', appUrl).toString() : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:base-backups', limit: 60 });
  if (refused) return refused;
  const body = await readBody(req);
  if (body === TOO_LARGE)
    return answer({ status: 'refused', code: 'PAYLOAD_TOO_LARGE', error: 'The file is larger than 64 MiB.' }, 413);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid base backup import request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'Base backup imports are only open on the community server.' },
      403,
    );
  try {
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    await limitImports(input.userId);
    const outcome = await importBaseBackup(
      {
        userId: input.userId,
        guildId,
        username: input.username,
        roleIds: input.roles,
        source: 'discord',
      },
      input.requestId,
      input.file,
    );
    return answer({
      status: 'ok',
      record: { status: outcome.record.status, name: outcome.record.name, message: outcome.record.message },
      warnings: outcome.warnings,
      stats: outcome.stats,
      url: pageUrl(),
    });
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500) {
      const missing = (error as AppError & { missing?: unknown }).missing;
      return answer(
        { status: 'refused', code: error.code, error: error.message, ...(missing ? { missing } : {}) },
        error.statusCode,
      );
    }
    if (error instanceof AppError && error.expose)
      return answer({ status: 'unavailable', code: error.code, error: error.message }, 503);
    return answer({ status: 'unavailable', error: 'Base backup imports are temporarily unavailable.' }, 503);
  }
}
