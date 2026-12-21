'use client';
import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import Image from 'next/image';
import { detectBrokenImage } from '../../../lib/ui/image-fallback';
import { useId, useState } from 'react';
import { guildInitials } from '../details';
import type { GuildApplicationSummary } from '../applications';
import type { GuildRequirementListing } from '../requirements';
import { UnreadPill } from '../../../components/ui/form-controls';
import { ApplicationPanel } from './application-panel';

type Mode = 'application' | 'status' | 'chat' | null;

export function ListingCard({
  entry,
  summary,
  onUpdate,
}: {
  entry: GuildRequirementListing;
  summary: GuildApplicationSummary | null;
  onUpdate: (guildId: string, value: GuildApplicationSummary | null) => void;
}) {
  const [mode, setMode] = useState<Mode>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [missingLogo, setMissingLogo] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const detailsId = useId();
  const questionCount = entry.applicationQuestions?.length ?? 0;
  const open = mode !== null;

  return (
    <Card aria-labelledby={titleId} className="panel flex h-full flex-col gap-5 p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-xl border border-status-ok/50 px-2 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-widest text-status-ok">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-status-ok" />
          <Phrase>{'Recruiting'}</Phrase>
        </span>
        <span className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
          <Phrase>{'Community guild'}</Phrase>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {missingLogo ? (
          <span
            aria-hidden="true"
            className="flex size-[4.5rem] shrink-0 items-center justify-center rounded-xl border border-spice-500/40 bg-obsidian-900 font-mono text-xl font-bold text-spice-300"
          >
            {guildInitials(entry.guildName)}
          </span>
        ) : (
          <Image
            src={`/api/guilds/${encodeURIComponent(entry.guildId)}/logo?image=1`}
            alt={`${entry.guildName} logo`}
            width={72}
            height={72}
            unoptimized
            onError={() => setMissingLogo(true)}
            ref={detectBrokenImage(() => setMissingLogo(true))}
            className="size-[4.5rem] shrink-0 rounded-xl border border-sand-200/15 bg-obsidian-900 object-contain"
          />
        )}
        <div className="min-w-0">
          <h3 id={titleId} title={entry.guildName} className="truncate text-base tracking-wide">
            {entry.guildName}
          </h3>
          <p className="mt-1 text-xs text-sand-500">
            {questionCount ? (
              <Phrase>{'Find your place. Join the team.'}</Phrase>
            ) : (
              <Phrase>{'Meet your next crew on Arrakis.'}</Phrase>
            )}
          </p>
        </div>
      </div>

      <div id={detailsId}>
        <h4 className="eyebrow mb-2">
          <Phrase>{'Joining requirements'}</Phrase>
        </h4>
        <p className={`whitespace-pre-wrap break-words text-sm text-sand-300 ${detailsOpen ? '' : 'line-clamp-4'}`}>
          {entry.requirements}
        </p>
        {detailsOpen && entry.contact && (
          <div className="mt-4">
            <h4 className="eyebrow mb-2">
              <Phrase>{'How to join'}</Phrase>
            </h4>
            <p className="whitespace-pre-wrap break-words text-sm text-sand-300">{entry.contact}</p>
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-4">
        <p className="flex flex-wrap justify-between gap-x-4 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
          <span>
            {summary ? (
              `Application ${summary.status}`
            ) : questionCount ? (
              <Phrase>{'Custom application'}</Phrase>
            ) : (
              <Phrase>{'Joining details'}</Phrase>
            )}
          </span>
          <span>
            {questionCount ? (
              `${questionCount} ${questionCount === 1 ? 'question' : 'questions'}`
            ) : (
              <Phrase>{'Guild recruitment'}</Phrase>
            )}
          </span>
        </p>
        <div className="flex flex-wrap gap-3">
          {summary ? (
            <>
              <Button
                type="button"
                className="btn btn-ghost"
                aria-expanded={mode === 'status'}
                aria-controls={panelId}
                onClick={() => {
                  setMode('status');
                  setRefreshKey((value) => value + 1);
                }}
              >
                <Phrase>{'Check status'}</Phrase>
              </Button>
              <Button
                type="button"
                className="btn btn-primary"
                aria-expanded={mode === 'chat'}
                aria-controls={panelId}
                onClick={() => setMode('chat')}
              >
                <Phrase>{'Chat with reviewer'}</Phrase>
                <UnreadPill count={summary.unreadCount} />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                className="btn btn-ghost"
                aria-expanded={detailsOpen}
                aria-controls={detailsId}
                onClick={() => setDetailsOpen(!detailsOpen)}
              >
                {detailsOpen ? <Phrase>{'Less detail'}</Phrase> : <Phrase>{'View details'}</Phrase>}
              </Button>
              <Button
                type="button"
                className="btn btn-primary"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setMode(open ? null : 'application')}
              >
                {open ? <Phrase>{'Close application'}</Phrase> : <Phrase>{'Apply to guild'}</Phrase>}
              </Button>
            </>
          )}
        </div>
      </div>

      {open && (
        <div id={panelId}>
          {summary && (
            <Button type="button" className="mb-2 text-xs text-spice-300 underline" onClick={() => setMode(null)}>
              <Phrase>{'Close panel'}</Phrase>
            </Button>
          )}
          <ApplicationPanel
            guildId={entry.guildId}
            guildName={entry.guildName}
            questions={entry.applicationQuestions ?? []}
            showChat={mode === 'chat'}
            refreshKey={refreshKey}
            onApplication={(application) =>
              onUpdate(
                entry.guildId,
                application
                  ? {
                      id: application.id,
                      status: application.status,
                      unreadCount: summary?.id === application.id ? summary.unreadCount : 0,
                    }
                  : null,
              )
            }
            onUnreadCount={(unreadCount) => {
              if (summary) onUpdate(entry.guildId, { ...summary, unreadCount });
            }}
          />
        </div>
      )}
    </Card>
  );
}
