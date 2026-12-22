import { Phrase } from '../../../lib/i18n/context';

/** Shown on every page while the dashboard runs with sample data (`npm run demo`). */
export function DemoBanner() {
  return (
    <p
      role="status"
      className="relative z-[5] bg-spice-500 px-4 py-1.5 text-center text-xs font-bold text-obsidian-950"
    >
      <Phrase>{'DEMO MODE: sample data only. Nothing here reaches a game server, Discord or live records.'}</Phrase>
    </p>
  );
}
