import './lib/assert-server';

const globals = globalThis as typeof globalThis & { arrakisDashboardStartup?: boolean };

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.NEXT_PHASE === 'phase-production-build') return;
    if (globals.arrakisDashboardStartup) return;
    globals.arrakisDashboardStartup = true;

    const { createLogger } = await import('./lib/logger');
    const startup = createLogger('STARTUP');
    const { version } = await import('../package.json');
    // The launcher (scripts/server-launcher.mjs) clears the console and prints the banner before anything else starts.
    if (process.env.ARRAKIS_BANNER_SHOWN !== '1')
      startup.header(`ARRAKIS CONTROL v${version}`, 'Dune: Awakening Dashboard');
    startup.info('Starting dashboard', {
      version,
      environment: process.env.NODE_ENV || 'development',
      runtime: process.version,
    });

    // Dev note: a misconfigured production server that smiles and serves anyway is a trap with a welcome mat.
    // Configuration errors stop startup (Next refuses to serve when register() throws); only the optional warm-up
    // steps below may fail without taking the site down. The reason names variables, never their values.
    const { validateProductionEnv, redisTransportWarnings, consoleTransportWarnings } = await import('./config/env');
    let env: ReturnType<typeof validateProductionEnv>;
    try {
      env = validateProductionEnv();
    } catch (error) {
      startup.error('Production configuration is invalid; refusing to start', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      throw error;
    }
    if (env.CHAT_ENABLED) {
      const { getChatPublisher } = await import('./features/chat/server/publisher');
      getChatPublisher();
    }
    startup.info('Runtime configuration validated');
    const { startBackgroundWorkers } = await import('./server/workers');
    startBackgroundWorkers();
    if (env.DISCORD_BOT_TOKEN && env.COMMUNITY_EVENTS_CHANNEL_ID) {
      const { startCommunityEventAnnouncements } = await import('./features/events/server/announce');
      startCommunityEventAnnouncements();
    }

    try {
      for (const warning of [...redisTransportWarnings(env), ...consoleTransportWarnings(env)]) startup.warn(warning);
      if (env.REDIS_URL) {
        const { getRedisPool } = await import('./lib/redis/pool');
        getRedisPool();
        startup.info('Redis pool configured for dashboard data', {
          mode: env.REDIS_CLUSTER_NODES ? 'cluster' : 'standalone',
          connections: 4,
        });
      }

      const { warmupDuneClient } = await import('./server/integrations/dune');
      startup.info('Connecting to Dune Console');
      try {
        await warmupDuneClient();
        startup.info('Dune Console connection ready');
      } catch (error) {
        // A Console that is briefly unreachable at boot must not disable the recorder until the next restart.
        // Pages keep serving cached readings and recover on their own once the Console answers.
        const { describeOperationalError } = await import('./lib/errors');
        startup.warn('Dune Console is not reachable yet; continuing and retrying in the background', {
          reason: describeOperationalError(error),
        });
      }

      if (env.GAME_DATABASE_URL) {
        // Never awaited: a slow or unreachable database must not hold up startup.
        const { connectGameDb } = await import('./server/integrations/game-db');
        void connectGameDb();
      }

      const { startPopulationRecorder } = await import('./features/portal/server/population');
      startPopulationRecorder();
      startup.info('Population recorder started');
      if (env.CACHE_WARMUP === 'on') {
        // Never awaited: pages are served while the most used readings fill in the background (#176).
        const { startCacheWarmup } = await import('./server/warmup');
        void startCacheWarmup(createLogger('WARMUP'));
        startup.info('Cache warm-up started in the background');
      }
      startup.info('Dashboard services ready');
    } catch (error) {
      startup.error('Dashboard startup failed', error);
      return;
    }
  }
}
