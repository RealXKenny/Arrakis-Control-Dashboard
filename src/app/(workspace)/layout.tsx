import type { ReactNode } from 'react';
import { requireSession } from '../../features/auth/server/session';

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  // Early redirect only; each page re-checks, because layouts are skipped on partial navigation.
  await requireSession();
  // On desktop the page sits in one big Console-style panel (styles/console.css .page-card).
  return (
    <div className="workspace-container">
      <div className="page-card">{children}</div>
    </div>
  );
}
