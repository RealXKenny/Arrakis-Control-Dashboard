import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import type { Locale } from '../../../lib/i18n/locales';
import type { DashboardSession } from '../../auth/server/session-store';
import { formatSolaris } from '../../solaris/model';
import { formatRaceScore } from '../../weekly-races/model';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { HISTORY_BOARDS, personalRecords, type HistoryBoard } from '../model';
import { readRaceHistory } from '../server/history';

const BOARD_LABELS: Record<HistoryBoard, string> = {
  solaris: 'Solaris gained',
  dungeons: 'Dungeon runs',
  pvp: 'Kills',
  playtime: 'Time played',
};

function score(board: HistoryBoard, value: string, locale: Locale): string {
  if (board === 'solaris') return formatSolaris(value, locale);
  return board === 'dungeons' ? value : formatRaceScore(board, Number(value), locale);
}

async function load(session: DashboardSession) {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `records-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  );
  if (!linked?.linked || !linked.characterName) return [];
  const boards = await Promise.all(
    HISTORY_BOARDS.map(
      async (board) =>
        [board, await readRaceHistory(board)] as [HistoryBoard, Awaited<ReturnType<typeof readRaceHistory>>],
    ),
  );
  return personalRecords(boards, linked.characterName);
}

/** The member's own best weekly race results (#150); stays out of the way when there are none. */
export async function PersonalRecords({ session, locale }: { session: DashboardSession; locale: Locale }) {
  const records = await load(session).catch(() => []);
  if (records.length === 0) return null;
  return (
    <Card as="section" aria-labelledby="personal-records" className="ui-card mb-5 p-4">
      <h2 id="personal-records" className="text-sm font-semibold text-sand-100">
        <Phrase>{'Your race records'}</Phrase>
      </h2>
      <p className="mt-1 text-xs text-sand-400">
        <Phrase>{'From the weeks your character reached the top ten.'}</Phrase>
      </p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {records.map((record) => (
          <div key={record.board} className="rounded-xl border border-sand-200/10 p-3">
            <dt className="text-xs text-sand-400">
              <Phrase>{BOARD_LABELS[record.board]}</Phrase>
            </dt>
            <dd className="mt-1 grid gap-0.5">
              <span className="font-mono text-xl text-sand-50">{score(record.board, record.score, locale)}</span>
              <span className="text-xs text-sand-400">
                {record.scoreWeek} · <Phrase>{'Best rank'}</Phrase> #{record.rank} · {record.weeks}{' '}
                <Phrase>{'weeks placed'}</Phrase>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
