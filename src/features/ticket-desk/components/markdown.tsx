import { Fragment, type ReactNode } from 'react';

/** The part of Discord's formatting tickets use. Builds elements only, so message text is never read as HTML. */
const INLINE = /(\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|~~([^~\n]+)~~|`([^`\n]+)`|(https:\/\/[^\s<>()]+))/;

function inline(text: string, depth = 0): ReactNode {
  const match = depth < 4 ? INLINE.exec(text) : null;
  if (!match) return text.replace(/\\([\\*_~`>|])/g, '$1');
  const [whole, , bold, underline, italic, strike, code, link] = match;
  const node = bold ? (
    <strong className="font-semibold">{inline(bold, depth + 1)}</strong>
  ) : underline ? (
    <span className="underline">{inline(underline, depth + 1)}</span>
  ) : italic ? (
    <em>{inline(italic, depth + 1)}</em>
  ) : strike ? (
    <s>{inline(strike, depth + 1)}</s>
  ) : code ? (
    <code className="rounded bg-sand-950 px-1 py-0.5 text-[0.85em]">{code}</code>
  ) : (
    <a className="text-spice underline" href={link} target="_blank" rel="noreferrer noopener nofollow">
      {link}
    </a>
  );
  return (
    <>
      {inline(text.slice(0, match.index), depth + 1)}
      {node}
      {inline(text.slice(match.index + whole.length), depth)}
    </>
  );
}

export function DiscordText({ text }: { text: string }) {
  const parts = text.split('```');
  return parts.map((part, index) =>
    index % 2 === 1 && index < parts.length - 1 ? (
      <pre key={index} className="my-1 overflow-x-auto rounded bg-sand-950 p-2 text-xs">
        {part.replace(/^\n/, '')}
      </pre>
    ) : (
      <Fragment key={index}>
        {part.split('\n').map((line, number) => {
          const heading = /^(#{1,3}) (.+)$/.exec(line);
          if (heading)
            return (
              <p key={number} className="mt-1 font-semibold text-sand-100">
                {inline(heading[2]!)}
              </p>
            );
          if (line.startsWith('-# '))
            return (
              <p key={number} className="text-xs text-sand-500">
                {inline(line.slice(3))}
              </p>
            );
          if (line.startsWith('> '))
            return (
              <p key={number} className="border-l-2 border-sand-700 pl-2">
                {inline(line.slice(2))}
              </p>
            );
          return (
            <p key={number} className="min-h-[1.25em]">
              {inline(line)}
            </p>
          );
        })}
      </Fragment>
    ),
  );
}
