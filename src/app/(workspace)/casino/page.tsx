import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';
import Link from 'next/link';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { GameArt } from '../../../features/casino/components/game-art';
import {
  CASINO_NAME,
  CASINO_TAGLINE,
  STAKES_NOTICE,
  GAMES,
  formatCredits,
  gameById,
} from '../../../features/casino/contracts';
import { casinoHistory, loadWallet } from '../../../features/casino/server/service';
import { JackpotCard } from '../../../features/casino/components/jackpot-card';
import { loadJackpotView } from '../../../features/casino/server/jackpot-store';
import type { Locale } from '../../../lib/i18n/locales';
import { requestLocale } from '../../../features/language/server/locale';

export const metadata: Metadata = { title: CASINO_NAME };

export default async function CasinoPage() {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  // Both reads start now; the tables show at once and the wallet and recent rounds fill in as each read arrives.
  const wallet = loadWallet(session);
  const recent = casinoHistory(session, 6);
  // Each read is awaited by its own card; this keeps a failed read from being reported as unhandled first.
  wallet.catch(() => undefined);
  recent.catch(() => undefined);
  const featured = GAMES[0]!;

  return (
    <>
      <PageHeader eyebrow="Real Solaris at stake" title={CASINO_NAME}>
        <p className="max-w-md text-sm leading-relaxed text-sand-400">{CASINO_TAGLINE}</p>
      </PageHeader>

      <Suspense fallback={<Skeleton className="h-[4.5rem] w-full rounded-[var(--radius-card)]" />}>
        <WalletNotice wallet={wallet} />
      </Suspense>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <Card
          as="section"
          aria-labelledby="featured"
          className="panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
        >
          <GameArt id={featured.id} className="size-28 shrink-0" />
          <div>
            <p className="eyebrow">
              <Phrase>{'Featured table'}</Phrase>
            </p>
            <h2 id="featured" className="mt-2 text-xl">
              {featured.name}
            </h2>
            <p className="mt-1 text-sm text-sand-400">{featured.tagline}</p>
            <p className="mt-2 text-xs text-sand-500">{featured.odds}</p>
            <Link href={`/casino/games/${featured.id}`} className="btn btn-primary mt-4">
              <Phrase>{'Take a seat'}</Phrase>
            </Link>
          </div>
        </Card>

        <Suspense fallback={<SkeletonCard lines={3} />}>
          <WalletCard wallet={wallet} locale={locale} />
        </Suspense>
      </div>

      <Suspense fallback={<SkeletonCard lines={3} />}>
        <Jackpot owner={session.user.id} locale={locale} />
      </Suspense>

      <section aria-labelledby="games" className="mt-10">
        <h2 id="games" className="eyebrow">
          <Phrase>{'The tables'}</Phrase>
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {GAMES.map((game) => (
            <li key={game.id}>
              <Link
                href={`/casino/games/${game.id}`}
                className="panel group flex h-full flex-col gap-3 p-5 transition-colors hover:border-spice-400"
              >
                <GameArt id={game.id} />
                <div>
                  <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-spice-400">{game.genre}</p>
                  <h3 className="mt-1 text-lg group-hover:text-spice-300">{game.name}</h3>
                  <p className="mt-1 text-sm text-sand-400">{game.tagline}</p>
                </div>
                <p className="mt-auto text-xs text-sand-500">
                  {game.odds} <Phrase>{'Wager'}</Phrase> {formatCredits(game.min, locale)} <Phrase>{'to'}</Phrase>{' '}
                  {formatCredits(game.max, locale)}.
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card as="section" aria-labelledby="recent" className="panel p-6">
          <h2 id="recent" className="eyebrow">
            <Phrase>{'Your recent rounds'}</Phrase>
          </h2>
          <Suspense fallback={<RecentOutline />}>
            <RecentRounds recent={recent} locale={locale} />
          </Suspense>
          <Link href="/casino/history" className="mt-3 inline-block text-sm underline">
            <Phrase>{'All history'}</Phrase>
          </Link>
        </Card>
        <Card as="section" aria-labelledby="trust" className="panel p-6">
          <h2 id="trust" className="eyebrow">
            <Phrase>{'Fairness and help'}</Phrase>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sand-300">
            <Phrase>
              {
                'Every outcome is decided on the server from a seed committed before you play, and can be verified once the seed is retired. Odds and house edges are published for every table.'
              }
            </Phrase>
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/casino/fairness" className="btn btn-ghost">
              <Phrase>{'How fairness works'}</Phrase>
            </Link>
            <Link href="/casino/rules" className="btn btn-ghost">
              <Phrase>{'Rules and help'}</Phrase>
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}

type Wallet = Awaited<ReturnType<typeof loadWallet>>;

/** Weekly community jackpot (#126): its own read, so a failure only affects this card. */
async function Jackpot({ owner, locale }: { owner: string; locale: Locale }) {
  return <JackpotCard view={await loadJackpotView(owner)} locale={locale} />;
}
type Rounds = Awaited<ReturnType<typeof casinoHistory>>;

async function WalletNotice({ wallet: pending }: { wallet: Promise<Wallet> }) {
  const wallet = await pending;
  return wallet.enabled ? (
    <Notice tone="warn" title="Real Solaris">
      {STAKES_NOTICE}
    </Notice>
  ) : (
    <Notice tone="warn" title="The Solaris Exchange is closed">
      <Phrase>
        {
          'Real Solaris play is not switched on for this server. You can look around, but no wagers or transfers are possible until an administrator enables it.'
        }
      </Phrase>
    </Notice>
  );
}

async function WalletCard({ wallet: pending, locale }: { wallet: Promise<Wallet>; locale: Locale }) {
  const wallet = await pending;
  return (
    <Card as="section" aria-labelledby="balance" className="panel p-6">
      <p className="eyebrow">
        <Phrase>{'Your wallet'}</Phrase>
      </p>
      <h2 id="balance" className="sr-only">
        <Phrase>{'Wallet summary'}</Phrase>
      </h2>
      <dl className="mt-3 grid gap-3 text-sm">
        <div>
          <dt className="text-xs text-sand-500">
            <Phrase>{'Casino wallet'}</Phrase>
          </dt>
          <dd className="text-2xl font-bold text-sand-50">
            {formatCredits(wallet.solaris.available, locale)} <Phrase>{'Solaris'}</Phrase>
          </dd>
          {wallet.solaris.reserved !== '0' && (
            <dd className="text-xs text-sand-500">
              {formatCredits(wallet.solaris.reserved, locale)} <Phrase>{'held in play'}</Phrase>
            </dd>
          )}
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {wallet.enabled && (
          <Link href="/casino/wallet#transfer-title" className="btn btn-primary">
            <Phrase>{'Deposit Solaris'}</Phrase>
          </Link>
        )}
        <Link href="/casino/wallet" className="btn btn-ghost">
          <Phrase>{'Open wallet'}</Phrase>
        </Link>
      </div>
    </Card>
  );
}

function RecentOutline() {
  return (
    <div aria-hidden="true" className="mt-3 grid gap-3">
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-9/12" />
      <Skeleton className="h-4 w-10/12" />
    </div>
  );
}

async function RecentRounds({ recent: pending, locale }: { recent: Promise<Rounds>; locale: Locale }) {
  const recent = await pending;
  return (
    <>
      {recent.length === 0 ? (
        <p className="mt-3 text-sm text-sand-500">
          <Phrase>{'No rounds yet. Pick a table to start.'}</Phrase>
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-sand-200/10 text-sm">
          {recent.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-2">
              <span className="text-sand-200">{gameById(row.game)?.name ?? row.game}</span>
              <span className={row.net && BigInt(row.net) > 0n ? 'text-spice-300' : 'text-sand-400'}>
                {row.status === 'open' ? (
                  <Phrase>{'In play'}</Phrase>
                ) : row.net === null ? (
                  row.status
                ) : (
                  `${BigInt(row.net) > 0n ? '+' : ''}${formatCredits(row.net, locale)}`
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
