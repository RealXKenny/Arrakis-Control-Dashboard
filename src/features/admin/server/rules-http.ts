import '../../../lib/assert-server';
import { z } from 'zod';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { readBotGuild, queueBotAction } from '../../bot/server/control-store';
import { ruleBookContentSchema, RULE_BOOK_LIMITS, type RuleBookContent } from '../../rule-book/model';
import { readRuleBook, readRuleBookHistory, saveRuleBook } from '../../rule-book/server/store';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

/** The bot's label for its rules post in the panel directory it reports (`panelRefresh.ts`). */
export const RULES_PANEL_LABEL = 'rules panel';

const saveSchema = z
  .object({
    action: z.literal('save'),
    revision: z.number().int().min(0),
    content: ruleBookContentSchema,
    notice: z
      .object({
        summary: z
          .string()
          .trim()
          .min(1)
          .max(RULE_BOOK_LIMITS.noticeSummary)
          .refine((value) => !/[\u0000-\u001f\u007f]/.test(value), 'Use one line.'),
      })
      .strict()
      .nullable(),
  })
  .strict();

function displayName(user: { id: string; username?: string; global_name?: string; guild_nickname?: string | null }) {
  return (user.guild_nickname || user.global_name || user.username || user.id).slice(0, 100);
}

/**
 * Asks the bot to rebuild its rules post now instead of at its next five-minute check. Only when the bot reported a
 * rules post; a full job queue or an unreachable store just leaves it to the next check.
 */
async function refreshRulesPost(actor: string): Promise<boolean> {
  try {
    const guild = await readBotGuild();
    if (!guild?.panels.includes(RULES_PANEL_LABEL)) return false;
    await queueBotAction({
      type: 'refresh-panel',
      params: { label: RULES_PANEL_LABEL },
      summary: RULES_PANEL_LABEL,
      actor,
    });
    return true;
  } catch {
    return false;
  }
}

/** The rule book being edited and its saved versions, newest first. */
export async function getAdminRules() {
  await requireAdminPageApi('admin-rules');
  const [book, history] = await Promise.all([readRuleBook(), readRuleBookHistory()]);
  return json({ ok: true, book, history });
}

/** Saves a new version after the step-up check; the bot's rules post follows, with a notice when asked for. */
export async function postAdminRules(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-rules', request, 20);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, saveSchema, 128 * 1024);
  const { book, version } = await saveRuleBook({
    content: input.content as RuleBookContent,
    expectedRevision: input.revision,
    actor: { id: session.user.id, name: displayName(session.user) },
    notice: input.notice,
  });
  void recordAudit({
    event: 'admin.rule_book_saved',
    outcome: 'success',
    actor: session.user.id,
    data: { revision: book.revision, notice: input.notice !== null, changes: version.changes.length },
  });
  const refreshQueued = await refreshRulesPost(session.user.id);
  return json({ ok: true, book, history: await readRuleBookHistory(), refreshQueued });
}
