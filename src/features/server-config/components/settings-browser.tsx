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
  return (
    <Card as="section" className="panel p-5" aria-label={title}>
      <h2 className="text-base">{title}</h2>
      {[...categories].map(([category, rows]) => (
        <div key={category} className="mt-4">
          <h3 className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">{category}</h3>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className="w-1/2 text-left">
                  {tr('Setting')}
                </th>
                <th scope="col" className="text-right">
                  {tr('Value')}
                </th>
                <th scope="col" className="text-right">
                  {tr('Default')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((setting) => (
                <tr key={setting.id} data-changed={setting.changed ? 'true' : undefined}>
                  <td className="py-2 pr-3 align-top">
                    <span className="font-bold text-sand-100">{setting.label}</span>
                    {setting.changed && (
                      <span className="ml-2 rounded-xl border border-spice-500/50 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-widest text-spice-300">
                        {tr('Changed')}
                      </span>
                    )}
                    {setting.description && <p className="mt-0.5 text-xs text-sand-400">{setting.description}</p>}
                  </td>
                  <td
                    className={`py-2 text-right align-top font-mono ${setting.changed ? 'text-spice-300' : 'text-sand-100'}`}
                  >
                    {shown(setting.value, tr)}
                  </td>
                  <td className="py-2 pl-3 text-right align-top font-mono text-sand-500">
                    {shown(setting.defaultValue, tr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </Card>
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
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex min-w-64 flex-1 flex-col gap-2">
          <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
            {tr('Search settings')}
          </span>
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
