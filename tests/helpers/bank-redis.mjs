// Isolated browser fixture only: the player bank's and guild bank's vault, transfer, move and request scripts, answered
// with the same behaviour as the real Lua (src/features/bank/server/vault-store.ts, transfer-store.ts and
// guild-store.ts). Real Redis scripts and races are covered by tests/integration/redis-bank.test.ts and
// redis-guild-bank.test.ts.
const hashes = new Map();
const lists = new Map();
const zsets = new Map();
const hash = (key) => hashes.get(key) ?? hashes.set(key, new Map()).get(key);
const list = (key) => lists.get(key) ?? lists.set(key, []).get(key);
const zset = (key) => zsets.get(key) ?? zsets.set(key, new Map()).get(key);
const num = (vault, field) => Number(vault.get(field) ?? 0);
// Guild bank daily withdrawal limits (#104): `:limits` documents and the per-day `:usage:<day>` hashes; the savings
// goal (#129) is one `:goal` document.
const strings = new Map();
const isDocument = (key) => String(key).endsWith(':limits') || String(key).endsWith(':goal');

// The allowance scripts of src/features/bank/server/guild-limits-store.ts: reserve (KEYS limits, usage) and release.
function allowanceScript(keys, a) {
  if (keys[0].endsWith(':limits')) {
    const usage = hash(keys[1]);
    const [account, kind, amount, key] = a;
    if (usage.has(`k:${key}`)) return 'ok';
    const doc = strings.has(keys[0]) ? JSON.parse(strings.get(keys[0])) : null;
    const limit = doc ? Number(kind === 'solaris' ? doc.solarisPerDay : doc.itemsPerDay) || null : null;
    const field = `${kind === 'solaris' ? 's' : 'i'}:${account}`;
    if (limit !== null && num(usage, field) + Number(amount) > limit) return 'over';
    usage.set(field, String(num(usage, field) + Number(amount)));
    usage.set(`k:${key}`, amount);
    return 'ok';
  }
  const usage = hash(keys[0]);
  const [account, kind, key] = a;
  const counted = usage.get(`k:${key}`);
  if (counted === undefined) return 0;
  const field = `${kind === 'solaris' ? 's' : 'i'}:${account}`;
  usage.set(field, String(num(usage, field) - Number(counted)));
  usage.delete(`k:${key}`);
  return 1;
}

function vaultScript(keys, a) {
  const [vault, steps] = [hash(keys[0]), hash(keys[1])];
  const [typ, key] = a;
  if (steps.has(key)) return 'SEEN';
  if (typ === 'credit_solaris') {
    const total = num(vault, 'sol') + Number(a[2]);
    if (total > Number(a[3])) return 'BALANCE_LIMIT';
    vault.set('sol', String(total));
  } else if (typ === 'reserve_solaris') {
    if (vault.has(`hold:${a[2]}`)) return 'OK';
    if (num(vault, 'sol') < Number(a[3])) return 'INSUFFICIENT_FUNDS';
    vault.set('sol', String(num(vault, 'sol') - Number(a[3])));
    vault.set(`hold:${a[2]}`, `s|${a[3]}`);
  } else if (typ === 'credit_item') {
    const [lot, units] = [a[2], Number(a[4])];
    if (!vault.has(`lot:${lot}`)) {
      if (num(vault, 'lots') >= Number(a[5])) return 'VAULT_FULL';
      vault.set(`lot:${lot}`, a[3]);
      vault.set('lots', String(num(vault, 'lots') + 1));
    }
    vault.set(`qty:${lot}`, String(num(vault, `qty:${lot}`) + units));
  } else if (typ === 'reserve_item') {
    const [hold, lot, units] = [a[2], a[3], Number(a[4])];
    if (vault.has(`hold:${hold}`)) return 'OK';
    if (!vault.has(`lot:${lot}`)) return 'LOT_NOT_FOUND';
    if (num(vault, `qty:${lot}`) < units) return 'INSUFFICIENT_FUNDS';
    vault.set(`qty:${lot}`, String(num(vault, `qty:${lot}`) - units));
    vault.set(`held:${lot}`, String(num(vault, `held:${lot}`) + units));
    vault.set(`hold:${hold}`, `i|${units}|${lot}`);
  } else if (typ === 'finalize' || typ === 'release') {
    const hold = vault.get(`hold:${a[2]}`);
    if (!hold) return 'HOLD_NOT_FOUND';
    vault.delete(`hold:${a[2]}`);
    const [kind, amount, lot] = hold.split('|');
    if (kind === 's') {
      if (typ === 'release') vault.set('sol', String(num(vault, 'sol') + Number(amount)));
    } else {
      const held = num(vault, `held:${lot}`) - Number(amount);
      const left = num(vault, `qty:${lot}`) + (typ === 'release' ? Number(amount) : 0);
      if (held <= 0 && left <= 0) {
        for (const field of [`lot:${lot}`, `qty:${lot}`, `held:${lot}`]) vault.delete(field);
        vault.set('lots', String(Math.max(num(vault, 'lots') - 1, 0)));
      } else {
        vault.set(`qty:${lot}`, String(left));
        vault.set(`held:${lot}`, String(Math.max(held, 0)));
      }
    }
  } else return 'UNKNOWN_OPERATION';
  steps.set(key, '1');
  return 'OK';
}

// The trade store's two scripts (src/features/bank/server/trade-store.ts): create, and revision compare-and-set.
function tradeScript(script, keys, a) {
  const record = hash(keys[0]);
  const push = (listKey, id) => {
    const ids = list(listKey);
    const at = ids.indexOf(id);
    if (at >= 0) ids.splice(at, 1);
    ids.unshift(id);
  };
  if (script.includes('CODE_TAKEN')) {
    if (record.has('rev')) return ['EXISTS', record.get('json')];
    const codes = hash(keys[1]);
    if (codes.has(a[1])) return ['CODE_TAKEN'];
    codes.set(a[1], a[2]);
    record.set('rev', a[4]);
    record.set('state', a[5]);
    record.set('json', a[0]);
    push(keys[2], a[2]);
    zset(keys[3]).set(a[2], Number(a[3]));
    return ['NEW'];
  }
  if (!record.has('rev')) return 'MISSING';
  if (record.get('rev') !== a[0]) return 'CONFLICT';
  record.set('rev', a[1]);
  record.set('state', a[2]);
  record.set('json', a[3]);
  if (a[6] === '1') {
    zset(keys[2]).delete(a[4]);
    if (hash(keys[1]).get(a[5]) === a[4]) hash(keys[1]).delete(a[5]);
  } else zset(keys[2]).set(a[4], Number(a[7]));
  if (a[8] === '1') push(keys[3], a[4]);
  return 'OK';
}

// The auction store's two scripts (src/features/bank/server/auction-store.ts): create, and revision compare-and-set.
function auctionScript(script, keys, a) {
  const record = hash(keys[0]);
  const push = (listKey, id) => {
    const ids = list(listKey);
    const at = ids.indexOf(id);
    if (at >= 0) ids.splice(at, 1);
    ids.unshift(id);
  };
  if (script.includes("{'NEW'}")) {
    if (record.has('rev')) return ['EXISTS', record.get('json')];
    record.set('rev', a[2]);
    record.set('state', a[3]);
    record.set('json', a[0]);
    push(keys[1], a[1]);
    zset(keys[2]).set(a[1], Number(a[4]));
    return ['NEW'];
  }
  if (!record.has('rev')) return 'MISSING';
  if (record.get('rev') !== a[0]) return 'CONFLICT';
  record.set('rev', a[1]);
  record.set('state', a[2]);
  record.set('json', a[3]);
  if (a[5] === '1') zset(keys[1]).delete(a[4]);
  if (a[6] === '1') push(keys[2], a[4]);
  return 'OK';
}

// The recurring transfer store's two scripts (src/features/bank/server/recurring-store.ts, #167).
function recurringScript(script, keys, a) {
  const record = hash(keys[0]);
  const push = (listKey, id) => {
    const ids = list(listKey);
    const at = ids.indexOf(id);
    if (at >= 0) ids.splice(at, 1);
    ids.unshift(id);
  };
  if (script.includes("return 'NEW'")) {
    if (record.has('rev')) return 'EXISTS';
    if (a[5] !== '') {
      if (hash(keys[1]).has(a[5])) return 'CODE_TAKEN';
      hash(keys[1]).set(a[5], a[1]);
    }
    record.set('rev', a[2]);
    record.set('state', a[3]);
    record.set('json', a[0]);
    push(keys[2], a[1]);
    zset(keys[3]).set(a[1], Number(a[4]));
    return 'NEW';
  }
  if (!record.has('rev')) return 'MISSING';
  if (record.get('rev') !== a[0]) return 'CONFLICT';
  record.set('rev', a[1]);
  record.set('state', a[2]);
  record.set('json', a[3]);
  if (a[5] !== '' && hash(keys[1]).get(a[5]) === a[4]) hash(keys[1]).delete(a[5]);
  if (a[6] === '') zset(keys[2]).delete(a[4]);
  else zset(keys[2]).set(a[4], Number(a[6]));
  if (a[8] === '1') push(keys[3], a[4]);
  return 'OK';
}

function requestScript(script, key, a) {
  const requests = hash(key);
  if (script.includes('HSETNX')) {
    const rows = [...requests.values()].map((value) => JSON.parse(value));
    const pending = rows.filter((row) => row.status === 'pending');
    if (pending.length >= Number(a[2])) return 'GUILD_PENDING_LIMIT';
    if (pending.filter((row) => row.requester === a[1]).length >= Number(a[3])) return 'MEMBER_PENDING_LIMIT';
    if (requests.has(a[0])) return 'EXISTS';
    requests.set(a[0], a[5]);
    return 'OK';
  }
  const raw = requests.get(a[0]);
  if (!raw) return 'MISSING';
  if (JSON.parse(raw).status !== a[1]) return 'CONFLICT';
  requests.set(a[0], a[2]);
  return 'OK';
}

export function bankReply(operation, key, args) {
  const op = operation.toUpperCase();
  if (op === 'EVAL') {
    const count = Number(args[0]);
    const keys = args.slice(1, 1 + count).map(String);
    const argv = args.slice(1 + count).map(String);
    if (keys[0]?.startsWith('arrakis:{bank-trades}:')) return { value: tradeScript(String(key), keys, argv) };
    if (keys[0]?.startsWith('arrakis:{bank-auctions}:')) return { value: auctionScript(String(key), keys, argv) };
    if (keys[0]?.startsWith('arrakis:{bank-recurring}:')) return { value: recurringScript(String(key), keys, argv) };
    if (!keys[0]?.startsWith('arrakis:{bank:') && !keys[0]?.startsWith('arrakis:{guildbank:')) return undefined;
    if (keys[0].endsWith(':vault')) return { value: vaultScript(keys, argv) };
    if (keys[0].endsWith(':limits') || keys[0].includes(':usage:')) return { value: allowanceScript(keys, argv) };
    if (keys[0].endsWith(':requests')) return { value: requestScript(key, keys[0], argv) };
    const record = hash(keys[0]);
    if (key.includes('HSETNX')) {
      if (record.has('state')) return { value: ['EXISTS', record.get('json')] };
      record.set('state', argv[0]);
      record.set('json', argv[1]);
      list(keys[1]).unshift(argv[2]);
      if (keys[0].startsWith('arrakis:{guildbank:')) list(keys[1]).splice(1000);
      return { value: ['NEW'] };
    }
    if (!record.has('state')) return { value: 'MISSING' };
    if (record.get('state') !== argv[0]) return { value: record.get('state') };
    record.set('state', argv[1]);
    record.set('json', argv[2]);
    return { value: 'OK' };
  }
  if (!String(key).startsWith('arrakis:{bank') && !String(key).startsWith('arrakis:{guildbank')) return undefined;
  switch (op) {
    case 'GET':
      return isDocument(key) ? { value: strings.get(key) ?? null } : undefined;
    case 'SET':
      if (!isDocument(key)) return undefined;
      strings.set(key, String(args[0]));
      return { value: 'OK' };
    case 'DEL':
      if (!isDocument(key)) return undefined;
      return { value: strings.delete(key) ? 1 : 0 };
    case 'HMGET':
      return { value: args.map((field) => hash(key).get(String(field)) ?? null) };
    case 'HGET':
      return { value: hash(key).get(args[0]) ?? null };
    case 'HGETALL':
      return { value: [...hash(key)].flat() };
    case 'LRANGE':
      return { value: list(key).slice(Number(args[0]), Number(args[1]) + 1) };
    case 'ZADD':
      zset(key).set(args[1], Number(args[0]));
      return { value: 1 };
    case 'ZREM':
      return { value: zset(key).delete(args[0]) ? 1 : 0 };
    case 'ZRANGE':
      return {
        value: [...zset(key)]
          .sort((x, y) => x[1] - y[1])
          .map(([member]) => member)
          .slice(Number(args[0]), Number(args[1]) + 1),
      };
    default:
      return undefined;
  }
}
