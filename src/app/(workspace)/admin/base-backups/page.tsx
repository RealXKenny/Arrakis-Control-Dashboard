import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminBaseBackups } from '../../../../features/admin/components/admin-base-backups';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Base backup converter' };

export default async function AdminBaseBackupsPage() {
  const gate = await adminPageGate('admin-base-backups');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Base backup converter"
        description="What the base backup converter knows, and where it learns new piece types."
      />
      <AdminBaseBackups />
    </>
  );
}
