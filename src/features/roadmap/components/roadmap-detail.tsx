'use client';
import { useEffect, useId, useRef } from 'react';
import { Button } from '../../../components/ui/button';
import { StatusBadge } from '../../../components/ui/status-badge';
import { CloseIcon } from '../../../components/icons';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { STATUS_LABELS, type RoadmapEntry, type RoadmapStatus } from '../model';
import {
  EntryChips,
  FollowControl,
  formatDate,
  STATUS_TONE,
  VoteControl,
  type FollowProps,
  type VoteProps,
} from './roadmap-entry';

const STEPS: readonly RoadmapStatus[] = ['planned', 'in-progress', 'testing', 'released'];

type Props = {
  entry: RoadmapEntry | null;
  entries: readonly RoadmapEntry[];
  vote: VoteProps | null;
  follow: FollowProps | null;
  copied: boolean;
  onCopy: () => void;
  onOpen: (id: string) => void;
  onClose: () => void;
};

/**
 * Everything known about one entry, in a side panel (full screen on phones). A native modal dialog, so focus is held
 * inside, Esc closes and focus returns to where it was. Fields with nothing to say are left out.
 */
export function RoadmapDetail({ entry, entries, vote, follow, copied, onCopy, onOpen, onClose }: Props) {
  const tr = usePhrase();
  const fmt = useFormat();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const open = Boolean(entry);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const linked = (ids: readonly string[] | undefined) =>
    (ids ?? []).flatMap((id) => entries.find((candidate) => candidate.id === id) ?? []);
  const list = (title: string, items: RoadmapEntry[]) =>
    items.length > 0 && (
      <section>
        <h3>{title}</h3>
        <ul className="roadmap-detail-links">
          {items.map((item) => (
            <li key={item.id}>
              <Button type="button" variant="ghost" onClick={() => onOpen(item.id)}>
                {item.title}
              </Button>
              <StatusBadge tone={STATUS_TONE[item.status]}>{tr(STATUS_LABELS[item.status])}</StatusBadge>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <dialog
      ref={dialog}
      className="roadmap-detail"
      aria-labelledby={heading}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dimmed backdrop (the dialog element itself, outside the panel) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {entry && (
        <div className="roadmap-detail-panel">
          <div className="roadmap-detail-head">
            <h2 id={heading}>{entry.title}</h2>
            <Button type="button" variant="ghost" aria-label={tr('Close')} onClick={onClose}>
              <CloseIcon className="size-4" />
            </Button>
          </div>
          <EntryChips entry={entry} showMonth />
          <ol className="roadmap-steps" aria-label={tr('Progress')}>
            {STEPS.map((step, index) => (
              <li
                key={step}
                data-done={index <= STEPS.indexOf(entry.status)}
                aria-current={step === entry.status ? 'step' : undefined}
              >
                {tr(STATUS_LABELS[step])}
              </li>
            ))}
          </ol>
          {entry.summary && (
            <section>
              <h3>
                <Phrase>{'Description'}</Phrase>
              </h3>
              <p>{entry.summary}</p>
            </section>
          )}
          {list(tr('Depends on'), linked(entry.dependsOn))}
          {list(tr('Related items'), linked(entry.related))}
          <dl className="roadmap-detail-facts">
            <div>
              <dt>
                <Phrase>{'Item ID'}</Phrase>
              </dt>
              <dd>
                <code>{entry.id}</code>
              </dd>
            </div>
            {entry.updatedAt && (
              <div>
                <dt>
                  <Phrase>{'Last updated'}</Phrase>
                </dt>
                <dd>{formatDate(entry.updatedAt, fmt.locale)}</dd>
              </div>
            )}
          </dl>
          <div className="roadmap-detail-actions">
            <FollowControl entry={entry} follow={follow} />
            <VoteControl entry={entry} vote={vote} />
            <Button type="button" variant="ghost" onClick={onCopy}>
              {copied ? <Phrase>{'Link copied'}</Phrase> : <Phrase>{'Copy link'}</Phrase>}
            </Button>
            {entry.url && (
              <a href={entry.url} rel="noopener noreferrer" className="roadmap-issue-link">
                <Phrase>{'External reference'}</Phrase>
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
