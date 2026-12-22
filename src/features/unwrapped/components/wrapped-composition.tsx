import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TONES, type Scene, type SceneLocale, type Visual } from '../scenes';

/** The Wrapped video: one Remotion composition, played in the member's browser. */
export const FPS = 30;
export const SCENE_FRAMES = 120;
export const WIPE_FRAMES = 18;
export const WIDTH = 720;
export const HEIGHT = 1280;

export type WrappedProps = { scenes: Scene[]; locale: SceneLocale };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Rises and fades in, `delay` frames after its scene starts. */
function Rise({ delay = 0, children, style }: { delay?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = spring({ frame: frame - delay, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ opacity: Math.min(1, entry), transform: `translateY(${(1 - entry) * 70}px)`, ...style }}>
      {children}
    </div>
  );
}

function Stripes({ ink, accent }: { ink: string; accent: string }) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 22 }, (_, index) => {
        const inset = 40 + 190 * Math.abs(Math.sin(index / 3.2 + frame / 22));
        return (
          <div
            key={index}
            style={{ position: 'absolute', top: index * 60, height: 30, left: 0, width: inset, background: accent }}
          />
        );
      })}
      {Array.from({ length: 22 }, (_, index) => {
        const inset = 40 + 190 * Math.abs(Math.sin(index / 3.2 + frame / 22));
        return (
          <div
            key={index}
            style={{ position: 'absolute', top: index * 60, height: 30, right: 0, width: inset, background: accent }}
          />
        );
      })}
      <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 60px ${ink}22` }} />
    </AbsoluteFill>
  );
}

function Shown({ visual, ink, accent }: { visual: Visual; ink: string; accent: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = (delay: number) => spring({ frame: frame - delay, fps, config: { damping: 16 } });
  if (visual.type === 'bars') {
    const most = Math.max(...visual.values, 1);
    return (
      <div style={{ display: 'grid', gap: 10, width: 560, fontSize: 28 }}>
        {visual.values.map((value, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ width: 90 }}>{visual.labels[index]}</span>
            <span
              style={{
                height: 30,
                width: (value / most) * 380 * grow(12 + index * 2),
                background: value === most ? accent : ink,
                borderRadius: 6,
              }}
            />
          </div>
        ))}
      </div>
    );
  }
  if (visual.type === 'tiles')
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, width: 620 }}>
        {visual.items.map((item, index) => {
          const fall = grow(6 + index * 5);
          return (
            <div
              key={`${item}:${index}`}
              style={{
                width: 180,
                height: 180,
                display: 'grid',
                placeItems: 'center',
                padding: 12,
                borderRadius: 24,
                background: index % 2 ? accent : ink,
                color: '#0d0b12',
                fontSize: 28,
                fontWeight: 800,
                textAlign: 'center',
                overflow: 'hidden',
                transform: `translateY(${(1 - fall) * -900}px) rotate(${(index % 3) * 7 - 7}deg)`,
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    );
  if (visual.type === 'list')
    return (
      <div style={{ display: 'grid', gap: 22, width: 620 }}>
        {visual.rows.map((row, index) => (
          // The list fills from the bottom up, so first place arrives last.
          <Rise key={index} delay={8 + (visual.rows.length - 1 - index) * 12}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 36, fontWeight: 700 }}>
              <span style={{ width: 50, fontSize: 56, fontWeight: 900 }}>{index + 1}</span>
              <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', whiteSpace: 'nowrap' }}>{row.label}</span>
              <span>{row.value}</span>
            </div>
          </Rise>
        ))}
      </div>
    );
  if (visual.type === 'ring') {
    const share = interpolate(frame, [10, 55], [0, visual.percent], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    return (
      <div
        style={{
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: `conic-gradient(${accent} ${Math.max(share, 1)}%, ${ink}33 0)`,
        }}
      />
    );
  }
  if (visual.type === 'disc')
    return (
      <div
        style={{
          width: 320,
          height: 320,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: `repeating-radial-gradient(circle, #0d0b12 0 10px, #26222e 10px 14px)`,
          transform: `scale(${grow(4)}) rotate(${frame * 4}deg)`,
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            background: accent,
            color: '#0d0b12',
            fontSize: 24,
            fontWeight: 800,
          }}
        >
          {visual.label}
        </div>
      </div>
    );
  if (visual.type === 'tally') {
    const marks = Math.min(visual.count, 40);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 36, width: 600 }}>
        {Array.from({ length: Math.ceil(marks / 5) }, (_, group) => (
          <div key={group} style={{ position: 'relative', display: 'flex', gap: 14, height: 90 }}>
            {Array.from({ length: Math.min(4, marks - group * 5) }, (_, mark) => (
              <span
                key={mark}
                style={{ width: 9, background: ink, opacity: frame > 10 + group * 6 + mark * 2 ? 1 : 0 }}
              />
            ))}
            {marks - group * 5 >= 5 && (
              <span
                style={{
                  position: 'absolute',
                  left: -10,
                  top: 40,
                  height: 9,
                  width: interpolate(frame, [18 + group * 6, 24 + group * 6], [0, 100], clamp),
                  background: accent,
                  transform: 'rotate(-24deg)',
                }}
              />
            )}
          </div>
        ))}
      </div>
    );
  }
  if (visual.type === 'card') {
    const turn = grow(4);
    return (
      <div
        style={{
          width: 580,
          padding: 40,
          borderRadius: 32,
          background: '#fff8ea',
          color: '#161108',
          display: 'grid',
          gap: 26,
          transform: `perspective(1200px) rotateY(${(1 - turn) * 90}deg)`,
        }}
      >
        {visual.rows.map((row, index) => (
          <Rise key={row.label} delay={14 + index * 5}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, fontSize: 36 }}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </div>
          </Rise>
        ))}
      </div>
    );
  }
  return null;
}

function SceneView({ scene, locale }: { scene: Scene; locale: SceneLocale }) {
  const frame = useCurrentFrame();
  const tone = TONES[scene.tone];
  const count =
    typeof scene.big === 'number'
      ? Math.round(
          interpolate(frame, [6, 48], [0, scene.big], { ...clamp, easing: Easing.out(Easing.cubic) }),
        ).toLocaleString(locale)
      : scene.big;
  const big = count === undefined ? null : `${scene.prefix ?? ''}${count}${scene.suffix ?? ''}`;
  const length = big?.length ?? 0;
  // The new colour opens from the middle, over the scene before it.
  const reach = interpolate(frame, [0, WIPE_FRAMES], [0, 110], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill
      style={{ background: tone.back, color: tone.ink, clipPath: `circle(${reach}% at 50% 50%)`, overflow: 'hidden' }}
    >
      {scene.visual?.type === 'stripes' && <Stripes ink={tone.ink} accent={tone.accent} />}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 34,
          padding: 48,
          textAlign: 'center',
        }}
      >
        {scene.eyebrow && (
          <Rise delay={8} style={{ fontSize: 42, fontWeight: 700 }}>
            {scene.eyebrow}
          </Rise>
        )}
        {scene.visual && scene.visual.type !== 'stripes' && (
          <Shown visual={scene.visual} ink={tone.ink} accent={tone.accent} />
        )}
        {big !== null && (
          <Rise
            delay={10}
            style={{
              fontSize: length > 12 ? 84 : length > 6 ? 124 : 230,
              fontWeight: 900,
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              textShadow: length > 11 ? 'none' : `7px 7px 0 ${tone.accent}`,
            }}
          >
            {big}
          </Rise>
        )}
        {scene.caption && (
          <Rise delay={20} style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>
            {scene.caption}
          </Rise>
        )}
        {scene.note && (
          <Rise delay={34} style={{ fontSize: 30, opacity: 0.85 }}>
            {scene.note}
          </Rise>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function Wrapped({ scenes, locale }: WrappedProps) {
  return (
    <AbsoluteFill style={{ background: '#09080c' }}>
      {scenes.map((scene, index) => (
        <Sequence key={scene.id} from={index * SCENE_FRAMES} durationInFrames={SCENE_FRAMES + WIPE_FRAMES}>
          <SceneView scene={scene} locale={locale} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
