/**
 * Owner database viewer (`/owner/database`): browser-safe shapes shared by the page and its API. Read-only.
 *
 * Redis is the dashboard's own store and is read directly. PostgreSQL belongs to the bot: the dashboard never connects
 * to it, the owner's request is queued here and the bot answers it on its next pull (`POST /api/v1/bot/database`).
 */

import type { RedisMemoryView } from '../server-status/redis-memory';

export type RedisKeyType = 'string' | 'hash' | 'list' | 'set' | 'zset' | 'stream' | 'none' | 'other';

export type RedisOverview = {
  keys: number;
  version: string | null;
  usedMemory: string | null;
  uptimeDays: number | null;
  cluster: boolean;
  /** Memory alert and weekly key-group growth (#158); null when the reading failed. */
  memory: RedisMemoryView | null;
};

export type RedisKeyRow = { key: string; type: RedisKeyType; ttl: number | null };

export type RedisScanPage = { pattern: string; cursor: string; keys: RedisKeyRow[] };

/** One entry of a hash, list, set, sorted set or stream, shown as text. */
export type RedisEntry = { field: string | null; value: string; score?: string };

export type RedisValueView = {
  key: string;
  type: RedisKeyType;
  ttl: number | null;
  /** Total entries (or string length in bytes). */
  size: number;
  /** True when the value is hidden because the key holds sign-in or security data. */
  hidden: boolean;
  /** True when only the first entries (or the start of a long string) are shown. */
  truncated: boolean;
  value: string | null;
  entries: RedisEntry[];
};

/** How many entries of one Redis value or rows of one table the viewer shows at once. */
export const REDIS_ENTRY_LIMIT = 200;
export const REDIS_STRING_LIMIT = 64 * 1024;
export const POSTGRES_PAGE_SIZES = [25, 50, 100] as const;

/* ---------------------------------------------------------------- PostgreSQL */

export type PostgresColumn = { name: string; type: string; nullable: boolean; hidden: boolean };

export type PostgresTable = { schema: string; name: string; estimatedRows: number; columns: PostgresColumn[] };

export type PostgresRowsPage = {
  schema: string;
  table: string;
  columns: PostgresColumn[];
  /** Cells as text; null is SQL NULL. Hidden columns read "[hidden]". */
  rows: Array<Array<string | null>>;
  offset: number;
  limit: number;
  /** Matching rows, counted up to 100,000 (`totalCapped` past that). */
  total: number;
  totalCapped: boolean;
  orderBy: string | null;
  descending: boolean;
};

export type PostgresRequest =
  | { kind: 'tables' }
  | {
      kind: 'rows';
      schema: string;
      table: string;
      offset: number;
      limit: number;
      orderBy: string | null;
      descending: boolean;
      filter: { column: string; contains: string } | null;
    };

export type PostgresResult = { kind: 'tables'; tables: PostgresTable[] } | ({ kind: 'rows' } & PostgresRowsPage);

export type PostgresRequestState = {
  id: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  createdAt: number;
  answeredAt: number | null;
  error: string | null;
  result: PostgresResult | null;
};

export type PostgresBotState = {
  /** When the bot last asked for database requests; null when it never has (older bot or no PostgreSQL). */
  lastSeenAt: number | null;
  /** The bot checks every few seconds while an owner has the page open; this many ms without a check means offline. */
  online: boolean;
};

/** Names a table or column may have in a request: plain SQL identifiers only, quoted by the bot. */
export const SQL_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_$]{0,62}$/;

/** Redis key search patterns: printable text, glob characters allowed. */
export const REDIS_PATTERN = /^[\x20-\x7e]{1,200}$/;
