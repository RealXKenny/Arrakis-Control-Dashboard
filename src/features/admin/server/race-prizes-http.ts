import '../../../lib/assert-server';
import { z } from 'zod';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { PRIZE_BOARDS, type PrizeBoard, type PrizeSettings } from '../../race-prizes/model';
import {
  prizeBoardsSchema,
  readPrizeSettings,
  savePrizeSettings,
  serverSettingPrizes,
} from '../../race-prizes/server/store';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const saveSchema = z
  .object({ revision: z.number().int().min(0), boards: prizeBoardsSchema, holidayBonus: z.boolean() })
  .strict();

function displayName(user: { id: string; username?: string; global_name?: string; guild_nickname?: string | null }) {
  return (user.guild_nickname || user.global_name || user.username || user.id).slice(0, 100);
}

const serverSettings = () =>
  Object.fromEntries(PRIZE_BOARDS.map((board) => [board, serverSettingPrizes(board)])) as Record<PrizeBoard, string[]>;

/** The saved prize amounts and, for boards without them, the server settings they fall back to. */
export async function getAdminRacePrizes() {
  await requireAdminPageApi('admin-prizes');
  return json({ ok: true, settings: await readPrizeSettings(), serverSettings: serverSettings() });
}

/** Saves new amounts after the step-up check; every change is audited and applies from each board's next week. */
export async function postAdminRacePrizes(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-prizes', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, saveSchema, 8 * 1024);
  const before = await readPrizeSettings();
  const settings = await savePrizeSettings({
    expectedRevision: input.revision,
    boards: input.boards as PrizeSettings['boards'],
    holidayBonus: input.holidayBonus,
    actor: { id: session.user.id, name: displayName(session.user) },
  });
  void recordAudit({
    event: 'admin.race_prizes_saved',
    outcome: 'success',
    actor: session.user.id,
    data: {
      revision: settings.revision,
      holidayBonus: settings.holidayBonus,
      changed: PRIZE_BOARDS.filter(
        (board) => JSON.stringify(before.boards[board] ?? null) !== JSON.stringify(settings.boards[board] ?? null),
      ),
      boards: settings.boards,
    },
  });
  return json({ ok: true, settings, serverSettings: serverSettings() });
}
