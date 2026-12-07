'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useLocale, useT } from '../../lib/i18n/context';
import { LOCALES, LOCALE_NAMES, isLocale } from '../../lib/i18n/locales';

/** Footer language switch (#34). Saves the choice, then re-renders the page in it. */
export function LanguagePicker() {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const change = async (value: string) => {
    if (!isLocale(value) || value === locale) return;
    setFailed(false);
    try {
      const response = await fetch('/api/v2/language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: value }),
      });
      if (!response.ok) throw new Error(String(response.status));
      startTransition(() => router.refresh());
    } catch {
      setFailed(true);
    }
  };
  return (
    <div className="flex items-center gap-2 text-sm text-[#A89B87]">
      <label htmlFor="language-picker" className="font-mono text-[0.625rem] uppercase tracking-[0.2em]">
        {t('language.label')}
      </label>
      <select
        id="language-picker"
        value={locale}
        disabled={pending}
        onChange={(event) => void change(event.target.value)}
        className="min-h-11 rounded-xl border border-[var(--theme-border)] bg-obsidian-950 px-2 text-sm text-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-spice-300"
      >
        {LOCALES.map((value) => (
          <option key={value} value={value} lang={value}>
            {LOCALE_NAMES[value]}
          </option>
        ))}
      </select>
      {failed ? (
        <span role="alert" className="text-xs text-red-300">
          {t('language.failed')}
        </span>
      ) : null}
    </div>
  );
}
