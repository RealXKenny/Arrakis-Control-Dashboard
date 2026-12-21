'use client';
import { useMemo, useState } from 'react';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';
import { formatDateTimeIn } from '../../../lib/i18n/format';
import { Button } from '../../../components/ui/button';
import { matchFindablePlayers, type FindablePlayer } from '../player-finder';
import type { PlayerFinderState } from '../hooks/use-player-finder';
import styles from '../styles/map.module.css';

/** Rows the list shows at once; typing narrows it. */
const LIST_LIMIT = 8;

/**
 * "Find a player" card in the live map sidebar (#101). Closed by default: nothing is read until it is opened, and
 * closing it (while not following anyone) stops the reads and forgets the positions.
 *
 * Choosing a name jumps the map to that player; the Follow switch keeps them centred on every new reading until it is
 * switched off or the player is no longer findable (logged out, left the map or stopped sharing).
 */
export default function PlayerFinder({
  open,
  onOpenChange,
  finder,
  followedId,
  onJump,
  onFollowChange,
  notice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finder: PlayerFinderState;
  followedId: string | null;
  onJump: (player: FindablePlayer) => void;
  onFollowChange: (player: FindablePlayer | null) => void;
  /** A one-line, already translated message from the map, such as why following stopped. */
  notice: string | null;
}) {
  const tr = usePhrase();
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const { view } = finder;
  const matches = useMemo(() => (view ? matchFindablePlayers(view.players, query) : []), [view, query]);
  const chosen = view?.players.find((player) => player.id === (followedId ?? chosenId)) ?? null;
  const following = Boolean(followedId && chosen && chosen.id === followedId);

  const scopeHint =
    view?.scope === 'staff'
      ? 'Staff view: every online player on this map.'
      : view?.scope === 'guild'
        ? 'Guild-mates who share their position, and you.'
        : view?.scope === 'self'
          ? 'Only your own character. Join a guild to find guild-mates who share their position.'
          : view?.scope === 'none'
            ? 'Link your character to find players.'
            : null;

  const toggleSharing = async () => {
    if (!view) return;
    setShareError(null);
    const error = await finder.setSharing(!view.sharingUntil);
    if (error) setShareError(error);
  };

  return (
    <section className={styles.sidebarCard} data-player-finder>
      <Button
        type="button"
        className={styles.finderToggle}
        aria-expanded={open}
        aria-controls="map-player-finder"
        onClick={() => onOpenChange(!open)}
      >
        <span className={styles.searchLabel}>
          <Phrase>{'Find a player'}</Phrase>
        </span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </Button>
      {open && (
        <div id="map-player-finder" className={styles.finderBody}>
          <label className={styles.viewLabel} htmlFor="map-player-search">
            <Phrase>{'Character name'}</Phrase>
          </label>
          <div className={styles.searchControl}>
            <input
              id="map-player-search"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {scopeHint && (
            <p className={styles.sidebarHint}>
              <Phrase>{scopeHint}</Phrase>
            </p>
          )}
          {finder.error && (
            <p className={styles.finderError} role="alert">
              {finder.error}
            </p>
          )}
          {!view && !finder.error && finder.loading && (
            <p className={styles.sidebarHint}>
              <Phrase>{'Loading…'}</Phrase>
            </p>
          )}
          {view && (
            <>
              {matches.length === 0 ? (
                <p className={styles.sidebarHint}>
                  <Phrase>{'No matching players online on this map.'}</Phrase>
                </p>
              ) : (
                <ul className={styles.finderList} aria-label={tr('Find a player')}>
                  {matches.slice(0, LIST_LIMIT).map((player) => (
                    <li key={player.id}>
                      <Button
                        type="button"
                        className={styles.finderPlayer}
                        aria-current={chosen?.id === player.id ? 'true' : undefined}
                        onClick={() => {
                          setChosenId(player.id);
                          // Jumping to someone else ends the current follow; following is one player at a time.
                          if (followedId && followedId !== player.id) onFollowChange(null);
                          onJump(player);
                        }}
                      >
                        <span>{player.name}</span>
                        {player.self && (
                          <small>
                            <Phrase>{'You'}</Phrase>
                          </small>
                        )}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {(view.truncated || matches.length > LIST_LIMIT) && (
                <p className={styles.sidebarHint}>
                  <Phrase>{'More players are online than the list can show. Type a name to narrow it.'}</Phrase>
                </p>
              )}
              {chosen && (
                <Button
                  type="button"
                  role="switch"
                  className={styles.switchToggle}
                  data-enabled={following ? 'true' : 'false'}
                  aria-checked={following}
                  onClick={() => onFollowChange(following ? null : chosen)}
                >
                  <span className={styles.switchLabel}>
                    <Phrase>{'Follow'}</Phrase> {chosen.name}
                  </span>
                  <strong className={styles.switchState}>{following ? tr('On') : tr('Off')}</strong>
                </Button>
              )}
              {view.canShare && (
                <div className={styles.finderShare}>
                  <Button
                    type="button"
                    role="switch"
                    className={styles.switchToggle}
                    data-enabled={view.sharingUntil ? 'true' : 'false'}
                    aria-checked={Boolean(view.sharingUntil)}
                    disabled={finder.sharingBusy}
                    onClick={() => void toggleSharing()}
                  >
                    <span className={styles.switchLabel}>
                      <Phrase>{'Share my position with my guild'}</Phrase>
                    </span>
                    <strong className={styles.switchState}>{view.sharingUntil ? tr('On') : tr('Off')}</strong>
                  </Button>
                  <p className={styles.sidebarHint}>
                    {view.sharingUntil ? (
                      <>
                        <Phrase>{'Sharing until'}</Phrase>{' '}
                        <strong>{formatDateTimeIn(locale, view.sharingUntil, { timeStyle: 'short' })}</strong>
                      </>
                    ) : (
                      <Phrase>
                        {'Your guild can find you on the live map for 12 hours, or until you switch this off.'}
                      </Phrase>
                    )}
                  </p>
                  {shareError && (
                    <p className={styles.finderError} role="alert">
                      {shareError}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
      {/* Announces follow changes to screen readers without moving focus off the map or the list. */}
      {notice ? (
        <p className={styles.sidebarHint} role="status">
          {notice}
        </p>
      ) : (
        <p className="sr-only" role="status">
          {following && chosen ? `${tr('Following')} ${chosen.name}` : ''}
        </p>
      )}
    </section>
  );
}
