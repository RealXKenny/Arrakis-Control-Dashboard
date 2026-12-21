import Link from 'next/link';
import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { AvatarImage } from '../../../components/ui/avatar-image';
import { StatusBadge } from '../../../components/ui/status-badge';
import { ArrowRightIcon } from '../../../components/icons';
import { formatNumberFor } from '../../../lib/format';
import { formatPlaytime, type CharacterStats } from '../../player/character';
import { isOnlineStatus, pendingSkillPoints } from '../character-summary';
import type { PortalCharacter } from '../view-model';
import { formatters } from '../../../lib/i18n/formatters';
import type { Locale } from '../../../lib/i18n/locales';

/**
 * The Portal's character card: who you are (avatar, name, guild, online state), six quick readings and anything
 * waiting on you (unspent skill points). Readings come only from the session-owned profile; a missing reading shows
 * an em dash rather than zero.
 */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function CharacterCard({
  character,
  stats,
  locale = 'en',
}: {
  character: PortalCharacter;
  stats: CharacterStats;
  locale?: Locale;
}) {
  const fmt = formatters(locale);
  const online = isOnlineStatus(character.status);
  const points = pendingSkillPoints(character.unspentSkillPoints);
  const facts: Array<{ label: string; value: string; guild?: boolean }> = [
    { label: 'Level', value: formatNumberFor(fmt.locale, character.level, 0) },
    { label: 'Time played', value: formatPlaytime(stats.playtimeSeconds) },
    { label: 'Faction', value: character.guild?.faction ?? 'Not reported', guild: true },
    { label: 'Guild rank', value: character.guild?.rank ?? '—', guild: true },
    { label: 'K/D ratio', value: formatNumberFor(fmt.locale, stats.combat?.kd ?? null, 2) },
    { label: 'Dungeon runs', value: formatNumberFor(fmt.locale, stats.dungeonRuns, 0) },
  ];

  return (
    <Card as="aside" data-portal-panel className="panel flex flex-col p-6 xl:col-span-4" aria-label="Your character">
      <div className="flex items-start gap-4">
        <div className="portal-character-avatar" data-online={online ? 'true' : undefined}>
          <AvatarImage
            src={character.avatarUrl}
            width={64}
            height={64}
            className="size-full object-cover"
            fallback={character.name.slice(0, 1).toUpperCase()}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg">{character.name}</h2>
          <p className="truncate text-sm text-sand-400">
            {character.guild?.name ?? <Phrase>{'Independent traveller'}</Phrase>}
          </p>
          <p className="mt-2">
            <StatusBadge tone={online ? 'success' : 'danger'}>
              <Phrase>{online ? 'Online' : character.status || 'Offline'}</Phrase>
            </StatusBadge>
          </p>
        </div>
      </div>
      <dl className="mt-6 grid flex-1 auto-rows-fr grid-cols-2 gap-px overflow-hidden rounded-md bg-sand-200/10">
        {facts.map((fact) => (
          <div
            key={fact.label}
            data-portal-guild-detail={fact.guild ? 'true' : undefined}
            className="flex flex-col justify-center bg-obsidian-900 p-3"
          >
            <dt className="font-mono text-xs uppercase tracking-widest text-sand-500">
              <Phrase>{fact.label}</Phrase>
            </dt>
            <dd className="mt-1 truncate text-sm font-bold text-sand-50">
              {fact.value === 'Not reported' ? <Phrase>{fact.value}</Phrase> : fact.value}
            </dd>
          </div>
        ))}
      </dl>
      {points !== null && (
        <Link href="/progression" prefetch={false} className="portal-callout mt-4">
          <span className="figure text-lg font-extrabold text-spice-300">{formatNumberFor(fmt.locale, points, 0)}</span>
          <span className="flex-1 text-sm text-sand-200">
            <Phrase>{'skill points to spend'}</Phrase>
          </span>
          <ArrowRightIcon className="size-4 text-spice-400" />
        </Link>
      )}
      <Link
        href="/character"
        prefetch={false}
        className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-sm font-semibold text-[color:var(--ui-heading)] underline-offset-4 hover:underline"
      >
        <Phrase>{'Open character'}</Phrase> <ArrowRightIcon className="size-4" />
      </Link>
    </Card>
  );
}
