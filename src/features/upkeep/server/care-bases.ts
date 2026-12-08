import '../../../lib/assert-server';
import { getNumber } from '../../../lib/format';
import { extractBases, getBaseId } from '../../bases/view-model';
import type { PortalProfile } from '../../portal/view-model';
import type { CareBase } from '../care';

const MAX_BASES = 20;
const numericId = (value: string) => /^[1-9][0-9]{0,15}$/.test(value);

/** Generator runtime counts only when the Console reported a value; the portal gauge's zero default is not evidence. */
function generatorSeconds(raw: Record<string, unknown>): number | null {
  if (raw.generatorDataAvailable === false) return null;
  const value = getNumber(
    raw.generatorRuntimeSeconds,
    raw.generator_runtime_seconds,
    raw.generatorRuntime,
    raw.generator_runtime,
    raw.powerSeconds,
    raw.power_seconds,
  );
  return value === null || value < 0 ? null : value;
}

export function careBases(profile: PortalProfile): { bases: CareBase[]; limited: boolean; unsupported: number } {
  const raw = new Map<string, Record<string, unknown>>();
  (extractBases({ details: profile.details }) as Array<Record<string, unknown>>).forEach((base, index) => {
    raw.set(String(getBaseId(base) ?? `base-${index}`), base);
  });
  const supported = profile.bases.filter((base) => numericId(base.id));
  return {
    bases: supported.slice(0, MAX_BASES).map((base) => ({
      id: base.id,
      name: base.name,
      owned: base.owned,
      water: { percent: base.water.percent, text: base.water.text },
      generatorSeconds: generatorSeconds(raw.get(base.id) ?? {}),
    })),
    limited: supported.length > MAX_BASES,
    unsupported: profile.bases.length - supported.length,
  };
}
