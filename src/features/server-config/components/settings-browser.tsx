'use client';
import { useMemo, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { CheckField, inputClass } from '../../../components/ui/form-controls';
import { usePhrase } from '../../../lib/i18n/context';
import type { ServerSetting } from '../model';

function shown(value: string, tr: (text: string) => string) {
  if (value === '') return tr('Not set');
  const lower = value.toLowerCase();
  if (lower === 'true') return tr('On');
  if (lower === 'false') return tr('Off');
  return value;
}

function SettingsTable({
  title,
  settings,
  tr,
}: {
  title: string;
  settings: ServerSetting[];
  tr: (t: string) => string;
}) {
  const categories = new Map<string, ServerSetting[]>();
  for (const setting of settings)
    categories.set(setting.category, [...(categories.get(setting.category) ?? []), setting]);
  const changed = settings.filter((setting) => setting.changed).length;
  const headingId = `settings-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <section className="grid gap-3" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={headingId} className="text-lg">
          {title}
        </h2>
        <p className="text-sm text-sand-400">
          {settings.length} {tr('settings')}
          {changed > 0 && (
            <>
              {' · '}
              <span className="text-spice-300">
                {changed} {tr('changed')}
              </span>
            </>
          )}
        </p>
      </div>
      {/* Category cards flow into balanced columns so wide screens fill without gaps. */}
      <div className="gap-4 md:columns-2 min-[2400px]:columns-3 [&>*]:mb-4">
        {[...categories].map(([category, rows]) => {
          const categoryChanged = rows.filter((setting) => setting.changed).length;
          return (
            <Card
              key={category}
              as="section"
              className="panel break-inside-avoid p-0"
              aria-label={`${title}: ${category}`}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[color:var(--ui-line)] px-4 py-3">
                <h3 className="text-sm font-bold text-[color:var(--ui-heading)]">{category}</h3>
                <span className="flex shrink-0 items-center gap-2 text-xs text-sand-400">
                  {categoryChanged > 0 && (
                    <span className="rounded-full bg-spice-500/15 px-2 py-0.5 font-semibold text-spice-300">
                      {categoryChanged} {tr('changed')}
                    </span>
                  )}
                  <span className="tabular-nums">{rows.length}</span>
                </span>
              </div>
              <ul className="grid gap-px p-1.5">
                {rows.map((setting) => (
                  <li
                    key={setting.id}
                    data-changed={setting.changed ? 'true' : undefined}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 rounded-[9px] border-l-2 px-3 py-2.5 ${
                      setting.changed ? 'border-spice-400 bg-spice-500/6' : 'border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sand-100">{setting.label}</p>
                      {setting.description && (
                        <p className="mt-0.5 text-xs leading-5 text-sand-400">{setting.description}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 text-right">
                      <span className="sr-only">{tr('Value')}</span>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-sm ${
                          setting.changed
                            ? 'border-spice-400/50 bg-spice-500/12 text-spice-300'
                            : 'border-[color:var(--ui-line)] bg-[var(--ui-surface-sunken)] text-sand-100'
                        }`}
                      >
                        {shown(setting.value, tr)}
                      </span>
                      {setting.changed && (
                        <span className="text-[0.6875rem] text-sand-400">
                          <span className="sr-only">{tr('Changed')}. </span>
                          {tr('Default')} <span className="font-mono">{shown(setting.defaultValue, tr)}</span>
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

/** Search and "changed only" over the server's live settings. */
export function SettingsBrowser({
  server,
  gameplay,
}: {
  server: ServerSetting[] | null;
  gameplay: ServerSetting[] | null;
}) {
  const tr = usePhrase();
  const [query, setQuery] = useState('');
  const [changedOnly, setChangedOnly] = useState(false);
  const filter = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (list: ServerSetting[] | null) =>
      (list ?? []).filter(
        (setting) =>
          (!changedOnly || setting.changed) &&
          (!needle || `${setting.label} ${setting.description} ${setting.category}`.toLowerCase().includes(needle)),
      );
  }, [query, changedOnly]);
  const serverRows = filter(server);
  const gameplayRows = filter(gameplay);
  return (
    <div className="grid gap-6">
      <div className="panel flex flex-wrap items-center gap-x-5 gap-y-3 p-3 sm:p-4">
        <label className="flex min-w-64 flex-1 flex-col gap-1.5">
          <span className="sr-only">{tr('Search settings')}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr('Sandworm, durability, storage…')}
            className={inputClass}
          />
        </label>
        <CheckField
          label={tr('Only settings changed from the default')}
          checked={changedOnly}
          onChange={setChangedOnly}
        />
        {query && (
          <Button type="button" variant="ghost" onClick={() => setQuery('')}>
            {tr('Clear')}
          </Button>
        )}
        <p className="text-sm text-sand-400 tabular-nums" aria-live="polite">
          {serverRows.length + gameplayRows.length} {tr('settings')}
          {' · '}
          <span className="text-spice-300">
            {[...serverRows, ...gameplayRows].filter((setting) => setting.changed).length} {tr('changed')}
          </span>
        </p>
      </div>
      {server && serverRows.length > 0 && <SettingsTable title={tr('Server')} settings={serverRows} tr={tr} />}
      {gameplay && gameplayRows.length > 0 && <SettingsTable title={tr('Gameplay')} settings={gameplayRows} tr={tr} />}
      {serverRows.length + gameplayRows.length === 0 && (
        <p className="text-sm text-sand-400">{tr('No settings match.')}</p>
      )}
    </div>
  );
}

/** One client ini file to copy, as the Console writes it for players. */
export function ClientIni({ name, text }: { name: string; text: string }) {
  const tr = usePhrase();
  const [copied, setCopied] = useState(false);
  return (
    <Card as="section" className="panel p-5" aria-label={name}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base">{name}</h3>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            void navigator.clipboard?.writeText(text).then(() => setCopied(true));
          }}
        >
          {copied ? tr('Copied') : tr('Copy')}
        </Button>
      </div>
      <pre className="mt-3 max-h-96 overflow-auto rounded-xl border border-sand-200/10 bg-obsidian-950/70 p-3 font-mono text-xs leading-relaxed text-sand-100">
        {text}
      </pre>
    </Card>
  );
}
