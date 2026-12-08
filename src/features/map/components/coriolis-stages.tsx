'use client';

import { useEffect, useState } from 'react';
import { Phrase } from '../../../lib/i18n/context';
import { LocalTime } from '../../../components/ui/local-time';
import { CORIOLIS_STAGE_LABEL, coriolisStage, coriolisTimeline, type CoriolisStage } from '../utils/coriolis';

const STAGES: ReadonlyArray<{
  id: CoriolisStage;
  name: string;
  detail: string;
  at: 'warningAt' | 'buildUpAt' | 'peakAt' | 'wipeAt';
}> = [
  {
    id: 'warning',
    name: 'Warning',
    detail: 'Communinet alert and strong winds. Last chance to evacuate.',
    at: 'warningAt',
  },
  {
    id: 'buildUp',
    name: 'Build-up',
    detail: 'About 9 hours while the storm forms and the map reshapes.',
    at: 'buildUpAt',
  },
  { id: 'peak', name: 'Peak', detail: 'The storm sweeps the Deep Desert for about an hour.', at: 'peakAt' },
  { id: 'postStorm', name: 'Wipe and reset', detail: 'The Deep Desert is wiped and re-rolled.', at: 'wipeAt' },
];

/**
 * The Coriolis storm's stages for the portal briefing: the current stage, each stage's time in the reader's zone,
 * and what the storm wipes. Rendered from the reading's timestamp (`from`) so markup matches on hydration, then
 * the browser moves it along every 30 seconds.
 */
export default function CoriolisStages({ cycleAt, from }: { cycleAt: string | null; from: number }) {
  const [now, setNow] = useState(from);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  const timeline = coriolisTimeline(cycleAt, now);
  const stage = coriolisStage(timeline, now);

  return (
    <div className="mt-px bg-obsidian-900 p-4" data-coriolis-stage={stage}>
      <p className="font-mono text-xs uppercase tracking-widest text-sand-500">
        <Phrase>{'Coriolis storm'}</Phrase>
      </p>
      <p className="mt-1 text-base font-bold text-spice-400" role="status" suppressHydrationWarning>
        <Phrase>{CORIOLIS_STAGE_LABEL[stage]}</Phrase>
      </p>
      <ol className="mt-3 grid gap-2 sm:grid-cols-4">
        {STAGES.map((entry) => {
          const current = entry.id === stage && stage !== 'postStorm';
          return (
            <li
              key={entry.id}
              aria-current={current ? 'step' : undefined}
              className={`rounded-md border p-2 text-sm ${current ? 'border-spice-400/70' : 'border-sand-200/10'}`}
            >
              <span className="block font-semibold text-sand-100">
                <Phrase>{entry.name}</Phrase>
                {current && (
                  <>
                    {' · '}
                    <Phrase>{'Now'}</Phrase>
                  </>
                )}
              </span>
              <LocalTime value={timeline[entry.at]} variant="datetime" className="block text-sand-300" />
              <span className="mt-1 block text-xs text-sand-400">
                <Phrase>{entry.detail}</Phrase>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-sand-400">
        <Phrase>
          {
            'Wiped: Deep Desert structures, vehicles, containers and loot. Safe: your character, skills, Hagga Basin bases and anything stored outside the Deep Desert. Leave at least 1–2 hours before the wipe.'
          }
        </Phrase>
      </p>
      {timeline.source === 'schedule' && (
        <p className="mt-1 text-xs text-sand-500">
          <Phrase>
            {'The Console has not reported its next cycle, so these times follow the weekly reset (Tuesday 10:00 UTC).'}
          </Phrase>
        </p>
      )}
    </div>
  );
}
