// Browser-only model of the single-key scripts; the integration suite runs the real Lua against Redis.
const boards = new Map();
export function noticeboardReply(operation, script, args) {
  if (operation.toUpperCase() !== 'EVAL') return undefined;
  const key = args[1];
  if (script.includes('-- guild-noticeboard-read')) return { value: boards.get(key) ?? '' };
  // Jobs board: one key with a revision, like the noticeboard.
  if (script.includes('-- jobs-read')) return { value: boards.get(key) ?? '' };
  if (script.includes('-- jobs-save')) {
    const current = boards.get(key);
    if ((current ? JSON.parse(current).revision : '') !== args[2]) return { value: 'conflict' };
    boards.set(key, args[3]);
    return { value: 'ok' };
  }
  // Checklists: read only, so the guild page and export have an empty board.
  if (script.includes('-- guild-checklists-read')) return { value: '' };
  if (script.includes('-- guild-dues-read')) return { value: '' };
  if (!script.includes('-- guild-noticeboard-save')) return undefined;
  const old = boards.get(key);
  if ((old ? JSON.parse(old).revision : '') !== args[2]) return { value: 'conflict' };
  boards.set(key, args[3]);
  return { value: 'ok' };
}
