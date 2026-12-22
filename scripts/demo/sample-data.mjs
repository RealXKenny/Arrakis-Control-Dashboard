/** Made-up people and numbers for Demo Mode. None of it describes a real player or server. */
const NAMES = [
  'Desert Navigator',
  'Chani Kynes',
  'Stilgar of Tabr',
  'Duncan of Ginaz',
  'Gurney Strings',
  'Liet Ecologist',
  'Harah Waterkeeper',
  'Jamis Crysknife',
  'Shishakli',
  'Otheym',
  'Korba Panegyrist',
  'Tuek Smuggler',
];
const GUILDS = ['Crimson Skies', 'Sand Riders', 'Water Sellers'];

export function sampleWorld(now = Date.now()) {
  const rows = NAMES.map((name, index) => ({
    actor_id: 100 + index,
    player_pawn_id: 100 + index,
    player_controller_id: 200 + index,
    controller_id: 200 + index,
    character_name: name,
    online_status: index < 7 ? 'Online' : 'Offline',
    actual_online_status: index < 7 ? 'Online' : 'Offline',
    last_seen: new Date(now - index * 3_600_000).toISOString(),
    total_playtime_seconds: (NAMES.length - index) * 41_000,
    guild_id: (index % 3) + 1,
    guild_name: GUILDS[index % 3],
  }));
  return {
    players: { rows, totalCount: rows.length },
    online: { rows: rows.filter((row) => row.online_status === 'Online'), totalCount: 7 },
    guilds: GUILDS.map((name, index) => ({
      id: String(index + 1),
      name,
      faction_name: index % 2 ? 'Harkonnen' : 'Atreides',
      member_count: 4,
    })),
    combat: {
      supported: true,
      recordedSince: new Date(now - 14 * 86_400_000).toISOString(),
      leaderboard: NAMES.slice(0, 8).map((name, index) => ({
        controllerId: 200 + index,
        name,
        kills: 24 - index * 3,
        deaths: 3 + index,
        kd: Number(((24 - index * 3) / (3 + index)).toFixed(2)),
      })),
      recentKills: Array.from({ length: 10 }, (_, index) => ({
        time: new Date(now - index * 1_800_000).toISOString(),
        killer: NAMES[index % 6],
        victim: NAMES[6 + (index % 6)],
      })),
    },
  };
}

export function sampleEvents(now = Date.now()) {
  const at = (hours) => new Date(now + hours * 3_600_000).toISOString();
  return [
    ['demo-spice-run', 'Spice Run', 'open', 26, 250_000],
    ['demo-arena-night', 'Arena Night', 'upcoming', 74, 100_000],
  ].map(([id, title, status, hours, prizeSolaris], index) => ({
    id,
    revision: 1,
    createdAt: at(-48),
    updatedAt: at(-24),
    title,
    summary: 'A made-up event for looking around Demo Mode.',
    description: 'This event is sample data. Nobody can attend it and no prize is paid.',
    rules: '',
    participation: 'Sign up on this page.',
    prizeSolaris,
    prizeItems: '',
    attendeeSolaris: 0,
    startsAt: at(hours),
    endsAt: at(hours + 3),
    status,
    visibility: 'published',
    featured: index === 0,
  }));
}
