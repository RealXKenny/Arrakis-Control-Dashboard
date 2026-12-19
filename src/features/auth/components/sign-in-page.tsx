import type { Metadata } from 'next';
import { requireSession } from '../server/session';
import { PageHeader } from '../../../components/ui/page-header';
import { SignInManager } from './sign-in-manager';
import { staffMenuLevel } from '../../staff/server/levels';
import { PasskeyManager } from '../../admin/components/passkey-manager';
export const metadata: Metadata = { title: 'Signed-in devices' };
export default async function SignInDevicesPage() {
  const session = await requireSession();
  // Passkeys (#138) are a staff step-up method, so only staff see the card; its API re-checks the tier fresh.
  const staff = (await staffMenuLevel(session)) !== 'member';
  return (
    <>
      <PageHeader eyebrow="Your account" title="Signed-in devices" />
      <SignInManager key={session.user.id} />
      {staff && <PasskeyManager key={`passkeys-${session.user.id}`} />}
    </>
  );
}
