import type { Metadata } from 'next';
import { requireSession } from '../server/session';
import { PageHeader } from '../../../components/ui/page-header';
import { SignInManager } from './sign-in-manager';
export const metadata: Metadata = { title: 'Signed-in devices' };
export default async function SignInDevicesPage() {
  const session = await requireSession();
  return (
    <>
      <PageHeader eyebrow="Your account" title="Signed-in devices" />
      <SignInManager key={session.user.id} />
    </>
  );
}
