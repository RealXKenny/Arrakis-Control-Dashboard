import { Phrase } from '../../../../../lib/i18n/context';
import { Card } from '../../../../../components/ui/card';
import Link from 'next/link';

export default function GameNotFound() {
  return (
    <Card as="div" className="panel p-8">
      <p className="eyebrow">
        <Phrase>{'Lost in the dunes'}</Phrase>
      </p>
      <h1 className="mt-3 text-xl">
        <Phrase>{'Table not found'}</Phrase>
      </h1>
      <p className="mt-3 max-w-prose text-sm text-sand-400">
        <Phrase>{'There is no such game at The Solaris Exchange.'}</Phrase>
      </p>
      <Link href="/casino" className="btn btn-primary mt-6">
        <Phrase>{'Back to the lobby'}</Phrase>
      </Link>
    </Card>
  );
}
