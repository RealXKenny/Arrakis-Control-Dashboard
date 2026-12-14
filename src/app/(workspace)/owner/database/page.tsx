import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { OwnerDatabase } from '../../../../features/database/components/owner-database';
import { staffPageGate } from '../../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Database' };

export default async function OwnerDatabasePage() {
  const gate = await staffPageGate('owner');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Owner"
        title="Database"
        description="Browse the dashboard's Redis and the bot's PostgreSQL, read-only."
      />
      <OwnerDatabase />
    </>
  );
}
