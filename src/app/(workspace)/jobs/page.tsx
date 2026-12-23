import type { Metadata } from 'next';
import { Phrase } from '../../../lib/i18n/context';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { JobsBoard } from '../../../features/jobs/components/jobs-board';

export const metadata: Metadata = { title: 'Jobs board' };

export default async function JobsPage() {
  await requireSession();
  return (
    <>
      <PageHeader eyebrow="Community" title="Jobs board">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>{'Post contracts and crafting orders, or take one on. The same board as /job in Discord.'}</Phrase>
        </p>
      </PageHeader>
      <JobsBoard />
    </>
  );
}
