'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import type { PolicyReportSummary } from '../model';

/**
 * Browser policy reports (#213) on the administrators' Health page: the most common Content Security Policy blocks of
 * the last 30 days, grouped by rule, what was blocked and page. A group that keeps appearing usually means a page
 * needs a script, image or connection the policy does not allow (or something on visitors' machines, such as a
 * browser extension, is injecting one).
 */
export function PolicyReportsCard({ summary }: { summary: PolicyReportSummary | null }) {
  const tr = usePhrase();
  return (
    <Card as="section" aria-labelledby="policy-reports-heading" className="panel mt-6 overflow-x-auto p-4">
      <h2 id="policy-reports-heading" className="text-lg">
        <Phrase>{'Browser policy reports'}</Phrase>
      </h2>
      <p className="mt-1 text-sm text-sand-400">
        <Phrase>
          {
            'What visitors’ browsers blocked under the dashboard’s content policy over the last 30 days, grouped and counted. Browser extensions cause some of them.'
          }
        </Phrase>
      </p>
      {!summary ? (
        <p className="mt-3 text-sm text-status-warn">
          <Phrase>{'Browser policy reports could not be read.'}</Phrase>
        </p>
      ) : summary.total === 0 ? (
        <p className="mt-3 text-sm text-sand-500">
          <Phrase>{'No reports in the last 30 days.'}</Phrase>
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-sand-200">
            {summary.total} <Phrase>{'reports'}</Phrase> · {summary.groupCount} <Phrase>{'groups'}</Phrase>
            {summary.overflow > 0 && (
              <>
                {' '}
                · {summary.overflow} <Phrase>{'past the daily group limit'}</Phrase>
              </>
            )}
          </p>
          <table className="mt-3 w-full text-left text-sm">
            <caption className="sr-only">{tr('Most common browser policy reports')}</caption>
            <thead className="text-xs text-sand-400">
              <tr>
                <th scope="col" className="py-1 pr-3">
                  <Phrase>{'Reports'}</Phrase>
                </th>
                <th scope="col" className="py-1 pr-3">
                  <Phrase>{'Rule'}</Phrase>
                </th>
                <th scope="col" className="py-1 pr-3">
                  <Phrase>{'Blocked'}</Phrase>
                </th>
                <th scope="col" className="py-1 pr-3">
                  <Phrase>{'Page'}</Phrase>
                </th>
                <th scope="col" className="py-1 pr-3">
                  <Phrase>{'Last seen'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.groups.map((group) => (
                <tr key={`${group.directive}|${group.blocked}|${group.page}`} className="border-t border-sand-200/10">
                  <td className="py-1 pr-3 font-mono">{group.count}</td>
                  <td className="py-1 pr-3 font-mono">{group.directive}</td>
                  <td className="py-1 pr-3 font-mono break-all">{group.blocked}</td>
                  <td className="py-1 pr-3 font-mono break-all">{group.page}</td>
                  <td className="py-1 pr-3">{group.lastSeen ? <LocalTime value={group.lastSeen} /> : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Card>
  );
}
