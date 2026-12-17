import '../../../lib/assert-server';
import { createLogger } from '../../../lib/logger';
import type { EconomyView } from '../model';
import { readEconomyView } from './store';

const log = createLogger('ECONOMY');

/** The overview for `/admin/economy` (#148), or null when Redis cannot be read (the page says so instead of zeros). */
export async function loadEconomyView(now = Date.now()): Promise<EconomyView | null> {
  try {
    return await readEconomyView(now);
  } catch (error) {
    log.warn('Could not read the economy overview.', error);
    return null;
  }
}
