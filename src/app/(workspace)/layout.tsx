import type { ReactNode } from 'react';
import { requireSession } from '../../features/auth/server/session';
import { MaintenanceNotice } from '../../features/staff/components/maintenance-notice';
import { staffMenuLevel } from '../../features/staff/server/levels';
import { readSiteSettings } from '../../features/staff/server/store';

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  // Early redirect only; each page re-checks, because layouts are skipped on partial navigation.
  const session = await requireSession();
  // Maintenance mode (features/staff): members see the message; staff keep working.
  const maintenance = (await readSiteSettings().catch(() => ({}) as Awaited<ReturnType<typeof readSiteSettings>>))
    .maintenance;
  const blocked = maintenance && (await staffMenuLevel(session)) === 'member';
  // On desktop the page sits in one big Console-style panel (styles/console.css .page-card).
  return (
    <div className="workspace-container">
      <div className="page-card">{blocked ? <MaintenanceNotice message={maintenance.message} /> : children}</div>
    </div>
  );
}
