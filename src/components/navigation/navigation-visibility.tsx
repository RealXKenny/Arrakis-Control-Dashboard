'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { staffNavigationFlags, type NavigationVisibility } from './nav-config';

const Visibility = createContext<NavigationVisibility>({});

/** Which permission-gated menu entries this viewer sees. A hint only: every gated page re-checks access itself. */
export function NavigationVisibilityProvider({
  staff,
  staffPages,
  featuresOff,
  children,
}: {
  staff: 'member' | 'moderator' | 'admin' | 'owner';
  /** Staff page path -> whether this viewer's tier opens it under the owner's page-tier choices (#173). */
  staffPages?: Readonly<Record<string, boolean>>;
  /** Feature switches an administrator turned off (#211); their menu entries are hidden. */
  featuresOff?: readonly string[];
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ featureFlags: staffNavigationFlags(staff, staffPages), featuresOff }),
    [staff, staffPages, featuresOff],
  );
  return <Visibility.Provider value={value}>{children}</Visibility.Provider>;
}

export function useNavigationVisibility(): NavigationVisibility {
  return useContext(Visibility);
}
