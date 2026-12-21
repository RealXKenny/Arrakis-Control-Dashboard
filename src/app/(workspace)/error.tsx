'use client';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { usePhrase } from '../../lib/i18n/context';

export default function WorkspaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const p = usePhrase();
  return (
    <Card as="div" role="alert" className="panel border-l-4 border-l-status-danger p-8">
      <p className="eyebrow">{p('Signal lost')}</p>
      <h1 className="mt-3 text-xl">{p('Something went wrong')}</h1>
      <p className="mt-3 max-w-prose text-sm text-sand-400">
        {p('The console hit an unexpected fault. Nothing was changed. Try the request again.')}
      </p>
      <Button type="button" onClick={reset} className="btn btn-primary mt-6">
        {p('Retry')}
      </Button>
    </Card>
  );
}
