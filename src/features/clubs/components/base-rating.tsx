'use client';
import { useEffect, useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { FormMessage } from '../../../components/ui/form-controls';
import { guildRequest } from '../../guilds/client-api';

type Rating = { average: number | null; count: number; mine: number | null; isOwner: boolean };

export function BaseRating({ id }: { id: string }) {
  const tr = usePhrase();
  const [rating, setRating] = useState<Rating | null>(null);
  const [error, setError] = useState('');
  const url = `/api/v2/bases/marketplace/${encodeURIComponent(id)}/rating`;

  useEffect(() => {
    let current = true;
    guildRequest(url)
      .then((data) => current && setRating(data as Rating))
      .catch(() => current && setRating(null));
    return () => {
      current = false;
    };
  }, [url]);

  async function rate(stars: number) {
    setError('');
    try {
      setRating((await guildRequest(url, { stars })) as Rating);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Your rating could not be saved.');
    }
  }

  if (!rating) return null;
  return (
    <section className="flex flex-col gap-2" aria-label={tr('Rating')}>
      <p className="text-sm">
        {rating.average === null ? <Phrase>{'No ratings yet.'}</Phrase> : `★ ${rating.average} / 5 (${rating.count})`}
      </p>
      {!rating.isOwner && (
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((stars) => (
            <Button
              key={stars}
              type="button"
              className="btn btn-secondary min-h-11 min-w-11"
              aria-pressed={rating.mine === stars}
              aria-label={`${tr('Rate')} ${stars} / 5`}
              onClick={() => void rate(stars)}
            >
              {stars} ★
            </Button>
          ))}
        </div>
      )}
      <FormMessage error={error && tr(error)} />
    </section>
  );
}
