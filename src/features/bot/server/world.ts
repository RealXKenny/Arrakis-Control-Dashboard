import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readWorld } from '../../portal/server/world';
import { refuseBotRequest } from './auth';

/** A service credential grants only this guild-wide read, never browser sessions or player impersonation. */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:world', limit: 60 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].some((key) => key !== 'map') || url.searchParams.getAll('map').length > 1)
    return NextResponse.json({ error: 'Only one map parameter is supported.' }, { status: 400 });
  const map = url.searchParams.get('map') ?? 'HaggaBasin';
  return NextResponse.json({ ok: true, apiVersion: '1', data: await readWorld(map) });
}
