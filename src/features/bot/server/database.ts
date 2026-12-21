import '../../../lib/assert-server';
import { z } from 'zod';
import { NextResponse } from '../../../server/pages-api';
import { exchangeWithBot, postgresResultSchema, type BotDatabaseAnswer } from '../../database/server/postgres-queue';
import { refuseBotRequest } from './auth';

/**
 * The owner database viewer's PostgreSQL hand-over (`features/database/`). One shard of the bot pulls this every 15 s
 * (every 2 s while an owner has the PostgreSQL tab open, as `pollMs` says), posting the answers to the requests it
 * took last time and taking up to three new ones. The bot runs each one read-only against its own database; the
 * dashboard never connects to PostgreSQL and never calls the bot.
 */
const answerSchema = z.union([
  z.object({ id: z.string().uuid(), ok: z.literal(true), result: postgresResultSchema }).strict(),
  z.object({ id: z.string().uuid(), ok: z.literal(false), error: z.string().trim().min(1).max(300) }).strict(),
]);

export const botDatabaseExchangeSchema = z
  .object({
    version: z
      .string()
      .trim()
      .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.-]{1,32})?$/),
    answers: z.array(answerSchema).max(5),
  })
  .strict();

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:database', limit: 90 });
  if (refused) return refused;
  const input = botDatabaseExchangeSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid database exchange.' }, { status: 400 });
  try {
    const { pollMs, requests } = await exchangeWithBot(input.data.answers as BotDatabaseAnswer[]);
    return NextResponse.json({ ok: true, apiVersion: '1', pollMs, requests });
  } catch {
    return NextResponse.json(
      { error: 'Database viewer storage is unavailable.', code: 'DATABASE_UNAVAILABLE' },
      { status: 503 },
    );
  }
}
