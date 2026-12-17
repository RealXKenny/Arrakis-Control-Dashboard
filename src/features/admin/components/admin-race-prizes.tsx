'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { PRIZE_AMOUNT, PRIZE_BOARDS, PRIZE_LIMITS, type PrizeBoard, type PrizeSettings } from '../../race-prizes/model';
import { adminFetch, adminInputClass } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type Loaded = { settings: PrizeSettings; serverSettings: Record<PrizeBoard, string[]> };

const BOARD_NAMES: Record<PrizeBoard, string> = {
  solaris: 'Solaris leaderboard',
  dungeons: 'Dungeon leaderboard',
  pvp: 'PvP kills race',
  playtime: 'Playtime race',
};

const solaris = (fmt: Formatters, value: string) => fmt.integer(value);
/** "500000, 250000, 100000" into whole amounts; null when a part is not a whole amount. */
function parseAmounts(text: string): string[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length > PRIZE_LIMITS.places || parts.some((part) => !PRIZE_AMOUNT.test(part))) return null;
  return parts;
}

/** Weekly race prize amounts per board, and the holiday bonus week switch (#250, #252). */
export function AdminRacePrizes() {
  const fmt = useFormat();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [custom, setCustom] = useState<Record<PrizeBoard, boolean>>({
    solaris: false,
    dungeons: false,
    pvp: false,
    playtime: false,
  });
  const [text, setText] = useState<Record<PrizeBoard, string>>({ solaris: '', dungeons: '', pvp: '', playtime: '' });
  const [bonus, setBonus] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const apply = useCallback((data: Loaded) => {
    setLoaded(data);
    setBonus(data.settings.holidayBonus);
    setCustom(
      Object.fromEntries(PRIZE_BOARDS.map((board) => [board, Array.isArray(data.settings.boards[board])])) as Record<
        PrizeBoard,
        boolean
      >,
    );
    setText(
      Object.fromEntries(
        PRIZE_BOARDS.map((board) => [board, (data.settings.boards[board] ?? data.serverSettings[board]).join(', ')]),
      ) as Record<PrizeBoard, string>,
    );
  }, []);

  const load = useCallback(async () => {
    const result = await adminFetch<Loaded>('/api/v2/admin/race-prizes');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      apply(result.data);
    }
  }, [apply]);

  useEffect(() => {
    void load();
  }, [load]);

  const parsed = Object.fromEntries(PRIZE_BOARDS.map((board) => [board, parseAmounts(text[board])])) as Record<
    PrizeBoard,
    string[] | null
  >;
  const invalid = PRIZE_BOARDS.some((board) => custom[board] && parsed[board] === null);

  async function save() {
    if (!loaded || invalid) return;
    setBusy(true);
    setError('');
    setMessage('');
    const boards = Object.fromEntries(
      PRIZE_BOARDS.filter((board) => custom[board]).map((board) => [board, parsed[board] ?? []]),
    );
    const result = await adminFetch<Loaded>('/api/v2/admin/race-prizes', {
      revision: loaded.settings.revision,
      boards,
      holidayBonus: bonus,
    });
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp(result.stepUp);
      else setError(result.error);
      if (result.code === 'RACE_PRIZES_CONFLICT') void load();
      return;
    }
    setStepUp(null);
    apply(result.data);
    setMessage('Saved. The new amounts apply from each race’s next week; this week keeps the amounts it showed.');
  }

  return (
    <Card as="section" className="panel grid gap-4 p-5" aria-labelledby="race-prizes-heading">
      <div className="grid gap-1">
        <h2 id="race-prizes-heading" className="text-lg font-semibold text-sand-50">
          <Phrase>{'Prize amounts'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          <Phrase>
            {
              'Whole Solaris per place, first place first, up to ten places. Changes apply from the next weekly race and are kept in the audit log.'
            }
          </Phrase>
        </p>
      </div>
      {!loaded && !error && (
        <SkeletonStatus>
          <Phrase>{'Loading…'}</Phrase>
        </SkeletonStatus>
      )}
      {loaded && (
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="grid gap-3 md:grid-cols-2">
            {PRIZE_BOARDS.map((board) => (
              <fieldset key={board} className="grid gap-2 rounded-md border border-sand-200/10 p-3">
                <legend className="px-1 text-sm font-semibold text-sand-100">
                  <Phrase>{BOARD_NAMES[board]}</Phrase>
                </legend>
                <label className="flex items-center gap-2 text-sm text-sand-200">
                  <input
                    type="checkbox"
                    checked={custom[board]}
                    onChange={(event) => setCustom((current) => ({ ...current, [board]: event.currentTarget.checked }))}
                  />
                  <span>
                    <Phrase>{'Set the amounts here'}</Phrase>
                  </span>
                </label>
                <input
                  className={adminInputClass}
                  aria-label={`${BOARD_NAMES[board]} prizes`}
                  inputMode="numeric"
                  value={text[board]}
                  disabled={!custom[board]}
                  placeholder="500000, 250000, 100000"
                  onChange={(event) => setText((current) => ({ ...current, [board]: event.currentTarget.value }))}
                />
                <p
                  className={`text-xs ${custom[board] && parsed[board] === null ? 'text-status-danger' : 'text-sand-400'}`}
                >
                  {!custom[board] ? (
                    <Phrase>{'Uses the server setting. Leave empty after ticking the box to turn prizes off.'}</Phrase>
                  ) : parsed[board] === null ? (
                    <Phrase>{'Use up to ten whole amounts without thousands separators, separated by commas.'}</Phrase>
                  ) : parsed[board]!.length === 0 ? (
                    <Phrase>{'No prizes for this race.'}</Phrase>
                  ) : (
                    parsed[board]!.map((amount, index) => `#${index + 1} ${solaris(fmt, amount)}`).join(' · ')
                  )}
                </p>
              </fieldset>
            ))}
          </div>
          <label className="flex items-start gap-2 text-sm text-sand-200">
            <input type="checkbox" checked={bonus} onChange={(event) => setBonus(event.currentTarget.checked)} />
            <span>
              <Phrase>
                {'Holiday bonus week: double every prize in the race week between Christmas and New Year'}
              </Phrase>
            </span>
          </label>
          {loaded.settings.updatedAt && loaded.settings.updatedBy && (
            <p className="text-xs text-sand-400">
              <Phrase>{'Last saved by'}</Phrase> {loaded.settings.updatedBy.name} ·{' '}
              {fmt.dateTime(loaded.settings.updatedAt)}
            </p>
          )}
          {stepUp && <StepUpPrompt reason={stepUp} onVerified={() => void save()} />}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" disabled={busy || invalid}>
              {busy ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save prize amounts'}</Phrase>}
            </Button>
            {message && (
              <p role="status" className="text-sm text-ibad-300">
                <Phrase>{message}</Phrase>
              </p>
            )}
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </Card>
  );
}
