'use client';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { COMMAND_USAGE_TOP, commandUsageShare, type BotCommandUsage } from '../../bot/control';

/** `/bank balance` for a slash command path; Apps commands (`Report message`) and `other` keep their own label. */
function commandLabel(name: string, other: string): string {
  if (name === 'other') return other;
  return /^[a-z0-9_-]/.test(name) ? `/${name}` : name;
}

/**
 * Command usage (#142) on the Discord bot page: how often each command was used over the bot's last 30 days and which
 * commands nobody used, from the bot's five-minute stats feed. Counts only.
 */
export function BotCommandUsageCard({ usage }: { usage: BotCommandUsage | null }) {
  const fmt = useFormat();
  const phrase = usePhrase();
  const other = phrase('Other commands');
  const top = usage?.used.slice(0, COMMAND_USAGE_TOP) ?? [];
  const rest = usage?.used.slice(COMMAND_USAGE_TOP) ?? [];
  return (
    <Card as="section" className="panel grid content-start gap-3 p-5" aria-labelledby="bot-usage-title">
      <h2 id="bot-usage-title" className="text-lg">
        <Phrase>{'Command usage'}</Phrase>
      </h2>
      <p className="text-sm text-sand-300">
        <Phrase>
          {
            'How often each command was used over the last 30 days, and which commands nobody used. Counts only: the bot never sends who used a command or where.'
          }
        </Phrase>
      </p>
      {!usage ? (
        <p className="text-sm text-sand-300">
          <Phrase>
            {
              'The bot has not sent command usage yet. It needs bot 2.1.1 or newer with a database, and sends its numbers every five minutes.'
            }
          </Phrase>
        </p>
      ) : (
        <>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-sand-400">
                <Phrase>{'Uses'}</Phrase>
              </dt>
              <dd className="text-sand-50">{fmt.integer(usage.total)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">
                <Phrase>{'Commands used'}</Phrase>
              </dt>
              <dd className="text-sand-50">{fmt.integer(usage.used.length)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">
                <Phrase>{'Not used'}</Phrase>
              </dt>
              <dd className="text-sand-50">{fmt.integer(usage.unused.length)}</dd>
            </div>
          </dl>
          {usage.since && (
            <p className="text-xs text-sand-400">
              <Phrase>{'Counted since'}</Phrase> <span className="font-mono">{usage.since}</span>
            </p>
          )}
          {top.length === 0 ? (
            <p className="text-sm text-sand-300">
              <Phrase>{'No commands were used in the last 30 days.'}</Phrase>
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{phrase('Most used commands in the last 30 days')}</caption>
                <thead className="text-xs text-sand-400">
                  <tr>
                    <th scope="col" className="py-1 pr-3 font-normal">
                      <Phrase>{'Command'}</Phrase>
                    </th>
                    <th scope="col" className="py-1 pr-3 text-right font-normal">
                      <Phrase>{'Uses'}</Phrase>
                    </th>
                    <th scope="col" className="py-1 text-right font-normal">
                      <Phrase>{'Share'}</Phrase>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((command) => (
                    <tr key={command.name} className="border-t border-sand-200/10">
                      <th scope="row" className="py-1 pr-3 font-mono font-normal text-sand-50">
                        {commandLabel(command.name, other)}
                      </th>
                      <td className="py-1 pr-3 text-right">{fmt.integer(command.uses)}</td>
                      <td className="py-1 text-right">
                        {fmt.percent(commandUsageShare(command.uses, usage.total), 1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rest.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-sand-200">
                <Phrase>{'Other used commands'}</Phrase> ({fmt.integer(rest.length)})
              </summary>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {rest.map((command) => (
                  <li key={command.name} className="flex justify-between gap-3">
                    <span className="font-mono text-sand-50">{commandLabel(command.name, other)}</span>
                    <span>{fmt.integer(command.uses)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {usage.unused.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-sand-200">
                <Phrase>{'Not used in the last 30 days'}</Phrase> ({fmt.integer(usage.unused.length)})
              </summary>
              <ul className="mt-2 grid gap-1 font-mono text-sand-50 sm:grid-cols-2">
                {usage.unused.map((name) => (
                  <li key={name}>{commandLabel(name, other)}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Card>
  );
}
