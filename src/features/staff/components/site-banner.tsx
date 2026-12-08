import '../../../lib/assert-server';
import { liveAnnouncement } from '../model';
import { readSiteSettings } from '../server/store';

/** The administrators' announcement banner, on every page for everyone. Renders nothing when none is live. */
export async function SiteBanner() {
  const announcement = liveAnnouncement(await readSiteSettings().catch(() => ({})));
  if (!announcement) return null;
  return (
    <div
      role={announcement.tone === 'warn' ? 'alert' : 'status'}
      data-site-banner={announcement.tone}
      className={`site-banner border-b px-4 py-2 text-center text-sm ${
        announcement.tone === 'warn'
          ? 'border-status-warn/40 bg-status-warn/15 text-sand-50'
          : 'border-spice-500/30 bg-spice-500/10 text-sand-50'
      }`}
    >
      {announcement.text}
    </div>
  );
}
