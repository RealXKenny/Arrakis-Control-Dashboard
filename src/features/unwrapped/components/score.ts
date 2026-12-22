/**
 * The Unwrapped soundtrack: a slow desert arpeggio over a low drone, synthesized in the browser. No files and no
 * third-party music.
 */
const ARPEGGIO = [146.83, 220, 293.66, 349.23, 293.66, 220, 174.61, 261.63];
const STEP = 0.42;

function note(context: BaseAudioContext, frequency: number, at: number, length: number, level: number) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(at);
  oscillator.stop(at + length);
}

/** One bar of the loop starting at `at`; returns how long it lasts. */
function bar(context: BaseAudioContext, at: number): number {
  const length = ARPEGGIO.length * STEP;
  note(context, 73.42, at, length + 0.3, 0.07);
  ARPEGGIO.forEach((frequency, index) => note(context, frequency, at + index * STEP, 0.9, 0.05));
  return length;
}

export type Score = { chime: () => void; resume: () => void; pause: () => void; stop: () => void };

export function startScore(): Score | null {
  if (typeof AudioContext === 'undefined') return null;
  const context = new AudioContext();
  let next = context.currentTime + 0.05;
  const fill = () => {
    while (next < context.currentTime + 1.5) next += bar(context, next);
  };
  fill();
  const timer = window.setInterval(fill, 500);
  void context.resume().catch(() => {});
  return {
    chime: () => {
      note(context, 587.33, context.currentTime, 0.5, 0.07);
      note(context, 880, context.currentTime + 0.09, 0.6, 0.05);
    },
    resume: () => void context.resume().catch(() => {}),
    pause: () => void context.suspend().catch(() => {}),
    stop: () => {
      window.clearInterval(timer);
      void context.close().catch(() => {});
    },
  };
}
