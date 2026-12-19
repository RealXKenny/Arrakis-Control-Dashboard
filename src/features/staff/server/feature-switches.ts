import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { FEATURE_SWITCH_INFO, FEATURE_SWITCHES, featureForApiPath, type FeatureSwitchId } from '../feature-switches';
import { readSiteSettings } from './store';

/**
 * Server checks for feature switches (#211). Settings come from the site settings record with its 10-second
 * in-process cache, so a switch reaches every instance within about ten seconds and a check costs no Redis call most
 * of the time. If the settings cannot be read, every feature counts as on: an outage of the settings record must not
 * take features down (the same rule the banner and maintenance mode follow).
 */

/** The switched-off features right now. */
export async function featuresOff(): Promise<Set<FeatureSwitchId>> {
  const settings = await readSiteSettings().catch(() => ({ featuresOff: undefined }));
  return new Set(FEATURE_SWITCHES.filter((id) => settings.featuresOff?.[id]));
}

export async function featureOn(id: FeatureSwitchId): Promise<boolean> {
  return !(await featuresOff()).has(id);
}

export function featureOffError(id: FeatureSwitchId): AppError {
  return new AppError(
    `${FEATURE_SWITCH_INFO[id].label} is turned off by the administrators right now.`,
    503,
    'FEATURE_OFF',
    true,
  );
}

export async function assertFeatureOn(id: FeatureSwitchId): Promise<void> {
  if (!(await featureOn(id))) throw featureOffError(id);
}

/**
 * Refuse an API call under a switched-off feature's paths. Paths outside every switch return at once without reading
 * the settings, so other routes pay nothing.
 */
export async function assertApiFeatureOn(pathname: string): Promise<void> {
  const id = featureForApiPath(pathname);
  if (id) await assertFeatureOn(id);
}

/** `assertApiFeatureOn` for callers that answer errors themselves: the refusal, or null when the call may go on. */
export async function apiFeatureOffError(pathname: string): Promise<AppError | null> {
  const id = featureForApiPath(pathname);
  return id && !(await featureOn(id)) ? featureOffError(id) : null;
}
