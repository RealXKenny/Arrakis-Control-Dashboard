import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import {
  botControlReportSchema,
  finishBotActions,
  handOutBotActions,
  readBotSettings,
  readBotSwitches,
  saveBotControlReport,
} from './control-store';
import { refuseBotRequest } from './auth';

/**
 * The bot's control check (every 15 seconds, from each shard): it reports which modules it has set up and which are
 * running, plus the outcome of jobs it finished, and gets back the modules staff paused on the portal's Bot page, the
 * channel and role overrides, and (only for the shard that sets `takesActions`) new jobs. The bot keeps its last
 * answer when this fails, so a dashboard outage never changes what runs. No member or message data.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:control', limit: 60 });
  if (refused) return refused;
  const input = botControlReportSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid control report.' }, { status: 400 });
  try {
    // Outcomes first, so a job the bot just finished is never shown as waiting.
    await finishBotActions(input.data.results ?? []);
    const [switches, settings] = await Promise.all([
      readBotSwitches(),
      readBotSettings(),
      saveBotControlReport(input.data),
    ]);
    const actions = input.data.takesActions ? await handOutBotActions() : [];
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      revision: switches.revision,
      updatedAt: switches.updatedAt === null ? null : new Date(switches.updatedAt).toISOString(),
      paused: switches.paused,
      settings: { revision: settings.revision, values: settings.values },
      actions,
    });
  } catch {
    return NextResponse.json(
      { error: 'Bot control storage is unavailable.', code: 'CONTROL_UNAVAILABLE' },
      { status: 503 },
    );
  }
}
