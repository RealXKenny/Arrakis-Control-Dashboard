'use client';

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { usePhrase } from '../../../lib/i18n/context';
import { MOTION_EVENT } from '../../../lib/ui/motion';
import { DEFAULT_DISPLAY, isTextSize, type DisplayPreference, type MotionChoice, type TextSize } from '../display';
import styles from './theme-panel.module.css';

const SIZE_LABELS: Record<TextSize, string> = { normal: 'Normal', large: 'Large', xlarge: 'Extra large' };
const MOTION_LABELS: Record<MotionChoice, string> = { device: 'Follow my device', reduce: 'Reduce motion' };

/** What the root layout applied to <html> for this page. */
function appliedDisplay(): DisplayPreference {
  const data = document.documentElement.dataset;
  return {
    textSize: isTextSize(data.textSize) ? data.textSize : DEFAULT_DISPLAY.textSize,
    motion: data.motion === 'reduce' ? 'reduce' : 'device',
  };
}

function apply(preference: DisplayPreference) {
  const root = document.documentElement;
  if (preference.textSize === 'normal') delete root.dataset.textSize;
  else root.dataset.textSize = preference.textSize;
  if (preference.motion === 'reduce') root.dataset.motion = 'reduce';
  else delete root.dataset.motion;
  window.dispatchEvent(new Event(MOTION_EVENT));
}

/**
 * Text size (#175) and reduced motion (#174) in the Appearance studio. Unlike colours these are saved on the account
 * (and in a cookie on this browser) through `POST /api/v2/appearance/display`, so they follow the member to other
 * devices. The change shows at once; if saving fails it is undone and the reason is shown.
 */
export function DisplaySettings() {
  const tr = usePhrase();
  const [current, setCurrent] = useState<DisplayPreference>(() =>
    typeof document === 'undefined' ? DEFAULT_DISPLAY : appliedDisplay(),
  );
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(next: DisplayPreference) {
    if (busy) return;
    const previous = current;
    setBusy(true);
    setCurrent(next);
    apply(next);
    setStatus('');
    try {
      const response = await fetch('/api/v2/appearance/display', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; account?: boolean } | null;
      if (!response.ok || !body?.ok) throw new Error('save failed');
      setStatus(
        body.account ? tr('Saved. Your other devices use it on their next page.') : tr('Saved for this browser.'),
      );
    } catch {
      setCurrent(previous);
      apply(previous);
      setStatus(tr('Display settings could not be saved. Nothing was changed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.display} aria-labelledby="display-settings-title" data-display-settings>
      <h3 id="display-settings-title">{tr('Text and motion')}</h3>
      <div role="group" aria-label={tr('Text size')} className={styles.displayRow}>
        <span>{tr('Text size')}</span>
        {(Object.keys(SIZE_LABELS) as TextSize[]).map((size) => (
          <Button
            key={size}
            aria-pressed={current.textSize === size}
            disabled={busy}
            data-text-size-option={size}
            onClick={() => void save({ ...current, textSize: size })}
          >
            {tr(SIZE_LABELS[size])}
          </Button>
        ))}
      </div>
      <div role="group" aria-label={tr('Motion')} className={styles.displayRow}>
        <span>{tr('Motion')}</span>
        {(Object.keys(MOTION_LABELS) as MotionChoice[]).map((motion) => (
          <Button
            key={motion}
            aria-pressed={current.motion === motion}
            disabled={busy}
            data-motion-option={motion}
            onClick={() => void save({ ...current, motion })}
          >
            {tr(MOTION_LABELS[motion])}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className={styles.hint} data-display-status>
        {status}
      </p>
    </section>
  );
}
