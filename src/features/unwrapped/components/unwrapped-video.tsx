'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { buttonClass } from '../../../components/ui/control-styles';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { gradient, type VideoCard } from '../video';
import { scheduleSoundtrack } from './score';

/**
 * Renders the year as a vertical video in the member's own browser: the cards are drawn on a canvas and recorded with
 * the soundtrack. Nothing is uploaded and no server renders anything. It plays while it records, then can be saved or
 * shared as a file.
 */
const WIDTH = 720;
const HEIGHT = 1280;
const SECONDS_PER_CARD = 3;
const TYPES = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];

const ease = (value: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, value)), 3);

function wrap(context: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function draw(context: CanvasRenderingContext2D, card: VideoCard, age: number, progress: number, font: string) {
  const [top, bottom] = gradient(card.colour);
  const glow = context.createRadialGradient(WIDTH / 2, HEIGHT * 0.2, 0, WIDTH / 2, HEIGHT * 0.2, HEIGHT * 0.7);
  glow.addColorStop(0, top);
  glow.addColorStop(1, bottom);
  context.globalAlpha = 1;
  context.fillStyle = glow;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = 'rgb(255 241 214 / 0.25)';
  context.fillRect(40, 40, WIDTH - 80, 8);
  context.fillStyle = '#fff1d6';
  context.fillRect(40, 40, (WIDTH - 80) * progress, 8);

  const rise = (1 - ease(age / 0.5)) * 60;
  context.globalAlpha = ease(age / 0.5);
  context.textAlign = 'center';
  context.fillStyle = '#ffd9a0';
  context.font = `600 34px ${font}`;
  context.fillText(card.eyebrow.toUpperCase(), WIDTH / 2, 420 + rise, WIDTH - 80);
  let size = 220;
  context.font = `800 ${size}px ${font}`;
  while (size > 60 && context.measureText(card.big).width > WIDTH - 80) context.font = `800 ${(size -= 10)}px ${font}`;
  context.fillStyle = '#fff1d6';
  context.fillText(card.big, WIDTH / 2, 660 + rise);
  context.font = `500 44px ${font}`;
  let y = 780 + rise;
  for (const text of card.lines.filter(Boolean))
    for (const line of wrap(context, text, WIDTH - 120)) {
      context.fillText(line, WIDTH / 2, y);
      y += 62;
    }
  context.globalAlpha = 0.6;
  context.font = `600 28px ${font}`;
  context.fillText('ARRAKIS CONTROL', WIDTH / 2, HEIGHT - 60);
}

type State = 'idle' | 'making' | 'done' | 'unsupported';

type Props = { cards: VideoCard[]; name: string; onMake: () => void };

/** `onMake` lets the page silence the story's own soundtrack while the video plays. */
export function UnwrappedVideo({ cards, name, onMake }: Props) {
  const tr = usePhrase();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef<() => void>(() => {});
  const [state, setState] = useState<State>('idle');
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => () => stop.current(), []);
  useEffect(() => () => void (file && URL.revokeObjectURL(file.url)), [file]);

  function make() {
    const element = canvas.current;
    const context = element?.getContext('2d');
    const type =
      typeof MediaRecorder === 'undefined' ? undefined : TYPES.find((value) => MediaRecorder.isTypeSupported(value));
    if (!element || !context || !type || !element.captureStream) return setState('unsupported');
    onMake();
    stop.current();
    setFile(null);
    setState('making');

    const audio = new AudioContext();
    void audio.resume().catch(() => {});
    const sink = audio.createMediaStreamDestination();
    const total = cards.length * SECONDS_PER_CARD;
    scheduleSoundtrack(audio, [sink, audio.destination], cards.length, SECONDS_PER_CARD);
    const stream = element.captureStream(30);
    for (const track of sink.stream.getAudioTracks()) stream.addTrack(track);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);

    const font = getComputedStyle(document.body).fontFamily;
    const started = performance.now();
    const paint = () => {
      const elapsed = Math.min((performance.now() - started) / 1000, total - 0.001);
      const index = Math.floor(elapsed / SECONDS_PER_CARD);
      draw(context, cards[index]!, elapsed - index * SECONDS_PER_CARD, elapsed / total, font);
    };
    paint();
    recorder.start(1000);
    const timer = window.setInterval(() => {
      paint();
      if ((performance.now() - started) / 1000 >= total && recorder.state === 'recording') recorder.stop();
    }, 1000 / 30);
    const end = () => {
      window.clearInterval(timer);
      for (const track of stream.getTracks()) track.stop();
      void audio.close().catch(() => {});
    };
    recorder.onstop = () => {
      end();
      const extension = type.startsWith('video/mp4') ? 'mp4' : 'webm';
      const made = new File(chunks, `${name}.${extension}`, { type: type.split(';')[0] });
      setFile({ file: made, url: URL.createObjectURL(made) });
      setState('done');
    };
    stop.current = () => {
      recorder.onstop = null;
      if (recorder.state === 'recording') recorder.stop();
      end();
    };
  }

  const canShare =
    file !== null && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file.file] });

  return (
    <div className="mx-auto mb-5 grid max-w-sm justify-items-center gap-3 text-center text-sm">
      <canvas
        ref={canvas}
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={tr('Your Unwrapped video')}
        className={`w-full rounded-[var(--radius-control)] ${state === 'making' || state === 'done' ? '' : 'hidden'}`}
      />
      {state === 'making' ? (
        <p role="status" className="text-sand-300">
          <Phrase>{'Making your video. Keep this tab open until it finishes.'}</Phrase>
        </p>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {file && (
            <a href={file.url} download={file.file.name} className={buttonClass({ variant: 'primary' })}>
              <Phrase>{'Download video'}</Phrase>
            </a>
          )}
          {file && canShare && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void navigator.share({ files: [file.file] }).catch(() => undefined)}
            >
              <Phrase>{'Share'}</Phrase>
            </Button>
          )}
          <Button type="button" variant={file ? 'secondary' : 'primary'} onClick={make}>
            {file ? <Phrase>{'Play again'}</Phrase> : <Phrase>{'Play as video'}</Phrase>}
          </Button>
        </div>
      )}
      {state === 'unsupported' && (
        <p role="alert" className="text-status-danger">
          <Phrase>{'This browser cannot make videos. Try an up to date Chrome, Edge or Safari.'}</Phrase>
        </p>
      )}
    </div>
  );
}
