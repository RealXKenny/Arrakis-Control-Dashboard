'use client';

import Script from 'next/script';
import { KOFI_SCRIPT_URL } from '../kofi';

type KofiOverlay = { draw: (page: string, options: Record<string, string>) => void };

declare global {
  interface Window {
    kofiWidgetOverlay?: KofiOverlay;
  }
}

/** Ko-fi's floating "Support me" button (bottom corner) with Kenny's colours. Drawn once, after the page is interactive. */
export function KofiWidget({ page, nonce }: { page: string; nonce?: string }) {
  return (
    <Script
      id="kofi-overlay-widget"
      src={KOFI_SCRIPT_URL}
      strategy="lazyOnload"
      nonce={nonce}
      onLoad={() => {
        // onLoad runs once: the root layout never remounts, so the overlay is drawn a single time.
        window.kofiWidgetOverlay?.draw(page, {
          type: 'floating-chat',
          'floating-chat.donateButton.text': 'Support me',
          'floating-chat.donateButton.background-color': '#00b9fe',
          'floating-chat.donateButton.text-color': '#fff',
        });
      }}
    />
  );
}
