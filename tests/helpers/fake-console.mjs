import { createServer } from 'node:http';
import { resetFixtureEvents, setFixtureEvent, setFixtureEventResults } from './events-redis.mjs';
import { resetAssistance } from './assistance-redis.mjs';
import { resetModeration } from './moderation-redis.mjs';
import { resetOperations } from './guild-operations-redis.mjs';

/**
 * A stand-in for the Dune Console and Discord adapter, used only by the browser tests.
 *
 * The V2 interface renders on the server, so a browser cannot intercept the data it shows with `page.route`. The
 * server instead talks to this fixture. Each test creates its own member (a unique Discord ID with its own
 * character), so tests never share state and the server's per-member caches cannot leak between them. It never sees
 * real credentials: it records only whether a bearer token was present.
 */
/** Fictional dungeon runs for browser tests and screenshots; the shape follows the documented Console endpoints. */
const DUNGEON_PARTY = ['Arrakis Demo', 'Sietch Runner', 'Dune Cartographer', 'Spice Scout', 'Deep Desert Guide'];
const DUNGEONS = ['DA_Dgn_001_SpiceRefinery', 'DA_Dgn_002_ImperialTestingStation', 'DA_Dgn_003_ShipwreckCaverns'];
function dungeonRuns() {
  const runs = [];
  let id = 9000;
  for (const [index, dungeonId] of DUNGEONS.entries())
    for (const difficulty of [1, 2, 3])
      for (let attempt = 0; attempt < 4; attempt++) {
        const size = 1 + ((index + difficulty + attempt) % 4);
        runs.push({
          completionId: id++,
          dungeonId,
          difficulty,
          durationMs: 540_000 + index * 180_000 + difficulty * 95_000 + attempt * 41_000,
          playerCount: size,
          party: DUNGEON_PARTY.slice(attempt % 2, (attempt % 2) + size).map((characterName) => ({ characterName })),
        });
      }
  return runs;
}
function dungeonRecords() {
  const best = new Map();
  for (const run of dungeonRuns()) {
    const key = `${run.dungeonId}:${run.difficulty}`;
    const current = best.get(key);
    best.set(key, {
      runCount: (current?.runCount ?? 0) + 1,
      best: !current || run.durationMs < current.best.durationMs ? run : current.best,
    });
  }
  return [...best.values()];
}

export const FAKE_CONSOLE_PORT = 3101;
/** The two long-standing fixture sessions of browser-server.mjs. */
export const MEMBER_DISCORD_ID = '123456789000000000';
export const SECOND_DISCORD_ID = '456084885220884480';

function baseScenario(pawnId, controllerId, name) {
  return {
    linked: { linked: true, pawnId, controllerId, characterName: name, online: true, onlineStatus: 'online' },
    details: {
      factions: {
        rows: [
          { faction_name: 'Atreides', reputation_amount: 120 },
          { faction_name: 'Harkonnen', reputation_amount: 0 },
        ],
      },
      progression: {
        capabilities: { progression: true },
        player: { actorId: pawnId, controllerId },
        level: 100,
        xp: 100000,
      },
      vitals: { currentHealth: 150, maxHealth: 150, hydration: 82 },
      intel: { intel: 135, maxIntel: 2779 },
      currency: { total: 12537085 },
      'solaris-coin': {},
      specs: {},
      bases: { rows: [{ id: 'b1', name: 'Stronghold One', relationship: 'owner', generatorRuntimeSeconds: 60000 }] },
      vehicles: { rows: [] },
      inventory: {
        rows: [
          { id: 'one', display_name: 'Spice Melange', inventory_type: 0, quantity: 40, quality: 0 },
          { id: 'two', display_name: 'Stillsuit', inventory_type: 1, quantity: 1, quality: 3 },
        ],
      },
      journey: {
        capabilities: { journey: true },
        player: { actorId: pawnId, controllerId },
        rows: {
          story: [
            { id: 'fixture.story.start', complete: true },
            { id: 'fixture.story.later', complete: false },
          ],
          codex: [],
          contract: [],
          tutorial: [],
        },
      },
    },
    // Detail endpoints (by name) that answer with this HTTP status.
    failures: {},
    // Membership in the shared guild roster: { id: '2', role: 100 }.
    guild: { id: '2', role: 100 },
  };
}

function world() {
  return {
    guilds: [{ id: '2', name: 'Crimson Skies', faction_name: 'Atreides', member_count: 2 }],
    extraMembers: { 2: [{ player_id: '7', character_name: 'Chani', role_id: 1 }] },
    online: { rows: [{ player_id: '4' }], totalCount: 12 },
    players: { rows: [], totalCount: 240 },
    markers: {
      map: { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000 },
      rows: [{ id: 'base', type: 'base', x: 200, y: 200, name: 'My base' }],
      coriolisSeed: 'cor-5',
      partitions: [
        { map: 'HaggaBasin', partition_id: 1, name: 'Sietch Abbir', marker_count: 1, alive: true, ready: true },
      ],
    },
    vehicles: { rows: [] },
    market: {
      buyback: { buybackPercent: 60 },
      stats: { totalListings: 2 },
      items: {
        rows: [
          {
            template_id: 'spice',
            display_name: 'Spice',
            quality_level: 1,
            listing_count: 2,
            total_stock: 10,
            lowest_price: '9007199254740993',
          },
        ],
        totalCount: 1,
      },
      listings: {
        rows: [
          {
            id: 'order',
            owner_id: 'seller-secret-1',
            owner_name: 'Guild trader',
            owner_type: 'player',
            stock: 10,
            item_price: '9007199254740993',
          },
        ],
      },
    },
    // Path prefixes that answer with this HTTP status, e.g. { '/api/exchange': 503 }. Reset by tests that set them.
    failures: {},
  };
}

export function startFakeConsole(port = FAKE_CONSOLE_PORT) {
  let shared = world();
  let requests = [];
  const fixedMembers = () => {
    const members = new Map([
      [MEMBER_DISCORD_ID, baseScenario('4', '5', 'Desert Navigator')],
      [SECOND_DISCORD_ID, baseScenario('8', '9', 'Second fixture member')],
    ]);
    // The second member is not in the guild roster unless a test says so.
    members.get(SECOND_DISCORD_ID).guild = null;
    return members;
  };
  let byDiscord = fixedMembers();
  const byPawn = () => new Map([...byDiscord.values()].map((scenario) => [String(scenario.linked.pawnId), scenario]));

  const json = (response, status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(body));
  };
  const readBody = (request) =>
    new Promise((resolve) => {
      const chunks = [];
      request.on('data', (chunk) => chunks.push(chunk));
      request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
  const merge = (base, patch) => ({
    ...base,
    ...patch,
    linked: { ...base.linked, ...(patch.linked ?? {}) },
    details: { ...base.details, ...(patch.details ?? {}) },
    failures: { ...base.failures, ...(patch.failures ?? {}) },
  });
  const roster = (guildId) => {
    const rows = [...(shared.extraMembers[guildId] ?? [])];
    for (const scenario of byDiscord.values()) {
      if (scenario.guild?.id === guildId && scenario.linked.linked !== false) {
        rows.push({
          player_id: scenario.linked.pawnId,
          character_name: scenario.linked.characterName,
          role_id: scenario.guild.role,
        });
      }
    }
    return rows;
  };

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://fixture');
    const path = url.pathname;

    if (path.startsWith('/__fixture/')) {
      const body = request.method === 'POST' ? JSON.parse((await readBody(request)) || '{}') : {};
      if (path === '/__fixture/reset') {
        shared = world();
        requests = [];
        byDiscord = fixedMembers();
        resetFixtureEvents();
        resetAssistance();
        resetModeration();
        resetOperations();
      } else if (path === '/__fixture/event') {
        setFixtureEvent(body);
      } else if (path === '/__fixture/event-results') {
        setFixtureEventResults(body);
      } else if (path === '/__fixture/user') {
        // Create (or reshape) one member: { discordId, name, patch }.
        const suffix = String(body.discordId).slice(-7);
        const scenario = merge(
          baseScenario(`1${suffix}`, `2${suffix}`, body.name ?? `Member ${suffix}`),
          body.patch ?? {},
        );
        // Per-test members are in no guild unless the test gives them one, so rosters stay readable.
        if (!body.patch || !('guild' in body.patch)) scenario.guild = null;
        byDiscord.set(String(body.discordId), scenario);
      } else if (path === '/__fixture/shared') {
        shared = { ...shared, ...body };
      } else if (path === '/__fixture/requests') {
        return json(response, 200, requests);
      }
      return json(response, 200, { ok: true });
    }

    const bodyText = request.method === 'GET' ? '' : await readBody(request);
    requests.push({
      method: request.method,
      path: `${path}${url.search}`,
      authorized: /^Bearer .+/.test(request.headers.authorization ?? ''),
      body: bodyText.length > 2000 ? undefined : bodyText,
    });
    for (const [prefix, status] of Object.entries(shared.failures)) {
      if (path.startsWith(prefix)) return json(response, status, { ok: false });
    }

    if (request.method === 'GET' && shared.finderSources && path in shared.finderSources) {
      return json(response, 200, shared.finderSources[path]);
    }

    if (path === '/api/health') return json(response, 200, { ok: true });
    if (path === '/api/server/restart-history')
      return json(response, 200, {
        rows: [
          {
            id: 'fixture-restart',
            startedAt: '2026-11-16T00:00:00Z',
            finishedAt: '2026-11-16T00:01:00Z',
            durationSeconds: 60,
            scope: 'map',
            map: 'Hagga Basin',
            result: 'Succeeded',
            reason: 'private-operator-reason',
          },
        ],
      });
    if (path === '/api/admin/items/catalog')
      // A small, realistic slice: valid categories plus entries the reward policy must exclude.
      return json(response, 200, {
        rows: [
          ...Array.from({ length: 60 }, (_, i) => ({
            id: `FixtureItem_${String(i).padStart(2, '0')}`,
            itemId: `FixtureItem_${String(i).padStart(2, '0')}`,
            name: `Fixture item ${i}`,
            category: ['resources', 'consumables', 'components', 'tools', 'weapons'][i % 5],
            source: 'fixture',
          })),
          { id: 'Developer_Storage_Container_Patent', name: 'Developer box', category: 'tools', source: 'fixture' },
          { id: 'MTX_Fixture_Skin', name: 'Premium skin', category: 'wearables', entitlementControlled: true },
        ],
      });
    if (path === '/api/integrations/discord/players/me') {
      const actor = JSON.parse(bodyText || '{}').actor ?? {};
      const scenario = byDiscord.get(String(actor.userId));
      return json(response, 200, { ok: true, ...(scenario ? scenario.linked : { linked: false }) });
    }
    // Inventory row edits (the player bank): the row lives in the scenario's `inventory` reply.
    const edit = /^\/api\/players\/([^/]+)\/inventory\/([^/]+)$/.exec(path);
    if (edit && (request.method === 'DELETE' || request.method === 'PATCH')) {
      const scenario = byPawn().get(decodeURIComponent(edit[1]));
      const rows = scenario?.details.inventory?.rows;
      const index = Array.isArray(rows) ? rows.findIndex((row) => String(row.id) === decodeURIComponent(edit[2])) : -1;
      if (!scenario || index < 0) return json(response, 404, { ok: false });
      if (scenario.failures['inventory-edit'])
        return json(response, scenario.failures['inventory-edit'], { ok: false });
      const body = JSON.parse(bodyText || '{}');
      if (request.method === 'DELETE') rows.splice(index, 1);
      else rows[index] = { ...rows[index], ...body.values };
      return json(response, 200, { ok: true });
    }
    let match = /^\/api\/players\/([^/]+)\/([a-z-]+)$/.exec(path);
    if (match) {
      const scenario = byPawn().get(decodeURIComponent(match[1]));
      if (!scenario) return json(response, 404, { ok: false });
      if (scenario.failures[match[2]]) return json(response, scenario.failures[match[2]], { ok: false });
      if (match[2] === 'give-item-id' && request.method === 'POST') {
        const item = JSON.parse(bodyText || '{}');
        return json(response, 200, {
          ok: true,
          operation: 'dbGiveItemToPlayer',
          item,
          result: {
            ok: true,
            playerId: String(scenario.linked.pawnId),
            requiresRelog: false,
            clamped: false,
            given: item.quantity,
            insertedStacks: [
              {
                id: 'fixture-item-row',
                template_id: item.itemId,
                stack_size: item.quantity,
                quality_level: item.quality,
              },
            ],
          },
        });
      }
      if (match[2] === 'add-currency' && request.method === 'POST') {
        // Mirrors the documented Console behaviour: Solaris only, a nonzero whole amount, the exact confirmation phrase,
        // and an overdraft is refused. Nothing here is a guarantee about the real Console.
        const change = JSON.parse(bodyText || '{}');
        const credits = change.currencyId === 1;
        const coin = credits
          ? (scenario.details['house-credit'] ??= { total: 10000 })
          : (scenario.details['solaris-coin'] ??= {});
        const next = Number(coin.total ?? 0) + Number(change.amount);
        if (
          (change.currencyId !== 0 && change.currencyId !== 1) ||
          change.confirmation !== 'ADD CURRENCY' ||
          !Number.isInteger(change.amount) ||
          change.amount === 0
        )
          return json(response, 400, { ok: false });
        if (next < 0) return json(response, 422, { ok: false });
        coin.total = next;
        // The shape the real Console answers with. The change is written to the database; `onlineStatus` is the
        // player's state at that moment, which is why the dashboard insists on an offline player.
        return json(response, 200, {
          supported: true,
          backupCreated: false,
          result: {
            ok: true,
            player: {
              actorId: 6,
              accountId: 1,
              controllerId: Number(scenario.linked.controllerId),
              playerStateId: 2,
              onlineStatus: scenario.linked.online ? 'Online' : 'Offline',
            },
            currencyId: credits ? 1 : 0,
            amount: change.amount,
            balance: { currency_id: credits ? 'HouseCredit' : 'Solaris', balance: String(next) },
            message: 'Solari Credit was updated in the database and will be loaded when the player next joins.',
          },
        });
      }
      if (match[2] === 'currency' && scenario.details['solaris-coin']?.total !== undefined) {
        // Same shape as the real Console: Solaris is currency 0, balances are strings.
        return json(response, 200, {
          capabilities: { currency: true },
          rows: [
            { currency_id: 0, balance: String(scenario.details['solaris-coin'].total), label: 'Solari Credit' },
            {
              currency_id: 1,
              balance: String(scenario.details['house-credit']?.total ?? 10000),
              label: 'House Credit',
            },
          ],
        });
      }
      return json(response, 200, scenario.details[match[2]] ?? {});
    }
    match = /^\/api\/bases\/([^/]+)\/export$/.exec(path);
    if (match) {
      // Only a base that some member really owns can be exported.
      const owned = [...byDiscord.values()].some((scenario) =>
        (scenario.details.bases?.rows ?? []).some((base) => base.id === decodeURIComponent(match[1])),
      );
      return owned
        ? json(response, 200, {
            name: 'Exported Stronghold',
            instances: [{ instance_id: 1, building_type: 'BP_Wall_01', x: 0, y: 0, z: 0, rotation: 0 }],
            placeables: [],
          })
        : json(response, 404, { ok: false });
    }
    match = /^\/api\/bases\/([^/]+)\/(water|inventory)$/.exec(path);
    // Numeric base ids (the real Console's `base_id`) get the real inventory shape: an empty `items` list.
    if (match) return json(response, 200, match[2] === 'inventory' && /^\d+$/.test(match[1]) ? { items: [] } : {});
    if (path === '/api/players/combat' && shared.combat) return json(response, 200, shared.combat);
    if (path === '/api/players/online') return json(response, 200, shared.online);
    if (path === '/api/players') return json(response, 200, shared.players);
    if (path === '/api/guilds') return json(response, 200, { rows: shared.guilds, totalCount: shared.guilds.length });
    match = /^\/api\/guilds\/([^/]+)\/members$/.exec(path);
    if (match) return json(response, 200, { rows: roster(match[1]) });
    if (path === '/api/map/markers') return json(response, 200, shared.markers);
    if (path === '/api/vehicles') return json(response, 200, shared.vehicles);
    if (path === '/api/exchange/market') return json(response, 200, { buyback: shared.market.buyback });
    if (path === '/api/exchange/stats') return json(response, 200, shared.market.stats);
    if (path === '/api/exchange/items') return json(response, 200, shared.market.items);
    if (path === '/api/exchange/listings') return json(response, 200, shared.market.listings);
    if (path === '/api/admin/landsraad') return json(response, 200, shared.landsraad ?? {});
    if (path === '/api/admin/landsraad/terms')
      return shared.landsraadTerms ? json(response, 200, shared.landsraadTerms) : json(response, 404, { ok: false });
    if (path === '/api/admin/landsraad/decrees')
      return shared.landsraadDecrees
        ? json(response, 200, shared.landsraadDecrees)
        : json(response, 404, { ok: false });
    // The Console's settings editor reads (fixture values; the login password must never reach a page).
    if (path === '/api/maps/user-settings/schema')
      return json(response, 200, {
        engine: [
          {
            id: 'server_display_name',
            section: 'ConsoleVariables',
            key: 'Bgd.ServerDisplayName',
            default: '',
            category: 'Identity',
            label: 'Server name',
          },
          {
            id: 'server_login_password',
            section: 'ConsoleVariables',
            key: 'Bgd.ServerLoginPassword',
            default: '',
            category: 'Identity',
          },
          { id: 'port', section: 'URL', key: 'Port', default: '7777' },
          {
            id: 'sandworm_enabled',
            section: 'ConsoleVariables',
            key: 'sandworm.dune.Enabled',
            default: '1',
            category: 'Sandworms',
            label: 'Sandworms',
            description: 'Sandworms roam the open sand.',
          },
          {
            id: 'vehicle_max_per_player',
            section: 'ConsoleVariables',
            key: 'Vehicle.MaxVehiclesPerPlayer',
            default: '10',
            category: 'Vehicles',
            label: 'Vehicles per player',
          },
        ],
        game: [
          {
            id: 'durability_damage_multiplier',
            section: 'DuneGameMode',
            key: 'DurabilityDamageMultiplier',
            default: '1.0',
            category: 'Durability',
            label: 'Durability damage',
          },
          { id: 'landsraad_data', section: 'LandsraadSettings', key: 'Data', default: '' },
        ],
      });
    if (path === '/api/maps/user-settings/values')
      return json(response, 200, {
        stdout:
          url.searchParams.get('scope') === 'engine'
            ? 'server_display_name\tCrimson Skies\nserver_login_password\thunter2\nport\t7777\nsandworm_enabled\t1\nvehicle_max_per_player\t100\n'
            : `durability_damage_multiplier\t0.5\nlandsraad_data\t${'x'.repeat(400)}\n`,
      });
    if (path === '/api/maps/user-settings/raw')
      return json(response, 200, {
        content:
          url.searchParams.get('kind') === 'client-engine'
            ? '[ConsoleVariables]\nVehicle.MaxVehiclesPerPlayer=100\nBgd.ServerLoginPassword=hunter2\n'
            : '[/Script/DuneSandbox.DuneGameMode]\nDurabilityDamageMultiplier=0.5\n',
      });
    if (path === '/api/realtime/objects') return json(response, 200, { rows: [] });
    if (path === '/api/dungeons/leaderboard') return json(response, 200, { entries: dungeonRecords() });
    if (path === '/api/dungeons/runs') {
      const page = Number(url.searchParams.get('page') ?? 0);
      const pageSize = Number(url.searchParams.get('pageSize') ?? 25);
      const runs = dungeonRuns().filter(
        (run) =>
          (!url.searchParams.get('dungeonId') || run.dungeonId === url.searchParams.get('dungeonId')) &&
          (!url.searchParams.get('difficulty') || String(run.difficulty) === url.searchParams.get('difficulty')),
      );
      return json(response, 200, {
        page,
        pageSize,
        totalCount: runs.length,
        totalRuns: runs.length,
        runs: runs.slice(page * pageSize, page * pageSize + pageSize),
      });
    }
    return json(response, 404, { ok: false, error: 'not found' });
  });

  return {
    server,
    listen: () => new Promise((resolve) => server.listen(port, '127.0.0.1', resolve)),
    close: () => new Promise((resolve) => server.close(resolve)),
    url: `http://127.0.0.1:${port}`,
  };
}
