import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import Link from 'next/link';
import { navigationItemFor } from '../../../components/navigation/nav-config';
import styles from './quick-actions.module.css';

export function PortalQuickActions({ guildState }: { guildState: 'member' | 'solo' | 'unknown' }) {
  const storage = navigationItemFor('storage')?.href;
  const holdings = navigationItemFor('holdings')?.href;
  const guild = navigationItemFor('my-guild')?.href;
  return (
    <section className={styles.root} aria-labelledby="portal-quick-actions">
      <div className={styles.heading}>
        <p>
          <Phrase>{'Field essentials'}</Phrase>
        </p>
        <h2 id="portal-quick-actions">
          <Phrase>{'Quick actions'}</Phrase>
        </h2>
        <p>
          <Phrase>
            {'Prepare a search, check your bases or read the team briefing. Each workspace checks your access afresh.'}
          </Phrase>
        </p>
      </div>
      <div className={styles.grid}>
        {storage && (
          <Card className={styles.card} aria-label="Find supplies">
            <span aria-hidden="true" className={styles.number}>
              01
            </span>
            <h3>
              <Phrase>{'Find supplies'}</Phrase>
            </h3>
            <p>
              <Phrase>{'Search your character and authorized base or vehicle containers. No guild required.'}</Phrase>
            </p>
            <form action={`${storage}#finder-title`} method="get" className={styles.form}>
              <label htmlFor="quick-supply-query">
                <Phrase>{'Item name or template'}</Phrase>
              </label>
              <input
                id="quick-supply-query"
                type="search"
                name="find"
                maxLength={128}
                required
                placeholder="e.g. Spice"
              />
              <Button type="submit" className="btn btn-primary">
                <Phrase>{'Prepare supply search'}</Phrase>
              </Button>
            </form>
            <p className={styles.note}>
              <Phrase>{'Opens a prefilled finder. Choose Find items there to start the read-only search.'}</Phrase>
            </p>
          </Card>
        )}
        {holdings && (
          <Card className={styles.card} aria-label="Check bases">
            <span aria-hidden="true" className={styles.number}>
              02
            </span>
            <h3>
              <Phrase>{'Check bases'}</Phrase>
            </h3>
            <p>
              <Phrase>{'Open your holdings to inspect reported water, storage and base details.'}</Phrase>
            </p>
            <div className={styles.links}>
              <Link href={holdings} prefetch={false}>
                <Phrase>{'Check owned bases'}</Phrase> <span aria-hidden="true">↗</span>
              </Link>
              <Link href={`${holdings}?view=shared`} prefetch={false}>
                <Phrase>{'Check shared bases'}</Phrase> <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className={styles.note}>
              <Phrase>{'Only bases available to your linked character appear. Missing readings stay unknown.'}</Phrase>
            </p>
          </Card>
        )}
        {guild && (
          <Card className={styles.card} aria-label="Operation briefings">
            <span aria-hidden="true" className={styles.number}>
              03
            </span>
            <h3>
              <Phrase>{'Operation briefings'}</Phrase>
            </h3>
            <p>
              <Phrase>
                {'Read the meeting point, schedule, roles and instructions in your guild operations planner.'}
              </Phrase>
            </p>
            <div className={styles.links}>
              <Link href={`${guild}?tab=operations`} prefetch={false}>
                <Phrase>{'Read operation briefings'}</Phrase> <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className={styles.note}>
              {guildState === 'solo' ? (
                <Phrase>
                  {
                    'No guild is reported for your character. Guild membership is required for private briefings; supply and base actions work independently.'
                  }
                </Phrase>
              ) : guildState === 'unknown' ? (
                <Phrase>
                  {
                    'Guild access is not confirmed here. The destination verifies your linked character and current membership.'
                  }
                </Phrase>
              ) : (
                <Phrase>
                  {
                    'Your current guild membership is verified again before private operations are shown. Opening a briefing never signs you up.'
                  }
                </Phrase>
              )}
            </p>
          </Card>
        )}
      </div>
    </section>
  );
}
