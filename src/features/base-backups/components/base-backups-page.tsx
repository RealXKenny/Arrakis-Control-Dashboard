import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../auth/server/session';
import { ConvertForm } from './convert-form';

export const metadata: Metadata = { title: 'Base backups' };

const STEPS = [
  'Download your base from the Console or the base download tool (the file named …_base_<number>.json).',
  'Upload it here. The dashboard rebuilds it as a base backup.',
  'Send it to your character, or download the backup file for an administrator.',
  'In game, open the base backup tool and place the base. Log out and back in first if you were online.',
] as const;

/** Base Info tab: turn a base download into a game base backup instead of a Solido blueprint. */
export default async function BaseBackupsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Base Info"
        title="Base backups"
        description="Turn a base download into a base backup you can place with the game's base backup tool, instead of the Solido tool."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <ConvertForm />
        <Card as="aside" className="panel grid content-start gap-3 p-5 text-sm text-sand-300">
          <h2 className="text-base text-sand-50">
            <Phrase>{'How it works'}</Phrase>
          </h2>
          <ol className="grid list-decimal gap-2 pl-5">
            {STEPS.map((step) => (
              <li key={step}>
                <Phrase>{step}</Phrase>
              </li>
            ))}
          </ol>
          <p>
            <Phrase>
              {
                'You can also upload a base backup file (…_base-backup_….json). Storage boxes and other containers are placed again, empty, so no items are copied.'
              }
            </Phrase>
          </p>
          <p className="text-xs text-sand-500">
            <Phrase>
              {
                'A base download keeps only the pieces and where they stand. Storage contents, container names, damage, water and fuel are not carried over.'
              }
            </Phrase>
          </p>
        </Card>
      </div>
    </>
  );
}
