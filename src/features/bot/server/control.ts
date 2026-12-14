import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { botControlReportSchema, readBotSwitches, saveBotControlReport } from './control-store';
import { refuseBotRequest } from './auth';

/**
 * The bot's control check (every 15 seconds, from each shard): it reports which modules it has set up and which are
 * running, and gets back the modules staff paused on the portal's Bot page. The bot keeps its last answer when this
 * fails, so a dashboard outage never changes what runs. Module ids only; no guild, channel, member or message data.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:control', limit: 60 });
  if (refused) return refused;
  const input = botControlReportSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid control report.' }, { status: 400 });
  try {
    const [switches] = await Promise.all([readBotSwitches(), saveBotControlReport(input.data)]);
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      revision: switches.revision,
      updatedAt: switches.updatedAt === null ? null : new Date(switches.updatedAt).toISOString(),
      paused: switches.paused,
    });
  } catch {
    return NextResponse.json(
      { error: 'Bot control storage is unavailable.', code: 'CONTROL_UNAVAILABLE' },
      { status: 503 },
    );
  }
}
