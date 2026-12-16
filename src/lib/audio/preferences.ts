/**
 * Sound preferences and their parser, kept apart from the audio engine.
 *
 * The sound-settings button sits in the top bar on every page, but sound is off by default, so
 * the engine (`manager.ts`: Web Audio synthesis, recorded dealer clips, speech) is only needed
 * once a member has turned sound on or opens the settings panel. The top bar imports this small
 * module eagerly and loads `manager.ts` on demand (#137). `manager.ts` re-exports all of it.
 */
export const AUDIO_KEY = 'arrakis-audio-v1';
export const LOCAL_DEALER_VOICE = 'local:solaris-v1';
export const CATEGORIES = ['ui', 'casino', 'voice', 'ambient'] as const;
export type Category = (typeof CATEGORIES)[number];
export type AudioPreferences = {
  enabled: boolean;
  hover: boolean;
  captions: boolean;
  master: number;
  voiceURI: string;
  rate: number;
  volumes: Record<Category, number>;
};
export const DEFAULT_AUDIO: AudioPreferences = {
  enabled: false,
  hover: false,
  captions: true,
  master: 0.5,
  voiceURI: LOCAL_DEALER_VOICE,
  rate: 0.95,
  volumes: { ui: 0.35, casino: 0.6, voice: 0.8, ambient: 0 },
};
export function parsePreferences(raw: unknown): AudioPreferences {
  const p = raw && typeof raw === 'object' ? (raw as Partial<AudioPreferences>) : {};
  const volume = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fallback;
  return {
    enabled: p.enabled === true,
    hover: p.hover === true,
    captions: p.captions !== false,
    master: volume(p.master, 0.5),
    voiceURI: typeof p.voiceURI === 'string' && p.voiceURI ? p.voiceURI.slice(0, 300) : LOCAL_DEALER_VOICE,
    rate: typeof p.rate === 'number' && Number.isFinite(p.rate) ? Math.max(0.7, Math.min(1.3, p.rate)) : 0.95,
    volumes: Object.fromEntries(CATEGORIES.map((c) => [c, volume(p.volumes?.[c], DEFAULT_AUDIO.volumes[c])])) as Record<
      Category,
      number
    >,
  };
}
