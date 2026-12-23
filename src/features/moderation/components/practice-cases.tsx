'use client';
import { useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { PRACTICE_CASES } from '../practice';

export function PracticeCases() {
  const tr = usePhrase();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return (
    <details className="panel mb-4 p-4">
      <summary>
        <Phrase>{'Practice cases for new moderators'}</Phrase>
      </summary>
      <p className="mt-2 text-sm text-sand-400">
        <Phrase>{'These are made up. Your answers are not saved and no member is affected.'}</Phrase>
      </p>
      <ol className="mt-3 flex flex-col gap-4">
        {PRACTICE_CASES.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-2">
            <p className="text-sm">{tr(entry.report)}</p>
            <div className="flex flex-wrap gap-2">
              {(['confirmed', 'dismissed'] as const).map((choice) => (
                <Button
                  key={choice}
                  type="button"
                  className="btn btn-secondary min-h-11"
                  aria-pressed={answers[entry.id] === choice}
                  onClick={() => setAnswers({ ...answers, [entry.id]: choice })}
                >
                  <Phrase>{choice === 'confirmed' ? 'Confirm report' : 'Dismiss report'}</Phrase>
                </Button>
              ))}
            </div>
            {answers[entry.id] && (
              <p role="status" className="text-sm">
                <strong>
                  <Phrase>{answers[entry.id] === entry.best ? 'Good call.' : 'Think again.'}</Phrase>
                </strong>{' '}
                {tr(entry.why)}
              </p>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
