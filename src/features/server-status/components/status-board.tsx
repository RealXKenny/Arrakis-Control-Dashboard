'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import type { ComponentState, StatusComponentView, StatusPageData } from '../model';
import styles from './status-board.module.css';
import { BotMetricsCard } from './bot-metrics-card';

const REFRESH_MS = 60_000;

const BADGE: Record<ComponentState, 'success' | 'warning' | 'danger' | 'neutral'> = {
  operational: 'success',
  degraded: 'warning',
  down: 'danger',
  unknown: 'neutral',
  off: 'neutral',
};

function StateLabel({ state }: { state: ComponentState }) {
  if (state === 'operational') return <Phrase>{'Operational'}</Phrase>;
  if (state === 'degraded') return <Phrase>{'Degraded'}</Phrase>;
  if (state === 'down') return <Phrase>{'Down'}</Phrase>;
  if (state === 'off') return <Phrase>{'Not set up'}</Phrase>;
  return <Phrase>{'Unknown'}</Phrase>;
}

function OverallText({ state }: { state: ComponentState }) {
  if (state === 'operational') return <Phrase>{'All systems operational'}</Phrase>;
  if (state === 'degraded') return <Phrase>{'Some services are degraded'}</Phrase>;
  if (state === 'down') return <Phrase>{'Some services are down'}</Phrase>;
  return <Phrase>{'Some services could not be checked'}</Phrase>;
}

function percent(value: number | null) {
  if (value === null) return '—';
  const scaled = value * 100;
  return `${scaled >= 99.995 ? '100' : scaled.toFixed(2)}%`;
}

function ComponentRow({ component }: { component: StatusComponentView }) {
  const tr = usePhrase();
  const recent = component.days.length - 30;
  const parts = component.parts ?? [];
  return (
    <li className={styles.row} data-component={component.id} data-state={component.state}>
      <div className={styles.rowHead}>
        <div className="min-w-0">
          <p className="font-semibold text-sand-100">{tr(component.name)}</p>
          <p className="mt-0.5 text-sm text-sand-400">
            {tr(component.detail)}
            {component.note ? <span className="ml-1.5 font-mono text-xs text-sand-500">{component.note}</span> : null}
            {typeof component.latencyMs === 'number' ? (
              <span className="ml-1.5 font-mono text-xs text-sand-500">{component.latencyMs} ms</span>
            ) : null}
          </p>
        </div>
        <StatusBadge tone={BADGE[component.state]}>
          <StateLabel state={component.state} />
        </StatusBadge>
      </div>
      {component.state !== 'off' && (
        <>
          <div className={styles.bars} aria-hidden="true">
            {component.days.map((bar, index) => (
              <span
                key={bar.day}
                className={styles.bar}
                data-state={bar.state}
                data-old={index < recent ? 'true' : undefined}
                title={`${bar.day} · ${bar.uptime === null ? tr('No data') : percent(bar.uptime)}`}
              />
            ))}
          </div>
          <div className={styles.barScale}>
            <span>
              <span className="hidden sm:inline">
                <Phrase>{'90 days ago'}</Phrase>
              </span>
              <span className="sm:hidden">
                <Phrase>{'30 days ago'}</Phrase>
              </span>
            </span>
            <span className="font-mono">
              <Phrase>{'Uptime'}</Phrase> {percent(component.uptime90)}
            </span>
            <span>
              <Phrase>{'Today'}</Phrase>
            </span>
          </div>
        </>
      )}
      {parts.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs text-spice-300 hover:text-spice-200">
            <Phrase>{'Show details'}</Phrase> ({parts.length})
          </summary>
          <ul className={styles.parts}>
            {parts.map((part) => (
              <li key={part.name} className={`${styles.part} ${styles[`tone-${part.state}`]}`}>
                <span className={styles.partDot} aria-hidden="true" />
                <span className="truncate text-sand-200">{part.name}</span>
                <span className="sr-only">
                  <StateLabel state={part.state} />
                </span>
                {part.note ? <span className="truncate font-mono text-xs text-sand-500">{part.note}</span> : null}
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

function isStatusPage(value: unknown): value is StatusPageData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<StatusPageData>;
  return data.ok === true && Array.isArray(data.components) && Array.isArray(data.events);
}

/** Our own status board: refreshed every minute while the page is visible. */
export function StatusBoard() {
  const tr = usePhrase();
  const [data, setData] = useState<StatusPageData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stopped = false;
    let active: AbortController | null = null;
    const refresh = async () => {
      if (document.hidden || active) return;
      const controller = new AbortController();
      active = controller;
      const timeout = setTimeout(() => controller.abort(), 10_000);
      try {
        const response = await fetch('/api/v2/status', { cache: 'no-store', signal: controller.signal });
        const value: unknown = await response.json();
        if (!response.ok || !isStatusPage(value)) throw new Error('Unavailable');
        if (!stopped) {
          setData(value);
          setFailed(false);
        }
      } catch {
        if (!stopped) setFailed(true);
      } finally {
        clearTimeout(timeout);
        if (active === controller) active = null;
      }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    const visibility = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      active?.abort();
    };
  }, []);

  const groups = [
    { id: 'game', title: 'Game server' },
    { id: 'arrakis', title: 'Arrakis Control' },
  ] as const;
  const overall = data?.components.length ? data.overall : 'unknown';

  return (
    <>
      <Card as="section" className="panel mb-6 p-6" aria-labelledby="status-board-heading">
        <h2 id="status-board-heading" className="text-lg">
          <Phrase>{'Live service status'}</Phrase>
        </h2>
        <p className="mt-2 text-sm text-sand-400">
          <Phrase>{'The dashboard checks every service itself once a minute and keeps 90 days of history.'}</Phrase>
        </p>
        {!data ? (
          <p className="mt-4 text-sm" role="status">
            {failed ? <Phrase>{'Service status is unavailable.'}</Phrase> : <Phrase>{'Checking services…'}</Phrase>}
          </p>
        ) : (
          <>
            <div className={`${styles.banner} ${styles[`tone-${overall}`]} mt-4`} role="status">
              <span className={styles.bannerDot} aria-hidden="true" />
              <p className="text-base font-semibold text-sand-50">
                {data.components.length ? (
                  <OverallText state={overall} />
                ) : (
                  <Phrase>{'No checks have run yet.'}</Phrase>
                )}
              </p>
              {data.checkedAt ? (
                <p className="text-xs text-sand-400 sm:ml-auto">
                  <Phrase>{'Last checked'}</Phrase> <LocalTime value={data.checkedAt} />
                </p>
              ) : null}
            </div>
            {data.stale && data.components.length > 0 && (
              <p className="notice notice-warn mt-3 text-sm">
                <Phrase>{'The last check is more than five minutes old, so this board may be out of date.'}</Phrase>
              </p>
            )}
            {failed && (
              <p className="notice notice-warn mt-3 text-sm">
                <Phrase>{'Could not refresh. Showing the last reading.'}</Phrase>
              </p>
            )}
            {groups.map((group) => {
              const items = data.components.filter((component) => component.group === group.id);
              if (!items.length) return null;
              return (
                <section key={group.id} className={`${styles.group} mt-5`} aria-label={tr(group.title)}>
                  <h3 className="text-sm font-semibold text-sand-200">{tr(group.title)}</h3>
                  <ul className="mt-2">
                    {items.map((component) => (
                      <ComponentRow key={component.id} component={component} />
                    ))}
                  </ul>
                </section>
              );
            })}
            {data.pausedModules?.length ? (
              <section className={`${styles.group} mt-5`} aria-labelledby="status-paused-heading" data-paused-modules>
                <h3 id="status-paused-heading" className="text-sm font-semibold text-sand-200">
                  <Phrase>{'Paused bot features'}</Phrase>
                </h3>
                <p className="mt-1 text-sm text-sand-400">
                  <Phrase>{'Staff paused these on purpose. They come back when staff resume them.'}</Phrase>
                </p>
                <ul className="mt-2">
                  {data.pausedModules.map((module) => (
                    <li key={module.id} className={styles.row} data-module={module.id}>
                      <div className={styles.rowHead}>
                        <p className="font-semibold text-sand-100">{tr(module.name)}</p>
                        <StatusBadge tone="warning">
                          <Phrase>{'Paused'}</Phrase>
                        </StatusBadge>
                      </div>
                      {module.pausedAt ? (
                        <p className="mt-0.5 text-sm text-sand-400">
                          <Phrase>{'Paused since'}</Phrase> <LocalTime value={module.pausedAt} />
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </Card>
      {data?.botMetrics ? <BotMetricsCard metrics={data.botMetrics} /> : null}
      {data && (
        <Card as="section" className="panel mb-6 p-6" aria-labelledby="status-changes-heading">
          <h2 id="status-changes-heading" className="text-lg">
            <Phrase>{'Recent status changes'}</Phrase>
          </h2>
          {data.events.length === 0 ? (
            <p className="mt-3 text-sm text-sand-400">
              <Phrase>{'No status changes in the last 30 days.'}</Phrase>
            </p>
          ) : (
            <ul className="mt-3">
              {data.events.map((event) => (
                <li
                  key={`${event.at}:${event.id}`}
                  className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-0.5 border-b border-sand-200/10 py-2.5 text-sm last:border-b-0"
                >
                  <StatusBadge tone={BADGE[event.to]}>
                    <StateLabel state={event.to} />
                  </StatusBadge>
                  <span className="min-w-0">
                    <span className="text-sand-100">{tr(event.name)}</span>{' '}
                    <span className="text-xs text-sand-400">
                      (<Phrase>{'Before'}</Phrase>: <StateLabel state={event.from} />)
                    </span>
                    <span className="block text-xs text-sand-400">
                      <LocalTime value={event.at} /> · {tr(event.detail)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
