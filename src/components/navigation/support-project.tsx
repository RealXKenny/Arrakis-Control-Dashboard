'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { usePhrase } from '../../lib/i18n/context';

/** The Ko-fi page from `KOFI_WIDGET`, or null when support is off (or inside Discord's Activity). */
const SupportPage = createContext<string | null>(null);

export function SupportPageProvider({ page, children }: { page: string | null; children: ReactNode }) {
  return <SupportPage.Provider value={page}>{children}</SupportPage.Provider>;
}

/** The top bar's "Support Project" link: the label on wide screens, the cup alone where space is short. */
export function SupportProjectButton() {
  const page = useContext(SupportPage);
  const tr = usePhrase();
  if (!page) return null;
  const label = tr('Support Project');
  return (
    <a
      href={`https://ko-fi.com/${page}`}
      target="_blank"
      rel="noopener noreferrer"
      className="support-project"
      aria-label={label}
      title={label}
    >
      <span className="support-project-label">{label}</span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 6h14a4 4 0 0 1 0 8h-.3A6 6 0 0 1 11 18H9a6 6 0 0 1-6-6V6Zm14 2v4a2 2 0 0 0 0-4ZM3 19h15v2H3v-2Z" />
        <path fill="#86198f" d="M10 14.5 7.2 11.8a1.9 1.9 0 0 1 2.8-2.6 1.9 1.9 0 0 1 2.8 2.6Z" />
      </svg>
    </a>
  );
}
