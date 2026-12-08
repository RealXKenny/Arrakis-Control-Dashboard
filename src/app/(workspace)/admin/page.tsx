import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { twoStepRequired } from '../../../features/admin/server/step-up';
import { AdminSecurity } from '../../../features/admin/components/admin-security';
import { adminPageGate } from '../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Administration' };

const TOOLS = [
  {
    href: '/admin/site',
    title: 'Site controls',
    text: 'Put an announcement banner on every page, or switch member pages into maintenance mode.',
  },
  {
    href: '/admin/audit',
    title: 'Audit log',
    text: 'Search sign-ins, refusals and every staff action by event, member or outcome.',
  },
  {
    href: '/mod/members',
    title: 'Members and bans',
    text: 'Look up a member, time them out, ban them from the dashboard or sign them out everywhere.',
  },
  {
    href: '/admin/health',
    title: 'Health overview',
    text: 'Request rates, errors, Console and Redis latency, caches and background jobs.',
  },
  {
    href: '/admin/transfers',
    title: 'Solaris transfers',
    text: 'Review deposits and withdrawals whose outcome is unknown and settle them.',
  },
  {
    href: '/admin/prizes',
    title: 'Weekly prize payments',
    text: 'Settle weekly leaderboard prizes whose payment the game server did not confirm.',
  },
  {
    href: '/moderation/marketplace',
    title: 'Marketplace moderation',
    text: 'Hide, remove or restore base listings. Reports arrive in Moderator cases.',
  },
  {
    href: '/admin/base-backups',
    title: 'Base backup converter',
    text: 'Teach the converter new piece types and refresh its game version after an update.',
  },
  { href: '/admin/backups', title: 'Redis backups', text: 'Scheduled backup runs, retention and how to restore.' },
] as const;

export default async function AdminPage() {
  const gate = await adminPageGate();
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administrators only"
        title="Administration"
        description="Operator tools for this dashboard. Actions that change data ask you to confirm it is you first."
      />
      <div className="grid gap-6">
        {gate.level === 'owner' ? (
          <p className="text-sm text-sand-300">
            You are an owner:{' '}
            <Link className="underline underline-offset-4" href="/owner">
              open the owner backend
            </Link>{' '}
            for staff, security and lockdown.
          </p>
        ) : null}
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((tool) => (
            <li key={tool.href}>
              <Card as="div" className="panel h-full p-5">
                <h2 className="text-lg">
                  <Link className="underline-offset-4 hover:underline" href={tool.href}>
                    {tool.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-sand-300">{tool.text}</p>
              </Card>
            </li>
          ))}
        </ul>
        <AdminSecurity requireTwoStep={await twoStepRequired()} />
      </div>
    </>
  );
}
