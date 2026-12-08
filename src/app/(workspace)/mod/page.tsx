import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { AdminSecurity } from '../../../features/admin/components/admin-security';
import { twoStepRequired } from '../../../features/admin/server/step-up';
import { atLeast, STAFF_LABELS } from '../../../features/staff/model';
import { StaffOverview } from '../../../features/staff/components/staff-overview';
import { staffPageGate } from '../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Moderation' };

const TOOLS = [
  { href: '/moderation', title: 'Moderator cases', text: 'Player reports: review evidence, assign, decide and close.' },
  {
    href: '/moderation/marketplace',
    title: 'Marketplace moderation',
    text: 'Hide, remove or restore base listings that break the rules.',
  },
  {
    href: '/mod/members',
    title: 'Members',
    text: 'Look up a member, keep staff notes, time them out of the dashboard or sign them out.',
  },
] as const;

export default async function ModerationHubPage() {
  const gate = await staffPageGate('moderator');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow={`Staff · ${STAFF_LABELS[gate.level]}`}
        title="Moderation"
        description="Moderator tools for this dashboard. Actions that change someone's access ask you to confirm it is you first."
      />
      <div className="grid gap-6">
        <ul className="grid gap-4 sm:grid-cols-3">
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
        {atLeast(gate.level, 'admin') ? (
          <p className="text-sm text-sand-300">
            More tools for your tier:{' '}
            <Link className="underline underline-offset-4" href="/admin">
              Administration
            </Link>
            {gate.level === 'owner' ? (
              <>
                {' · '}
                <Link className="underline underline-offset-4" href="/owner">
                  Owner
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
        <StaffOverview />
        <AdminSecurity requireTwoStep={await twoStepRequired()} />
      </div>
    </>
  );
}
