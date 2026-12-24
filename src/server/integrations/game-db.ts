import '../../lib/assert-server';
import { Pool } from 'pg';
import { getServerEnv } from '../../config/env';
import { describeOperationalError } from '../../lib/errors';
import { createLogger } from '../../lib/logger';

/**
 * Read-only queries against the game server's PostgreSQL, for what the Console API does not offer (#186, #237). Off
 * unless `GAME_DATABASE_URL` is set. Every session is read-only and time limited; give it a login that can only
 * `SELECT` as well. Errors never carry the connection string.
 */
const globalPool = globalThis as typeof globalThis & { gameDbPool?: Pool; gameDbAnnounced?: boolean };
const log = createLogger('GAME-DB');

export function gameDbEnabled(): boolean {
  return Boolean(getServerEnv().GAME_DATABASE_URL);
}

export async function readGameDb<T extends Record<string, unknown>>(sql: string): Promise<T[]> {
  const url = getServerEnv().GAME_DATABASE_URL;
  if (!url) throw new Error('The game database is not configured.');
  if (!globalPool.gameDbPool) {
    const pool = new Pool({
      connectionString: url,
      max: 2,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 30_000,
      statement_timeout: 10_000,
      options: '-c default_transaction_read_only=on',
    });
    // An idle connection dropped by the server must not crash the process.
    pool.on('error', () => {
      globalPool.gameDbAnnounced = false;
    });
    globalPool.gameDbPool = pool;
  }
  const { rows } = await globalPool.gameDbPool.query<T>(sql);
  // Once, and again after a dropped connection: never the address or the login.
  if (!globalPool.gameDbAnnounced) {
    globalPool.gameDbAnnounced = true;
    log.info('Connected to the Dune game database (read-only)');
  }
  return rows;
}

/** Opens the connection at startup so the log says whether the game database can be reached. Never throws. */
export async function connectGameDb(): Promise<void> {
  if (!gameDbEnabled()) return;
  try {
    await readGameDb('SELECT 1');
  } catch (error) {
    log.warn('Could not connect to the Dune game database', { reason: describeOperationalError(error) });
  }
}
