'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { guildRequest } from '../client-api';
import {
  checklistViewSchema,
  CHECKLIST_ITEM_LIMIT,
  CHECKLIST_LIMIT,
  type ChecklistInput,
  type ChecklistView,
} from '../checklists';

/** Shared guild checklists. Members tick items off; the API allows only the leader to change the lists. */
export function GuildChecklists({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const [view, setView] = useState<ChecklistView | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<Record<string, string>>({});
  const pending = useRef(false);
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/checklists`;

  async function load(input?: ChecklistInput) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      setView(checklistViewSchema.parse(await guildRequest(url, input)));
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load the checklists.');
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per guild; `url` identifies it.
  }, [url]);

  const revision = view?.board.revision ?? null;

  async function addList(event: FormEvent) {
    event.preventDefault();
    if (await load({ action: 'add-list', revision, title })) setTitle('');
  }
  async function addItem(event: FormEvent, listId: string) {
    event.preventDefault();
    if (await load({ action: 'add-item', revision, listId, text: items[listId] ?? '' }))
      setItems((current) => ({ ...current, [listId]: '' }));
  }

  return (
    <Card as="section" aria-label={tr('Guild checklists')} className="panel min-w-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">
            <Phrase>{'Guild checklists'}</Phrase>
          </h2>
          <p className="mt-2 text-sm text-sand-400">
            <Phrase>{'Shared lists of what is left to do. Any member can tick an item off.'}</Phrase>
          </p>
        </div>
        <Button type="button" onClick={() => void load()} disabled={busy} className="btn btn-secondary">
          <Phrase>{'Refresh checklists'}</Phrase>
        </Button>
      </div>
      <div className="mt-4">
        <FormMessage error={error} status="" />
      </div>
      {busy && !view && (
        <SkeletonStatus className="mt-4">
          <Phrase>{'Loading checklists…'}</Phrase>
        </SkeletonStatus>
      )}
      {view && view.board.lists.length === 0 && (
        <p className="mt-4 text-sm text-sand-400">
          <Phrase>{'No checklists yet.'}</Phrase>
        </p>
      )}
      {view && (
        <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
          {view.board.lists.map((list) => (
            <div key={list.id} className="min-w-0 border-l-2 border-spice-500 bg-spice-500/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 break-words">{list.title}</h3>
                <span className="text-xs text-sand-400">
                  {list.items.filter((item) => item.doneBy).length}/{list.items.length}
                </span>
              </div>
              <ul className="mt-3 grid gap-2">
                {list.items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                    <label className="flex min-w-0 items-start gap-2">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={item.doneBy !== null}
                        disabled={busy}
                        onChange={(event) =>
                          void load({
                            action: 'tick',
                            revision,
                            listId: list.id,
                            itemId: item.id,
                            done: event.target.checked,
                          })
                        }
                      />
                      <span className="min-w-0 break-words">
                        <span className={item.doneBy ? 'text-sand-400 line-through' : undefined}>{item.text}</span>
                        {item.doneBy && <span className="ml-2 text-xs text-sand-400">{item.doneBy}</span>}
                      </span>
                    </label>
                    {view.canEdit && (
                      <Button
                        type="button"
                        className="btn btn-secondary"
                        disabled={busy}
                        aria-label={`${tr('Remove item')}: ${item.text}`}
                        onClick={() => void load({ action: 'delete-item', revision, listId: list.id, itemId: item.id })}
                      >
                        ×
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
              {view.canEdit && (
                <div className="mt-3 grid gap-2">
                  {list.items.length < CHECKLIST_ITEM_LIMIT && (
                    <form className="flex gap-2" onSubmit={(event) => void addItem(event, list.id)}>
                      <input
                        className={`${inputClass} min-w-0 flex-1`}
                        aria-label={`${tr('New item')}: ${list.title}`}
                        maxLength={200}
                        required
                        value={items[list.id] ?? ''}
                        onChange={(event) => setItems((current) => ({ ...current, [list.id]: event.target.value }))}
                      />
                      <Button type="submit" className="btn btn-secondary" disabled={busy}>
                        <Phrase>{'Add item'}</Phrase>
                      </Button>
                    </form>
                  )}
                  <Button
                    type="button"
                    className="btn btn-secondary justify-self-start"
                    disabled={busy}
                    aria-label={`${tr('Delete checklist')}: ${list.title}`}
                    onClick={() => void load({ action: 'delete-list', revision, listId: list.id })}
                  >
                    <Phrase>{'Delete checklist'}</Phrase>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {view?.canEdit && view.board.lists.length < CHECKLIST_LIMIT && (
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(event) => void addList(event)}>
          <input
            className={`${inputClass} min-w-0 flex-1`}
            aria-label={tr('New checklist name')}
            maxLength={100}
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <Button type="submit" className="btn btn-secondary" disabled={busy}>
            <Phrase>{'Add checklist'}</Phrase>
          </Button>
        </form>
      )}
    </Card>
  );
}
