// Isolated browser fixture only. Production executes the Lua scripts against Redis.
const records = new Map();
const registrations = new Map();
const submissions = new Map();
const submissionImages = new Map();
/** Event results (#204): results hash fields by event id, plus bank steps that count as confirmed prize credits. */
const results = new Map();
const confirmedSteps = new Set();
const RESULTS = 'arrakis:{community-events}:results:';
const KEY = 'arrakis:{community-events}:records';
const values = (records) => [...records].flat();

export function setFixtureEvent(event) {
  records.set('__seeded', '1');
  records.set(event.id, JSON.stringify(event));
}

/**
 * Seed one event's results: `{ eventId, record, paid: { <place>: marker }, confirmed: [{ owner, place }] }`. Confirmed
 * entries stand for the winner's bank step, which the page checks before it shows a prize as paid.
 */
export function setFixtureEventResults({ eventId, record, paid = {}, confirmed = [] }) {
  const fields = new Map([['record', JSON.stringify(record)]]);
  for (const [place, marker] of Object.entries(paid)) fields.set(`paid:${place}`, JSON.stringify(marker));
  results.set(eventId, fields);
  for (const { owner, place } of confirmed) confirmedSteps.add(`${owner}|event-prize:${eventId}:${place}`);
}

export function resetFixtureEvents() {
  results.clear();
  confirmedSteps.clear();
  records.clear();
  registrations.clear();
  submissions.clear();
  submissionImages.clear();
}

function registrationReply(script, args) {
  const key = args[1];
  const stored = registrations.get(key) ?? new Map();
  if (script.includes('event-registration-read')) return { value: values(stored) };
  if (!script.includes('event-registration-mutate')) return undefined;
  const [owner, expected, action] = args.slice(3, 6);
  const revision = args[7];
  const eventId = args[11];
  if ((stored.get('__revision') ?? '') !== expected) return { value: 'conflict' };
  const event = JSON.parse(records.get(eventId) ?? '{}');
  const open =
    event.visibility === 'published' &&
    ['upcoming', 'open'].includes(event.status) &&
    event.startsAt === args[12] &&
    Date.now() < Number(args[13]) &&
    Date.now() < Number(args[14]);
  if (action === 'register' && !open) return { value: 'closed' };
  const existing = stored.get(owner) ? JSON.parse(stored.get(owner)) : null;
  if (action === 'register' && existing) return { value: values(stored) };
  if (action === 'cancel' && !existing) return { value: values(stored) };
  const entries = [...stored]
    .filter(([field]) => field !== '__revision')
    .map(([field, raw]) => [field, JSON.parse(raw)]);
  if (action === 'register') {
    const registered = entries.filter(([, entry]) => entry.status === 'registered').length;
    const waiting = entries.filter(([, entry]) => entry.status === 'waiting').length;
    if (registered >= Number(args[9]) && waiting >= Number(args[10])) return { value: 'full' };
    stored.set(
      owner,
      JSON.stringify({ status: registered >= Number(args[9]) ? 'waiting' : 'registered', joinedAt: args[8] }),
    );
  } else {
    stored.delete(owner);
    if (existing.status === 'registered' && open) {
      const waiting = entries
        .filter(([field, entry]) => field !== owner && entry.status === 'waiting')
        .sort(([a, first], [b, second]) => first.joinedAt.localeCompare(second.joinedAt) || a.localeCompare(b));
      if (waiting.length) {
        const [field, entry] = waiting[0];
        stored.set(field, JSON.stringify({ ...entry, status: 'registered' }));
      }
    }
  }
  stored.set('__revision', revision);
  registrations.set(key, stored);
  return { value: values(stored) };
}

function submissionReply(script, args) {
  const key = args[1];
  const stored = submissions.get(key) ?? new Map();
  if (script.includes('event-submissions-read')) return { value: values(stored) };
  if (!script.includes('event-submission-mutate')) return undefined;
  const [id, expected, action, payload, owner, eventId, endsAt, endsMs, limit, image] = args.slice(4);
  const old = stored.get(id) ? JSON.parse(stored.get(id)) : null;
  if ((old?.revision ?? '') !== expected) return { value: 'conflict' };
  const event = JSON.parse(records.get(eventId) ?? '{}');
  const open =
    event.visibility === 'published' &&
    event.status === 'open' &&
    event.endsAt === endsAt &&
    Date.now() < Number(endsMs);
  if (action === 'save' || action === 'withdraw') {
    if (!open) return { value: 'closed' };
    if (old && (old.owner !== owner || old.result !== null)) return { value: 'forbidden' };
    if (action === 'save' && old && !['pending', 'rejected', 'withdrawn'].includes(old.status))
      return { value: 'forbidden' };
    if (!old && [...stored.values()].some((raw) => JSON.parse(raw).owner === owner)) return { value: 'duplicate' };
    if (!old && stored.size >= Number(limit)) return { value: 'full' };
  } else if (action === 'review') {
    if (!old || old.status !== 'pending' || !['open', 'judging'].includes(event.status)) return { value: 'closed' };
  } else if (action === 'judge') {
    if (!old || old.status !== 'approved' || !['judging', 'completed'].includes(event.status))
      return { value: 'closed' };
    const next = JSON.parse(payload);
    if (
      next.result === 'winner' &&
      [...stored].some(([field, raw]) => field !== id && JSON.parse(raw).result === 'winner')
    )
      return { value: 'winner-conflict' };
  }
  stored.set(id, payload);
  submissions.set(key, stored);
  if (image) submissionImages.set(args[3], image);
  return { value: 'ok' };
}

function resultsReply(op, key, args) {
  if (String(key).startsWith(RESULTS)) {
    const fields = results.get(String(key).slice(RESULTS.length)) ?? new Map();
    if (op === 'HGETALL') return { value: [...fields].flat() };
    if (op === 'HGET') return { value: fields.get(String(args[0])) ?? null };
  }
  const steps = /^arrakis:\{bank:(\d+)\}:steps$/.exec(String(key));
  if (op === 'HEXISTS' && steps && String(args[0]).startsWith('event-prize:'))
    return { value: confirmedSteps.has(`${steps[1]}|${args[0]}`) ? 1 : 0 };
  return undefined;
}

export function eventsReply(operation, key, args) {
  const result = resultsReply(operation.toUpperCase(), key, args);
  if (result !== undefined) return result;
  if (operation.toUpperCase() === 'GET' && String(key).startsWith('arrakis:{community-events}:submission-image:'))
    return { value: submissionImages.get(key) ?? null };
  if (operation.toUpperCase() === 'HGET' && key === KEY) return { value: records.get(args[0]) ?? null };
  if (operation.toUpperCase() !== 'EVAL') return undefined;
  if (String(args[1]).startsWith('arrakis:{community-events}:registration:')) return registrationReply(key, args);
  if (String(args[1]).startsWith('arrakis:{community-events}:submissions:')) return submissionReply(key, args);
  if (args[1] !== KEY) return undefined;
  const values = args.slice(2);
  if (key.includes('community-events:initialize')) {
    if (!records.has('__seeded')) {
      const seed = JSON.parse(values[0]);
      records.set('__seeded', '1');
      records.set(seed.id, values[0]);
    }
    return { value: [...records].flat() };
  }
  if (key.includes('community-events:mutate')) {
    const [id, revision, payload, method, limit] = values;
    const old = records.get(id);
    if (Number(revision) === 0) {
      if (old) return { value: 'conflict' };
      if (records.size >= Number(limit) + 1) return { value: 'full' };
    } else {
      if (!old) return { value: 'missing' };
      if (JSON.parse(old).revision !== Number(revision)) return { value: 'conflict' };
    }
    if (method === 'delete') records.delete(id);
    else records.set(id, payload);
    return { value: 'ok' };
  }
  return undefined;
}
