import type { ReactNode } from 'react';
import { FeatureGate } from '../../../features/staff/components/feature-gate';

/** Every casino page closes while an administrator has the casino switched off (#211). */
export default function CasinoLayout({ children }: { children: ReactNode }) {
  return <FeatureGate feature="casino">{children}</FeatureGate>;
}
