'use client';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { liveFor, pictureUrl, type LiveStream } from '../model';

/** Stream cards: preview frame, who is live, the stream's title and the channel's description. */
export function StreamGrid({ streams, featured = false }: { streams: LiveStream[]; featured?: boolean }) {
  const format = useFormat();
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${featured ? '' : 'xl:grid-cols-3'}`}>
      {streams.map((stream) => (
        <Card as="article" key={stream.login} className="panel overflow-hidden">
          <a
            href={`https://www.twitch.tv/${stream.login}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col"
          >
            <span className="relative block aspect-video bg-obsidian-950">
              {stream.preview && (
                // Twitch's own preview frame; it changes every few minutes, so it is not run through the optimizer.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pictureUrl(stream.preview)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover opacity-90 group-hover:opacity-100"
                />
              )}
              <span className="absolute left-3 top-3 rounded bg-obsidian-950/85 px-2 py-1 text-xs font-bold uppercase tracking-wider text-status-danger">
                ● <Phrase>{'Live'}</Phrase>
              </span>
              <span className="absolute bottom-3 right-3 rounded bg-obsidian-950/85 px-2 py-1 font-mono text-xs text-sand-100">
                {format.number(stream.viewers, 0)} <Phrase>{'watching'}</Phrase>
                <span suppressHydrationWarning>{liveFor(stream.startedAt) && ` · ${liveFor(stream.startedAt)}`}</span>
              </span>
            </span>
            <span className="flex flex-1 flex-col gap-3 p-4">
              <span className="flex items-center gap-3">
                {stream.avatar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pictureUrl(stream.avatar)}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 rounded-full border border-[var(--theme-border)]"
                  />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-sand-50 group-hover:text-spice-300">
                    {stream.name}
                  </span>
                  <span className="block truncate text-xs text-sand-400">{stream.game}</span>
                </span>
              </span>
              <span className="line-clamp-2 text-sm break-words text-sand-100">{stream.title}</span>
              {stream.about && <span className="line-clamp-2 text-xs break-words text-sand-400">{stream.about}</span>}
              {stream.tags.length > 0 && (
                <span className="mt-auto flex flex-wrap gap-2">
                  {stream.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[var(--theme-border)] px-2 py-0.5 text-xs text-sand-300"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              )}
            </span>
          </a>
        </Card>
      ))}
    </div>
  );
}
