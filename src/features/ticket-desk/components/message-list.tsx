'use client';
import { useState } from 'react';
import { Phrase } from '../../../lib/i18n/context';
import { easternStamp } from '../../../lib/time/eastern';
import { messageKind, pictureSrc, type DeskMessage } from '../messages';
import { DiscordText } from './markdown';

/** Messages from one author within this long are stacked under one name, as Discord does. */
const GROUP_MS = 7 * 60_000;

const NAME_TONE = { staff: 'text-spice', member: 'text-sand-100', bot: 'text-sky-300', system: 'text-sand-400' };

function Avatar({ message }: { message: DeskMessage }) {
  const [failed, setFailed] = useState(false);
  if (message.avatarUrl && !failed)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- already proxied, and not a static asset.
      <img
        src={pictureSrc(message.avatarUrl)}
        alt=""
        width={40}
        height={40}
        className="size-10 rounded-full"
        onError={() => setFailed(true)}
      />
    );
  return (
    <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-sand-800 text-sm font-semibold">
      {[...message.name][0]?.toUpperCase() ?? '?'}
    </span>
  );
}

function Badge({ children }: { children: string }) {
  return (
    <span className="rounded bg-sand-800 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase text-sand-200">
      <Phrase>{children}</Phrase>
    </span>
  );
}

function Body({ message }: { message: DeskMessage }) {
  return (
    <div className="min-w-0 break-words text-sm text-sand-200">
      {message.content && <DiscordText text={message.content} />}
      {message.embeds.map((embed, index) => (
        <div key={index} className="mt-1 max-w-xl rounded border-l-4 border-spice/70 bg-sand-900/60 p-3">
          {embed.title && <p className="font-semibold text-sand-100">{embed.title}</p>}
          <DiscordText text={embed.text.replace(/^\[Control\] .*$\n?/gm, '')} />
          <p className="flex flex-wrap gap-2 empty:hidden">
            {[...embed.text.matchAll(/^\[Control\] (.+)$/gm)].map((control, number) => (
              <span key={number} className="mt-2 rounded bg-sand-800 px-2 py-1 text-xs text-sand-300">
                {control[1]}
              </span>
            ))}
          </p>
        </div>
      ))}
      {message.attachments.map((file) => (
        <a key={file.url} href={file.url} target="_blank" rel="noreferrer noopener" className="mt-1 block w-fit">
          {file.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- already proxied, and not a static asset.
            <img src={pictureSrc(file.url)} alt={file.name} className="max-h-72 rounded" />
          ) : (
            <span className="rounded border border-sand-700 px-3 py-2 text-spice underline">{file.name}</span>
          )}
        </a>
      ))}
    </div>
  );
}

export function MessageList({ messages }: { messages: readonly DeskMessage[] }) {
  return (
    <ol className="space-y-0.5">
      {messages.map((message, index) => {
        const before = messages[index - 1];
        const day = easternStamp(Date.parse(message.at)).slice(0, 10);
        const newDay = !before || easternStamp(Date.parse(before.at)).slice(0, 10) !== day;
        const stacked =
          !newDay &&
          !message.system &&
          before?.authorId === message.authorId &&
          before.name === message.name &&
          Date.parse(message.at) - Date.parse(before.at) < GROUP_MS;
        const kind = messageKind(message);
        return (
          <li key={message.id}>
            {newDay && (
              <p className="my-3 flex items-center gap-3 text-xs text-sand-500">
                <span className="h-px flex-1 bg-sand-800" />
                {day}
                <span className="h-px flex-1 bg-sand-800" />
              </p>
            )}
            <div
              className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 rounded px-2 hover:bg-sand-900/50 ${
                stacked ? 'py-0.5' : 'mt-3 py-1'
              } ${kind === 'staff' ? 'border-l-2 border-spice/60' : 'border-l-2 border-transparent'}`}
            >
              {stacked ? <span /> : <Avatar message={message} />}
              <div className="min-w-0">
                {!stacked && (
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`font-semibold ${NAME_TONE[kind]}`}>{message.name}</span>
                    {kind === 'staff' && <Badge>Staff</Badge>}
                    {kind === 'bot' && <Badge>Bot</Badge>}
                    {kind === 'system' && <Badge>System</Badge>}
                    {message.viaDashboard && <Badge>Dashboard</Badge>}
                    <time dateTime={message.at} className="text-xs text-sand-500">
                      {easternStamp(Date.parse(message.at))}
                    </time>
                  </p>
                )}
                <Body message={message} />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
