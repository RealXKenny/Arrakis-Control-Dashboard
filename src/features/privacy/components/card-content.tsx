import { Phrase } from '../../../lib/i18n/context';
import type { PrivacyCard } from '../model';
export function CardContent({ card }: { card: PrivacyCard }) {
  switch (card.category) {
    case 'profile':
      return (
        <>
          <h3>{card.data.displayName || <Phrase>{'Profile draft'}</Phrase>}</h3>
          <p>{card.data.about || <Phrase>{'No introduction provided.'}</Phrase>}</p>
        </>
      );
    case 'location':
      return (
        <>
          <h3>{card.data.map}</h3>
          <p>{card.data.directions || <Phrase>{'No directions provided.'}</Phrase>}</p>
          {card.data.note && <p>{card.data.note}</p>}
        </>
      );
    case 'crafting':
      return (
        <>
          <h3>
            <Phrase>{'Self-reported crafting'}</Phrase>
          </h3>
          <ul>
            {card.data.specialties.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p>{card.data.details}</p>
          {card.data.contact && (
            <p>
              <Phrase>{'Contact:'}</Phrase> {card.data.contact}
            </p>
          )}
        </>
      );
    case 'supply':
      return (
        <>
          <h3>
            <Phrase>{'Self-reported supplies'}</Phrase>
          </h3>
          <ul>
            {card.data.offers.map((o) => (
              <li key={o.item}>
                {o.item}: {o.quantity || <Phrase>{'Quantity unspecified'}</Phrase>} {o.unit}
              </li>
            ))}
          </ul>
          <p>{card.data.details}</p>
          {card.data.contact && (
            <p>
              <Phrase>{'Contact:'}</Phrase> {card.data.contact}
            </p>
          )}
        </>
      );
  }
}
