'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { buttonClass } from '../../../components/ui/control-styles';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import { ArrowRightIcon } from '../../../components/icons';
import { buildCareInbox } from '../care';
import { DEFAULT_WATER_ALERT_PERCENT, type UpkeepView } from '../model';
import { useUpkeep } from './use-upkeep';
import { WaterChart } from './water-chart';
import { BasePlans } from './base-plans';
import { Reminders } from './reminders';
import { Blueprints } from './blueprints';
import { Relocations } from './relocations';

const tone = {
  urgent: 'border-l-status-danger',
  attention: 'border-l-status-warn',
  unknown: 'border-l-sand-400',
} as const;
const label = {
  urgent: 'text-status-danger',
  attention: 'text-status-warn',
  unknown: 'text-sand-400',
} as const;

export function Upkeep({ view }: { view: UpkeepView }) {
  const tr = usePhrase();
  const state = useUpkeep();
  const { record, overview, message, loading, saving, load } = state;
  const bases = overview?.bases ?? [];
  const items =
    record && overview?.status === 'ok' ? buildCareInbox(bases, record, state.now, overview.observedAt ?? null) : [];
  const counts = { urgent: 0, attention: 0, unknown: 0 };
  for (const item of items) counts[item.priority] += 1;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-sand-200/10 bg-obsidian-900/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            className="btn btn-ghost"
            disabled={loading || saving}
            aria-busy={loading || undefined}
            onClick={() => void load(true)}
          >
            <Phrase>{'Refresh readings'}</Phrase>
          </Button>
          {overview?.observedAt && (
            <p className="text-xs text-sand-400">
              <Phrase>{'Observed'}</Phrase>{' '}
              <LocalTime value={overview.observedAt} className="font-mono text-sand-200" />
            </p>
          )}
        </div>
        {overview?.autoCheckMinutes ? (
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-sand-200">
            <input
              type="checkbox"
              className="size-4 accent-spice-500"
              checked={overview.dmAlerts !== false}
              disabled={saving}
              onChange={(event) => void state.setDmAlerts(event.target.checked)}
            />
            <Phrase>{'Send me a Discord DM when water or generator runtime gets low'}</Phrase>
          </label>
        ) : null}
        {overview?.autoCheckMinutes ? (
          <p className="basis-full text-xs text-sand-400">
            <Phrase>
              {'Your bases are checked automatically every 30 minutes, so this page is ready when you open it.'}
            </Phrase>
          </p>
        ) : null}
      </div>
      <p role="status" className="mb-4 min-h-5 break-words text-sm text-sand-300">
        {message}
      </p>
      {overview?.status === 'ok' && (overview.limited || (overview.unsupported ?? 0) > 0) && (
        <p className="mb-4 text-sm text-status-warn">
          <Phrase>{'Coverage is partial: at most 20 bases are checked'}</Phrase>
          {overview.unsupported
            ? `, and ${overview.unsupported} base(s) without a supported identifier were skipped`
            : ''}
          .
        </p>
      )}
      {record && view === 'care' && (
        <>
          <Card as="section" className="panel mb-6 min-w-0 p-5 sm:p-6" aria-labelledby="care-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="care-title" className="text-base">
                <Phrase>{'Base-care inbox'}</Phrase>
              </h2>
              {items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {counts.urgent > 0 && (
                    <StatusBadge tone="danger">
                      {counts.urgent} {tr('Urgent')}
                    </StatusBadge>
                  )}
                  {counts.attention > 0 && (
                    <StatusBadge tone="warning">
                      {counts.attention} {tr('Needs attention')}
                    </StatusBadge>
                  )}
                  {counts.unknown > 0 && (
                    <StatusBadge>
                      {counts.unknown} {tr('Unknown reading')}
                    </StatusBadge>
                  )}
                </div>
              )}
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-sand-400">
              <Phrase>
                {
                  'Upkeep warnings for the bases your linked character can currently inspect, using your own alert levels. Unknown readings are listed instead of being treated as healthy. Nothing here performs a game action.'
                }
              </Phrase>
            </p>
            {overview?.status === 'ok' && !items.length && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-sand-200/10 bg-obsidian-950/40 p-4">
                <StatusBadge tone="success">{tr('All clear')}</StatusBadge>
                <p className="text-sm text-sand-200">
                  <Phrase>{'No upkeep warnings for the readings checked.'}</Phrase>
                </p>
              </div>
            )}
            <ul className="mt-4 grid gap-3" aria-label={tr('Base-care warnings')}>
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-l-4 border-sand-200/10 bg-obsidian-950/40 p-4 ${tone[item.priority]}`}
                >
                  <div className="min-w-0 flex-1 basis-72">
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-widest">
                      <span className={label[item.priority]}>
                        {item.priority === 'urgent'
                          ? tr('Urgent')
                          : item.priority === 'attention'
                            ? tr('Needs attention')
                            : tr('Unknown reading')}
                      </span>
                      {item.estimate && (
                        <span className="rounded-full border border-sand-200/20 px-2 py-0.5 normal-case tracking-normal text-sand-300">
                          {tr('includes an estimate')}
                        </span>
                      )}
                    </p>
                    <p className="mt-1.5 break-words text-sm font-semibold text-sand-50">{item.title}</p>
                    <p className="mt-1 break-words text-sm leading-relaxed text-sand-300">{item.detail}</p>
                  </div>
                  <Link
                    href={item.href}
                    className={buttonClass({ variant: 'secondary', className: 'shrink-0 gap-2 text-sm' })}
                  >
                    {item.kind === 'reminder' ? (
                      <Phrase>{'Open reminders'}</Phrase>
                    ) : item.kind === 'inspection' ? (
                      <Phrase>{'Open checklist'}</Phrase>
                    ) : (
                      <Phrase>{'Inspect base'}</Phrase>
                    )}
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card as="section" className="panel mb-6 min-w-0 p-5 sm:p-6" aria-labelledby="water-title">
            <h2 id="water-title" className="text-base">
              <Phrase>{'Observed water usage'}</Phrase>
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-sand-400">
              <Phrase>
                {
                  'A sample is kept at most every ten minutes, from the automatic checks and when you open this page. Usage rates are estimates from those samples and are not reported by the game.'
                }
              </Phrase>
            </p>
            <ul className="mt-5 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {bases.map((base) => {
                const series = overview?.water?.find((entry) => entry.baseId === base.id);
                const threshold =
                  record.bases.find((entry) => entry.baseId === base.id)?.waterAlertPercent ??
                  DEFAULT_WATER_ALERT_PERCENT;
                const ready = series?.samples && series.analysis && series.samples.length >= 2;
                return (
                  <li
                    key={base.id}
                    className="min-w-0 rounded-xl border border-sand-200/15 bg-obsidian-950/30 p-4 sm:p-5"
                  >
                    {ready && series.analysis ? (
                      <WaterChart
                        name={base.name}
                        samples={series.samples}
                        analysis={series.analysis}
                        threshold={threshold}
                      />
                    ) : (
                      <>
                        <h3 className="break-words text-sm font-semibold text-sand-50">{base.name}</h3>
                        <div className="mt-4 flex min-h-24 items-center justify-center rounded-lg border border-dashed border-sand-200/15 px-4 py-5 text-center">
                          {!series?.samples || !series.analysis ? (
                            <p className="text-sm text-status-warn">
                              <Phrase>{'Sample history is unavailable right now.'}</Phrase>
                            </p>
                          ) : (
                            <p className="text-sm text-sand-400">
                              {series.samples.length}{' '}
                              <Phrase>{'sample recorded. Open this page again later to build a history.'}</Phrase>
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </>
      )}
      {record && view === 'bases' && <BasePlans state={state} bases={bases} />}
      {record && view === 'reminders' && <Reminders state={state} bases={bases} />}
      {record && view === 'blueprints' && <Blueprints state={state} />}
      {record && view === 'relocation' && <Relocations state={state} bases={bases} />}
    </>
  );
}
