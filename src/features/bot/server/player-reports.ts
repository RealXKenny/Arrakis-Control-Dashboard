import '../../../lib/assert-server';
import { z } from 'zod';
import { recordAudit } from '../../../lib/security/audit';
import { getRedisClient } from '../../../lib/redis/client';
import { staffKeys } from '../../../lib/redis/keys';
import { NextResponse } from '../../../server/pages-api';
import { PLAYER_REPORT_OUTCOMES } from '../../staff/model';
import { refuseBotRequest } from './auth';

const snowflake = z.string().regex(/^\d{15,25}$/);
const iso = z.iso.datetime({ offset: true });
const MARKER_TTL_SECONDS = 365 * 86_400;

export const playerReportSchema = z
  .object({
    id: z.string().regex(/^ticket-\d{1,15}$/),
    ticketId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    reporterId: snowflake,
    reportedName: z.string().trim().min(1).max(100),
    reportedUserId: snowflake.nullable(),
    outcome: z.enum(PLAYER_REPORT_OUTCOMES),
    moderatorId: snowflake,
    moderatorName: z.string().trim().max(100).nullable(),
    note: z.string().max(500).nullable(),
    openedAt: iso,
    resolvedAt: iso,
  })
  .strip();

const globals = globalThis as typeof globalThis & { arrakisPlayerReports?: Set<string> };
const seen = (globals.arrakisPlayerReports ??= new Set());

/** True the first time a report id is seen (kept a year in Redis, or in memory without Redis). */
async function firstTime(reportId: string): Promise<boolean> {
  const redis = getRedisClient();
  if (!redis) {
    if (seen.has(reportId)) return false;
    seen.add(reportId);
    return true;
  }
  return (await redis.set(staffKeys.playerReport(reportId), Date.now(), { nx: true, ex: MARKER_TTL_SECONDS })) === 'OK';
}

/**
 * A player report reviewed by staff in Discord (bot 2.0.28, `POST /api/v1/bot/player-reports`). It becomes one
 * `moderation.player_report` audit event, which also shows on the reported member's history when the report named a
 * Discord member. Only the verdict, the people involved and the staff note arrive; never the report text or evidence.
 * Each report id is recorded once, so the bot can safely repeat a send whose answer it lost.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:player-reports', limit: 30 });
  if (refused) return refused;
  const input = playerReportSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid player report.' }, { status: 400 });
  const report = input.data;
  try {
    if (!(await firstTime(report.id))) return NextResponse.json({ ok: true, apiVersion: '1', recorded: false });
    await recordAudit({
      event: 'moderation.player_report',
      outcome: 'success',
      actor: report.moderatorId,
      data: {
        source: 'discord',
        reportId: report.id,
        ticketId: report.ticketId,
        verdict: report.outcome,
        reported: report.reportedName,
        ...(report.reportedUserId ? { target: report.reportedUserId } : {}),
        reporter: report.reporterId,
        ...(report.moderatorName ? { moderatorName: report.moderatorName } : {}),
        ...(report.note ? { note: report.note } : {}),
        openedAt: report.openedAt,
        resolvedAt: report.resolvedAt,
      },
    });
    return NextResponse.json({ ok: true, apiVersion: '1', recorded: true });
  } catch {
    return NextResponse.json({ error: 'Player report storage is unavailable.' }, { status: 503 });
  }
}
