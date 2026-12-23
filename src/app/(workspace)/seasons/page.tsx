import { requireSession } from '../../../features/auth/server/session';
import { SeasonRecap } from '../../../features/seasons/components/season-recap';
import { SeasonPass } from '../../../features/seasons/components/season-pass';
export const metadata = { title: 'Community Season' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const session = await requireSession();
  return (
    <>
      <SeasonRecap owner={session.user.id} />
      <SeasonPass />
    </>
  );
}
