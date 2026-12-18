import '../../../lib/assert-server';
import type { ReactNode } from 'react';
import { Notice } from '../../../components/ui/page-header';
import { Phrase } from '../../../lib/i18n/context';
import { FEATURE_SWITCH_INFO, type FeatureSwitchId } from '../feature-switches';
import { featureOn } from '../server/feature-switches';

/** What members see instead of a feature's pages while an administrator has it switched off (#211). */
export function FeatureOffNotice({ feature }: { feature: FeatureSwitchId }) {
  return (
    <Notice title={FEATURE_SWITCH_INFO[feature].label} tone="warn">
      <Phrase>{'This feature is turned off by the administrators right now. Please check back later.'}</Phrase>
    </Notice>
  );
}

/**
 * Renders `children` only while `feature` is switched on, else the notice. Used by the casino and bank route layouts.
 * A layout is kept while members move between pages of the same section, so someone already inside it keeps the
 * open pages until they leave; every API call of the feature is refused at once either way (`route()`).
 */
export async function FeatureGate({ feature, children }: { feature: FeatureSwitchId; children: ReactNode }) {
  return (await featureOn(feature)) ? children : <FeatureOffNotice feature={feature} />;
}
