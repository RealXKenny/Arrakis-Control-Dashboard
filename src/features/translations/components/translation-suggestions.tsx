'use client';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { Phrase, useLocale, usePhrase } from '../../../lib/i18n/context';
import { LOCALE_NAMES } from '../../../lib/i18n/locales';
import { adminDownload, adminFetch, adminInputClass } from '../../admin/components/admin-client';
import { StepUpPrompt } from '../../admin/components/step-up-prompt';
import {
  SUGGESTION_LOCALES,
  SUGGESTION_MAX_LENGTH,
  SUGGESTION_NOTE_MAX_LENGTH,
  type PhraseMatch,
  type SuggestionLocale,
  type SuggestionStatus,
  type SuggestionView,
} from '../model';

type Lists = { mine: SuggestionView[]; review: SuggestionView[] | null };
type StepUpReason = 'verify-code' | 'enrol' | 'sign-in-again';
type Decision = { id: string; revision: string; decision: 'accept' | 'reject' | 'remove' };

const STATUS_LABELS: Record<SuggestionStatus, string> = {
  pending: 'Waiting for review',
  accepted: 'Accepted',
  rejected: 'Not used',
};

const isSuggestionLocale = (value: string): value is SuggestionLocale =>
  (SUGGESTION_LOCALES as readonly string[]).includes(value);

/**
 * The "Suggest a better translation" page (#218). Members pick a language, search the page phrases and send better
 * wording for one; their own suggestions are listed with their status. Administrators also get the review list (accept,
 * reject, remove) and the download of accepted suggestions that `npm run translations:apply` reads. Every decision goes
 * through the staff step-up, so a reviewer may be asked for a code first; the action is retried once it is confirmed.
 */
export function TranslationSuggestions() {
  const tr = usePhrase();
  const readerLocale = useLocale();
  const [locale, setLocale] = useState<SuggestionLocale>(isSuggestionLocale(readerLocale) ? readerLocale : 'de');
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<PhraseMatch[] | null>(null);
  const [selected, setSelected] = useState<PhraseMatch | null>(null);
  const [suggestion, setSuggestion] = useState('');
  const [note, setNote] = useState('');
  const [lists, setLists] = useState<Lists | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [stepUp, setStepUp] = useState<{ reason: StepUpReason; retry: () => void } | null>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<Lists>('/api/v2/translations/suggestions');
    if (result.ok === false) setError(result.error);
    else setLists({ mine: result.data.mine, review: result.data.review });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function search() {
    if (busy || query.trim().length < 2) return;
    setBusy(true);
    setError('');
    setMessage('');
    setSelected(null);
    const params = new URLSearchParams({ q: query.trim(), locale });
    const result = await adminFetch<{ phrases: PhraseMatch[] }>(`/api/v2/translations/phrases?${params}`);
    setBusy(false);
    if (result.ok === false) setError(result.error);
    else setMatches(result.data.phrases);
  }

  function choose(match: PhraseMatch) {
    setSelected(match);
    setSuggestion(match.current ?? '');
    setNote('');
    setMessage('');
  }

  async function send() {
    if (busy || !selected || !suggestion.trim()) return;
    setBusy(true);
    setError('');
    const result = await adminFetch<{ suggestion: SuggestionView }>('/api/v2/translations/suggestions', {
      locale,
      en: selected.en,
      suggestion: suggestion.trim(),
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    setBusy(false);
    if (result.ok === false) {
      setError(result.error);
      return;
    }
    setSelected(null);
    setMessage('Thank you. Your suggestion is waiting for a reviewer.');
    void load();
  }

  async function decide(input: Decision) {
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<{ suggestion: SuggestionView | null }>('/api/v2/translations/review', input);
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp({ reason: result.stepUp, retry: () => void decide(input) });
      else setError(result.error);
      if (result.code === 'SUGGESTION_CONFLICT' || result.code === 'SUGGESTION_NOT_FOUND') void load();
      return;
    }
    setStepUp(null);
    setMessage(
      input.decision === 'accept'
        ? 'Suggestion accepted. It ships once the accepted list is applied to the phrase catalog.'
        : input.decision === 'reject'
          ? 'Suggestion marked as not used.'
          : 'Suggestion removed.',
    );
    void load();
  }

  async function download() {
    if (busy) return;
    setBusy(true);
    setError('');
    const result = await adminDownload('/api/v2/translations/export');
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp({ reason: result.stepUp, retry: () => void download() });
      else setError(result.error);
    }
  }

  const review = lists?.review ?? null;
  const pending = review?.filter((entry) => entry.status === 'pending') ?? [];
  const decided = review?.filter((entry) => entry.status !== 'pending') ?? [];

  return (
    <div className="grid gap-6">
      <Card as="section" className="panel grid gap-4 p-5" aria-labelledby="suggest-heading">
        <div className="grid gap-1">
          <h2 id="suggest-heading" className="text-lg font-semibold text-sand-50">
            <Phrase>{'Find the text'}</Phrase>
          </h2>
          <p className="text-sm text-sand-300">
            <Phrase>
              {
                'Search for the English text or the translation you saw, then suggest better wording. Reviewers check every suggestion before it ships in a dashboard update.'
              }
            </Phrase>
          </p>
        </div>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void search();
          }}
        >
          <label className="grid gap-1 text-sm text-sand-200">
            <Phrase>{'Language'}</Phrase>
            <select
              value={locale}
              onChange={(event) => {
                if (isSuggestionLocale(event.target.value)) setLocale(event.target.value);
                setMatches(null);
                setSelected(null);
              }}
              className={adminInputClass}
            >
              {SUGGESTION_LOCALES.map((value) => (
                <option key={value} value={value} lang={value}>
                  {LOCALE_NAMES[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid min-w-60 flex-1 gap-1 text-sm text-sand-200">
            <Phrase>{'Search text'}</Phrase>
            <input
              type="search"
              value={query}
              maxLength={100}
              onChange={(event) => setQuery(event.target.value)}
              className={adminInputClass}
            />
          </label>
          <Button type="submit" disabled={busy || query.trim().length < 2}>
            <Phrase>{'Search'}</Phrase>
          </Button>
        </form>
        {matches && !matches.length && (
          <p className="text-sm text-sand-300">
            <Phrase>{'No dashboard text matches that search.'}</Phrase>
          </p>
        )}
        {matches && matches.length > 0 && (
          <ul className="grid gap-2" aria-label={tr('Matching text')}>
            {matches.map((match) => (
              <li
                key={match.en}
                className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-sand-200/10 p-3"
              >
                <div className="grid min-w-0 flex-1 gap-1 text-sm">
                  <span className="text-sand-50" lang="en">
                    {match.en}
                  </span>
                  <span className="text-sand-300" lang={locale}>
                    {match.current ?? tr('Not translated yet')}
                  </span>
                </div>
                <Button type="button" variant="secondary" disabled={busy} onClick={() => choose(match)}>
                  <Phrase>{'Suggest wording'}</Phrase>
                </Button>
              </li>
            ))}
          </ul>
        )}
        {selected && (
          <form
            className="grid gap-3 rounded-md border border-spice-300/30 p-4"
            aria-labelledby="suggest-form-heading"
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <h3 id="suggest-form-heading" className="text-base font-semibold text-sand-50">
              <Phrase>{'Your suggestion'}</Phrase>
            </h3>
            <p className="text-sm text-sand-200" lang="en">
              {selected.en}
            </p>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Better wording'}</Phrase>
              <textarea
                value={suggestion}
                required
                rows={3}
                maxLength={SUGGESTION_MAX_LENGTH}
                lang={locale}
                onChange={(event) => setSuggestion(event.target.value)}
                className={`${adminInputClass} py-2`}
              />
            </label>
            <label className="grid gap-1 text-sm text-sand-200">
              <Phrase>{'Note for the reviewer (optional)'}</Phrase>
              <input
                value={note}
                maxLength={SUGGESTION_NOTE_MAX_LENGTH}
                onChange={(event) => setNote(event.target.value)}
                className={adminInputClass}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={busy || !suggestion.trim()}>
                <Phrase>{'Send suggestion'}</Phrase>
              </Button>
              <Button type="button" variant="ghost" onClick={() => setSelected(null)}>
                <Phrase>{'Cancel'}</Phrase>
              </Button>
            </div>
          </form>
        )}
        {message && (
          <p role="status" className="text-sm text-ibad-300">
            <Phrase>{message}</Phrase>
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-status-danger">
            {tr(error)}
          </p>
        )}
      </Card>

      <Card as="section" className="panel grid gap-3 p-5" aria-labelledby="mine-heading">
        <h2 id="mine-heading" className="text-lg font-semibold text-sand-50">
          <Phrase>{'Your suggestions'}</Phrase>
        </h2>
        {lists && !lists.mine.length && (
          <p className="text-sm text-sand-300">
            <Phrase>{'You have not suggested any wording yet.'}</Phrase>
          </p>
        )}
        {lists && lists.mine.length > 0 && (
          <ul className="grid gap-2">
            {lists.mine.map((entry) => (
              <SuggestionRow key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
      </Card>

      {review && (
        <Card as="section" className="panel grid gap-3 p-5" aria-labelledby="review-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="review-heading" className="text-lg font-semibold text-sand-50">
              <Phrase>{'Review suggestions'}</Phrase>
            </h2>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => void download()}>
              <Phrase>{'Download accepted suggestions'}</Phrase>
            </Button>
          </div>
          <p className="text-sm text-sand-300">
            <Phrase>
              {
                'Accepted suggestions ship when a developer runs npm run translations:apply with the downloaded file. Remove accepted suggestions once they are in a release.'
              }
            </Phrase>
          </p>
          {stepUp && <StepUpPrompt reason={stepUp.reason} onVerified={stepUp.retry} />}
          {!review.length && (
            <p className="text-sm text-sand-300">
              <Phrase>{'There are no suggestions to review.'}</Phrase>
            </p>
          )}
          {pending.length > 0 && (
            <ul className="grid gap-2" aria-label={tr('Waiting for review')}>
              {pending.map((entry) => (
                <SuggestionRow key={entry.id} entry={entry} showAuthor>
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void decide({ id: entry.id, revision: entry.revision, decision: 'accept' })}
                  >
                    <Phrase>{'Accept'}</Phrase>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void decide({ id: entry.id, revision: entry.revision, decision: 'reject' })}
                  >
                    <Phrase>{'Do not use'}</Phrase>
                  </Button>
                </SuggestionRow>
              ))}
            </ul>
          )}
          {decided.length > 0 && (
            <ul className="grid gap-2" aria-label={tr('Decided suggestions')}>
              {decided.map((entry) => (
                <SuggestionRow key={entry.id} entry={entry} showAuthor>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => void decide({ id: entry.id, revision: entry.revision, decision: 'remove' })}
                  >
                    <Phrase>{'Remove'}</Phrase>
                  </Button>
                </SuggestionRow>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

function SuggestionRow({
  entry,
  showAuthor = false,
  children,
}: {
  entry: SuggestionView;
  showAuthor?: boolean;
  children?: ReactNode;
}) {
  const tr = usePhrase();
  return (
    <li className="grid gap-2 rounded-md border border-sand-200/10 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sand-300">
        <span className="font-semibold text-sand-100">{LOCALE_NAMES[entry.locale]}</span>
        <span>{tr(STATUS_LABELS[entry.status])}</span>
        <LocalTime value={entry.createdAt} />
        {showAuthor && <span>{entry.ownerName}</span>}
      </div>
      <dl className="grid gap-1 sm:grid-cols-[10rem_1fr]">
        <dt className="text-sand-400">{tr('English')}</dt>
        <dd className="text-sand-100" lang="en">
          {entry.en}
        </dd>
        <dt className="text-sand-400">{tr('Current')}</dt>
        <dd className="text-sand-200" lang={entry.locale}>
          {entry.current === entry.en ? tr('Not translated yet') : entry.current}
        </dd>
        <dt className="text-sand-400">{tr('Suggested')}</dt>
        <dd className="text-sand-50" lang={entry.locale}>
          {entry.suggestion}
        </dd>
        {entry.note && (
          <>
            <dt className="text-sand-400">{tr('Note')}</dt>
            <dd className="text-sand-200">{entry.note}</dd>
          </>
        )}
      </dl>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}
