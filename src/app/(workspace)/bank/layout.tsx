import type { ReactNode } from 'react';
import { FeatureGate } from '../../../features/staff/components/feature-gate';

/** The bank page closes while an administrator has the player bank switched off (#211). */
export default function BankLayout({ children }: { children: ReactNode }) {
  return <FeatureGate feature="bank">{children}</FeatureGate>;
}
