'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import type { SiteSettings } from '../model';
import { staffInputClass, useStaffAction, when } from './staff-ui';
import { useFormat } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

/** Site-wide banner and maintenance mode. */
export function StaffSite() {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [text, setText] = useState('');
  const [tone, setTone] = useState<'info' | 'warn'>('info');
  const [hours, setHours] = useState(0);
  const [maintenance, setMaintenance] = useState('The dashboard is being updated. Please check back in a few minutes.');
  const [largeTrade, setLargeTrade] = useState('');
  const action = useStaffAction();

  const load = useCallback(async () => {
    const result = await adminFetch<{ settings: SiteSettings }>('/api/v2/staff/site');
    if (result.ok === false) action.setError(result.error);
    else {
      setSettings(result.data.settings);
      setLargeTrade(result.data.settings.largeTradeSolaris ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const post = (body: Record<string, unknown>, done: string) =>
    action.run<{ settings: SiteSettings }>('/api/v2/staff/site', body, (data) => {
      setSettings(data.settings);
      return done;
    });

  return (
    <div className="grid gap-4">
      <Card as="section" aria-labelledby="announce-title" className="panel grid gap-3 p-5">
        <h2 id="announce-title" className="text-lg">
          {trPhrase('Announcement banner')}
        </h2>
        <p className="text-sm text-sand-300">Shown at the top of every page for everyone, signed in or not.</p>
        {settings?.announcement ? (
          <p className="text-sm">
            Live now: <strong>{settings.announcement.text}</strong>
            {settings.announcement.until ? ` · until ${when(fmt, settings.announcement.until)}` : ' · until removed'}
          </p>
        ) : (
          <p className="text-sm text-sand-300">No banner is showing.</p>
        )}
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void post({ action: 'announce', text, tone, hours }, 'Banner published.');
          }}
        >
          <label className="grid gap-1 text-sm">
            <span>Message</span>
            <input
              className={staffInputClass}
              value={text}
              maxLength={300}
              onChange={(event) => setText(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-sm">
              <span>Style</span>
              <select
                className={staffInputClass}
                value={tone}
                onChange={(event) => setTone(event.target.value === 'warn' ? 'warn' : 'info')}
              >
                <option value="info">{trPhrase('Information')}</option>
                <option value="warn">{trPhrase('Warning')}</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Hide after</span>
              <select
                className={staffInputClass}
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
              >
                <option value={0}>{trPhrase('Never (until removed)')}</option>
                <option value={1}>{trPhrase('1 hour')}</option>
                <option value={6}>{trPhrase('6 hours')}</option>
                <option value={24}>{trPhrase('1 day')}</option>
                <option value={72}>{trPhrase('3 days')}</option>
                <option value={168}>{trPhrase('1 week')}</option>
              </select>
            </label>
            <Button type="submit" disabled={action.busy || text.trim().length < 3}>
              {trPhrase('Publish banner')}
            </Button>
            {settings?.announcement && (
              <Button
                type="button"
                variant="secondary"
                disabled={action.busy}
                onClick={() => void post({ action: 'clear-announcement' }, 'Banner removed.')}
              >
                {trPhrase('Remove banner')}
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card as="section" aria-labelledby="maintenance-title" className="panel grid gap-3 p-5">
        <h2 id="maintenance-title" className="text-lg">
          {trPhrase('Maintenance mode')}
        </h2>
        <p className="text-sm text-sand-300">
          While it is on, members see your message instead of the signed-in pages. Staff keep full access, and sign-in
          and public pages keep working.
        </p>
        <p className={`text-sm ${settings?.maintenance ? 'text-status-warn' : 'text-ibad-300'}`}>
          {settings?.maintenance ? `On since ${when(fmt, settings.maintenance.at)}` : 'Off'}
        </p>
        <label className="grid gap-1 text-sm">
          <span>Message for members</span>
          <input
            className={staffInputClass}
            value={maintenance}
            maxLength={300}
            onChange={(event) => setMaintenance(event.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={action.busy || maintenance.trim().length < 3}
            onClick={() => void post({ action: 'maintenance-on', message: maintenance }, 'Maintenance mode is on.')}
          >
            {settings?.maintenance ? 'Update message' : 'Turn on'}
          </Button>
          {settings?.maintenance && (
            <Button
              type="button"
              variant="secondary"
              disabled={action.busy}
              onClick={() => void post({ action: 'maintenance-off' }, 'Maintenance mode is off.')}
            >
              {trPhrase('Turn off')}
            </Button>
          )}
        </div>
      </Card>

      <Card as="section" aria-labelledby="large-trade-title" className="panel grid gap-3 p-5">
        <h2 id="large-trade-title" className="text-lg">
          {trPhrase('Large trades')}
        </h2>
        <p className="text-sm text-sand-300">
          Bank trades where both sides together move at least this many Solaris ask both players to confirm a second
          time, with a summary of what changes hands. Items are not counted because they have no fixed price. The amount
          in force when the second player answers stays with that trade.
        </p>
        <p className="text-sm">
          {settings?.largeTradeSolaris
            ? `Second confirmation from ${fmt.decimal(settings.largeTradeSolaris)} Solaris`
            : 'Off: no trade needs a second confirmation'}
        </p>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void post({ action: 'large-trade', solaris: largeTrade.trim() }, 'Large-trade amount saved.');
          }}
        >
          <label className="grid gap-1 text-sm">
            <span>Solaris</span>
            <input
              className={staffInputClass}
              inputMode="numeric"
              pattern="[1-9][0-9]{0,13}"
              value={largeTrade}
              maxLength={14}
              onChange={(event) => setLargeTrade(event.target.value.replace(/[^0-9]/g, ''))}
            />
          </label>
          <Button type="submit" disabled={action.busy || !/^[1-9][0-9]{0,13}$/.test(largeTrade.trim())}>
            {trPhrase('Save amount')}
          </Button>
          {settings?.largeTradeSolaris && (
            <Button
              type="button"
              variant="secondary"
              disabled={action.busy}
              onClick={() =>
                void post(
                  { action: 'large-trade', solaris: null },
                  'Large trades no longer need a second confirmation.',
                )
              }
            >
              {trPhrase('Turn off')}
            </Button>
          )}
        </form>
      </Card>
      {action.feedback}
    </div>
  );
}
