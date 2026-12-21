/**
 * Redis backups from the command line (#30). Uses REDIS_URL / REDIS_CLUSTER_NODES from .env or the environment.
 *
 *   npm run redis:backup -- create [directory]           # write a backup now (default: REDIS_BACKUP_DIR)
 *   npm run redis:backup -- list [directory]
 *   npm run redis:backup -- verify <file>                # checksum and size against the manifest
 *   npm run redis:backup -- restore <file>               # dry run: what would be written, what already exists
 *   npm run redis:backup -- restore <file> --apply       # write missing keys, keep existing ones
 *   npm run redis:backup -- restore <file> --apply --replace   # overwrite existing keys too
 *
 * Stop the dashboard before restoring with --replace.
 */
import {
  createBackup,
  listBackups,
  openBackupConnection,
  restoreBackup,
  verifyBackup,
} from '../../src/lib/redis/backup';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: rely on the process environment.
}

const [command, target] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const flags = new Set(process.argv.slice(2).filter((arg) => arg.startsWith('--')));
const directory = target ?? process.env.REDIS_BACKUP_DIR;

async function main(): Promise<number> {
  if (command === 'list') {
    if (!directory) throw new Error('Name a directory or set REDIS_BACKUP_DIR.');
    for (const backup of await listBackups(directory))
      console.log(
        `${backup.createdAt}  ${String(backup.keys).padStart(7)} keys  ${backup.bytes} bytes  ${backup.file}`,
      );
    return 0;
  }
  if (command === 'verify') {
    if (!target) throw new Error('Name the backup file.');
    const result = await verifyBackup(target);
    console.log(result.ok ? `OK: ${result.manifest?.keys} keys, checksum matches.` : `FAILED: ${result.reason}`);
    return result.ok ? 0 : 2;
  }
  if (command !== 'create' && command !== 'restore') {
    console.log('Usage: npm run redis:backup -- create|list|verify|restore [path] [--apply] [--replace]');
    return 1;
  }
  const connection = openBackupConnection({
    REDIS_URL: process.env.REDIS_URL,
    REDIS_CLUSTER_NODES: process.env.REDIS_CLUSTER_NODES,
  });
  connection.on('error', () => undefined);
  try {
    if (command === 'create') {
      if (!directory) throw new Error('Name a directory or set REDIS_BACKUP_DIR.');
      const retention = Number(process.env.REDIS_BACKUP_RETENTION ?? 14) || 14;
      const manifest = await createBackup(connection, { directory, retention });
      console.log(`Wrote ${manifest.file}: ${manifest.keys} keys (${manifest.skipped} short-lived keys skipped).`);
      return 0;
    }
    if (!target) throw new Error('Name the backup file.');
    const apply = flags.has('--apply');
    const report = await restoreBackup(connection, target, { apply, replace: flags.has('--replace') });
    console.log(`${apply ? 'RESTORED' : 'DRY RUN'}: ${report.total} keys in the backup`);
    console.log(`  already present: ${report.existing}${apply && !flags.has('--replace') ? ' (kept)' : ''}`);
    if (apply) console.log(`  written:         ${report.restored}`);
    else console.log('Re-run with --apply to write missing keys, or --apply --replace to overwrite existing ones.');
    return 0;
  } finally {
    connection.disconnect();
  }
}

main().then(
  (code) => (process.exitCode = code),
  (error: unknown) => {
    console.error(`Backup command failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    process.exitCode = 1;
  },
);
