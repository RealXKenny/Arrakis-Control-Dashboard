'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState, useId, type CSSProperties } from 'react';
import {
  type Season,
  type Progress,
  type Totals,
  type Reward,
  type Challenge,
  paths,
  levelProgress,
  seasonState,
  emptyProgress,
  emptyTotals,
  seasonPresentation,
  artworkUrl,
  gameRewardLabel,
  rewardComponents,
  usesManualClaims,
  type Assignment,
} from '../contracts';
import { useFeedbackSound } from '../../../lib/audio/use-feedback-sound';
import { RewardArt } from './reward-art';
import { SeasonDialog } from './season-dialog';
import { useCommunityProgress } from '../hooks/use-community-progress';
import { categoryLabels, categoryOf, objectiveStatus, visibleCategories } from '../catalog';
import { describeKind } from '../engine/kinds';
import { CLAIM_STATE_LABELS, claimStateOf, claimSummary } from '../claim-view';
import { ObjectiveDeck } from './objective-deck';
import { AutomaticProgress } from './automatic-progress';
import { readSeasonResponse } from '../response';
import '../styles/seasons.css';
import { currentAddress } from '../../../components/navigation/address-boot';
import { prefersReducedMotion, scrollBehavior } from '../../../lib/ui/motion';
import { useFormat } from '../../../lib/i18n/use-format';
import { EASTERN_TIME_ZONE } from '../../../lib/time/eastern';
export type SeasonView = {
  season: Season;
  progress: Progress;
  totals: Totals;
  assignment?: Assignment | null;
  gameClaims?: Record<string, { status: string }[]>;
};
async function seasonRequest<T>(url: string, payload?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: payload ? 'POST' : 'GET',
    cache: 'no-store',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  return readSeasonResponse<T>(response);
}
function statusOf(challenge: Challenge, view: SeasonView) {
  return objectiveStatus(challenge, view.season.definition, view.progress, Date.now());
}
export function SeasonPass({ mode = 'pass', preview }: { mode?: 'pass' | 'challenges' | 'history'; preview?: Season }) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [views, setViews] = useState<SeasonView[]>(
    preview ? [{ season: preview, progress: emptyProgress(), totals: emptyTotals() }] : [],
  );
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(!preview);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');
  const [status, setStatus] = useState('all');
  const [cadence, setCadence] = useState('all');
  const [category, setCategory] = useState('all');
  const [selection, setSelection] = useState<Reward | null>(null);
  const [objectiveValues, setObjectiveValues] = useState<Record<string, number>>({});
  const [claimAll, setClaimAll] = useState<{ total: number; done: number; running: boolean } | null>(null);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const track = useRef<HTMLDivElement>(null);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const trackId = useId();
  useFeedbackSound(error, message);
  function memberUrl() {
    const id = mode === 'history' ? null : new URL(currentAddress(), window.location.origin).searchParams.get('season');
    return id ? `/api/v2/seasons?season=${encodeURIComponent(id)}` : '/api/v2/seasons';
  }
  async function reload() {
    const data = await seasonRequest<{ seasons?: SeasonView[] } & Partial<SeasonView>>(memberUrl());
    setViews(data.season ? [data as SeasonView] : (data.seasons ?? []));
  }
  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    fetch(memberUrl(), { cache: 'no-store', signal: controller.signal })
      .then(async (r) => {
        const data = await readSeasonResponse<{ seasons?: SeasonView[] } & Partial<SeasonView>>(r);
        setViews(data.season ? [data as SeasonView] : (data.seasons ?? []));
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // Route mode is fixed for this mounted page; memberUrl reads the current document selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, mode]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const view =
    views.find((v) => seasonState(v.season, now) === 'active') ??
    views.find((v) => seasonState(v.season, now) === 'scheduled') ??
    views[0];
  const connection = useCommunityProgress(!preview && mode !== 'history' ? view?.season.id : undefined, (update) => {
    setViews((previous) =>
      previous.map((entry) =>
        entry.season.id !== update.season.id
          ? entry
          : {
              ...entry,
              season:
                (update.season.version ?? 0) >= (entry.season.version ?? 0)
                  ? { ...entry.season, ...update.season }
                  : entry.season,
              totals: (update.totals.version ?? 0) >= (entry.totals.version ?? 0) ? update.totals : entry.totals,
            },
      ),
    );
  });
  async function act(payload: Record<string, unknown>) {
    if (!view || preview || busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const oldLevel = levelProgress(view.season.definition, view.progress.xp).level;
      const result = await seasonRequest<{
        progress?: Progress;
        duplicate?: boolean;
        trackingOnly?: boolean;
        trackingEstablished?: boolean;
      }>('/api/v2/seasons', {
        ...payload,
        seasonId: view.season.id,
      });
      await reload();
      const newLevel = result.progress ? levelProgress(view.season.definition, result.progress.xp).level : oldLevel;
      setMessage(
        result.trackingOnly
          ? result.trackingEstablished
            ? 'Season tracking started. Existing game progress does not count.'
            : 'No new qualifying game progress observed yet.'
          : result.duplicate
            ? 'Already recorded. Your progress is safe.'
            : newLevel > oldLevel
              ? `Level ${newLevel} reached. New rewards await.`
              : payload.action === 'submit'
                ? 'Evidence submitted for review.'
                : payload.action === 'claim-rewards'
                  ? 'Reward claimed. Check its delivery state below.'
                  : payload.action === 'claim'
                    ? 'Cosmetic claimed. It is yours to keep.'
                    : payload.action === 'equip'
                      ? 'Cosmetic equipped.'
                      : payload.action === 'delivery-request'
                        ? 'Game delivery requested for administrator review.'
                        : 'Challenge verified. Season XP awarded.',
      );
      setSelection(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  /** Scrolls the track (never the page) to the first reward waiting to be claimed, else the current level. */
  function focusTier(behavior: ScrollBehavior) {
    const element = track.current;
    if (!element) return;
    const target =
      element.querySelector<HTMLElement>('.season-tier.is-ready') ??
      element.querySelector<HTMLElement>('.season-tier.is-current');
    if (!target) return;
    const reduced = prefersReducedMotion();
    element.scrollTo({ left: Math.max(0, target.offsetLeft - 16), behavior: reduced ? 'auto' : behavior });
  }
  const focusedSeason = useRef<string | null>(null);
  useEffect(() => {
    if (!view || !track.current || focusedSeason.current === view.season.id) return;
    focusedSeason.current = view.season.id;
    focusTier('auto');
  });
  if (loading)
    return (
      <p role="status">
        <Phrase>{'Opening the season chronicle…'}</Phrase>
      </p>
    );
  if (!view)
    return (
      <section className="season-empty">
        <span className="season-kicker">
          <Phrase>{'Community seasons'}</Phrase>
        </span>
        <h1>
          <Phrase>{'The next chapter awaits.'}</Phrase>
        </h1>
        <p>
          <Phrase>
            {'No published season is available yet. Your earned recognition will always remain in Season History.'}
          </Phrase>
        </p>
        {error && <p role="alert">{error}</p>}
      </section>
    );
  const { season, progress, totals } = view;
  const definition = season.definition;
  const manual = usesManualClaims(definition);
  const presentation = seasonPresentation(season);
  const leveling = levelProgress(definition, progress.xp);
  const remaining = Math.max(0, Date.parse(definition.endsAt) - now);
  const rewards = [...definition.rewards].sort((a, b) => a.level - b.level);
  const filtered = definition.challenges.filter(
    (v) =>
      (filter === 'all' || v.path === filter) &&
      (category === 'all' || categoryOf(v, view.assignment) === category) &&
      (status === 'all' || statusOf(v, view) === status) &&
      (cadence === 'all' || v.cadence === cadence),
  );
  const nextReward = rewards.find((r) => r.level > leveling.level) ?? null;
  const started = !['draft', 'preview', 'scheduled'].includes(seasonState(season, now));
  /** One presentation state per tier; manual seasons follow game delivery, like the claim summary. */
  function tierState(reward: Reward): 'claimed' | 'ready' | 'claiming' | 'uncertain' | 'locked' {
    if (!started || leveling.level < reward.level) return 'locked';
    if (!manual) return progress.claims.some((v) => v.reward.id === reward.id) ? 'claimed' : 'ready';
    const state = claimStateOf(definition, progress.xp, reward, view?.gameClaims);
    if (state === 'claimed' || state === 'unavailable') return 'claimed';
    if (state === 'claiming' || state === 'uncertain') return state;
    return state === 'locked' ? 'locked' : 'ready';
  }
  // What the member actually has: on a manual season a reward counts once it is delivered, not when its cosmetic is.
  const claimedCount = manual ? claimSummary(definition, progress.xp, view.gameClaims).claimed : progress.claims.length;
  const claimPanel =
    manual && !preview ? (
      <section
        className={`season-claim-bar ${claimSummary(definition, progress.xp, view.gameClaims).available > 0 ? 'has-ready' : ''}`}
        aria-label={tr('Claim rewards')}
      >
        {(() => {
          const summary = claimSummary(definition, progress.xp, view.gameClaims);
          return (
            <>
              <p role="status" className="season-claim-summary">
                <strong>{summary.available}</strong> <Phrase>{'reward'}</Phrase>
                {summary.available === 1 ? '' : 's'} <Phrase>{'ready to claim'}</Phrase>
                {summary.uncertain > 0 && ` · ${summary.uncertain} awaiting administrator verification`}.
              </p>
              {claimAll ? (
                <div role="group" aria-label={tr('Confirm Claim All')}>
                  <p>
                    <Phrase>{'Claim'}</Phrase> {claimAll.total} <Phrase>{'reward'}</Phrase>
                    {claimAll.total === 1 ? '' : 's'}{' '}
                    <Phrase>
                      {
                        'in level order? Each item, Solaris and House Credits payment is sent to your linked character once. Log out of the game first.'
                      }
                    </Phrase>
                  </p>
                  <p role="status">
                    {claimAll.running ? `Claiming… ${claimAll.done} of ${claimAll.total} processed` : ''}
                  </p>
                  <Button
                    className="season-button season-primary"
                    disabled={busy || claimAll.running}
                    onClick={async () => {
                      setClaimAll({ ...claimAll, running: true });
                      let done = 0;
                      try {
                        for (let guard = 0; guard < 12; guard++) {
                          const batch = await seasonRequest<{
                            results: { state: string; message?: string }[];
                            remaining: number;
                            blocked?: string | null;
                          }>('/api/v2/seasons', { action: 'claim-all', seasonId: season.id });
                          done += batch.results.length;
                          setClaimAll((current) => current && { ...current, done });
                          if (batch.blocked) throw new Error(batch.blocked);
                          // A reward that stopped short (player online, delivery off, no game answer) explains
                          // itself instead of a "finished" message over a count that did not change.
                          const stopped = batch.results.find((r) => r.state === 'pending' || r.state === 'uncertain');
                          if (stopped) throw new Error(stopped.message ?? 'Claim All stopped.');
                          if (batch.remaining === 0) break;
                        }
                        setMessage('Claim All finished. Check each reward for its delivery state.');
                      } catch (e) {
                        setError(e instanceof Error ? e.message : 'Claim All stopped.');
                      } finally {
                        await reload();
                        setClaimAll(null);
                      }
                    }}
                  >
                    <Phrase>{'Confirm Claim All'}</Phrase>
                  </Button>
                  <Button className="season-button" disabled={claimAll.running} onClick={() => setClaimAll(null)}>
                    <Phrase>{'Cancel'}</Phrase>
                  </Button>
                </div>
              ) : (
                <Button
                  className="season-button season-primary"
                  disabled={busy || summary.available === 0}
                  onClick={() => setClaimAll({ total: summary.available, done: 0, running: false })}
                >
                  <Phrase>{'Claim All Available'}</Phrase>
                </Button>
              )}
            </>
          );
        })()}
      </section>
    ) : null;
  return (
    <div className="season-root">
      {!preview && (
        <nav className="season-tabs" aria-label={tr('Season navigation')}>
          <Link href="/seasons" aria-current={mode === 'pass' ? 'page' : undefined}>
            <Phrase>{'Season pass'}</Phrase>
          </Link>
          <Link href="/seasons/challenges" aria-current={mode === 'challenges' ? 'page' : undefined}>
            <Phrase>{'Challenges'}</Phrase>
          </Link>
          <Link href="/seasons/history" aria-current={mode === 'history' ? 'page' : undefined}>
            <Phrase>{'Season History'}</Phrase>
          </Link>
        </nav>
      )}
      {error && (
        <p className="season-notice" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="season-notice" role="status">
          {message}
        </p>
      )}
      {mode === 'history' ? (
        <>
          <header>
            <span className="season-kicker">
              <Phrase>{'Your permanent chronicle'}</Phrase>
            </span>
            <h1>
              <Phrase>{'Season History'}</Phrase>
            </h1>
            <p>
              <Phrase>{'Every contribution leaves a mark. Cosmetics and recognition remain yours.'}</Phrase>
            </p>
          </header>
          {views
            .filter((entry) => seasonState(entry.season) !== 'scheduled')
            .map((entry) => (
              <Card className="season-history" key={entry.season.id}>
                <div>
                  <span className="season-kicker">
                    <Phrase>{'Season'}</Phrase> {entry.season.definition.number} · {seasonState(entry.season)}
                  </span>
                  <h2>{entry.season.definition.name}</h2>
                  <Link className="season-button" href={`/seasons?season=${entry.season.id}`}>
                    <Phrase>{'Open historical reward track'}</Phrase>
                  </Link>
                  <p>
                    <Phrase>{'Level'}</Phrase> {levelProgress(entry.season.definition, entry.progress.xp).level} ·{' '}
                    {fmt.integer(entry.progress.xp)} <Phrase>{'Season XP ·'}</Phrase>{' '}
                    {entry.progress.submissions.filter((v) => v.status === 'approved').length}{' '}
                    <Phrase>{'approved challenges'}</Phrase>
                  </p>
                </div>
                <div className="season-cosmetics">
                  {entry.progress.claims.map((claim) => (
                    <Button
                      key={claim.reward.id}
                      disabled={busy}
                      onClick={() => {
                        setBusy(true);
                        seasonRequest('/api/v2/seasons', {
                          action: 'equip',
                          seasonId: entry.season.id,
                          rewardId: claim.reward.id,
                        })
                          .then(() => setMessage(`${claim.reward.name} equipped.`))
                          .catch((e) => setError(e.message))
                          .finally(() => setBusy(false));
                      }}
                    >
                      <RewardArt reward={claim.reward} seasonId={entry.season.id} />
                      <span>
                        <Phrase>{'Equip'}</Phrase> {claim.reward.name}
                      </span>
                    </Button>
                  ))}
                </div>
                <details>
                  <summary>
                    <Phrase>{'Challenges, milestones & XP history'}</Phrase>
                  </summary>
                  {entry.progress.submissions.map((s) => (
                    <p key={s.id}>
                      {entry.season.definition.challenges.find((c) => c.id === s.challengeId)?.name} · {s.status} ·{' '}
                      {s.note}
                    </p>
                  ))}
                  {entry.season.definition.milestones.map((m) => (
                    <p key={m.id}>
                      {m.name}: {Math.min(m.target, entry.totals.completions)} / {m.target}
                    </p>
                  ))}
                  <ol>
                    {entry.progress.ledger.map((event) => (
                      <li key={event.id}>
                        {event.at.slice(0, 10)} · {event.delta > 0 ? '+' : ''}
                        {event.delta} <Phrase>{'XP ·'}</Phrase> {event.reason}
                      </li>
                    ))}
                  </ol>
                </details>
              </Card>
            ))}
          <Button
            disabled={busy}
            className="season-button"
            onClick={async () => {
              setBusy(true);
              try {
                const next = offset + 25;
                const data = await seasonRequest<{ seasons: SeasonView[] }>(`/api/v2/seasons?offset=${next}`);
                setViews((v) => [...v, ...data.seasons]);
                setOffset(next);
                if (!data.seasons.length) setMessage('You have reached the end of this history page.');
              } catch (e) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <Phrase>{'Load older seasons'}</Phrase>
          </Button>
        </>
      ) : (
        <>
          <header className={`season-hero season-theme-${presentation.theme}`}>
            <div className="season-hero-landscape" aria-hidden="true" />
            {presentation.artwork && (
              <Image
                src={artworkUrl(season.id, presentation.artwork.id)}
                alt={presentation.artwork.alt}
                fill
                sizes="100vw"
                className="season-hero-artwork"
                unoptimized
              />
            )}
            <div className="season-hero-copy">
              <span className="season-kicker">
                <Phrase>{'Community season'}</Phrase> {String(definition.number).padStart(2, '0')} / Free for every
                traveller
              </span>
              <h1>{definition.name}</h1>
              <p className="season-subtitle">{presentation.subtitle}</p>
              <p>{presentation.description}</p>
              <div className="season-hero-meta">
                <span>{preview ? <Phrase>{'Administrator preview'}</Phrase> : seasonState(season, now)}</span>
                <span>
                  {remaining > 0 && !['ended', 'archived'].includes(seasonState(season, now)) ? (
                    `${Math.floor(remaining / 86400000)}d ${Math.floor(remaining / 3600000) % 24}h remaining`
                  ) : (
                    <Phrase>{'Season ended'}</Phrase>
                  )}
                </span>
                <span>{definition.timezone === 'UTC' ? EASTERN_TIME_ZONE : definition.timezone}</span>
              </div>
            </div>
            <div className="season-level">
              <div className="season-level-emblem">
                <svg viewBox="0 0 120 132" aria-hidden="true">
                  <path d="M60 4 114 35v62L60 128 6 97V35Z" className="season-level-hex" />
                  <path d="M60 14 105 40v52L60 118 15 92V40Z" className="season-level-hex-inner" />
                </svg>
                <span className="season-kicker">
                  <Phrase>{'Your level'}</Phrase>
                </span>
                <strong>{String(leveling.level).padStart(2, '0')}</strong>
              </div>
              <div className="season-level-progress">
                <span className="season-level-xp">
                  {fmt.integer(progress.xp)} <Phrase>{'Season XP'}</Phrase>
                </span>
                <progress value={leveling.fraction} max="1" aria-label={tr('Progress to next level')} />
                <small>
                  {leveling.next === null ? (
                    <Phrase>{'Reward track complete'}</Phrase>
                  ) : (
                    `${fmt.integer(leveling.next - progress.xp)} XP to level ${leveling.level + 1}`
                  )}
                </small>
              </div>
              {nextReward && (
                <div className="season-level-next">
                  <RewardArt reward={nextReward} seasonId={season.id} />
                  <span>
                    <span className="season-kicker">
                      <Phrase>{'Next reward'}</Phrase> · <Phrase>{'Level'}</Phrase> {nextReward.level}
                    </span>
                    <strong>{nextReward.name}</strong>
                  </span>
                </div>
              )}
            </div>
          </header>
          {mode === 'pass' && (
            <section className="season-pass-track" aria-labelledby="reward-track-title">
              <div className="season-track-head">
                <div>
                  <span className="season-kicker">
                    <Phrase>{'Your journey, your recognition'}</Phrase>
                  </span>
                  <h2 id="reward-track-title">
                    <Phrase>{'The reward track'}</Phrase>
                  </h2>
                  <span className="season-track-count">
                    <Phrase>{'All rewards are free ·'}</Phrase> {claimedCount}/{rewards.length}{' '}
                    <Phrase>{'claimed'}</Phrase>
                  </span>
                </div>
                <div className="season-track-controls">
                  <Button
                    type="button"
                    className="season-button"
                    aria-controls={trackId}
                    onClick={() => focusTier('smooth')}
                  >
                    <Phrase>{'Jump to your level'}</Phrase>
                  </Button>
                  <Button
                    type="button"
                    className="season-button season-track-arrow"
                    aria-controls={trackId}
                    aria-label={tr('Previous rewards')}
                    onClick={() =>
                      track.current?.scrollBy({
                        left: -(track.current.clientWidth * 0.8),
                        behavior: scrollBehavior(),
                      })
                    }
                  >
                    <Phrase>{'← Previous'}</Phrase>
                  </Button>
                  <Button
                    type="button"
                    className="season-button season-track-arrow"
                    aria-controls={trackId}
                    aria-label={tr('Next rewards')}
                    onClick={() =>
                      track.current?.scrollBy({
                        left: track.current.clientWidth * 0.8,
                        behavior: scrollBehavior(),
                      })
                    }
                  >
                    <Phrase>{'Next →'}</Phrase>
                  </Button>
                </div>
              </div>
              {claimPanel}
              {rewards.length > 20 && (
                <nav className="season-track-chapters" aria-label={tr('Reward level chapters')}>
                  {Array.from({ length: Math.ceil(rewards.length / 10) }, (_, chapter) => {
                    const first = rewards[chapter * 10];
                    const last = rewards[Math.min(chapter * 10 + 9, rewards.length - 1)];
                    const reached = Math.max(
                      0,
                      Math.min(1, (leveling.level - first.level + 1) / (last.level - first.level + 1)),
                    );
                    return (
                      <Button
                        key={chapter}
                        type="button"
                        className={`season-chapter ${leveling.level >= first.level && leveling.level <= last.level ? 'is-current' : ''}`}
                        aria-controls={trackId}
                        style={{ '--chapter-fill': `${Math.round(reached * 100)}%` } as CSSProperties}
                        onClick={() => {
                          const card = track.current?.children[chapter * 10];
                          if (card)
                            card.scrollIntoView({
                              block: 'nearest',
                              inline: 'start',
                              behavior: scrollBehavior(),
                            });
                        }}
                      >
                        <Phrase>{'Levels'}</Phrase> {first.level}–{last.level}
                      </Button>
                    );
                  })}
                </nav>
              )}
              <div
                className="season-track"
                id={trackId}
                ref={track}
                tabIndex={0}
                role="region"
                aria-label={tr('Reward track. Scroll horizontally to explore rewards.')}
              >
                {rewards.map((reward) => {
                  const state = tierState(reward);
                  const fill =
                    reward.level < leveling.level ? 1 : reward.level === leveling.level ? leveling.fraction : 0;
                  return (
                    <div
                      key={reward.id}
                      className={`season-tier is-${state} ${reward.level <= leveling.level ? 'is-reached' : ''} ${reward.level === leveling.level ? 'is-current' : ''} ${reward.level % 10 === 0 ? 'is-milestone' : ''}`}
                      style={{ '--rail-fill': `${Math.round(fill * 100)}%` } as CSSProperties}
                    >
                      <span className="season-tier-node" aria-hidden="true">
                        {reward.level}
                      </span>
                      <Button
                        className={`season-reward season-reward-${reward.color}`}
                        onClick={(event) => {
                          dialogTrigger.current = event.currentTarget;
                          setSelection(reward);
                        }}
                      >
                        <span className="season-reward-top">
                          <span className="season-reward-level">
                            <Phrase>{'Level'}</Phrase> {String(reward.level).padStart(2, '0')}
                          </span>
                          {reward.level % 10 === 0 && (
                            <span className="season-reward-ribbon">
                              <Phrase>{'Milestone reward'}</Phrase>
                            </span>
                          )}
                        </span>
                        <span className="season-reward-plate">
                          <RewardArt reward={reward} seasonId={season.id} />
                          {state === 'claimed' && (
                            <span className="season-reward-check" aria-hidden="true">
                              <svg viewBox="0 0 20 20">
                                <path d="m5 10.5 3.2 3.2L15 6.8" />
                              </svg>
                            </span>
                          )}
                          {state === 'locked' && (
                            <span className="season-reward-lock" aria-hidden="true">
                              <svg viewBox="0 0 20 20">
                                <rect x="4.5" y="9" width="11" height="8" rx="2" />
                                <path d="M7 9V6.8a3 3 0 0 1 6 0V9" />
                              </svg>
                            </span>
                          )}
                        </span>
                        <span className="season-reward-kind">{reward.kind}</span>
                        <strong>{reward.name}</strong>
                        <span className="season-reward-state">
                          {state === 'claimed' ? (
                            <Phrase>{'✓ Claimed'}</Phrase>
                          ) : state === 'ready' ? (
                            <Phrase>{'Ready to claim'}</Phrase>
                          ) : state === 'claiming' ? (
                            <Phrase>{'Delivering…'}</Phrase>
                          ) : state === 'uncertain' ? (
                            <Phrase>{'Needs verification'}</Phrase>
                          ) : (
                            <Phrase>{'Locked · Preview'}</Phrase>
                          )}
                        </span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {view.assignment && (
            <section className="season-editor-card" aria-label={tr('Your season plan')}>
              <span className="season-kicker">
                <Phrase>{'Your personal plan ·'}</Phrase> {view.assignment.tier}
              </span>
              <p>
                <Phrase>
                  {
                    'Your objectives were fixed when tracking began and never change. They are based only on verified game data for your linked character.'
                  }
                </Phrase>
              </p>
              {view.assignment.limitations.length > 0 && (
                <ul>
                  {view.assignment.limitations.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {mode !== 'pass' && claimPanel}
          {!preview && season.automatic && seasonState(season, now) === 'active' && (
            <AutomaticProgress
              key={season.id}
              seasonId={season.id}
              manualClaims={manual}
              onProgress={(next, updatedTotals, plan) => {
                setObjectiveValues(plan.objectives);
                setViews((previous) =>
                  previous.map((entry) =>
                    entry.season.id === season.id
                      ? {
                          ...entry,
                          assignment: plan.assignment ?? entry.assignment,
                          progress: next,
                          totals:
                            (updatedTotals.version ?? 0) >= (entry.totals.version ?? 0) ? updatedTotals : entry.totals,
                        }
                      : entry,
                  ),
                );
                if (next.xp > progress.xp)
                  setMessage(
                    `Automatic progress recorded. Level ${levelProgress(definition, next.xp).level}.${manual ? ' Claim your unlocked rewards.' : ' Unlocked cosmetics claimed.'}`,
                  );
              }}
            />
          )}
          <ObjectiveDeck
            claimed={claimedCount}
            definition={definition}
            progress={progress}
            assignment={view.assignment}
            now={now}
            selected={category}
            onSelect={(next) => {
              setCategory(next);
              setFilter('all');
              setStatus('all');
              setCadence('all');
            }}
          />
          <section aria-labelledby="season-challenges-title">
            <div className="season-section-heading">
              <div>
                <span className="season-kicker">
                  <Phrase>{'Choose your path'}</Phrase>
                </span>
                <h2 id="season-challenges-title">
                  {mode === 'challenges' ? (
                    <Phrase>{'Challenge dispatch'}</Phrase>
                  ) : (
                    <Phrase>{'Active challenges'}</Phrase>
                  )}
                </h2>
              </div>
              <Link href="/seasons/challenges">
                <Phrase>{'Browse challenges →'}</Phrase>
              </Link>
            </div>
            <p>
              <Phrase>
                {'Every path can reach the level cap. Solo challenges require no guild or group attendance.'}
              </Phrase>
            </p>
            <p>
              {season.automatic ? (
                <Phrase>
                  {manual
                    ? 'Game progress is verified automatically while you view this season. Claim unlocked rewards yourself; no evidence submission is required.'
                    : 'Game progress is verified automatically while you view this season. Unlocked dashboard cosmetics are claimed for you; no evidence submission is required.'}
                </Phrase>
              ) : (
                <Phrase>
                  {
                    'Complete objectives in game, then submit a description and optional HTTPS screenshots or clips. Moderators review gameplay evidence before awarding XP.'
                  }
                </Phrase>
              )}
            </p>
            <div className="season-filters">
              <label>
                <Phrase>{'Category'}</Phrase>
                <select aria-label={tr('Category')} value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="all">{tr('All categories')}</option>
                  {visibleCategories(definition, view.assignment).map((c) => (
                    <option key={c} value={c}>
                      {categoryLabels[c]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <Phrase>{'Path'}</Phrase>
                <select aria-label={tr('Path')} value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">{tr('All paths')}</option>
                  {paths.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                <Phrase>{'Status'}</Phrase>
                <select aria-label={tr('Status')} value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="all">{tr('All statuses')}</option>
                  <option value="available">{tr('Available')}</option>
                  <option value="pending">{tr('Pending review')}</option>
                  <option value="completed">{tr('Completed')}</option>
                </select>
              </label>
              <label>
                <Phrase>{'Type'}</Phrase>
                <select aria-label={tr('Type')} value={cadence} onChange={(e) => setCadence(e.target.value)}>
                  <option value="all">{tr('All types')}</option>
                  {['daily', 'weekly', 'seasonal', 'once', 'event'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            {mode !== 'challenges' && filtered.length > 6 && (
              <p>
                <Phrase>{'Showing six of'}</Phrase> {filtered.length} <Phrase>{'matching quests.'}</Phrase>{' '}
                <Link href="/seasons/challenges">
                  <Phrase>{'Browse every in-game quest →'}</Phrase>
                </Link>
              </p>
            )}
            {filtered.length === 0 && (
              <p role="status">
                <Phrase>{'No objectives match these filters. Choose another category or path.'}</Phrase>
              </p>
            )}
            <div className="season-challenges season-objective-timeline">
              {(mode === 'challenges' ? filtered : filtered.slice(0, 6)).map((c) => (
                <Card className="season-challenge" key={c.id}>
                  <div className="season-section-heading">
                    <span className="season-kicker">
                      {c.path} / {c.cadence}
                    </span>
                    <strong>+{fmt.integer(c.xp)} XP</strong>
                  </div>
                  <h3>{c.name}</h3>
                  {view.assignment && c.personalized ? (
                    view.assignment.objectives[c.id] ? (
                      <>
                        <p>{describeKind(view.assignment.objectives[c.id])}</p>
                        <p className="season-kicker" role="status">
                          <Phrase>{'Progress'}</Phrase> {objectiveValues[c.id] ?? 0} /{' '}
                          {view.assignment.objectives[c.id].target}
                        </p>
                      </>
                    ) : (
                      <p>
                        <Phrase>
                          {
                            'No verifiable game evidence supports this objective for your character, so it cannot be earned.'
                          }
                        </Phrase>
                      </p>
                    )
                  ) : (
                    <p>{c.description}</p>
                  )}
                  <div className="season-challenge-bottom">
                    <span>
                      {c.verification === 'review' ? (
                        <Phrase>{'Moderator-reviewed'}</Phrase>
                      ) : (
                        <Phrase>{'API-observed'}</Phrase>
                      )}{' '}
                      · {statusOf(c, view)}
                    </span>
                    <Button
                      className="season-button"
                      disabled={
                        busy || !!preview || seasonState(season, now) !== 'active' || statusOf(c, view) !== 'available'
                      }
                      onClick={() => act({ action: 'verify', challengeId: c.id })}
                    >
                      <Phrase>{'Verify now'}</Phrase>
                    </Button>
                  </div>
                  {progress.submissions
                    .filter((s) => s.challengeId === c.id)
                    .map((s) => (
                      <p key={s.id} className="season-review-note">
                        {s.status}
                        {s.note ? `: ${s.note}` : ''}
                      </p>
                    ))}
                </Card>
              ))}
            </div>
            {!filtered.length && (
              <p>
                <Phrase>{'No challenges match these filters.'}</Phrase>
              </p>
            )}
          </section>
          <section>
            <div className="season-section-heading">
              <div>
                <span className="season-kicker">
                  <Phrase>{'Together, beyond the horizon'}</Phrase>
                </span>
                <h2>
                  <Phrase>{'Community milestones'}</Phrase>
                </h2>
              </div>
              <span>
                {fmt.integer(totals.participants)}{' '}
                <Phrase>{totals.participants === 1 ? 'participant' : 'participants'}</Phrase>
              </span>
            </div>
            {!preview && (
              <p className="season-live-status" aria-live="polite">
                {connection === 'stale' ? (
                  <Phrase>
                    {'Live progress delayed. Showing the last confirmed totals; reconnecting automatically.'}
                  </Phrase>
                ) : connection === 'paused' ? (
                  <Phrase>{'Live progress paused while this page is hidden.'}</Phrase>
                ) : connection === 'live' ? (
                  <Phrase>{'Community progress is live · refreshes every 15 seconds.'}</Phrase>
                ) : (
                  <Phrase>{'Connecting to live community progress…'}</Phrase>
                )}
              </p>
            )}
            <div className="season-challenges">
              {definition.milestones.map((m) => (
                <Card className="season-challenge" key={m.id}>
                  <span className="season-kicker" aria-live="polite">
                    {totals.completions >= m.target ? (
                      <Phrase>{'✦ Shared achievement unlocked'}</Phrase>
                    ) : (
                      <Phrase>{'Community objective'}</Phrase>
                    )}
                  </span>
                  <h3>{m.name}</h3>
                  {totals.milestones?.[m.id] && (
                    <p>
                      <Phrase>{'Unlocked'}</Phrase> {fmt.date(totals.milestones[m.id])}
                    </p>
                  )}
                  <p>{m.description}</p>
                  <progress max={m.target} value={Math.min(totals.completions, m.target)} aria-label={m.name} />
                  <p>
                    {fmt.integer(totals.completions)} / {fmt.integer(m.target)} <Phrase>{'approved challenges'}</Phrase>
                  </p>
                </Card>
              ))}
            </div>
          </section>
          {progress.claims.length > 0 && (
            <section>
              <h2>
                <Phrase>{'Recently claimed'}</Phrase>
              </h2>
              <div className="season-cosmetics">
                {progress.claims
                  .slice(-5)
                  .reverse()
                  .map((c) => (
                    <Button
                      key={c.reward.id}
                      onClick={(event) => {
                        dialogTrigger.current = event.currentTarget;
                        setSelection(c.reward);
                      }}
                    >
                      <RewardArt reward={c.reward} seasonId={season.id} />
                      <span>{c.reward.name}</span>
                    </Button>
                  ))}
              </div>
            </section>
          )}
        </>
      )}
      {selection && (
        <div className="season-modal-backdrop">
          <SeasonDialog
            labelledBy="reward-preview-title"
            returnFocus={dialogTrigger}
            onClose={() => setSelection(null)}
          >
            <RewardArt reward={selection} seasonId={season.id} />
            <span className="season-kicker">
              <Phrase>{'Level'}</Phrase> {selection.level} / {selection.kind}
            </span>
            <h2 id="reward-preview-title">{selection.name}</h2>
            <p>{selection.description}</p>
            {manual && (
              <div role="group" aria-label={tr('Reward contents')}>
                <span className="season-kicker">
                  <Phrase>{'You will receive'}</Phrase>
                </span>
                <ul>
                  <li>
                    <Phrase>{'Dashboard cosmetic:'}</Phrase> {selection.name}
                  </li>
                  {rewardComponents(selection).map((part, index) => (
                    <li key={index}>
                      {gameRewardLabel(part)}
                      {view.gameClaims?.[selection.id]?.[index] && ` — ${view.gameClaims[selection.id][index].status}`}
                    </li>
                  ))}
                </ul>
                <p role="status">
                  {CLAIM_STATE_LABELS[claimStateOf(definition, progress.xp, selection, view.gameClaims)]}
                </p>
                <p>
                  <Phrase>
                    {
                      'Delivery goes to your linked character and needs you logged out of the game. An unconfirmed delivery is never resent automatically.'
                    }
                  </Phrase>
                </p>
              </div>
            )}
            <div className="season-profile-preview">
              <span className="season-kicker">
                <Phrase>{'Profile preview'}</Phrase>
              </span>
              <strong>{selection.kind === 'title' ? selection.name : <Phrase>{'Desert Traveller'}</Phrase>}</strong>
              <span>
                {selection.kind} · {selection.name}
              </span>
            </div>
            <div className="season-actions">
              <Button autoFocus className="season-button" onClick={() => setSelection(null)}>
                <Phrase>{'Close preview'}</Phrase>
              </Button>
              {manual &&
                ['available', 'pending'].includes(
                  claimStateOf(definition, progress.xp, selection, view.gameClaims),
                ) && (
                  <Button
                    className="season-button season-primary"
                    disabled={busy || !!preview || ['draft', 'preview', 'scheduled'].includes(seasonState(season, now))}
                    onClick={() => act({ action: 'claim-rewards', rewardId: selection.id })}
                  >
                    {claimStateOf(definition, progress.xp, selection, view.gameClaims) === 'pending' ? (
                      <Phrase>{'Retry Claim'}</Phrase>
                    ) : (
                      <Phrase>{'Claim Reward'}</Phrase>
                    )}
                  </Button>
                )}
              {progress.claims.some((v) => v.reward.id === selection.id) ? (
                <Button
                  className="season-button"
                  disabled={busy || !!preview}
                  onClick={() => act({ action: 'equip', rewardId: selection.id })}
                >
                  <Phrase>{'Equip cosmetic'}</Phrase>
                </Button>
              ) : manual ? null : (
                <Button
                  className="season-button season-primary"
                  disabled={
                    busy ||
                    !!preview ||
                    leveling.level < selection.level ||
                    ['draft', 'preview', 'scheduled'].includes(seasonState(season, now))
                  }
                  onClick={() => act({ action: 'claim', rewardId: selection.id })}
                >
                  <Phrase>{'Confirm free claim'}</Phrase>
                </Button>
              )}
            </div>
          </SeasonDialog>
        </div>
      )}
    </div>
  );
}
