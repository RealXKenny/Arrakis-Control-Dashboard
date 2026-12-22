import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { marketReport, type MarketReport } from '../../market/server/daily-report';
import { refuseBotRequest } from './auth';

/** The last day's biggest market moves for the bot's daily report (`GET /api/v1/bot/market-report`, #124). */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:market-report', limit: 30 });
  if (refused) return refused;
  if ([...new URL(req.url, 'http://local').searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This report takes no parameters.' }, { status: 400 });
  let report: MarketReport;
  try {
    report = await marketReport();
  } catch {
    return NextResponse.json({ ok: false, apiVersion: '1', status: 'unavailable' }, { status: 503 });
  }
  const appUrl = getServerEnv().APP_URL;
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    ...report,
    url: appUrl ? new URL('/market', appUrl).toString() : null,
  });
}
