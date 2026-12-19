import { Phrase } from '../../../../lib/i18n/context';
import { Card } from '../../../../components/ui/card';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '../../../../components/ui/page-header';
import { LocalTime } from '../../../../components/ui/local-time';
import { requireSession } from '../../../../features/auth/server/session';
import { formatCredits, gameById } from '../../../../features/casino/contracts';
import { casinoHistory } from '../../../../features/casino/server/service';
import { requestLocale } from '../../../../features/language/server/locale';

export const metadata: Metadata = { title: 'Casino game history' };

export default async function CasinoHistoryPage() {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const rows = await casinoHistory(session, 50);

  return (
    <>
      <PageHeader eyebrow="The Solaris Exchange" title="Game history">
        <p className="max-w-md text-sm leading-relaxed text-sand-400">
          <Phrase>{'Your own rounds only. Open rounds show nothing about the hidden state.'}</Phrase>
        </p>
      </PageHeader>
      {rows.length === 0 ? (
        <p className="panel state-panel px-6 py-9 text-center text-sm text-sand-400">
          <Phrase>{'No rounds yet.'}</Phrase>{' '}
          <Link href="/casino" className="underline">
            <Phrase>{'Pick a table.'}</Phrase>
          </Link>
        </p>
      ) : (
        <Card as="div" className="panel overflow-x-auto p-4">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Your most recent rounds, newest first'}</Phrase>
            </caption>
            <thead className="text-xs text-sand-500">
              <tr>
                <th scope="col" className="py-2 pr-4 font-normal">
                  <Phrase>{'When'}</Phrase>
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  <Phrase>{'Game'}</Phrase>
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  <Phrase>{'Staked'}</Phrase>
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  <Phrase>{'Returned'}</Phrase>
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  <Phrase>{'Net'}</Phrase>
                </th>
                <th scope="col" className="py-2 font-normal">
                  <Phrase>{'Verify'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200/10 text-sand-200">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-4">
                    <LocalTime value={row.createdAt} />
                  </td>
                  <td className="py-2 pr-4">{gameById(row.game)?.name ?? row.game}</td>
                  <td className="py-2 pr-4 text-right">{formatCredits(row.stake, locale)}</td>
                  <td className="py-2 pr-4 text-right">
                    {row.payout === null ? '-' : formatCredits(row.payout, locale)}
                  </td>
                  <td className="py-2 pr-4 text-right">
                    {row.status === 'open' ? (
                      <Phrase>{'In play'}</Phrase>
                    ) : row.status === 'voided' ? (
                      <Phrase>{'Cancelled'}</Phrase>
                    ) : row.net === null ? (
                      '-'
                    ) : (
                      `${BigInt(row.net) > 0n ? '+' : ''}${formatCredits(row.net, locale)}`
                    )}
                  </td>
                  <td className="py-2">
                    {row.status === 'settled' ? (
                      <Link href={`/casino/fairness?round=${encodeURIComponent(row.id)}`} className="underline">
                        <Phrase>{'Verify'}</Phrase>
                      </Link>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
