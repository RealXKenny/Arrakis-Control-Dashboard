import '../../lib/assert-server';
import { sweepTransfers, quarantinedTransferCount } from '../../features/casino/server/service';
import { recoverClaims } from '../../features/seasons/server/claims';
import { ensureDefaultGenerator, resumeBlockedGenerator, runGenerator } from '../../features/seasons/server/generator';
import { listSeasons } from '../../features/seasons/server/store';
import { readWorkerHealth, startWorkers, type WorkerDefinition } from './runner';

/**
 * The only background operations the dashboard performs on its own. None of them accepts input from a player, none is
 * exposed over HTTP, and none can send a game grant or Solaris transfer that was not already authorized either by the
 * player's own click (including an opened advent calendar door), recorded durably before the worker existed, or by the operator's configured weekly prize amounts
 * (paid once per closed week and place, to the character that won it, through the same guarded path as Collect prize).
 */
const WORKERS: ReadonlyArray<WorkerDefinition> = [
  {
    name: 'seasons',
    scope:
      'Creates, publishes and archives generated seasons through the existing compare-and-set path. No game writes.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const resumed = await resumeBlockedGenerator();
      await ensureDefaultGenerator();
      const status = await runGenerator();
      return { resumed: resumed ? 1 : 0, enabled: status.enabled ? 1 : 0 };
    },
  },
  {
    name: 'casino-recovery',
    scope:
      'Finishes confirmed wallet steps and parks interrupted transfers. Never resends an unconfirmed Console adjustment.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const summary = await sweepTransfers();
      return { ...summary, quarantined: await quarantinedTransferCount() };
    },
  },
  {
    name: 'casino-jackpot',
    scope:
      "Draws the casino's weekly community jackpot (#126) once each week has ended (a week nobody played has no pot and no draw) and credits a won pot to the winner's player bank as one idempotent vault step, retrying while the bank is closed or full. Moves Solaris only into a bank vault, never the game. Does nothing while CASINO_JACKPOT_SHARE_BPS is 0.",
    intervalMs: 5 * 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickJackpot } = await import('../../features/casino/server/jackpot-store');
      return tickJackpot();
    },
  },
  {
    name: 'reward-recovery',
    scope:
      'Parks interrupted season reward sends as quarantined and reports counts. Reads claim records only; never contacts the game.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      let parked = 0,
        quarantined = 0,
        cleared = 0;
      for (const season of await listSeasons(0)) {
        const result = await recoverClaims(season.id);
        parked += result.parked;
        quarantined += result.quarantined;
        cleared += result.cleared;
      }
      return { parked, quarantined, cleared };
    },
  },
  {
    name: 'solaris-weekly',
    scope:
      'Keeps the shared Solaris leaderboard fresh, re-reads the Solaris of characters online right now every SOLARIS_LIVE_SECONDS (30 s), records both in the running week, closes finished weeks, pays their configured prizes to winners who are offline (each prize at most once) and archives the final results of each closed week for the Past weeks picker. Reads only, apart from those prizes.',
    intervalMs: 30_000,
    // A full crawl reads three routes per character plus its bases; the coordinated refresh may take a few minutes.
    timeoutMs: 240_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickWeekly } = await import('../../features/solaris/server/weekly');
      const { autoPayPrizes } = await import('../../features/solaris/server/prizes');
      const week = await tickWeekly();
      const prizes = await autoPayPrizes('solaris').catch(() => ({ paid: 0, waiting: -1 }));
      // Archive closed weeks' final results for the Past weeks picker (#117); a failure never fails the tick.
      const { syncRaceHistory } = await import('../../features/race-history/server/history');
      const history = await syncRaceHistory('solaris').catch(() => null);
      return {
        ...week,
        prizesPaid: prizes.paid,
        prizesWaiting: prizes.waiting,
        historySynced: history ? history.synced : -1,
      };
    },
  },
  {
    name: 'dungeon-weekly',
    scope:
      "Counts newly completed dungeon runs into the running week, closes finished weeks, pays their configured prizes to winners who are offline (each prize at most once) and archives each closed week's final results for the Past weeks picker.",
    intervalMs: 60_000,
    timeoutMs: 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickDungeonWeekly } = await import('../../features/dungeons/server/weekly');
      const { autoPayPrizes } = await import('../../features/solaris/server/prizes');
      const week = await tickDungeonWeekly();
      const prizes = await autoPayPrizes('dungeons').catch(() => ({ paid: 0, waiting: -1 }));
      const { syncRaceHistory } = await import('../../features/race-history/server/history');
      const history = await syncRaceHistory('dungeons').catch(() => null);
      return {
        ...week,
        supported: week.supported ? 1 : 0,
        prizesPaid: prizes.paid,
        prizesWaiting: prizes.waiting,
        historySynced: history ? history.synced : -1,
      };
    },
  },
  {
    name: 'bounties',
    scope:
      "Matches recorded PvP kills from the Console's combat history to open bounties, puts unclaimed wins back on the board, refunds bounties that ran out and finishes interrupted bounty payments and refunds. Moves Solaris only between player bank vaults, never the game.",
    intervalMs: 60_000,
    timeoutMs: 120_000,
    retryBudget: 5,
    cooldownMs: 5 * 60_000,
    async run() {
      const { tickBounties } = await import('../../features/bounties/server/service');
      const result = await tickBounties();
      return { ...result, supported: result.supported ? 1 : 0 };
    },
  },
  {
    name: 'bank-auctions',
    scope:
      'Ends bank auctions when their time runs out (the winner gets the item, the seller the winning bid), gives beaten bids and unsold items back, and finishes interrupted auction settlements. Moves only between player bank vaults, never the game.',
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 5 * 60_000,
    async run() {
      const { tickAuctionsNow } = await import('../../features/bank/server/auction-service');
      return tickAuctionsNow();
    },
  },
  {
    name: 'bank-recurring',
    scope:
      "Pays recurring bank transfers (#167) when they are due: weekly or monthly Solaris from a member's bank vault into a guild bank (as a guild bank deposit, after a fresh roster check) or another member's bank vault, skipping and recording payments that cannot be made, finishing interrupted payments with the same idempotent steps, and cancelling share codes nobody accepted within seven days. Moves only between bank vaults, never the game.",
    intervalMs: 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 5 * 60_000,
    async run() {
      const { tickRecurringNow } = await import('../../features/bank/server/recurring-service');
      // One-off member payments (#120) share this pass, so an interrupted one is finished too.
      const { recoverPaymentsNow } = await import('../../features/bank/server/payment-service');
      await recoverPaymentsNow();
      // Interrupted duels (#122) hold both stakes until they are finished here.
      const { recoverDuelsNow } = await import('../../features/bank/server/duel-service');
      await recoverDuelsNow();
      return tickRecurringNow();
    },
  },
  {
    name: 'weekly-races',
    scope:
      "Records the PvP kills and playtime totals into the running week of the weekly PvP and playtime races, closes finished weeks and archives their final results for the Past weeks picker, records which characters are online for the daily login streaks, and notices when a character on the staff watchlist logs in (#171), all from one shared directory crawl. Reads only: race prizes and streak rewards go to the members' player banks when they collect them.",
    intervalMs: 5 * 60_000,
    timeoutMs: 120_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { crawlPlayerDirectory, playtimeReading, tickRace } =
        await import('../../features/weekly-races/server/race');
      const { tickStreaks } = await import('../../features/login-streaks/server/streaks');
      const pvp = await tickRace('pvp').catch(() => null);
      // One directory crawl feeds both the playtime race and the daily login streaks.
      const rows = await crawlPlayerDirectory().catch(() => null);
      const playtime = rows
        ? await (async () => tickRace('playtime', Date.now(), undefined, playtimeReading(rows)))().catch(() => null)
        : null;
      const streaks = rows ? await tickStreaks(rows).catch(() => null) : null;
      // The staff watchlist (#171) rides on the same crawl; it adds no Console reads of its own.
      const { tickWatchlist } = await import('../../features/staff/server/watchlist');
      const watch = rows ? await tickWatchlist(rows).catch(() => null) : null;
      if (!pvp && !playtime && !streaks) throw new Error('Neither weekly race nor the login streaks could be read');
      // Archive closed weeks' final results for the Past weeks picker (#117); reads only stored records.
      const { syncRaceHistory } = await import('../../features/race-history/server/history');
      const pvpHistory = await syncRaceHistory('pvp').catch(() => null);
      const playtimeHistory = await syncRaceHistory('playtime').catch(() => null);
      return {
        pvpRecorded: pvp?.recorded ?? -1,
        playtimeRecorded: playtime?.recorded ?? -1,
        closed: (pvp?.closed ?? 0) + (playtime?.closed ?? 0),
        streaksOnline: streaks?.supported ? streaks.online : -1,
        streakDaysPlayed: streaks?.played ?? 0,
        watchlistLogins: watch?.supported ? watch.logins : -1,
        watchlistExpired: watch?.expired ?? 0,
        historySynced: pvpHistory && playtimeHistory ? pvpHistory.synced + playtimeHistory.synced : -1,
      };
    },
  },
  {
    name: 'guild-wars',
    scope:
      'Records each guild’s PvP kills and deaths, and kills between guilds, into the running week of the guild wars scoreboard, re-reads guild rosters every 15 minutes, closes finished weeks and folds each closed week once into its monthly season summary (#130). Reads only.',
    intervalMs: 5 * 60_000,
    timeoutMs: 120_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickGuildWars } = await import('../../features/guild-wars/server/war');
      const result = await tickGuildWars();
      // Season summaries (#130): every closed week still on record goes into its month's season, once.
      const { foldClosedWeeks } = await import('../../features/guild-wars/server/seasons');
      const seasonWeeks = await foldClosedWeeks();
      return { ...result, roster: result.roster ? 1 : 0, supported: result.supported ? 1 : 0, seasonWeeks };
    },
  },
  {
    name: 'scheduled-announcements',
    scope:
      'Queues each scheduled Discord announcement (#152) as an ordinary bot announce job once its time has come, marks entries that were taken but never confirmed as failed and drops finished entries after seven days. Never posts to Discord itself and never queues an entry twice.',
    intervalMs: 30_000,
    timeoutMs: 20_000,
    retryBudget: 5,
    cooldownMs: 5 * 60_000,
    async run() {
      const { postDueAnnouncements } = await import('../../features/bot/server/scheduled-announcements');
      return postDueAnnouncements();
    },
  },
  {
    name: 'economy-circulation',
    scope:
      'Records the Solari characters hold in game (the Solaris leaderboard total) once per board reading for the administrators’ economy overview (#148). Uses only the board the Solaris crawl already stored; never contacts the Console or the game.',
    intervalMs: 10 * 60_000,
    timeoutMs: 20_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { recordCirculation } = await import('../../features/economy/server/circulation');
      return recordCirculation();
    },
  },
  {
    name: 'guild-leaderboards',
    scope:
      'Rebuilds the weekly and all-time guild leaderboards (#149) from the Solaris, race, dungeon and guild wars records and adds finished dungeon weeks to the all-time run tally once each. Reads only other workers’ records; never contacts the Console or the game.',
    intervalMs: 10 * 60_000,
    timeoutMs: 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { tickGuildLeaderboards } = await import('../../features/guild-leaderboards/server/board');
      return tickGuildLeaderboards();
    },
  },
  {
    name: 'spice-history',
    scope:
      'Records which Deep Desert spice fields bloomed in each wipe cycle (#123): every field id the shared Deep Desert world reading lists, once per cycle, with its sector, size and first-seen time, keeping the running cycle and the eight before it. Reads the same world reading the map uses; never contacts the game or stores anything about players.',
    intervalMs: 5 * 60_000,
    timeoutMs: 45_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { recordSpiceFromWorld } = await import('../../features/map/server/spice-history');
      return recordSpiceFromWorld();
    },
  },
  {
    name: 'resource-heatmap',
    scope:
      "Samples the live maps' shared Console marker reading every ten minutes for the resource heatmap (#122): per UTC day, how many readings were taken and in how many each resource type (active spice, flour sand, ores, scrap, plants) was on each 500 m cell. Reads only what the map already shows; never contacts the game and records nothing about players.",
    intervalMs: 10 * 60_000,
    timeoutMs: 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { recordHeatmapFromMaps } = await import('../../features/map/server/heatmap');
      return recordHeatmapFromMaps();
    },
  },
  {
    name: 'advent-delivery',
    scope:
      'Delivers advent calendar gifts that members already claimed to characters who are offline (each gift at most once). Never opens a door on its own.',
    intervalMs: 60_000,
    timeoutMs: 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { deliverQueuedGifts } = await import('../../features/advent/server/claims');
      return deliverQueuedGifts();
    },
  },
  {
    name: 'status-checks',
    scope:
      "Checks the game server, Console API, live map feed, Redis (including the 80% memory alert) and the bot's last check-in once a minute for the Service status board, and records the health timeline. Reads only; never changes game or Console state.",
    intervalMs: 60_000,
    timeoutMs: 30_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runStatusWorker } = await import('../../features/server-status/server/history');
      return runStatusWorker();
    },
  },
  {
    name: 'weekly-report',
    scope:
      'Once a week (Monday) sends each owner one direct message about the dashboard’s own health and resource use. Reads only the dashboard’s own records.',
    intervalMs: 60 * 60_000,
    timeoutMs: 60_000,
    retryBudget: 3,
    cooldownMs: 60 * 60_000,
    async run() {
      const { sendWeeklyReport } = await import('../../features/server-status/server/weekly-report');
      const health = await Promise.all(WORKERS.map((worker) => readWorkerHealth(worker.name).catch(() => null)));
      const sent = await sendWeeklyReport(health.flatMap((entry) => (entry ? [entry] : [])));
      return { sent: sent ? 1 : 0 };
    },
  },
  {
    name: 'upkeep-watch',
    scope:
      "Re-reads enrolled members' bases (water and generator) about every 30 minutes for the Upkeep page and queues one low-upkeep Discord DM per drop for the bot's reminders feed. Reads only; never changes game state.",
    intervalMs: 2 * 60_000,
    timeoutMs: 90_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runUpkeepWatch } = await import('../../features/upkeep/server/watch');
      return runUpkeepWatch();
    },
  },
  {
    name: 'market-alerts',
    scope:
      "Re-reads the lowest asking price of enrolled members' market planner watches about every 10 minutes and queues one Discord DM per threshold crossing for the bot's reminders feed. Reads only; never buys, lists or changes game state.",
    intervalMs: 2 * 60_000,
    timeoutMs: 90_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runMarketAlertWatch } = await import('../../features/market/server/alert-watch');
      return runMarketAlertWatch();
    },
  },
  {
    name: 'market-history',
    scope:
      'Walks the shared market listing (up to 20 pages of 25, most listed first) every 10 minutes and records one observed lowest ask per item and grade, so price charts fill in without anyone browsing. Console GET reads only; never buys, lists or changes game state.',
    intervalMs: 10 * 60_000,
    timeoutMs: 2 * 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runMarketHistoryRecorder } = await import('../../features/market/server/history-recorder');
      return runMarketHistoryRecorder();
    },
  },
  {
    name: 'redis-backup',
    scope:
      'Writes a Redis backup file to REDIS_BACKUP_DIR when one is due and prunes old ones. Reads Redis only; never restores.',
    intervalMs: 15 * 60_000,
    timeoutMs: 10 * 60_000,
    retryBudget: 3,
    cooldownMs: 60 * 60_000,
    async run() {
      const { runScheduledBackup } = await import('../../features/monitoring/server/redis-backups');
      return runScheduledBackup();
    },
  },
  {
    name: 'redis-memory-report',
    scope:
      "Once per UTC day measures every Redis key's memory by key group and compares it with the snapshot from a week earlier for the owner's growth report (#158). Reads keys only; writes only its own report keys.",
    intervalMs: 60 * 60_000,
    timeoutMs: 5 * 60_000,
    retryBudget: 3,
    cooldownMs: 60 * 60_000,
    async run() {
      const { runKeyGroupReport } = await import('../../features/server-status/server/redis-memory');
      return runKeyGroupReport();
    },
  },
  {
    name: 'web-push',
    scope:
      'Pushes new inbox alerts to members who turned on device notifications, honouring their preferences. Reads inboxes only; never changes game state.',
    intervalMs: 5 * 60_000,
    timeoutMs: 4 * 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runPushPass } = await import('../../features/inbox/server/push');
      return runPushPass();
    },
  },
  {
    name: 'base-backups-learn',
    scope:
      'Teaches the base backup converter on its own: every BASE_BACKUP_AUTO_LEARN_MINUTES (30) it exports every base never learned from the Console and every base again six hours after it was last learned, and picks up newly placed bases between runs (failed exports wait six hours); it learns their piece types and the game version. Console GET reads only; never changes game state.',
    intervalMs: 2 * 60_000,
    // Exports start within a six-minute budget and each may take up to five; a run cut short resumes next tick.
    timeoutMs: 12 * 60_000,
    retryBudget: 5,
    cooldownMs: 15 * 60_000,
    async run() {
      const { runAutoLearn } = await import('../../features/base-backups/server/auto-learn');
      return runAutoLearn();
    },
  },
];
export function startBackgroundWorkers() {
  startWorkers(WORKERS);
}

/** Names only, for the administrator health overview. */
export function backgroundWorkerNames(): string[] {
  return WORKERS.map((worker) => worker.name);
}
