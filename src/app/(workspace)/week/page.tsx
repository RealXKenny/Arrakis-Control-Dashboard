import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../../features/auth/server/session';
import { readWeek } from '../../../features/week/load';

export const metadata: Metadata = { title: 'Your week' };

const SECTIONS = [
  ['done', 'Finished in the past week'],
  ['due', 'Tasks due soon'],
  ['events', 'Events this week'],
  ['jobs', 'Jobs in progress'],
  ['loans', 'Loans outstanding'],
] as const;

export default async function WeekPage() {
  const session = await requireSession();
  const week = await readWeek(session.user);
  return (
    <>
      <PageHeader eyebrow="Community" title="Your week" description="What you finished and what is coming up." />
      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map(([key, title]) => (
          <Card as="section" key={key} className="panel flex flex-col gap-2 p-5">
            <h2 className="text-lg">
              <Phrase>{title}</Phrase>
            </h2>
            {week[key] === null ? (
              <p className="text-sm text-sand-400">
                <Phrase>{'This could not be loaded.'}</Phrase>
              </p>
            ) : week[key].length === 0 ? (
              <p className="text-sm text-sand-400">
                <Phrase>{'Nothing here.'}</Phrase>
              </p>
            ) : (
              <ul className="text-sm">
                {week[key].map((line, index) => (
                  <li key={index} className="break-words">
                    {line.text}
                    {line.when && ` · ${line.when}`}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
