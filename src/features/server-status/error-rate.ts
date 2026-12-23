/** Request error-rate alert (roadmap d200): the pure part. */
export const ERROR_WINDOW_MS = 5 * 60_000;
/** Below this many requests in the window the share says nothing, so the alert neither turns on nor off. */
export const MIN_REQUESTS = 50;
export const ALERT_ON_PERCENT = 10;
export const ALERT_OFF_PERCENT = 5;

export interface RequestTotals {
  at: number;
  requests: number;
  failed: number;
}

export interface ErrorRateState {
  samples: RequestTotals[];
  alerting: boolean;
}

export interface ErrorRateCheck {
  state: ErrorRateState;
  percent: number | null;
  changed: 'on' | 'off' | null;
}

/**
 * Adds the running totals to the window and decides the alert. Totals that went down mean the process restarted, so
 * the window starts again instead of reading a negative count.
 */
export function checkErrorRate(previous: ErrorRateState, totals: RequestTotals): ErrorRateCheck {
  const restarted = previous.samples.some((sample) => sample.requests > totals.requests);
  const samples = [
    ...(restarted ? [] : previous.samples.filter((sample) => totals.at - sample.at <= ERROR_WINDOW_MS)),
    totals,
  ];
  const requests = totals.requests - samples[0].requests;
  const percent = requests >= MIN_REQUESTS ? Math.round(((totals.failed - samples[0].failed) / requests) * 100) : null;
  let alerting = previous.alerting;
  if (percent !== null && percent >= ALERT_ON_PERCENT) alerting = true;
  else if (percent !== null && percent < ALERT_OFF_PERCENT) alerting = false;
  const changed = alerting === previous.alerting ? null : alerting ? 'on' : 'off';
  return { state: { samples, alerting }, percent, changed };
}
