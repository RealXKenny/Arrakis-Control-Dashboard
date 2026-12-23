import { z } from 'zod';
import { noticeboardGuildId } from './noticeboard';

/** Guild dues (roadmap d245). The leader records who paid; the dashboard moves no Solari. */
export const DUES_MEMBER_LIMIT = 100;
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const name = z.string().trim().min(1).max(60);

export const duesSchema = z.object({
  guildId: noticeboardGuildId,
  revision: z.uuid().nullable(),
  amount: z.string().max(60),
  members: z.array(z.object({ name, paid: z.array(month).max(12) })).max(DUES_MEMBER_LIMIT),
});
export type Dues = z.infer<typeof duesSchema>;
export const emptyDues = (guildId: string): Dues => ({ guildId, revision: null, amount: '', members: [] });

const revision = z.uuid().nullable();
export const duesInputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('amount'), revision, amount: z.string().trim().max(60) }).strict(),
  z.object({ action: z.literal('add'), revision, name }).strict(),
  z.object({ action: z.literal('remove'), revision, name }).strict(),
  z.object({ action: z.literal('paid'), revision, name, month, paid: z.boolean() }).strict(),
]);
export type DuesInput = z.infer<typeof duesInputSchema>;

/** The next record, or null when the change no longer fits it. */
export function applyDues(dues: Dues, input: DuesInput): Dues | null {
  if (input.action === 'amount') return { ...dues, amount: input.amount };
  const found = dues.members.some((member) => member.name === input.name);
  if (input.action === 'add') {
    if (found || dues.members.length >= DUES_MEMBER_LIMIT) return null;
    const members = [...dues.members, { name: input.name, paid: [] }];
    return { ...dues, members: members.sort((a, b) => a.name.localeCompare(b.name)) };
  }
  if (!found) return null;
  if (input.action === 'remove')
    return { ...dues, members: dues.members.filter((member) => member.name !== input.name) };
  return {
    ...dues,
    members: dues.members.map((member) => {
      if (member.name !== input.name) return member;
      const others = member.paid.filter((entry) => entry !== input.month);
      return { ...member, paid: (input.paid ? [...others, input.month] : others).sort().slice(-12) };
    }),
  };
}
