'use client';

import { useEffect, useState } from 'react';
import { Phrase } from '../../../lib/i18n/context';
import { LocalTime } from '../../../components/ui/local-time';
import {
  CORIOLIS_STAGE_LABEL,
  coriolisStage,
  coriolisSteps,
  coriolisTimeline,
  formatCoriolisCountdown,
  nextCoriolisStep,
  type CoriolisStepId,
} from '../utils/coriolis';

const STEPS: Record<CoriolisStepId, { name: string; detail: string }> = {
  warning: { name: 'Warning', detail: 'Communinet alert and strong winds. Last chance to evacuate.' },
  buildUp: { name: 'Build-up', detail: 'About 9 hours while the storm forms and the map reshapes.' },
  peak: { name: 'Peak', detail: 'The storm sweeps the Deep Desert for about an hour.' },
  postStorm: { name: 'Wipe and reset', detail: 'The Deep Desert is wiped and re-rolled.' },
};

/**
 * The Coriolis storm for the portal briefing: the current stage, a live countdown to the next step, a four-step
 * track that fills as the storm runs, and each step's time in the reader's zone. What each step means and what the
 * storm wipes sit in a disclosure, so the panel stays scannable. Rendered from the reading's timestamp (`from`) so
 * markup matches on hydration, then the browser moves it along every second.
 */
export default function CoriolisStages({ cycleAt, from }: { cycleAt: string | null; from: number }) {
  const [now, setNow] = useState(from);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  const timeline = coriolisTimeline(cycleAt, now);
  const stage = coriolisStage(timeline, now);
  const steps = coriolisSteps(timeline, now);
  const next = nextCoriolisStep(timeline, now);

  return (
    <div className="portal-storm" data-coriolis-stage={stage} suppressHydrationWarning>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-sand-500">
            <Phrase>{'Coriolis storm'}</Phrase>
          </p>
          <p className="mt-1 text-base font-bold text-spice-400" role="status">
            <Phrase>{CORIOLIS_STAGE_LABEL[stage]}</Phrase>
          </p>
        </div>
        <p className="text-sm text-sand-300">
          <Phrase>{'Next'}</Phrase>
          {': '}
          <Phrase>{STEPS[next.id].name}</Phrase> <Phrase>{'in'}</Phrase>{' '}
          <span className="figure font-bold text-sand-50">
            {formatCoriolisCountdown(new Date(next.at).toISOString(), now)}
          </span>
        </p>
      </div>
      <ol className="portal-storm-track">
        {steps.map((step) => {
          const current = step.progress > 0 && step.progress < 1;
          return (
            <li
              key={step.id}
              aria-current={current ? 'step' : undefined}
              data-step-state={current ? 'current' : step.progress >= 1 ? 'done' : 'upcoming'}
            >
              <span className="portal-storm-bar" aria-hidden="true">
                <span style={{ width: `${Math.round(step.progress * 100)}%` }} />
              </span>
              <span className="mt-2 block text-sm font-semibold text-sand-100">
                <Phrase>{STEPS[step.id].name}</Phrase>
                {current && (
                  <span className="text-spice-400">
                    {' · '}
                    <Phrase>{'Now'}</Phrase>
                  </span>
                )}
              </span>
              <LocalTime value={step.at} variant="weekday" className="block text-xs text-sand-400" />
            </li>
          );
        })}
      </ol>
      <details className="portal-storm-details">
        <summary>
          <Phrase>{'Stage details'}</Phrase>
        </summary>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {steps.map((step) => (
            <div key={step.id}>
              <dt className="text-xs font-semibold text-sand-200">
                <Phrase>{STEPS[step.id].name}</Phrase>{' '}
                <LocalTime value={step.at} variant="datetime" className="font-normal text-sand-500" />
              </dt>
              <dd className="text-xs text-sand-400">
                <Phrase>{STEPS[step.id].detail}</Phrase>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-sand-400">
          <Phrase>
            {
              'Wiped: Deep Desert structures, vehicles, containers and loot. Safe: your character, skills, Hagga Basin bases and anything stored outside the Deep Desert. Leave at least 1–2 hours before the wipe.'
            }
          </Phrase>
        </p>
      </details>
      {timeline.source === 'schedule' && (
        <p className="mt-2 text-xs text-sand-500">
          <Phrase>
            {
              'The Console has not reported its next cycle, so these times follow the weekly reset (Tuesday 5:00 or 6:00 AM ET).'
            }
          </Phrase>
        </p>
      )}
    </div>
  );
}
