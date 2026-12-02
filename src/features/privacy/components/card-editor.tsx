'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import type { PrivacyCategory, PrivacyDrafts } from '../model';
import styles from './privacy.module.css';
export function CardEditor({
  category,
  drafts,
  setDrafts,
}: {
  category: PrivacyCategory;
  drafts: PrivacyDrafts;
  setDrafts(value: PrivacyDrafts): void;
}) {
  const tr = usePhrase();
  if (category === 'profile')
    return (
      <>
        <label>
          <Phrase>{'Shared display name'}</Phrase>
          <input
            required
            maxLength={80}
            value={drafts.profile.displayName}
            onChange={(e) => setDrafts({ ...drafts, profile: { ...drafts.profile, displayName: e.target.value } })}
          />
        </label>
        <label>
          <Phrase>{'About you'}</Phrase>
          <textarea
            maxLength={600}
            rows={4}
            value={drafts.profile.about}
            onChange={(e) => setDrafts({ ...drafts, profile: { ...drafts.profile, about: e.target.value } })}
          />
        </label>
      </>
    );
  if (category === 'location')
    return (
      <>
        <div className={styles.fields}>
          <label htmlFor="privacy-map">
            <Phrase>{'Shared map'}</Phrase>
          </label>
          <select
            id="privacy-map"
            value={drafts.location.map}
            onChange={(e) =>
              setDrafts({
                ...drafts,
                location: { ...drafts.location, map: e.target.value as PrivacyDrafts['location']['map'] },
              })
            }
          >
            <option>{tr('Hagga Basin')}</option>
            <option>{tr('Deep Desert')}</option>
            <option>{tr('Other')}</option>
          </select>
        </div>
        <label>
          <Phrase>{'Location description'}</Phrase>
          <textarea
            required
            maxLength={400}
            rows={3}
            value={drafts.location.directions}
            onChange={(e) => setDrafts({ ...drafts, location: { ...drafts.location, directions: e.target.value } })}
          />
        </label>
        <label>
          <Phrase>{'Location note'}</Phrase>
          <textarea
            maxLength={300}
            rows={2}
            value={drafts.location.note}
            onChange={(e) => setDrafts({ ...drafts, location: { ...drafts.location, note: e.target.value } })}
          />
        </label>
        <p className={styles.note}>
          <Phrase>
            {
              'Share only the directions you choose. Your current game position is never fetched. Location cards expire within 24 hours.'
            }
          </Phrase>
        </p>
      </>
    );
  if (category === 'crafting')
    return (
      <>
        <label>
          <Phrase>{'Crafting specialties (one per line, up to 10)'}</Phrase>
          <textarea
            maxLength={489}
            rows={5}
            value={drafts.crafting.specialties.join('\n')}
            onChange={(e) =>
              setDrafts({ ...drafts, crafting: { ...drafts.crafting, specialties: e.target.value.split('\n') } })
            }
          />
        </label>
        <label>
          <Phrase>{'Crafting details'}</Phrase>
          <textarea
            maxLength={600}
            rows={3}
            value={drafts.crafting.details}
            onChange={(e) => setDrafts({ ...drafts, crafting: { ...drafts.crafting, details: e.target.value } })}
          />
        </label>
        <label>
          <Phrase>{'Crafting contact (optional)'}</Phrase>
          <input
            maxLength={120}
            value={drafts.crafting.contact}
            onChange={(e) => setDrafts({ ...drafts, crafting: { ...drafts.crafting, contact: e.target.value } })}
          />
        </label>
      </>
    );
  return (
    <>
      <p className={styles.note}>
        <Phrase>
          {
            'Choose up to eight supplies to describe. Quantities are self-reported, never read from inventory or treated as proof of delivery.'
          }
        </Phrase>
      </p>
      {drafts.supply.offers.map((offer, index) => (
        <fieldset className={styles.offer} key={index}>
          <legend>
            <Phrase>{'Supply'}</Phrase> {index + 1}
          </legend>
          <label>
            <Phrase>{'Supply'}</Phrase> {index + 1} <Phrase>{'item'}</Phrase>
            <input
              required
              maxLength={80}
              value={offer.item}
              onChange={(e) =>
                setDrafts({
                  ...drafts,
                  supply: {
                    ...drafts.supply,
                    offers: drafts.supply.offers.map((o, i) => (i === index ? { ...o, item: e.target.value } : o)),
                  },
                })
              }
            />
          </label>
          <label>
            <Phrase>{'Supply'}</Phrase> {index + 1} <Phrase>{'quantity (optional)'}</Phrase>
            <input
              inputMode="numeric"
              maxLength={18}
              value={offer.quantity}
              onChange={(e) =>
                setDrafts({
                  ...drafts,
                  supply: {
                    ...drafts.supply,
                    offers: drafts.supply.offers.map((o, i) => (i === index ? { ...o, quantity: e.target.value } : o)),
                  },
                })
              }
            />
          </label>
          <label>
            <Phrase>{'Supply'}</Phrase> {index + 1} <Phrase>{'unit'}</Phrase>
            <input
              maxLength={24}
              value={offer.unit}
              onChange={(e) =>
                setDrafts({
                  ...drafts,
                  supply: {
                    ...drafts.supply,
                    offers: drafts.supply.offers.map((o, i) => (i === index ? { ...o, unit: e.target.value } : o)),
                  },
                })
              }
            />
          </label>
          <Button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setDrafts({
                ...drafts,
                supply: { ...drafts.supply, offers: drafts.supply.offers.filter((_, i) => i !== index) },
              })
            }
          >
            <Phrase>{'Remove supply'}</Phrase> {index + 1}
          </Button>
        </fieldset>
      ))}
      <Button
        type="button"
        className="btn btn-secondary"
        disabled={drafts.supply.offers.length >= 8}
        onClick={() =>
          setDrafts({
            ...drafts,
            supply: { ...drafts.supply, offers: [...drafts.supply.offers, { item: '', quantity: '', unit: '' }] },
          })
        }
      >
        <Phrase>{'Add supply'}</Phrase>
      </Button>
      <label>
        <Phrase>{'Supply details'}</Phrase>
        <textarea
          maxLength={400}
          rows={3}
          value={drafts.supply.details}
          onChange={(e) => setDrafts({ ...drafts, supply: { ...drafts.supply, details: e.target.value } })}
        />
      </label>
      <label>
        <Phrase>{'Supply contact (optional)'}</Phrase>
        <input
          maxLength={120}
          value={drafts.supply.contact}
          onChange={(e) => setDrafts({ ...drafts, supply: { ...drafts.supply, contact: e.target.value } })}
        />
      </label>
    </>
  );
}
