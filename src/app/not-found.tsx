import Link from 'next/link';
import { Phrase } from '../lib/i18n/context';

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-shell flex-col items-start px-4 py-24 sm:px-6">
      <p className="eyebrow">
        <Phrase>Lost in the dunes</Phrase>
      </p>
      <h1 className="mt-4 text-3xl sm:text-5xl">
        <Phrase>Page not found</Phrase>
      </h1>
      <p className="mt-4 max-w-prose text-sm text-sand-400">
        <Phrase>That route does not exist, or you do not have access to it.</Phrase>
      </p>
      <Link href="/" className="btn btn-primary mt-8">
        <Phrase>Back to the landing page</Phrase>
      </Link>
    </div>
  );
}
