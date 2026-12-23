'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { easternStamp } from '../../../lib/time/eastern';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import type { DeskListView } from '../model';
import { usePolled } from './use-desk';

export function TicketDeskList() {
  const tr = usePhrase();
  const { data, error } = usePolled<DeskListView>('/api/v2/tickets', 5_000);
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = (data?.tickets ?? []).filter(
    (ticket) =>
      ticket.status === status &&
      `#${ticket.id} ${ticket.subject} ${ticket.openerName} ${ticket.category}`.toLowerCase().includes(needle),
  );
  return (
    <Card as="section" aria-label={tr('Tickets')} className="panel min-w-0 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        {(['open', 'closed'] as const).map((value) => (
          <Button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            variant={status === value ? 'primary' : 'secondary'}
          >
            <Phrase>{value === 'open' ? 'Open tickets' : 'Closed tickets'}</Phrase>
          </Button>
        ))}
        <input
          type="search"
          className={`${inputClass} sm:max-w-xs`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label={tr('Search tickets')}
          placeholder={tr('Search tickets')}
        />
      </div>
      <div className="mt-3">
        <FormMessage error={error} status="" />
      </div>
      {data && !data.connected && (
        <p role="status" className="mt-3 text-sm text-amber-300">
          <Phrase>{'The bot is not connected, so this list may be out of date and nothing can be sent.'}</Phrase>
        </p>
      )}
      {!data && !error && (
        <SkeletonStatus className="mt-4">
          <Phrase>{'Loading tickets…'}</Phrase>
        </SkeletonStatus>
      )}
      {data && shown.length === 0 && (
        <p className="mt-4 text-sm text-sand-400">
          <Phrase>{'No tickets to show.'}</Phrase>
        </p>
      )}
      <ul className="mt-4 divide-y divide-sand-800">
        {shown.map((ticket) => (
          <li key={ticket.id}>
            <Link href={`/mod/tickets?ticket=${ticket.id}`} className="block rounded px-2 py-3 hover:bg-sand-900/60">
              <p className="font-semibold text-sand-100">
                #{ticket.id} · {ticket.subject}
              </p>
              <p className="mt-1 text-xs text-sand-400">
                {ticket.category} · {ticket.openerName} · {easternStamp(Date.parse(ticket.createdAt))} ·{' '}
                {ticket.claimedByName ?? <Phrase>{'Unclaimed'}</Phrase>}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
