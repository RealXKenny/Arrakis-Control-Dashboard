'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { staffNavigationFlags, type NavigationVisibility } from './nav-config';

const Visibility = createContext<NavigationVisibility>({});

/** Which permission-gated menu entries this viewer sees. A hint only: every gated page re-checks access itself. */
export function NavigationVisibilityProvider({
  staff,
  children,
}: {
  staff: 'member' | 'moderator' | 'admin' | 'owner';
  children: ReactNode;
}) {
  const value = useMemo(() => ({ featureFlags: staffNavigationFlags(staff) }), [staff]);
  return <Visibility.Provider value={value}>{children}</Visibility.Provider>;
}

export function useNavigationVisibility(): NavigationVisibility {
  return useContext(Visibility);
}
