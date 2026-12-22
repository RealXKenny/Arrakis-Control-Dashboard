import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { formatDateTimeIn, formatPercentIn } from '../../../lib/i18n/format';
import type { Locale } from '../../../lib/i18n/locales';
import { formatCredits } from '../contracts';
import type { JackpotView } from '../jackpot';
import { EASTERN_TIME_ZONE } from '../../../lib/time/eastern';
/**
 * The weekly community jackpot (#126) on the casino page: this week's pot, the member's own tickets, when the draw
 * happens and how last week's draw went for them. Server-rendered from `jackpotView`; it shows nothing when the
 * operator has not set a share, and a short notice when the jackpot could not be read.
 */
export function JackpotCard({ view, locale }: { view: JackpotView | null; locale: Locale }) {
  if (view && !view.enabled) return null;
  return (
    <Card as="section" aria-labelledby="jackpot" className="panel mt-8 p-6">
      <p className="eyebrow">
        <Phrase>{'Weekly community jackpot'}</Phrase>
      </p>
      {!view ? (
        <>
          <h2 id="jackpot" className="sr-only">
            <Phrase>{'Weekly community jackpot'}</Phrase>
          </h2>
          <p className="mt-3 text-sm text-sand-300" role="status">
            <Phrase>{'The jackpot cannot be read right now. Your tickets are still counted.'}</Phrase>
          </p>
        </>
      ) : (
        <>
          <h2 id="jackpot" className="mt-2 text-2xl font-bold text-sand-50">
            {formatCredits(view.week.pot, locale)} <Phrase>{'Solaris'}</Phrase>
          </h2>
          <p className="mt-1 text-sm text-sand-400">
            <Phrase>
              {'Every finished round earns you one ticket and adds this share of its opening wager, paid by the house:'}
            </Phrase>{' '}
            {formatPercentIn(locale, view.shareBps / 10_000, 2)}
          </p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-sand-500">
                <Phrase>{'Your tickets this week'}</Phrase>
              </dt>
              <dd className="text-lg font-bold text-sand-50">{formatCredits(view.week.yourTickets, locale)}</dd>
            </div>
            <div>
              <dt className="text-xs text-sand-500">
                <Phrase>{'All tickets this week'}</Phrase>
              </dt>
              <dd className="text-lg font-bold text-sand-50">{formatCredits(view.week.tickets, locale)}</dd>
            </div>
            <div>
              <dt className="text-xs text-sand-500">
                <Phrase>{'Drawn at'}</Phrase>
              </dt>
              <dd className="text-lg font-bold text-sand-50">
                <time dateTime={new Date(view.week.endsAt).toISOString()}>
                  {formatDateTimeIn(locale, view.week.endsAt, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: EASTERN_TIME_ZONE,
                  })}{' '}
                  ET
                </time>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-sand-500">
            <Phrase>
              {'One ticket is drawn at random when the week ends, and the whole pot goes into that player’s bank.'}
            </Phrase>
          </p>
          {view.last && <LastDraw last={view.last} locale={locale} />}
        </>
      )}
    </Card>
  );
}

function LastDraw({ last, locale }: { last: NonNullable<JackpotView['last']>; locale: Locale }) {
  const pot = (
    <>
      {formatCredits(last.pot, locale)} <Phrase>{'Solaris'}</Phrase>
    </>
  );
  return (
    <p className="mt-3 rounded-[var(--radius-control)] border border-sand-200/15 p-3 text-sm text-sand-200">
      <strong>
        <Phrase>{'Last week:'}</Phrase>
      </strong>{' '}
      {last.youWon ? (
        <>
          <Phrase>{'You won the jackpot!'}</Phrase> {pot}.{' '}
          {last.paid ? (
            <Phrase>{'It is in your bank.'}</Phrase>
          ) : (
            <Phrase>{'It goes into your bank as soon as the bank can take it.'}</Phrase>
          )}
        </>
      ) : (
        <>
          <Phrase>{'Another player won the jackpot.'}</Phrase> {pot}
        </>
      )}
    </p>
  );
}
