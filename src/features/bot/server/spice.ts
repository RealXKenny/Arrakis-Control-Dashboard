import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readWorld } from '../../portal/server/world';
import { refuseBotRequest } from './auth';

/**
 * Active Deep Desert spice fields for the bot's rich-field pings: each field's id, sector and size only, from the
 * same 30-second shared world reading the portal uses. `spice` is null when the Console reports no active fields
 * (it does not tell "none" from "unsupported").
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:spice', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const world = await readWorld('DeepDesert');
  // Dev note: the spice must flow, but only the spice.
  const spice = world.spice
    ? { count: world.spice.count, sectors: world.spice.sectors, fields: world.spice.fields ?? [] }
    : null;
  return NextResponse.json({ ok: true, apiVersion: '1', observedAt: world.observedAt, map: 'DeepDesert', spice });
}
