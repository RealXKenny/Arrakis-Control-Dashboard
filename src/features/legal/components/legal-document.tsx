import { Fragment } from 'react';
import Link from 'next/link';
import { Phrase } from '../../../lib/i18n/context';
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_UPDATED,
  type LegalBlock,
  type LegalDocument as LegalDocumentData,
} from '../documents';

/** `**Lead-in:** rest` renders the lead-in as strong text and the contact address as a mail link; the rest is plain text, never HTML. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={index} className="font-semibold text-sand-100">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={index}>
            {part.split(LEGAL_CONTACT_EMAIL).map((piece, pieceIndex) => (
              <Fragment key={pieceIndex}>
                {pieceIndex > 0 && (
                  <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="text-spice-200 underline underline-offset-4">
                    {LEGAL_CONTACT_EMAIL}
                  </a>
                )}
                {piece}
              </Fragment>
            ))}
          </Fragment>
        ),
      )}
    </>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p>{<Inline text={block} />}</p>;
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-spice-400">
      {block.map((item) => (
        <li key={item}>
          <Inline text={item} />
        </li>
      ))}
    </ul>
  );
}

const updated = new Date(`${LEGAL_UPDATED}T12:00:00Z`).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

/** A public legal page: title, date, contents and numbered sections. The text itself is English only. */
export function LegalDocument({ document }: { document: LegalDocumentData }) {
  const other =
    document.slug === 'terms'
      ? { href: '/privacy-policy', label: 'Privacy Policy' }
      : { href: '/terms', label: 'Terms of Service' };
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="mb-8">
        <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-spice-400">
          <Phrase>{'Arrakis Control'}</Phrase>
        </p>
        <h1 className="mt-2 text-3xl">
          <Phrase>{document.title}</Phrase>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-sand-300">{document.summary}</p>
        <p className="mt-3 font-mono text-xs text-sand-400">
          <Phrase>{'Last updated'}</Phrase>: <time dateTime={LEGAL_UPDATED}>{updated}</time>
        </p>
      </header>
      <nav
        aria-label="Contents"
        className="mb-10 rounded-[var(--ui-radius,9px)] border border-[var(--theme-border)] p-5"
      >
        <h2 className="text-sm font-semibold text-sand-100">
          <Phrase>{'Contents'}</Phrase>
        </h2>
        <ol className="mt-3 grid list-decimal gap-x-8 gap-y-1 pl-5 text-sm text-sand-300 sm:grid-cols-2">
          {document.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="inline-block min-h-6 py-0.5 underline-offset-4 hover:underline">
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="space-y-10">
        {document.sections.map((section, index) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-24">
            <h2 id={`${section.id}-heading`} className="text-xl">
              {index + 1}. {section.heading}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-sand-200">
              {section.body.map((block, blockIndex) => (
                <Block key={blockIndex} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-12 border-t border-[var(--theme-border)] pt-6 text-sm text-sand-300">
        <Link href={other.href} className="text-spice-200 underline underline-offset-4">
          <Phrase>{other.label}</Phrase>
        </Link>
      </p>
    </div>
  );
}
