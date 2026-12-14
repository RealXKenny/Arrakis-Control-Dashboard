import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { recordAudit } from '../../../lib/security/audit';
import { readBotHeartbeat } from '../../server-status/server/bot-heartbeat';
import { BOT_MODULE_IDS, type BotControlView } from '../../bot/control';
import { readBotControlReport, readBotSwitches, setBotModulePaused } from '../../bot/server/control-store';
import { requireAdminApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const switchSchema = z
  .object({
    module: z.enum(BOT_MODULE_IDS as [(typeof BOT_MODULE_IDS)[number], ...(typeof BOT_MODULE_IDS)[number][]]),
    paused: z.boolean(),
    revision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  })
  .strict();

async function view(): Promise<BotControlView> {
  const [switches, report, heartbeat] = await Promise.all([
    readBotSwitches(),
    readBotControlReport(),
    readBotHeartbeat().catch(() => null),
  ]);
  return { switches, report, heartbeat, checkedAt: Date.now() };
}

/** The portal's Bot page: the bot's last check-in, its module report and the switches staff set. */
export async function getAdminBot() {
  await requireAdminApi();
  return json(await view());
}

/** Pause or resume one bot module. Administrators only, after the step-up check; every change is audited. */
export async function postAdminBot(request: Request) {
  const { session, sessionId } = await requireAdminApi(request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, switchSchema);
  try {
    await setBotModulePaused({
      module: input.module,
      paused: input.paused,
      expectedRevision: input.revision,
      actor: session.user.id,
    });
  } catch (error) {
    void recordAudit({
      event: 'admin.bot_module',
      outcome: 'failure',
      actor: session.user.id,
      data: { module: input.module, paused: input.paused },
    });
    throw error;
  }
  void recordAudit({
    event: 'admin.bot_module',
    outcome: 'success',
    actor: session.user.id,
    data: { module: input.module, paused: input.paused },
  });
  return json(await view());
}
