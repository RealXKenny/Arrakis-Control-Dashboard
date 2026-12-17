'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

/**
 * The comparison's shareable link (#169). The dashboard keeps `/` in the address bar, so the real link is shown in
 * a read-only field built from this page's origin, with a copy button. Clipboard refusal leaves the field to copy.
 */
export function CompareLink({ href }: { href: string }) {
  const tr = usePhrase();
  const [origin, setOrigin] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const link = `${origin}${href}`;
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="grid min-w-64 flex-1 gap-1 text-sm">
        <span>
          <Phrase>{'Link to this comparison'}</Phrase>
        </span>
        <input
          className="rounded-md border border-sand-200/20 bg-obsidian-950/60 px-3 py-2 font-mono text-xs"
          readOnly
          value={link}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
      <Button
        type="button"
        className="btn btn-ghost"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setStatus(tr('Link copied.'));
          } catch {
            setStatus(tr('Copy the link from the box.'));
          }
        }}
      >
        <Phrase>{'Copy link'}</Phrase>
      </Button>
      <p role="status" className="w-full text-xs text-sand-400">
        {status}
      </p>
    </div>
  );
}
