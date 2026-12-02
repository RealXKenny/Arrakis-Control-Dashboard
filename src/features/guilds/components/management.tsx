'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { memberActions, type GuildMemberView, type MemberAction } from '../members';
import { dangerButton, Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { Modal } from './modal';
import { changeNotes, useMutation } from './mutation';

const guildPath = (guildId: string) => `/api/guilds/${encodeURIComponent(guildId)}`;

/**
 * Manage one roster row. The browser only names the action and the rank it saw (`expectedRole`);
 * the server re-reads the roster, re-verifies the leader and rejects a stale or forbidden change.
 */
export function MemberManageButton({
  guildId,
  guildName,
  member,
  onDone,
}: {
  guildId: string;
  guildName: string;
  member: GuildMemberView;
  onDone: (message: string) => void;
}) {
  const tr = usePhrase();
  const router = useRouter();
  const mutation = useMutation();
  const [open, setOpen] = useState<MemberAction | 'menu' | null>(null);
  const actions = memberActions(member);
  if (actions.length === 0 || !member.id) {
    return (
      <span className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
        {member.roleId === 100 ? <Phrase>{'Leader'}</Phrase> : '—'}
      </span>
    );
  }
  const playerId = member.id;

  function close() {
    if (!mutation.busy) {
      mutation.clearError();
      setOpen(null);
    }
  }

  async function act(action: 'promote' | 'demote' | 'remove', confirmation?: string, done = 'Rank updated.') {
    const base = `${guildPath(guildId)}/members/${encodeURIComponent(playerId)}`;
    const result = await mutation.run(
      action === 'remove' ? 'DELETE' : 'POST',
      action === 'remove' ? base : `${base}/${action}`,
      {
        expectedRole: member.roleId,
        ...(confirmation ? { confirmation } : {}),
      },
    );
    if (!result) return;
    setOpen(null);
    onDone(`${done}${changeNotes(result.data)}`);
    router.refresh();
  }

  return (
    <>
      <Button
        type="button"
        className="btn btn-ghost min-h-9 px-3 text-[0.6875rem]"
        aria-label={`Manage ${member.name}`}
        onClick={() => setOpen('menu')}
      >
        <Phrase>{'Manage'}</Phrase>
      </Button>
      {open && (
        <Modal
          title={
            open === 'menu'
              ? `Manage ${member.name}`
              : open === 'transfer'
                ? tr('Transfer leadership')
                : tr('Confirm change')
          }
          onClose={close}
          busy={mutation.busy}
        >
          <FormMessage error={mutation.error} />
          {open === 'menu' && (
            <div className="flex flex-wrap gap-3">
              {actions.includes('promote') && (
                <Button
                  type="button"
                  className="btn btn-primary"
                  disabled={mutation.busy}
                  onClick={() => void act('promote')}
                >
                  <Phrase>{'Promote to Officer'}</Phrase>
                </Button>
              )}
              {actions.includes('demote') && (
                <Button
                  type="button"
                  className="btn btn-primary"
                  disabled={mutation.busy}
                  onClick={() => void act('demote')}
                >
                  <Phrase>{'Demote to Member'}</Phrase>
                </Button>
              )}
              {actions.includes('transfer') && (
                <Button
                  type="button"
                  className="btn btn-ghost"
                  disabled={mutation.busy}
                  onClick={() => setOpen('transfer')}
                >
                  <Phrase>{'Transfer leadership'}</Phrase>
                </Button>
              )}
              <Button
                type="button"
                className="btn btn-ghost"
                disabled={mutation.busy}
                onClick={() => setOpen('remove')}
              >
                <Phrase>{'Remove from guild'}</Phrase>
              </Button>
            </div>
          )}
          {open === 'remove' && (
            <>
              <p className="text-sm text-sand-300">
                <Phrase>{'Remove'}</Phrase> {member.name} <Phrase>{'from'}</Phrase> {guildName}?
              </p>
              <Button
                type="button"
                className={dangerButton}
                disabled={mutation.busy}
                onClick={() => void act('remove', 'REMOVE MEMBER', 'Member removed.')}
              >
                <Phrase>{'Confirm removal'}</Phrase>
              </Button>
            </>
          )}
          {open === 'transfer' && (
            <>
              <p className="text-sm text-sand-300">
                <Phrase>{'Make'}</Phrase> {member.name}{' '}
                <Phrase>
                  {
                    'the guild leader? You will be demoted and lose access to leader controls. Online players may need to relog.'
                  }
                </Phrase>
              </p>
              <Button
                type="button"
                className={dangerButton}
                disabled={mutation.busy}
                onClick={() => void act('promote', 'TRANSFER LEADERSHIP', 'Leadership transferred.')}
              >
                <Phrase>{'Confirm leadership transfer'}</Phrase>
              </Button>
            </>
          )}
          {mutation.busy && (
            <p role="status" className="text-sm text-sand-400">
              <Phrase>{'Updating guild…'}</Phrase>
            </p>
          )}
        </Modal>
      )}
    </>
  );
}

export function AddMemberButton({ guildId, onDone }: { guildId: string; onDone: (message: string) => void }) {
  const tr = usePhrase();
  const router = useRouter();
  const mutation = useMutation();
  const [open, setOpen] = useState(false);
  const [playerId, setPlayerId] = useState('');
  const [roleId, setRoleId] = useState('1');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run('POST', `${guildPath(guildId)}/members`, {
      playerId: playerId.trim(),
      roleId: Number(roleId),
    });
    if (!result) return;
    setOpen(false);
    setPlayerId('');
    onDone(`Member added.${changeNotes(result.data)}`);
    router.refresh();
  }

  return (
    <>
      <Button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>
        <Phrase>{'Add member'}</Phrase>
      </Button>
      {open && (
        <Modal
          title={tr('Add guild member')}
          busy={mutation.busy}
          onClose={() => {
            mutation.clearError();
            setOpen(false);
          }}
        >
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-sm text-sand-400">
              <Phrase>
                {
                  'The player must be guildless and have a compatible faction. The live server’s guild member limit applies.'
                }
              </Phrase>
            </p>
            <FormMessage error={mutation.error} />
            <Field label={tr('Player ID')}>
              <input
                required
                maxLength={128}
                pattern="[a-zA-Z0-9_\-]+"
                value={playerId}
                onChange={(event) => setPlayerId(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label={tr('Starting rank')}>
              <select value={roleId} onChange={(event) => setRoleId(event.target.value)} className={inputClass}>
                <option value="1">{tr('Member')}</option>
                <option value="50">{tr('Officer')}</option>
              </select>
            </Field>
            <Button type="submit" disabled={mutation.busy} className="btn btn-primary self-start disabled:opacity-50">
              {mutation.busy ? <Phrase>{'Adding…'}</Phrase> : <Phrase>{'Add member'}</Phrase>}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}

const DISBAND_PHRASE = 'DISBAND GUILD';

export function DisbandPanel({ guildId, guildName }: { guildId: string; guildName: string }) {
  const tr = usePhrase();
  const router = useRouter();
  const mutation = useMutation();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (confirmation !== DISBAND_PHRASE) return;
    const result = await mutation.run('DELETE', guildPath(guildId), { confirmation });
    if (!result) return;
    setOpen(false);
    router.replace('/guilds');
    router.refresh();
  }

  return (
    <Card
      as="section"
      aria-label={tr('Disband guild')}
      className="panel flex flex-col gap-3 border-l-4 border-l-status-danger p-6"
    >
      <h3 className="text-sm uppercase tracking-[0.2em]">
        <Phrase>{'Disband guild'}</Phrase>
      </h3>
      <p className="text-sm text-sand-400">
        <Phrase>{'Permanently remove the guild and its members.'}</Phrase>
      </p>
      <Button type="button" className={`${dangerButton} self-start`} onClick={() => setOpen(true)}>
        <Phrase>{'Disband guild'}</Phrase>
      </Button>
      {open && (
        <Modal
          title={`Disband ${guildName}`}
          busy={mutation.busy}
          onClose={() => {
            mutation.clearError();
            setConfirmation('');
            setOpen(false);
          }}
        >
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-sm text-sand-300">
              <Phrase>{'This permanently disbands'}</Phrase> {guildName}{' '}
              <Phrase>
                {
                  'and removes its members. Its saved recruitment listing, applications, and chats will also be removed.'
                }
              </Phrase>
            </p>
            <FormMessage error={mutation.error} />
            <Field label={`Type ${DISBAND_PHRASE} to confirm`}>
              <input
                required
                value={confirmation}
                maxLength={32}
                autoComplete="off"
                onChange={(event) => setConfirmation(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Button type="submit" disabled={mutation.busy || confirmation !== DISBAND_PHRASE} className={dangerButton}>
              {mutation.busy ? <Phrase>{'Disbanding…'}</Phrase> : <Phrase>{'Permanently disband guild'}</Phrase>}
            </Button>
          </form>
        </Modal>
      )}
    </Card>
  );
}
