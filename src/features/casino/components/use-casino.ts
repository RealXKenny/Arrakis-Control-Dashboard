'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoundView, WalletSnapshot } from '../contracts';
import { audio, type Sound } from '../../../lib/audio/manager';
import { narrateRound } from './narration';
import { CasinoError, casinoApi, newRequestKey } from './api';
import { prefersReducedMotion } from '../../../lib/ui/motion';

const message = (error: unknown) =>
  error instanceof CasinoError ? error.message : 'Something went wrong. Please try again.';

/**
 * Tabs of the same browser tell each other when the wallet changed, so a wager, payout or transfer in one tab shows in
 * the others without a reload. Only a "changed" ping crosses the channel, never balances or rounds: each tab re-reads its
 * own wallet from the server with its own session. Browsers without BroadcastChannel keep the refresh-on-focus behaviour.
 */
const WALLET_CHANNEL = 'arrakis-casino-wallet';
function walletChannel(): BroadcastChannel | null {
  try {
    return typeof BroadcastChannel === 'function' ? new BroadcastChannel(WALLET_CHANNEL) : null;
  } catch {
    return null;
  }
}
/**
 * Server-sent events (#26): one shared EventSource per tab on `/api/v2/casino/events`, opened while something listens.
 * The stream carries only a "changed" signal, so other devices and browsers of the same member refresh too. When the
 * stream is unavailable the browser retries on its own and the BroadcastChannel and focus refresh keep working.
 */
const serverListeners = new Set<() => void>();
let serverSource: EventSource | null = null;
function listenToServer(listener: () => void): () => void {
  serverListeners.add(listener);
  if (!serverSource && typeof EventSource === 'function') {
    try {
      serverSource = new EventSource('/api/v2/casino/events');
      serverSource.addEventListener('wallet', () => {
        for (const notify of serverListeners) notify();
      });
    } catch {
      serverSource = null;
    }
  }
  return () => {
    serverListeners.delete(listener);
    if (!serverListeners.size && serverSource) {
      serverSource.close();
      serverSource = null;
    }
  };
}

/** Tells the member's other tabs that the wallet changed (after a transfer, top-up or pause on a server-rendered page). */
export function announceWalletChange() {
  const live = walletChannel();
  live?.postMessage('changed');
  live?.close();
}

/** Runs `onChange` when another tab changes the wallet while this tab is visible, e.g. to re-render a server page. */
export function useWalletChanges(onChange: () => void) {
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => {
    const live = walletChannel();
    const onPing = () => {
      if (document.visibilityState === 'visible') latest.current();
    };
    live?.addEventListener('message', onPing);
    const stopServer = listenToServer(onPing);
    return () => {
      live?.removeEventListener('message', onPing);
      live?.close();
      stopServer();
    };
  }, []);
}

const sameWallet = (a: WalletSnapshot | null, b: WalletSnapshot | null) => JSON.stringify(a) === JSON.stringify(b);

/** The member's casino wallet, refreshed on demand, when the tab becomes visible again and when another tab changes it. */
export function useWallet(initial?: WalletSnapshot) {
  const [wallet, setWallet] = useState<WalletSnapshot | null>(initial ?? null);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<WalletSnapshot | null>(initial ?? null);
  const channel = useRef<BroadcastChannel | null>(null);

  const load = useCallback(async (announce: boolean) => {
    try {
      const next = await casinoApi.wallet();
      const changed = !sameWallet(current.current, next);
      current.current = next;
      setWallet(next);
      setError(null);
      // Only a change seen by this tab is announced, so tabs answering a ping never ping back.
      if (announce && changed) channel.current?.postMessage('changed');
    } catch (caught) {
      setError(message(caught));
    }
  }, []);
  const refresh = useCallback(() => load(true), [load]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load(false);
    };
    const live = walletChannel();
    channel.current = live;
    // A hidden tab catches up through the visibility handler instead of reading on every ping.
    const onPing = () => {
      if (document.visibilityState === 'visible') void load(false);
    };
    live?.addEventListener('message', onPing);
    const stopServer = listenToServer(onPing);
    document.addEventListener('visibilitychange', onVisible);
    if (!initial) void load(false);
    return () => {
      stopServer();
      document.removeEventListener('visibilitychange', onVisible);
      live?.removeEventListener('message', onPing);
      live?.close();
      channel.current = null;
    };
  }, [initial, load]);

  return { wallet, refresh, error };
}

/**
 * One game's round lifecycle: resume an unfinished round after a reload, start, act, and report the
 * server's view. The browser never computes an outcome; it only renders what the server returned.
 */
export function useRound(game: string, onSettled?: () => void) {
  const [round, setRound] = useState<RoundView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);
  const narrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (narrationTimer.current) clearTimeout(narrationTimer.current);
      audio.cancel();
    };
  }, []);
  const previousRef = useRef<RoundView | null>(null);
  const pendingKey = useRef<string | null>(null);
  const settledRef = useRef(onSettled);
  useEffect(() => {
    settledRef.current = onSettled;
  });

  const accept = useCallback((next: RoundView, narrate = false, action?: unknown) => {
    if (!mounted.current) return;
    if (narrate && !document.hidden) {
      const event = narrateRound(next, previousRef.current, action);
      if (event) {
        if (narrationTimer.current) clearTimeout(narrationTimer.current);
        const effect = (
          {
            'spice-wheel': 'wheel',
            'great-houses': 'coin',
            'fate-of-arrakis': 'dice',
            'spice-harvest': 'sand',
            'ornithopter-run': 'flight',
          } as Record<string, Sound>
        )[next.game];
        if (effect && (!previousRef.current || next.game === 'spice-harvest')) audio.play(effect, 'casino');
        if (next.game === 'emperors-hand') audio.play('deal', 'casino');
        const duration = prefersReducedMotion()
          ? 0
          : ((
              {
                'spice-wheel': 1400,
                'great-houses': 1000,
                'fate-of-arrakis': 350,
                'emperors-hand': 320,
                'spice-harvest': 250,
              } as Record<string, number>
            )[next.game] ?? 0);
        narrationTimer.current = setTimeout(() => {
          if (
            mounted.current &&
            !document.hidden &&
            previousRef.current?.id === next.id &&
            previousRef.current.version === next.version
          )
            audio.announce(
              next.status === 'open' && next.game === 'emperors-hand' ? { ...event, sound: undefined } : event,
            );
        }, duration);
      }
    }
    previousRef.current = next;
    setRound(next);
    if (next.status === 'settled' || next.status === 'voided') settledRef.current?.();
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const open = (await casinoApi.openRounds()).find((row) => row.game === game);
        if (open && !cancelled) {
          const next = await casinoApi.view(open.id);
          if (!cancelled) accept(next);
        }
      } catch {
        // resuming is best-effort; starting a new round still works
      } finally {
        if (!cancelled) setResumed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [game, accept]);

  const start = useCallback(
    async (wager: string, params: unknown) => {
      setBusy(true);
      setError(null);
      // A retry after a network failure reuses the key, so the server cannot start two rounds.
      pendingKey.current ??= newRequestKey();
      try {
        const next = await casinoApi.startRound(game, wager, params, pendingKey.current);
        pendingKey.current = null;
        accept(next, true);
        settledRef.current?.(); // the wager is held now, so the balance on screen must drop now
        return next;
      } catch (caught) {
        if (caught instanceof CasinoError && caught.code !== 'NETWORK') pendingKey.current = null;
        setError(message(caught));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [game, accept],
  );

  const act = useCallback(
    async (action: unknown) => {
      if (!round) return null;
      setBusy(true);
      setError(null);
      try {
        const next = await casinoApi.act(round.id, action);
        accept(next, true, action);
        return next;
      } catch (caught) {
        setError(message(caught));
        // The round may have moved on (a crash, or another tab); show the server's truth.
        try {
          accept(await casinoApi.view(round.id));
        } catch {
          // keep the previous view
        }
        return null;
      } finally {
        setBusy(false);
      }
    },
    [round, accept],
  );

  const refreshRound = useCallback(async () => {
    if (!round) return;
    try {
      accept(await casinoApi.view(round.id), true);
    } catch (caught) {
      setError(message(caught));
    }
  }, [round, accept]);

  const reset = useCallback(() => {
    audio.cancel();
    if (narrationTimer.current) clearTimeout(narrationTimer.current);
    previousRef.current = null;
    setRound(null);
    setError(null);
  }, []);

  const finished = round?.status === 'settled' || round?.status === 'voided';
  return { round, busy, error, start, act, reset, refreshRound, finished, open: round?.status === 'open', resumed };
}
