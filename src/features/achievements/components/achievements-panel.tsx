'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { formatSolaris } from '../../solaris/model';
import {
  SOURCE_LABEL,
  formatAchievementValue,
  suggestedGoals,
  type AchievementSource,
  type AchievementState,
  type AchievementView,
  type AchievementsResponse,
} from '../model';
import { useFormat } from '../../../lib/i18n/use-format';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const SOURCES: readonly AchievementSource[] = ['pvp', 'playtime', 'discord'];

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parse = (body: unknown): AchievementsResponse | null =>
  isObject(body) && body.ok === true && Array.isArray(body.achievements) ? (body as AchievementsResponse) : null;

const STATE: Record<AchievementState, { tone: 'success' | 'warning' | 'neutral'; text: string }> = {
  claimed: { tone: 'success', text: 'In your bank' },
  available: { tone: 'warning', text: 'Reward waiting' },
  earned: { tone: 'success', text: 'Unlocked' },
  locked: { tone: 'neutral', text: 'Locked' },
};

function Progress({ achievement }: { achievement: AchievementView }) {
  const fmt = useFormat();
  const { threshold, progress, source, state } = achievement;
  if (threshold === null || state !== 'locked') return null;
  const value = progress ?? 0;
  const percent = Math.min(100, Math.floor((value / threshold) * 100));
  return (
    <div className="mt-2">
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-sand-200/10 shadow-well"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={achievement.name}
      >
        <div className="h-full rounded-full bg-spice-500" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 font-mono text-xs text-sand-400">
        {progress === null ? '—' : formatAchievementValue(source, value, fmt.locale)} /{' '}
        {formatAchievementValue(source, threshold, fmt.locale)}
      </p>
    </div>
  );
}

function AchievementCard({
  achievement,
  bankOpen,
  busy,
  onClaim,
}: {
  achievement: AchievementView;
  bankOpen: boolean;
  busy: string | null;
  onClaim: (achievement: AchievementView) => void;
}) {
  const fmt = useFormat();
  const state = STATE[achievement.state];
  return (
    <Card
      as="article"
      aria-label={achievement.name}
      className={`ui-card flex min-w-0 flex-col p-4 ${achievement.state === 'locked' ? 'opacity-75' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-sand-50">
          {achievement.state === 'locked' ? '🔒' : '🏆'} {achievement.name}
        </h3>
        <span className="shrink-0 whitespace-nowrap">
          <StatusBadge tone={state.tone}>
            <Phrase>{state.text}</Phrase>
          </StatusBadge>
        </span>
      </div>
      <p className="mt-1 text-sm text-sand-300">{achievement.description}</p>
      <Progress achievement={achievement} />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <span className="font-mono text-sm text-spice-300">
          {achievement.reward ? `${formatSolaris(achievement.reward, fmt.locale)} Solaris` : ''}
        </span>
        {achievement.state === 'available' && bankOpen && (
          <Button type="button" disabled={busy !== null} onClick={() => onClaim(achievement)}>
            {busy === achievement.id ? <Phrase>{'Collecting…'}</Phrase> : <Phrase>{'Collect reward'}</Phrase>}
          </Button>
        )}
      </div>
    </Card>
  );
}

/** The member's game and Discord achievements, each reward collected into their player bank with one press. */
export function AchievementsPanel() {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [key, setKey] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const reading = useSharedReading(`/api/v2/achievements?r=${key}`, { initial: null, intervalMs: 120_000, parse });
  const claim = useCallback(
    async (achievement: AchievementView) => {
      setBusy(achievement.id);
      setMessage(null);
      try {
        const response = await fetch('/api/v2/achievements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'claim', id: achievement.id }),
        });
        const body: unknown = await response.json().catch(() => null);
        const result = isObject(body) ? body : {};
        if (response.ok && result.state === 'claimed' && typeof result.amount === 'string')
          setMessage(`${formatSolaris(result.amount, fmt.locale)} Solaris were added to your player bank.`);
        else
          setMessage(typeof result.error === 'string' ? result.error : 'The reward could not be collected right now.');
      } catch {
        setMessage('The reward could not be collected right now.');
      } finally {
        setBusy(null);
        setKey((value) => value + 1);
      }
    },
    [fmt.locale],
  );

  if (!reading.data) {
    if (reading.loading) return <StatePanel kind="loading" title="Loading achievements…" />;
    return (
      <StatePanel kind="error" title="Achievements are unavailable" onRetry={reading.retry}>
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const { achievements, bankOpen, linked } = reading.data;
  const unlocked = achievements.filter((achievement) => achievement.state !== 'locked').length;
  const waiting = achievements.filter((achievement) => achievement.state === 'available').length;
  return (
    <div>
      <Card as="section" aria-label={trPhrase('How it works')} className="ui-card mb-5 p-4 text-sm text-sand-300">
        <p>
          <span className="font-semibold text-sand-50">
            {unlocked} / {achievements.length}
          </span>{' '}
          <Phrase>{'unlocked.'}</Phrase>{' '}
          <Phrase>
            {
              'Each achievement pays its Solaris reward once into your player bank, so you can collect it while you are in the game. Kills and playtime are recorded every five minutes; playtime usually updates when you log out. Discord achievements are paid as soon as the bot unlocks them.'
            }
          </Phrase>
        </p>
        {!bankOpen && waiting > 0 && (
          <p className="mt-2 text-sand-400">
            <Phrase>{'The player bank is closed, so rewards wait here until it opens.'}</Phrase>
          </p>
        )}
        {!linked && (
          <p className="mt-2 text-sand-400">
            <Phrase>{'Link your game character to earn the PvP and playtime achievements.'}</Phrase>
          </p>
        )}
        {message && (
          <p role="status" className="mt-2 text-sand-100">
            {message}
          </p>
        )}
      </Card>
      {suggestedGoals(achievements).length > 0 && (
        <section aria-label={trPhrase('Suggested goals')} className="mb-6">
          <h2 className={`${label} mb-2`}>
            <Phrase>{'Suggested goals'}</Phrase>
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {suggestedGoals(achievements).map((achievement) => (
              <li key={achievement.id}>
                <Card className="ui-card p-4">
                  <p className="font-semibold text-sand-50">{achievement.name}</p>
                  <p className="mt-1 text-sm text-sand-300">{achievement.description}</p>
                  <Progress achievement={achievement} />
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
      {SOURCES.map((source) => (
        <section key={source} aria-label={trPhrase(SOURCE_LABEL[source])} className="mb-6">
          <h2 className={`${label} mb-2`}>
            <Phrase>{SOURCE_LABEL[source]}</Phrase>
          </h2>
          <div className={`grid gap-3 sm:grid-cols-2 ${source === 'discord' ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}>
            {achievements
              .filter((achievement) => achievement.source === source)
              .map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  bankOpen={bankOpen}
                  busy={busy}
                  onClaim={(entry) => void claim(entry)}
                />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
