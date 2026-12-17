import { Phrase } from '../../../lib/i18n/context';
import type { ReactNode } from 'react';
import { formatNumberFor } from '../../../lib/format';
import { serverFormat } from '../../../lib/i18n/server-format';

/**
 * The avatar stage on the Character page. Kenny plans a 3D model of the player's in-game character wearing their
 * equipped clothing here; until then the stage shows a silhouette. The viewer mounts inside `[data-avatar-stage]`
 * (a fixed 3:4 portrait box), so adding it later does not move the rest of the page. While the stage shows the
 * silhouette it carries a "Coming soon" tag, so players know the model is on its way.
 */
export async function CharacterAvatar({
  name,
  level,
  guild,
  children,
}: {
  name: string;
  level: number | null | undefined;
  guild: string | null | undefined;
  /** The future 3D viewer. Leave empty to show the silhouette. */
  children?: ReactNode;
}) {
  const fmt = await serverFormat();
  return (
    <section
      className="panel mb-6 break-inside-avoid overflow-hidden rounded-[14px] p-0"
      aria-label={name}
      data-character-avatar
    >
      <div
        data-avatar-stage
        className="relative mx-auto aspect-[3/4] max-h-[28rem] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,rgb(201_164_106/0.22),transparent_60%),linear-gradient(180deg,#2a2220_0%,#141213_70%,#0d0f12_100%)]"
      >
        {children ?? (
          <svg
            aria-hidden="true"
            viewBox="0 0 120 160"
            className="absolute inset-x-0 bottom-[8%] mx-auto h-[78%] text-dune-400/35"
            fill="currentColor"
          >
            {/* A hooded wanderer in a stillsuit cloak. */}
            <path d="M60 10c-13 0-21 10-21 23 0 9 4 16 9 20l-2 5C34 61 24 70 20 84l-6 40c-1 6 3 10 8 10h6l4 22h56l4-22h6c5 0 9-4 8-10l-6-40c-4-14-14-23-26-26l-2-5c5-4 9-11 9-20 0-13-8-23-21-23Z" />
          </svg>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[18%] bottom-[5%] h-[6%] rounded-[50%] bg-dune-400/15 blur-md"
        />
        {children ? null : (
          <p
            data-avatar-coming-soon
            className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full border border-dune-400/40 bg-[#141213]/80 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dune-300"
          >
            <Phrase>{'Coming soon'}</Phrase>
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-sand-200/10 px-5 py-3">
        <p className="min-w-0 truncate text-sm font-bold text-sand-50">{name}</p>
        <p className="shrink-0 text-xs text-sand-400">
          <Phrase>{'Level'}</Phrase> {formatNumberFor(fmt.locale, level ?? null, 0)}
          {guild ? <span className="text-sand-500"> · {guild}</span> : null}
        </p>
      </div>
    </section>
  );
}
