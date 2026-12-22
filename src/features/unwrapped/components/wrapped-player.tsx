'use client';
import { Player, type PlayerRef } from '@remotion/player';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import type { Scene, SceneLocale } from '../scenes';
import { startScore, type Score } from './score';
import styles from './unwrapped.module.css';
import { FPS, HEIGHT, SCENE_FRAMES, WIDTH, Wrapped } from './wrapped-composition';

/** How far into a scene everything has arrived, for readers who stop on it. */
const SETTLED = 75;

type Props = { scenes: Scene[]; locale: SceneLocale; label: string; year: number; sound?: boolean };

/** Sealed until opened, then the video plays in a loop, with pause, sound, and tapping to move between scenes. */
export function WrappedPlayer({ scenes, locale, label, year, sound: initialSound = true }: Props) {
  const tr = usePhrase();
  const player = useRef<PlayerRef>(null);
  const score = useRef<Score | null>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(initialSound);
  const [frame, setFrame] = useState(0);
  const current = Math.min(scenes.length - 1, Math.floor(frame / SCENE_FRAMES));

  useEffect(() => {
    const element = player.current;
    if (!element) return;
    const moved = (event: { detail: { frame: number } }) => setFrame(event.detail.frame);
    const played = () => setPlaying(true);
    const paused = () => setPlaying(false);
    element.addEventListener('frameupdate', moved);
    element.addEventListener('play', played);
    element.addEventListener('pause', paused);
    // With reduced motion the video never plays by itself; the reader moves through still scenes.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.seekTo(SETTLED);
    else element.play();
    element.getContainerNode()?.scrollIntoView({ block: 'center' });
    return () => {
      element.removeEventListener('frameupdate', moved);
      element.removeEventListener('play', played);
      element.removeEventListener('pause', paused);
    };
  }, [opened]);

  useEffect(() => {
    if (!opened || !sound) return;
    score.current = startScore();
    return () => {
      score.current?.stop();
      score.current = null;
    };
  }, [opened, sound]);
  useEffect(() => {
    if (playing) score.current?.resume();
    else score.current?.pause();
  }, [playing, sound]);
  useEffect(() => {
    if (current > 0) score.current?.chime();
  }, [current]);

  // Moving by hand stops on the scene, with everything on it, so it never leaves while being read.
  const go = (next: number) => {
    const scene = Math.min(Math.max(0, next), scenes.length - 1);
    player.current?.pause();
    player.current?.seekTo(scene * SCENE_FRAMES + SETTLED);
    setFrame(scene * SCENE_FRAMES + SETTLED);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(current + 1);
    else if (event.key === 'ArrowLeft') go(current - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(scenes.length - 1);
    else return;
    event.preventDefault();
  };
  const onTap = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    go(event.clientX - box.left < box.width / 3 ? current - 1 : current + 1);
  };

  if (!opened)
    return (
      <div className={`${styles.frame} ${styles.sealed}`}>
        <p aria-hidden="true" className={styles.wordmark}>
          {year}
        </p>
        <Button type="button" variant="primary" className="relative" onClick={() => setOpened(true)}>
          <Phrase>{'Unwrap'}</Phrase>
        </Button>
      </div>
    );

  return (
    <section aria-label={label} className="mx-auto grid w-full max-w-sm gap-3">
      <div className={styles.frame} tabIndex={0} onKeyDown={onKey} onPointerUp={onTap}>
        <Player
          ref={player}
          component={Wrapped}
          inputProps={{ scenes, locale }}
          durationInFrames={scenes.length * SCENE_FRAMES}
          fps={FPS}
          compositionWidth={WIDTH}
          compositionHeight={HEIGHT}
          style={{ width: '100%', height: '100%' }}
          loop
          clickToPlay={false}
          // The soundtrack is Web Audio; the Player’s own audio tags would only break the media-src policy.
          numberOfSharedAudioTags={0}
          acknowledgeRemotionLicense
        />
        <div className={styles.bar} aria-hidden="true">
          <span style={{ width: `${((frame + 1) / (scenes.length * SCENE_FRAMES)) * 100}%` }} />
        </div>
      </div>
      <nav aria-label={tr('Video controls')} className="flex flex-wrap items-center justify-center gap-2 text-sm">
        <Button type="button" variant="secondary" disabled={current === 0} onClick={() => go(current - 1)}>
          <Phrase>{'Previous'}</Phrase>
        </Button>
        <Button type="button" variant="secondary" onClick={() => player.current?.toggle()}>
          {playing ? <Phrase>{'Pause'}</Phrase> : <Phrase>{'Play'}</Phrase>}
        </Button>
        <Button type="button" variant="secondary" aria-pressed={sound} onClick={() => setSound(!sound)}>
          {sound ? <Phrase>{'Sound on'}</Phrase> : <Phrase>{'Sound off'}</Phrase>}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={current === scenes.length - 1}
          onClick={() => go(current + 1)}
        >
          <Phrase>{'Next'}</Phrase>
        </Button>
        <span className="text-sand-300">
          {current + 1} / {scenes.length}
        </span>
      </nav>
    </section>
  );
}
