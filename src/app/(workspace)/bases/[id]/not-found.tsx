import { Phrase } from '../../../../lib/i18n/context';
import { Card } from '../../../../components/ui/card';
import Link from 'next/link';

export default function BaseNotFound() {
  return (
    <Card as="div" className="panel p-8">
      <p className="eyebrow">
        <Phrase>{'Lost in the dunes'}</Phrase>
      </p>
      <h1 className="mt-3 text-xl">
        <Phrase>{'Base not found'}</Phrase>
      </h1>
      <p className="mt-3 max-w-prose text-sm text-sand-400">
        <Phrase>{'This listing was removed or never existed.'}</Phrase>
      </p>
      <Link href="/bases" className="btn btn-primary mt-6">
        <Phrase>{'Back to marketplace'}</Phrase>
      </Link>
    </Card>
  );
}
