'use client';
import { useEffect, useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { guildRequest } from '../client-api';
import type { BaseUpkeep } from '../upkeep';

/** Shown to officers only when the game database is connected; otherwise nothing is rendered. */
export function GuildUpkeep({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const [bases, setBases] = useState<BaseUpkeep[] | null>(null);

  useEffect(() => {
    let current = true;
    guildRequest(`/api/v2/guilds/${encodeURIComponent(guildId)}/upkeep`)
      .then((data) => current && setBases((data as { bases: BaseUpkeep[] | null }).bases))
      .catch(() => current && setBases(null));
    return () => {
      current = false;
    };
  }, [guildId]);

  if (!bases) return null;
  return (
    <Card as="section" className="panel flex flex-col gap-2 p-5" aria-label={tr('Base upkeep')}>
      <h2 className="text-lg">
        <Phrase>{'Base upkeep'}</Phrase>
      </h2>
      <p className="text-xs text-sand-400">
        <Phrase>{'Estimated from the game’s last low power warning in the past week.'}</Phrase>
      </p>
      {bases.length === 0 ? (
        <p className="text-sm">
          <Phrase>{'No member base has reported low power.'}</Phrase>
        </p>
      ) : (
        <ul className="text-sm">
          {bases.map((base) => (
            <li key={`${base.member}-${base.base}`} className="break-words">
              {base.base} · {base.member} · {base.hoursLeft} <Phrase>{'hours of power left'}</Phrase>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
