// Isolated browser fixture only. Production executes the Lua scripts against Redis.
const cases = new Map();
const values = (map) => [...map].flat();

export function resetModeration() {
  cases.clear();
}

export function moderationReply(operation, script, args) {
  if (operation.toUpperCase() !== 'EVAL' || args[1] !== 'arrakis:{moderation}:cases') return undefined;
  if (script.includes('moderation-cases-read')) return { value: values(cases) };
  if (script.includes('moderation-case-create')) {
    const [id, payload, limit] = args.slice(2);
    if (cases.size >= Number(limit)) return { value: 'full' };
    cases.set(id, payload);
    return { value: 'ok' };
  }
  if (script.includes('moderation-case-merge')) {
    // ARGV: target id, revision, JSON, retention, then source id/revision pairs (#106).
    const [id, expected, payload, , ...pairs] = args.slice(2);
    const checks = [[id, expected]];
    for (let index = 0; index < pairs.length; index += 2) checks.push([pairs[index], pairs[index + 1]]);
    for (const [caseId, revision] of checks) {
      const old = cases.get(caseId) ? JSON.parse(cases.get(caseId)) : null;
      if (!old) return { value: 'missing' };
      if (old.revision !== revision) return { value: 'conflict' };
      if (old.status !== 'open' && old.status !== 'assigned') return { value: 'closed' };
    }
    cases.set(id, payload);
    for (const [caseId] of checks.slice(1)) cases.delete(caseId);
    return { value: 'ok' };
  }
  if (!script.includes('moderation-case-mutate')) return undefined;
  const [id, expected, payload, action] = args.slice(2);
  const old = cases.get(id) ? JSON.parse(cases.get(id)) : null;
  if ((old?.revision ?? '') !== expected) return { value: 'conflict' };
  const required = { assign: 'open', unassign: 'assigned', decide: 'assigned', close: 'resolved' }[action];
  if (old && (action === 'evidence' ? old.status === 'closed' : old.status !== required)) return { value: 'closed' };
  cases.set(id, payload);
  return { value: 'ok' };
}
