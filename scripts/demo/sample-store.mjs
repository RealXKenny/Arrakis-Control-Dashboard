/** Made-up stored records for Demo Mode: activity log, service status and population history. */
const HOUR = 3_600_000;
const STARTED = Date.now();

const audit = [
  ['auth.login', 'success', {}],
  ['admin.operation', 'success', { operation: 'server.broadcast' }],
  ['auth.login_failed', 'denied', { reason: 'role' }],
  ['auth.login', 'success', {}],
  ['admin.operation', 'failure', { operation: 'players.kick' }],
  ['auth.logout', 'success', {}],
].map(([event, outcome, data], index) =>
  JSON.stringify({
    id: `demo-${index}`,
    at: new Date(STARTED - index * 2 * HOUR - 600_000).toISOString(),
    event,
    outcome,
    actor: '123456789000000000',
    data,
  }),
);

const components = [
  ['game-server', 'game', 'Game server', 'operational', 'All maps are ready.'],
  ['deep-desert', 'game', 'Deep Desert', 'degraded', 'Restarting.'],
  ['dashboard', 'arrakis', 'Dashboard', 'operational', 'Answering normally.'],
  ['discord-bot', 'arrakis', 'Discord bot', 'operational', 'Checked in a minute ago.'],
].map(([id, group, name, state, detail]) => ({ id, group, name, state, detail }));

/** `undefined` leaves the command to the browser-test fixtures. */
export function demoReply(operation, key, args) {
  const command = operation.toUpperCase();
  // EVAL sends the script, the key count and then the key.
  if (command === 'EVAL' && args[1] === 'arrakis:{audit}:v1:events' && key.includes('ZREV')) return { value: audit };
  if (command === 'GET' && key === 'arrakis:status:v1:latest')
    return { value: JSON.stringify({ checkedAt: Date.now() - 30_000, components }) };
  if (command.startsWith('Z') && key === 'arrakis:status:v1:events') return { value: [] };
  if (command === 'HGETALL' && key.startsWith('arrakis:status:v1:day:')) {
    // A short outage now and then, so the uptime bars are not all one colour.
    const down = key.endsWith('7') ? 10 : 0;
    return {
      value: components.flatMap(({ id }) => [`${id}|operational`, String(1440 - down), `${id}|down`, String(down)]),
    };
  }
  if (command.startsWith('Z') && key.startsWith('arrakis:population:')) {
    const points = Array.from({ length: 48 }, (_, index) =>
      JSON.stringify({ at: Date.now() - 60_000 - index * HOUR, online: 4 + ((index * 5) % 9) }),
    );
    return { value: points };
  }
  return undefined;
}
