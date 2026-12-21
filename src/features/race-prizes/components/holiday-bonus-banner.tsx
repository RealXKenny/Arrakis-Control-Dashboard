'use client';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';

/** Shown on every weekly race page during the holiday bonus week, when this week's prizes are doubled (#252). */
export function HolidayBonusBanner({ active }: { active: boolean | undefined }) {
  if (!active) return null;
  return (
    <Card as="aside" className="ui-card mb-5 flex items-center gap-3 border-spice-300/40 p-4" role="note">
      <span aria-hidden="true" className="text-2xl">
        🎁
      </span>
      <p className="text-sm text-sand-100">
        <strong className="font-semibold text-spice-200">
          <Phrase>{'Holiday bonus week'}</Phrase>
        </strong>{' '}
        <Phrase>
          {'Every prize of this week is doubled. The prizes below already include the bonus and are paid as usual.'}
        </Phrase>
      </p>
    </Card>
  );
}
