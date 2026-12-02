import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { cardClass } from '../../../components/ui/control-styles';
import Link from 'next/link';
import type { ResolvedActivity } from '../server/resolve';
import { activityHref } from '../model';
import styles from './activity-views.module.css';
export function ActivityBar({ state, area }: { state: ResolvedActivity; area: 'portal' | 'inbox' | 'tasks' }) {
  return (
    <Card
      as="section"
      className={cardClass({ className: state.status === 'none' ? styles.strip : styles.card })}
      aria-label="Activity view"
    >
      {state.status === 'ok' ? (
        <>
          <h2>{state.view.name}</h2>
          <p>
            <Phrase>
              {
                'Saved activity settings. Source permissions are checked again. Local filter changes last until navigation; edit the saved definition to keep them.'
              }
            </Phrase>
          </p>
          <nav className={styles.actions} aria-label="Activity workspaces">
            {(['portal', 'inbox', 'tasks'] as const).map((page) => (
              <Link
                key={page}
                href={activityHref(page, state.view.id)}
                prefetch={false}
                aria-current={area === page ? 'page' : undefined}
              >
                {page === 'portal' ? (
                  <Phrase>{'Activity portal'}</Phrase>
                ) : page === 'inbox' ? (
                  <Phrase>{'Activity inbox'}</Phrase>
                ) : (
                  <Phrase>{'Activity tasks'}</Phrase>
                )}
              </Link>
            ))}
          </nav>
        </>
      ) : state.status !== 'none' ? (
        <p role="alert">
          {state.status === 'missing' ? (
            <Phrase>{'This saved activity view is unavailable for your account.'}</Phrase>
          ) : (
            <Phrase>{'Saved activity settings could not be read. Reload before continuing.'}</Phrase>
          )}{' '}
          <Phrase>{'No saved activity has been applied.'}</Phrase>
        </p>
      ) : (
        <p>
          <span className={styles.stripLabel}>
            <Phrase>{'Activity views'}</Phrase>
          </span>
          <Phrase>{'Keep separate dashboard settings for building, exploration or your own activities.'}</Phrase>
        </p>
      )}
      <div className={styles.actions}>
        <Link href="/activity-views" prefetch={false}>
          <Phrase>{'Manage activity views'}</Phrase>
        </Link>
        {state.status !== 'none' && (
          <Link href={`/${area}`} prefetch={false}>
            <Phrase>{'Open normal'}</Phrase> {area}
          </Link>
        )}
      </div>
    </Card>
  );
}
