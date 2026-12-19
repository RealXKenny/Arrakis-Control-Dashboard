import { Phrase } from '../../../../lib/i18n/context';
import { Card } from '../../../../components/ui/card';
import type { Metadata } from 'next';
import { Notice, PageHeader } from '../../../../components/ui/page-header';
import { requireSession } from '../../../../features/auth/server/session';
import { TransferPanel } from '../../../../features/casino/components/transfer-panel';
import { WalletControls } from '../../../../features/casino/components/wallet-controls';
import { STAKES_NOTICE, formatCredits } from '../../../../features/casino/contracts';
import { loadWallet, ownTransfers, walletEntries } from '../../../../features/casino/server/service';
import type { Locale } from '../../../../lib/i18n/locales';
import { requestLocale } from '../../../../features/language/server/locale';

export const metadata: Metadata = { title: 'Casino wallet' };

const KINDS: Record<string, string> = {
  deposit_credit: 'Deposit from game',
  reserve: 'Wager placed',
  release: 'Wager returned',
  settle: 'Round settled',
  withdrawal_finalize: 'Withdrawal to game',
};

const signed = (value: string, locale: Locale) =>
  BigInt(value) > 0n ? `+${formatCredits(value, locale)}` : formatCredits(value, locale);

export default async function CasinoWalletPage() {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const [wallet, entries, transfers] = await Promise.all([
    loadWallet(session),
    walletEntries(session),
    ownTransfers(session),
  ]);

  return (
    <>
      <PageHeader eyebrow="The Solaris Exchange" title="Wallet">
        <p className="max-w-md text-sm leading-relaxed text-sand-400">
          <Phrase>{'Real in-game Solaris, held here while you play.'}</Phrase>
        </p>
      </PageHeader>

      {!wallet.enabled && (
        <div className="mb-6">
          <Notice tone="warn" title="The Solaris Exchange is closed">
            <Phrase>
              {
                'Real Solaris play is not switched on for this server. Deposits, withdrawals and wagers are refused until an administrator enables it. Anything already in your wallet stays yours.'
              }
            </Phrase>
          </Notice>
        </div>
      )}

      <Card as="section" aria-labelledby="balance" className="panel p-6">
        <h2 id="balance" className="eyebrow">
          <Phrase>{'Casino wallet'}</Phrase>
        </h2>
        <p className="mt-3 text-3xl font-bold text-sand-50">
          {formatCredits(wallet.solaris.available, locale)} <Phrase>{'Solaris'}</Phrase>
        </p>
        <p className="text-sm text-sand-400">
          <Phrase>{'Available.'}</Phrase> {formatCredits(wallet.solaris.reserved, locale)}{' '}
          <Phrase>{'is held in unfinished rounds and pending withdrawals.'}</Phrase>
        </p>
        <p className="mt-3 text-xs text-sand-300">{STAKES_NOTICE}</p>
        <p className="mt-1 text-xs text-sand-500">
          <Phrase>{'Largest wager'}</Phrase> {formatCredits(wallet.limits.maxWager, locale)}
          <Phrase>{'. Largest payout for one round'}</Phrase> {formatCredits(wallet.limits.maxPayout, locale)}.
        </p>
      </Card>

      <div className="mt-8">
        <TransferPanel enabled={wallet.enabled} available={wallet.solaris.available} initial={transfers} />
      </div>

      <div className="mt-8">
        <WalletControls pausedUntil={wallet.pausedUntil} playLimits={wallet.playLimits} />
      </div>

      <Card as="section" id="transactions" aria-labelledby="transactions-title" className="mt-8 panel p-6">
        <h2 id="transactions-title" className="eyebrow">
          <Phrase>{'Wallet transactions'}</Phrase>
        </h2>
        {entries.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'No transactions yet.'}</Phrase>
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                <Phrase>{'Most recent wallet ledger entries, newest first'}</Phrase>
              </caption>
              <thead className="text-xs text-sand-500">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    #
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    <Phrase>{'Type'}</Phrase>
                  </th>
                  <th scope="col" className="py-2 pr-4 text-right font-normal">
                    <Phrase>{'Available'}</Phrase>
                  </th>
                  <th scope="col" className="py-2 pr-4 text-right font-normal">
                    <Phrase>{'Held'}</Phrase>
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    <Phrase>{'Balance after'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/10 text-sand-200">
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2 pr-4 font-mono text-xs text-sand-500">{entry.seq}</td>
                    <td className="py-2 pr-4">{KINDS[entry.kind] ?? entry.kind}</td>
                    <td className="py-2 pr-4 text-right">{signed(entry.availableDelta, locale)}</td>
                    <td className="py-2 pr-4 text-right">{signed(entry.reservedDelta, locale)}</td>
                    <td className="py-2 text-right">{formatCredits(entry.availableAfter, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
