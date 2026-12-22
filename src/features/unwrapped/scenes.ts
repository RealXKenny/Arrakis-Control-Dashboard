/**
 * The scenes of the Wrapped video as plain data, built from the recap. A reading that is missing has no scene;
 * nothing is estimated.
 */
import { compactSolaris, type formatSolaris } from '../solaris/model';
import { dungeonName, formatDuration } from '../dungeons/model';
import { groupDigits, topPercent, type PersonalRecap, type ServerRecap } from './model';

export type SceneLocale = Parameters<typeof formatSolaris>[1];
type Words = (phrase: string) => string;

export type Visual =
  | { type: 'stripes' }
  | { type: 'bars'; values: number[]; labels: string[] }
  | { type: 'tiles'; items: string[] }
  | { type: 'list'; rows: Array<{ label: string; value: string }> }
  | { type: 'ring'; percent: number }
  | { type: 'disc'; label: string }
  | { type: 'tally'; count: number }
  | { type: 'card'; rows: Array<{ label: string; value: string }> };

export type Scene = {
  id: string;
  /** Background and ink colours. */
  tone: keyof typeof TONES;
  eyebrow?: string;
  /** A number counts up from zero; text is shown as it is. */
  big?: number | string;
  prefix?: string;
  suffix?: string;
  caption?: string;
  note?: string;
  visual?: Visual;
};

export const TONES = {
  sun: { back: '#f6f034', ink: '#0d0b12', accent: '#2f6bff' },
  night: { back: '#09080c', ink: '#ffffff', accent: '#ff3d71' },
  rose: { back: '#ff4fa8', ink: '#14060e', accent: '#ffffff' },
  cobalt: { back: '#2418f5', ink: '#ffffff', accent: '#7fd8ff' },
  sky: { back: '#57a5ff', ink: '#07101f', accent: '#ffffff' },
  moss: { back: '#12a35a', ink: '#ffffff', accent: '#f6f034' },
  spice: { back: '#f2780c', ink: '#190b00', accent: '#fff1d6' },
  lime: { back: '#d8f94a', ink: '#10140a', accent: '#2418f5' },
} as const;

const scene = (id: string, tone: Scene['tone'], rest: Omit<Scene, 'id' | 'tone'>): Scene => ({ id, tone, ...rest });

export const monthNames = (locale: SceneLocale, style: 'short' | 'long') => {
  const format = new Intl.DateTimeFormat(locale, { month: style, timeZone: 'UTC' });
  return Array.from({ length: 12 }, (_, month) => format.format(Date.UTC(2000, month, 15)));
};

/** The one label a member is given, from the strongest thing on record. */
export function playerType(recap: PersonalRecap): { title: string; why: string } {
  const top = recap.solaris ? topPercent(recap.solaris.rank, recap.solaris.of) : null;
  if (recap.dungeons && recap.dungeons.serverRecords > 0)
    return { title: 'The Champion', why: 'You hold a server record.' };
  if (top !== null && top <= 10) return { title: 'The Spice Baron', why: 'Few on the server hold more Solaris.' };
  if (recap.fleet && recap.fleet.count >= 5) return { title: 'The Collector', why: 'Your garage says it all.' };
  if (recap.playtime && recap.playtime.seconds >= 100 * 3600)
    return { title: 'The Veteran', why: 'Arrakis is a second home.' };
  return { title: 'The Wanderer', why: 'Your story in the desert is still being written.' };
}

export function personalScenes(recap: PersonalRecap, tr: Words, locale: SceneLocale): Scene[] {
  const { year, character, playtime, fleet, solaris, bank, dungeons, journey } = recap;
  const scenes: Scene[] = [
    scene('intro', 'sun', {
      eyebrow: tr('Your Wrapped'),
      big: String(year),
      caption: character ?? '',
      visual: { type: 'stripes' },
    }),
  ];
  const summary: Array<{ label: string; value: string }> = [];
  if (playtime) {
    const hours = Math.floor(playtime.seconds / 3600);
    scenes.push(
      scene('hours', 'night', {
        eyebrow: tr('This year you have spent'),
        big: hours,
        caption: tr('hours on Arrakis'),
        note: `${Math.floor(hours / 24).toLocaleString(locale)} ${tr('full days in the desert')}`,
      }),
    );
    summary.push({ label: tr('Hours played'), value: hours.toLocaleString(locale) });
    const top = topPercent(playtime.rank, playtime.of);
    if (top !== null)
      scenes.push(
        scene('standing', 'rose', {
          eyebrow: tr('You are in the top'),
          big: `${top}%`,
          caption: tr('of players by time played'),
          visual: { type: 'ring', percent: top },
        }),
      );
  }
  if (fleet) {
    scenes.push(
      scene('fleet', 'cobalt', {
        big: fleet.count,
        caption: tr('vehicles in your garage'),
        visual: { type: 'tiles', items: fleet.names },
      }),
    );
    summary.push({ label: tr('Vehicles'), value: String(fleet.count) });
  }
  if (solaris) {
    scenes.push(
      scene('solaris', 'spice', {
        eyebrow: tr('Your Solaris rank'),
        big: solaris.rank,
        prefix: '#',
        caption: `${compactSolaris(solaris.balance, locale)} ${tr('Solaris')}`,
        visual: { type: 'disc', label: tr('Solaris') },
      }),
    );
    summary.push({ label: tr('Solaris rank'), value: `#${solaris.rank.toLocaleString(locale)}` });
    const top = topPercent(solaris.rank, solaris.of);
    if (top !== null)
      scenes.push(
        scene('wealth', 'night', {
          eyebrow: tr('You are in the top'),
          big: `${top}%`,
          caption: tr('Solaris'),
          visual: { type: 'ring', percent: top },
        }),
      );
  }
  if (bank) {
    const best = bank.months.indexOf(Math.max(...bank.months));
    scenes.push(
      scene('bank', 'rose', {
        eyebrow: tr('Your busiest month at the bank was'),
        big: monthNames(locale, 'long')[best]!,
        note: `${bank.transfers.toLocaleString(locale)} ${tr('transfers this year')}`,
        visual: { type: 'bars', values: bank.months, labels: monthNames(locale, 'short') },
      }),
    );
  }
  if (dungeons) {
    scenes.push(
      scene('dungeons', 'lime', {
        eyebrow: tr('Your dungeon records'),
        big: dungeons.records,
        caption: `${tr('personal')} ${tr('bests')}`,
        visual: { type: 'tally', count: dungeons.records },
      }),
    );
    summary.push({ label: tr('Dungeon bests'), value: String(dungeons.records) });
    if (dungeons.fastest)
      scenes.push(
        scene('fastest', 'night', {
          eyebrow: tr('Fastest clear:'),
          big: formatDuration(dungeons.fastest.durationMs),
          caption: dungeonName(dungeons.fastest.dungeonId),
        }),
      );
  }
  if (journey?.levelTo != null)
    scenes.push(
      scene('journey', 'moss', {
        eyebrow: tr('Your progress'),
        big: groupDigits(journey.levelTo),
        caption: tr('Level'),
      }),
    );
  const type = playerType(recap);
  scenes.push(
    scene('type', 'sun', { eyebrow: tr('What kind of player are you?'), big: tr(type.title), caption: tr(type.why) }),
  );
  if (summary.length)
    scenes.push(
      scene('summary', 'night', {
        eyebrow: `${character ?? ''} · ${year}`,
        visual: { type: 'card', rows: [...summary, { label: tr('Player type'), value: tr(type.title) }] },
      }),
    );
  scenes.push(scene('outro', 'spice', { big: 'Arrakis Control', caption: tr('See you out in the deep desert.') }));
  return scenes;
}

export function serverScenes(recap: ServerRecap, tr: Words, locale: SceneLocale): Scene[] {
  const { year, releases, dungeons, solaris, roadmap, playtime } = recap;
  const scenes: Scene[] = [
    scene('intro', 'sun', { eyebrow: tr('Arrakis Control Unwrapped'), big: String(year), visual: { type: 'stripes' } }),
  ];
  if (releases)
    scenes.push(
      scene('releases', 'night', {
        eyebrow: tr('Shipped this year'),
        big: releases.total,
        caption: `${tr('releases')} ${tr('of the bot and dashboard')}`,
      }),
    );
  if (playtime) {
    scenes.push(
      scene('playtime', 'cobalt', {
        eyebrow: tr('Time on Arrakis'),
        big: Math.floor(playtime.totalSeconds / 3600),
        caption: tr('hours played'),
      }),
    );
    scenes.push(
      scene('top-players', 'sky', {
        eyebrow: tr('Time played'),
        visual: {
          type: 'list',
          rows: playtime.top.map((entry) => ({
            label: entry.name ?? tr('Unknown character'),
            value: `${Math.floor(entry.seconds / 3600).toLocaleString(locale)} h`,
          })),
        },
      }),
    );
  }
  if (dungeons) {
    scenes.push(
      scene('dungeons', 'lime', {
        eyebrow: tr('Into the depths'),
        big: dungeons.totalRuns,
        caption: `${tr('dungeon')} ${tr('runs')}`,
        visual: { type: 'tally', count: dungeons.totalRuns },
      }),
    );
    if (dungeons.fastest)
      scenes.push(
        scene('fastest', 'night', {
          eyebrow: tr('Fastest clear on the server'),
          big: formatDuration(dungeons.fastest.durationMs),
          caption: dungeonName(dungeons.fastest.dungeonId),
          note: dungeons.fastest.party.join(', '),
        }),
      );
  }
  if (solaris)
    scenes.push(
      scene('solaris', 'spice', {
        eyebrow: tr('The spice must flow'),
        big: compactSolaris(solaris.total, locale),
        caption: tr('Solaris'),
        visual: { type: 'disc', label: tr('Solaris') },
      }),
    );
  if (roadmap)
    scenes.push(
      scene('roadmap', 'moss', { eyebrow: tr('From the roadmap'), big: roadmap.released, caption: tr('released') }),
    );
  scenes.push(scene('outro', 'rose', { eyebrow: `${tr('That was')} ${year}`, big: 'Arrakis Control' }));
  return scenes;
}
