import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { CARD_SECTIONS, DEFAULT_SECTIONS, type CardSettings } from '../model';
import { deleteCard, newSlug, readOwnCard, saveCard, type CardRecord } from './store';

/** Re-check the linked character at most this often when the owner opens their settings. */
const CHARACTER_RECHECK_MS = 60 * 60_000;

async function budget(owner: string) {
  const limit = await checkRateLimit(`v2:player-card:${owner}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Player card changes are limited for a moment. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'PLAYER_CARD_LIMITED',
      true,
    );
}

/** The owner's linked character, read fresh through the Discord adapter. Never taken from the request. */
async function linkedCharacter(session: DashboardSession): Promise<CardRecord['character'] | null> {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `player-card-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  ).catch(() => null);
  const pawnId = linked?.pawnId == null ? '' : String(linked.pawnId);
  if (!linked?.linked || !linked.characterName || !/^\d{1,20}$/.test(pawnId)) return null;
  const controllerId = linked.controllerId == null ? '' : String(linked.controllerId);
  return {
    name: linked.characterName.slice(0, 200),
    pawnId,
    ...(/^\d{1,20}$/.test(controllerId) ? { controllerId } : {}),
  };
}

function settings(record: CardRecord | null): CardSettings {
  return record
    ? {
        enabled: true,
        slug: record.slug,
        sections: record.sections,
        character: record.character.name,
        updatedAt: record.updatedAt,
      }
    : { enabled: false, slug: null, sections: DEFAULT_SECTIONS, character: null, updatedAt: null };
}

export async function getPlayerCard() {
  const session = await requireApiSession();
  await budget(session.user.id);
  let record = await readOwnCard(session.user.id);
  // A renamed or relinked character shows on the card the next time its owner opens the setting.
  if (record && Date.now() - record.updatedAt > CHARACTER_RECHECK_MS) {
    const character = await linkedCharacter(session);
    if (
      character &&
      (character.name !== record.character.name ||
        character.pawnId !== record.character.pawnId ||
        character.controllerId !== record.character.controllerId)
    ) {
      record = { ...record, character, updatedAt: Date.now() };
      await saveCard(record);
    }
  }
  return json({ ok: true, card: settings(record) });
}

const sectionsSchema = z.object(Object.fromEntries(CARD_SECTIONS.map((section) => [section, z.boolean()]))).strict();
const inputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('enable'), sections: sectionsSchema.optional() }).strict(),
  z.object({ action: z.literal('sections'), sections: sectionsSchema }).strict(),
  z.object({ action: z.literal('new-link') }).strict(),
  z.object({ action: z.literal('disable') }).strict(),
]);

export async function putPlayerCard(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await budget(session.user.id);
  const input = await readJson(request, inputSchema, 1024);
  const owner = session.user.id;
  const current = await readOwnCard(owner);
  const now = Date.now();

  if (input.action === 'disable') {
    await deleteCard(owner);
    void recordAudit({ event: 'player_card.disable', outcome: 'success', actor: owner });
    return json({ ok: true, card: settings(null) });
  }

  if (input.action === 'enable') {
    const character = await linkedCharacter(session);
    if (!character)
      throw new AppError(
        'Link your character in Discord first, so the card knows whose stats to show.',
        409,
        'CHARACTER_NOT_LINKED',
        true,
      );
    const record: CardRecord = {
      owner,
      slug: current?.slug ?? newSlug(),
      sections: (input.sections as CardRecord['sections'] | undefined) ?? current?.sections ?? DEFAULT_SECTIONS,
      character,
      createdAt: current?.createdAt ?? now,
      updatedAt: now,
    };
    await saveCard(record);
    void recordAudit({ event: 'player_card.enable', outcome: 'success', actor: owner });
    return json({ ok: true, card: settings(record) });
  }

  if (!current) throw new AppError('Turn your player card on first.', 409, 'CARD_OFF', true);
  if (input.action === 'sections') {
    const record = { ...current, sections: input.sections as CardRecord['sections'], updatedAt: now };
    await saveCard(record);
    return json({ ok: true, card: settings(record) });
  }
  // A new link: the old one stops working at once.
  const record = { ...current, slug: newSlug(), updatedAt: now };
  await saveCard(record, current.slug);
  void recordAudit({ event: 'player_card.new_link', outcome: 'success', actor: owner });
  return json({ ok: true, card: settings(record) });
}
