import { z } from 'zod';
import { noticeboardGuildId } from './noticeboard';

export const CHECKLIST_LIMIT = 10;
export const CHECKLIST_ITEM_LIMIT = 30;

const revision = z.uuid().nullable();
const title = z.string().trim().min(1).max(100);
const itemText = z.string().trim().min(1).max(200);

export const checklistItemSchema = z.object({
  id: z.uuid(),
  text: itemText,
  /** The member who ticked it, or null while it is still open. */
  doneBy: z.string().min(1).max(200).nullable(),
});
export const checklistSchema = z.object({
  id: z.uuid(),
  title,
  items: z.array(checklistItemSchema).max(CHECKLIST_ITEM_LIMIT),
});
export const checklistBoardSchema = z.object({
  guildId: noticeboardGuildId,
  revision,
  lists: z.array(checklistSchema).max(CHECKLIST_LIMIT),
});
export const checklistViewSchema = z.object({ board: checklistBoardSchema, canEdit: z.boolean() });
export const checklistInputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('add-list'), revision, title }).strict(),
  z.object({ action: z.literal('delete-list'), revision, listId: z.uuid() }).strict(),
  z.object({ action: z.literal('add-item'), revision, listId: z.uuid(), text: itemText }).strict(),
  z.object({ action: z.literal('delete-item'), revision, listId: z.uuid(), itemId: z.uuid() }).strict(),
  z.object({ action: z.literal('tick'), revision, listId: z.uuid(), itemId: z.uuid(), done: z.boolean() }).strict(),
]);

export type Checklist = z.infer<typeof checklistSchema>;
export type ChecklistBoard = z.infer<typeof checklistBoardSchema>;
export type ChecklistView = z.infer<typeof checklistViewSchema>;
export type ChecklistInput = z.infer<typeof checklistInputSchema>;

export function emptyChecklists(guildId: string): ChecklistBoard {
  return { guildId: noticeboardGuildId.parse(guildId), revision: null, lists: [] };
}

/** The lists after one change, or null when the list or item it names is gone. Pure, so both sides can rely on it. */
export function applyChecklistChange(
  lists: Checklist[],
  change: ChecklistInput,
  member: string,
  newId: () => string,
): Checklist[] | null {
  if (change.action === 'add-list') return [...lists, { id: newId(), title: change.title, items: [] }];
  const list = lists.find((entry) => entry.id === change.listId);
  if (!list) return null;
  if (change.action === 'delete-list') return lists.filter((entry) => entry !== list);
  let items = list.items;
  if (change.action === 'add-item') items = [...items, { id: newId(), text: change.text, doneBy: null }];
  else {
    if (!items.some((item) => item.id === change.itemId)) return null;
    items =
      change.action === 'delete-item'
        ? items.filter((item) => item.id !== change.itemId)
        : items.map((item) => (item.id === change.itemId ? { ...item, doneBy: change.done ? member : null } : item));
  }
  return lists.map((entry) => (entry === list ? { ...list, items } : entry));
}
