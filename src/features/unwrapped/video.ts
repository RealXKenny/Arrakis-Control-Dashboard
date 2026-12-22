/**
 * The cards of the Unwrapped video, as plain data: what each frame says, built from the same recap the story shows.
 * A missing section has no card.
 */
import { compactSolaris } from '../solaris/model';
import { formatDuration, dungeonName } from '../dungeons/model';
import { groupDigits, topPercent, type PersonalRecap, type ServerRecap } from './model';

export type VideoCard = { colour: string; eyebrow: string; big: string; lines: string[] };
type Words = (phrase: string) => string;
export type VideoLocale = Parameters<typeof compactSolaris>[1];

const COLOURS = {
  dawn: ['#c2560a', '#451703'],
  dune: ['#9a6a08', '#3a2702'],
  night: ['#3f2fae', '#130d3d'],
  ember: ['#b3173c', '#3d0513'],
  oasis: ['#0f7a63', '#032a22'],
  water: ['#0b69b8', '#04213d'],
} as const;
export type Colour = keyof typeof COLOURS;
export const gradient = (colour: string) => COLOURS[colour as Colour] ?? COLOURS.dawn;

const card = (colour: Colour, eyebrow: string, big: string, ...lines: string[]): VideoCard => ({
  colour,
  eyebrow,
  big,
  lines,
});
const number = (value: number, locale: VideoLocale) => value.toLocaleString(locale);

export function serverCards(recap: ServerRecap, tr: Words, locale: VideoLocale): VideoCard[] {
  const { year, releases, dungeons, solaris, roadmap, playtime } = recap;
  const cards = [card('dawn', tr('Arrakis Control Unwrapped'), String(year))];
  if (releases)
    cards.push(
      card(
        'ember',
        tr('Shipped this year'),
        number(releases.total, locale),
        tr('releases'),
        tr('of the bot and dashboard'),
      ),
    );
  if (dungeons)
    cards.push(
      card('night', tr('Into the depths'), number(dungeons.totalRuns, locale), `${tr('dungeon')} ${tr('runs')}`),
    );
  if (dungeons?.fastest)
    cards.push(
      card(
        'ember',
        tr('Fastest clear on the server'),
        formatDuration(dungeons.fastest.durationMs),
        dungeonName(dungeons.fastest.dungeonId),
        dungeons.fastest.party.join(', '),
      ),
    );
  if (playtime)
    cards.push(
      card(
        'water',
        tr('Time on Arrakis'),
        number(Math.floor(playtime.totalSeconds / 3600), locale),
        tr('hours played'),
      ),
    );
  if (solaris)
    cards.push(card('dawn', tr('The spice must flow'), compactSolaris(solaris.total, locale), tr('Solaris')));
  if (roadmap) cards.push(card('oasis', tr('From the roadmap'), number(roadmap.released, locale), tr('released')));
  cards.push(card('dune', `${tr('That was')} ${year}`, 'Arrakis Control'));
  return cards;
}

export function personalCards(recap: PersonalRecap, tr: Words, locale: VideoLocale): VideoCard[] {
  const { year, character, dungeons, solaris, journey } = recap;
  const cards = [card('dawn', tr('Your Unwrapped'), String(year), character ?? '')];
  if (dungeons)
    cards.push(
      card(
        'night',
        tr('Your dungeon records'),
        number(dungeons.records, locale),
        `${tr('personal')} ${tr('bests')}`,
        dungeons.fastest ? `${tr('Fastest clear:')} ${formatDuration(dungeons.fastest.durationMs)}` : '',
      ),
    );
  if (solaris) {
    cards.push(
      card(
        'ember',
        tr('Your Solaris rank'),
        `#${number(solaris.rank, locale)}`,
        `${compactSolaris(solaris.balance, locale)} ${tr('Solaris')}`,
      ),
    );
    const top = topPercent(solaris.rank, solaris.of);
    if (top !== null) cards.push(card('water', tr('Where you stand'), `${top}%`, tr('You are in the top')));
  }
  if (journey?.levelTo != null)
    cards.push(card('oasis', tr('Your progress'), groupDigits(journey.levelTo), tr('Level')));
  cards.push(card('dune', `${tr('That was your')} ${year}`, 'Arrakis Control', tr('See you out in the deep desert.')));
  return cards;
}
