'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

import { useState } from 'react';
import { formatCredits } from '../contracts';
import { ErrorBanner, Outcome, WagerField, netText, type TableProps } from './parts';
import styles from './casino.module.css';
import { HarvestTileArt } from './harvest-tile-art';
import { useRound } from './use-casino';
import { useFormat } from '../../../lib/i18n/use-format';

type View = {
  tiles: number;
  hazardCount: number;
  revealed: number[];
  multiplierBps: number;
  nextMultiplierBps: number | null;
  cashoutValue: string | null;
  hazards?: number[];
  hit?: number | null;
};

const x = (bps: number) => `${(bps / 10_000).toFixed(2)}x`;

export function MinesTable({ game, paused, maxWager, onSettled }: TableProps) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [hazards, setHazards] = useState(3);
  const [wager, setWager] = useState('100');
  const { round, busy, error, start, act, reset, finished, open } = useRound(game.id, onSettled);
  const view = round?.game_view as View | null;
  const outcome = round?.status === 'settled' ? netText(fmt, BigInt(round.wager), round.settlement?.payout) : null;
  const revealed = new Set(view?.revealed ?? []);
  const hazardSet = new Set(view?.hazards ?? []);

  const label = (tile: number) => {
    const where = `Tile ${Math.floor(tile / 5) + 1}, ${(tile % 5) + 1}`;
    if (hazardSet.has(tile)) return `${where}: sandworm hazard${view?.hit === tile ? ' (you revealed this)' : ''}`;
    if (revealed.has(tile)) return `${where}: spice cache`;
    return `${where}: hidden`;
  };

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-5">
        {!round && (
          <>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="mines-hazards"
                className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400"
              >
                <Phrase>{'Sandworm hazards:'}</Phrase> {hazards}
              </label>
              <input
                id="mines-hazards"
                type="range"
                min={1}
                max={24}
                value={hazards}
                onChange={(event) => setHazards(Number(event.target.value))}
                className="accent-spice-500"
              />
              <p className="text-xs text-sand-500">
                <Phrase>{'More hazards means a bigger payout per safe tile, and a higher chance of losing.'}</Phrase>
              </p>
            </div>
            <div className="max-w-sm">
              <WagerField value={wager} onChange={setWager} min={game.min} max={maxWager} disabled={busy} />
            </div>
          </>
        )}

        {(view || !round) && (
          <div className="grid max-w-md grid-cols-5 gap-2" role="group" aria-label={tr('Spice field')}>
            {Array.from({ length: view?.tiles ?? 25 }, (_, tile) => {
              const safe = revealed.has(tile);
              const hazard = hazardSet.has(tile);
              return (
                <Button
                  key={tile}
                  type="button"
                  disabled={!open || busy || safe}
                  aria-label={label(tile)}
                  onClick={() => void act({ type: 'reveal', tile })}
                  className={`${styles.tile} ${safe ? styles.tileSafe : ''} ${hazard ? styles.tileHazard : ''}`}
                >
                  <HarvestTileArt kind={safe ? 'cache' : hazard ? 'hazard' : 'hidden'} />
                </Button>
              );
            })}
          </div>
        )}

        <ErrorBanner message={error} />
        {outcome && (
          <Outcome tone={outcome.tone}>
            {(round?.settlement?.result as { outcome?: string } | undefined)?.outcome === 'hazard'
              ? 'A sandworm surfaced. '
              : 'Harvest banked. '}
            {outcome.text}
          </Outcome>
        )}

        <div className="flex flex-wrap gap-3">
          {!round && (
            <Button
              type="button"
              className="btn btn-primary disabled:opacity-50"
              disabled={busy || paused || !/^[1-9][0-9]*$/.test(wager)}
              onClick={() => void start(wager, { hazards })}
            >
              {busy ? <Phrase>{'Starting...'}</Phrase> : <Phrase>{'Begin expedition'}</Phrase>}
            </Button>
          )}
          {open && (
            <Button
              type="button"
              className="btn btn-primary disabled:opacity-50"
              disabled={busy || !view?.cashoutValue}
              onClick={() => void act({ type: 'cashout' })}
            >
              <Phrase>{'Cash out'}</Phrase>
              {view?.cashoutValue ? ` ${formatCredits(view.cashoutValue, fmt.locale)}` : ''}
            </Button>
          )}
          {finished && (
            <Button type="button" className="btn btn-ghost" onClick={reset}>
              <Phrase>{'New expedition'}</Phrase>
            </Button>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 content-start gap-3 text-sm md:w-56 md:grid-cols-1">
        <Card as="div" className="panel p-3">
          <dt className="text-xs text-sand-500">
            <Phrase>{'Hazards'}</Phrase>
          </dt>
          <dd className="font-bold text-sand-50">{view?.hazardCount ?? hazards}</dd>
        </Card>
        <Card as="div" className="panel p-3">
          <dt className="text-xs text-sand-500">
            <Phrase>{'Caches found'}</Phrase>
          </dt>
          <dd className="font-bold text-sand-50">{view?.revealed.length ?? 0}</dd>
        </Card>
        <Card as="div" className="panel p-3">
          <dt className="text-xs text-sand-500">
            <Phrase>{'Multiplier'}</Phrase>
          </dt>
          <dd className="font-bold text-sand-50">{view ? x(view.multiplierBps) : '1.00x'}</dd>
        </Card>
        <Card as="div" className="panel p-3">
          <dt className="text-xs text-sand-500">
            <Phrase>{'Next safe tile'}</Phrase>
          </dt>
          <dd className="font-bold text-sand-50">{view?.nextMultiplierBps ? x(view.nextMultiplierBps) : '-'}</dd>
        </Card>
      </dl>
    </div>
  );
}
