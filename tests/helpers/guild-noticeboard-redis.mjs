// Browser-only model of the single-key scripts; the integration suite runs the real Lua against Redis.
const boards = new Map();
export function noticeboardReply(operation, script, args) {
  if (operation.toUpperCase() !== 'EVAL') return undefined;
  const key = args[1];
  if (script.includes('-- guild-noticeboard-read')) return { value: boards.get(key) ?? '' };
  // Jobs, the community board and the shared lists: one key with a revision each, like the noticeboard.
  if (['-- jobs-read', '-- community-board-read', '-- clubs-read'].some((name) => script.includes(name)))
    return { value: boards.get(key) ?? '' };
  if (['-- jobs-save', '-- community-board-save', '-- clubs-save'].some((name) => script.includes(name))) {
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
