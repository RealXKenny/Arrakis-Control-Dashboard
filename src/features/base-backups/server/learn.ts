import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getDuneClient } from '../../../server/integrations/dune';
import { detectFileKind, learnFromBackup } from '../converter/convert';
import type { BaseBackup } from '../converter/types';
import { librarySummary, loadLibrary, updateLibrary } from './library';
import { readAutoLearnState } from './auto-learn';

export const learnSchema = z.union([
  z.object({ baseId: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER) }).strict(),
  z.object({ backup: z.unknown() }).strict(),
]);

/**
 * Teaches the converter from a live base (the Console exports it as a backup) or an uploaded backup file. Learned
 * templates go into every converted file, so only administrators may call this.
 */
export async function learnTemplates(input: z.infer<typeof learnSchema>) {
  let backup: unknown;
  if ('baseId' in input) {
    try {
      backup = await getDuneClient().request(
        'GET',
        `/api/bases/${encodeURIComponent(String(input.baseId))}/export-backup`,
        { timeoutMs: 60_000 },
      );
    } catch {
      throw new AppError(
        'The server could not export that base. Check the base ID and that the dashboard key may export backups.',
        502,
        'EXPORT_FAILED',
        true,
      );
    }
  } else backup = input.backup;
  if (detectFileKind(backup) !== 'backup')
    throw new AppError('That is not a base backup file.', 400, 'NOT_A_BACKUP', true);
  // Dev note: every backup taught here is another page in the Mentat's building manual.
  const learned = await updateLibrary(async (library) => {
    const result = learnFromBackup(backup as BaseBackup, library);
    return { library: result.library, result };
  });
  if (!learned) throw new AppError('The converter is busy learning. Try again in a minute.', 409, 'BUSY', true);
  return {
    newPlaceables: learned.newPlaceables,
    newPieces: learned.newPieces,
    library: librarySummary(learned.library),
  };
}

export async function adminLibrary() {
  const [library, state] = await Promise.all([loadLibrary(), readAutoLearnState()]);
  return {
    ...librarySummary(library),
    autoLearn: {
      basesKnown: state.basesKnown,
      basesLearned: Object.keys(state.learned).length,
      lastRunAt: state.lastRunAt ? new Date(state.lastRunAt).toISOString() : null,
      lastLearnedAt: state.lastLearnedAt ? new Date(state.lastLearnedAt).toISOString() : null,
      lastNewTypes: state.lastNewTypes,
      lastError: state.lastError,
    },
  };
}
