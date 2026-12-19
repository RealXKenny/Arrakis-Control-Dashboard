'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { FormMessage } from '../../../components/ui/form-controls';
import { SkeletonCard } from '../../../components/ui/skeleton';
import { useFeedbackSound } from '../../../lib/audio/use-feedback-sound';
import { useEffect, useState, type FormEvent } from 'react';
import { guildRequest } from '../client-api';
import {
  CONFIGURABLE_RANKS,
  GUILD_PERMISSIONS,
  GUILD_PERMISSION_LABELS,
  rankPermissionsViewSchema,
  type ConfigurableRank,
  type GuildPermission,
  type RankPermissions,
  type RankPermissionsView,
} from '../ranks';
import { useFormat } from '../../../lib/i18n/use-format';

/**
 * #116: the leader's rank permissions editor on My Guild → Settings. One checkbox per rank and guild tool; the
 * Leader column is fixed (always every permission). The server re-checks leadership and the revision on save, so this
 * component only shapes the request.
 */
export function RankPermissionsEditor({ guildId }: { guildId: string }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/ranks`;
  const [view, setView] = useState<RankPermissionsView | null>(null);
  const [draft, setDraft] = useState<RankPermissions | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  useFeedbackSound(error, status);

  useEffect(() => {
    const controller = new AbortController();
    guildRequest(url, undefined, controller.signal)
      .then((data: unknown) => {
        const parsed = rankPermissionsViewSchema.parse(data);
        setView(parsed);
        setDraft(parsed.ranks);
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setError(reason instanceof Error ? reason.message : 'Rank permissions could not be loaded.');
      });
    return () => controller.abort();
  }, [url]);

  function toggle(rank: ConfigurableRank, permission: GuildPermission, on: boolean) {
    if (!draft) return;
    const current = draft[rank].filter((entry) => entry !== permission);
    setDraft({ ...draft, [rank]: on ? [...current, permission] : current });
    setStatus('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!view || !draft) return;
    setSaving(true);
    setError('');
    setStatus('');
    try {
      const saved = rankPermissionsViewSchema.parse(await guildRequest(url, { revision: view.revision, ranks: draft }));
      setView(saved);
      setDraft(saved.ranks);
      setStatus('Rank permissions saved. They apply to each member’s next action.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Rank permissions could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} aria-label={tr('Rank permissions')} className="panel flex flex-col gap-5 p-6">
      <div>
        <h2 className="text-sm uppercase tracking-[0.2em]">
          <Phrase>{'Rank permissions'}</Phrase>
        </h2>
        <p className="mt-2 max-w-prose text-sm text-sand-400">
          <Phrase>
            {
              'Choose what Officers and Members may manage in the dashboard. Name officers by promoting members on the My Guild tab. The leader can always do everything, and only the leader can change these settings, the roster or the guild’s recruitment listing.'
            }
          </Phrase>
        </p>
      </div>
      <FormMessage error={error} status={status} />
      {!view || !draft ? (
        !error && <SkeletonCard lines={4} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">
                <Phrase>{'What each guild rank may manage'}</Phrase>
              </caption>
              <thead>
                <tr className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                  <th scope="col" className="py-2 pr-4 font-normal">
                    <Phrase>{'Guild tool'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2 text-center font-normal">
                    <Phrase>{'Leader'}</Phrase>
                  </th>
                  {CONFIGURABLE_RANKS.map((rank) => (
                    <th key={rank.key} scope="col" className="px-3 py-2 text-center font-normal">
                      <Phrase>{rank.label}</Phrase>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GUILD_PERMISSIONS.map((permission) => {
                  const { label, description } = GUILD_PERMISSION_LABELS[permission];
                  return (
                    <tr key={permission} className="border-t border-sand-200/10 align-top">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        <span className="block font-semibold text-sand-100">
                          <Phrase>{label}</Phrase>
                        </span>
                        <span className="mt-1 block text-xs text-sand-400">
                          <Phrase>{description}</Phrase>
                        </span>
                      </th>
                      <td className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked
                          disabled
                          aria-label={`${tr(label)}: ${tr('Leader')} (${tr('always allowed')})`}
                          className="size-4 accent-spice-500 opacity-60"
                        />
                      </td>
                      {CONFIGURABLE_RANKS.map((rank) => (
                        <td key={rank.key} className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={draft[rank.key].includes(permission)}
                            disabled={!view.canEdit || saving}
                            onChange={(event) => toggle(rank.key, permission, event.target.checked)}
                            aria-label={`${tr(label)}: ${tr(rank.label)}`}
                            className="size-4 accent-spice-500"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {draft.member.length > 0 && (
            <p className="text-sm text-status-warn">
              <Phrase>{'Members’ permissions apply to everyone in the guild, including new recruits.'}</Phrase>
            </p>
          )}
          {view.updatedAt && (
            <p className="text-xs text-sand-500">
              <Phrase>{'Last saved'}</Phrase> {fmt.dateTime(view.updatedAt)}
              {view.updatedBy ? ` · ${view.updatedBy}` : ''}
            </p>
          )}
          {view.canEdit && (
            <Button type="submit" disabled={saving} className="btn btn-primary self-start disabled:opacity-50">
              {saving ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save rank permissions'}</Phrase>}
            </Button>
          )}
        </>
      )}
    </form>
  );
}
