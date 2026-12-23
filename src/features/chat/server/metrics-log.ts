import type { Logger } from '../../../lib/logger';

type BridgeMetrics = {
  received: number;
  persisted: number;
  duplicates: number;
  echoes: number;
  /** Bot relays from this bridge's own persona that CHAT_DISCORD_BOT_FUNCOM_ID did not verify. */
  unverifiedRelays: number;
  rejected: number;
  lastMessageAt: number;
  reconnects: number;
  pendingPublishes: number;
  blocked: boolean;
  ready: boolean;
};

/** Report changes of state once; ordinary traffic counts stay in the DEBUG snapshot. */
export function createBridgeMetricsReporter(log: Pick<Logger, 'info' | 'warn' | 'debug'>) {
  let previous = '';
  return (metrics: BridgeMetrics): void => {
    log.debug('Chat diagnostics', metrics);
    // Traffic alone is not news: a busy chat would otherwise add a line every minute.
    const { ready, blocked, reconnects, rejected, unverifiedRelays } = metrics;
    const fingerprint = JSON.stringify([ready, blocked, reconnects, rejected, unverifiedRelays]);
    if (fingerprint === previous) return;
    previous = fingerprint;

    const details: string[] = [];
    if (metrics.received) details.push(`${metrics.received} received`, `${metrics.persisted} saved`);
    if (metrics.duplicates)
      details.push(`${metrics.duplicates} duplicate${metrics.duplicates === 1 ? '' : 's'} ignored`);
    if (metrics.echoes) details.push(`${metrics.echoes} ${metrics.echoes === 1 ? 'echo' : 'echoes'} ignored`);
    if (metrics.unverifiedRelays)
      details.push(
        `${metrics.unverifiedRelays} unverified Discord relay${metrics.unverifiedRelays === 1 ? '' : 's'} ignored`,
      );
    if (metrics.rejected) details.push(`${metrics.rejected} rejected`);
    if (metrics.pendingPublishes) details.push(`${metrics.pendingPublishes} awaiting confirmation`);
    if (metrics.reconnects) details.push(`${metrics.reconnects} reconnect${metrics.reconnects === 1 ? '' : 's'}`);

    const status = metrics.blocked
      ? 'Paused — broker backpressure'
      : !metrics.ready
        ? 'Offline — reconnecting'
        : 'Live';
    const summary = details.length
      ? `${status} · ${details.join(' · ')}`
      : status === 'Live'
        ? 'Live — waiting for game messages'
        : status;
    if (!metrics.ready || metrics.blocked) log.warn(summary);
    else log.info(summary);
  };
}
