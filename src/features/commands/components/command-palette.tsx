'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { containTabFocus, restoreFocus } from '../../../lib/ui/focus';
import { lockPageScroll } from '../../../lib/ui/scroll-lock';
import { navigationFor, navigationItemFor } from '../../../components/navigation/nav-config';
import { useNavigationVisibility } from '../../../components/navigation/navigation-visibility';
import { NavigationLink } from '../../../components/navigation/navigation-link';
import { NavigationGlyph } from '../../../components/navigation/navigation-menu';
import type { NavigationIcon } from '../../../components/navigation/nav-config';
import { assetLookupSchema, navigationCommands, type AssetLookup } from '../model';
import styles from './command-palette.module.css';
import { DataFreshness } from '../../monitoring/components/data-freshness';
import { beginCheck, emptyHealth, failedRead, successfulRead } from '../../monitoring/freshness';

export function CommandPalette({ onClose, returnFocus }: { onClose(): void; returnFocus: HTMLElement | null }) {
  const tr = usePhrase();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const initialPath = useRef(usePathname());
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'navigation' | 'assets'>('navigation');
  const [reading, setReading] = useState<AssetLookup | null>(null);
  const [health, setHealth] = useState(emptyHealth);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const visibility = useNavigationVisibility();
  const destinations = navigationCommands(navigationFor(visibility), query);
  const storage = navigationItemFor('storage')?.href;
  const results: {
    key: string;
    label: string;
    detail: string;
    href: string;
    section: string;
    group: string;
    description: string;
    icon?: NavigationIcon;
  }[] =
    mode === 'navigation'
      ? destinations.map((d) => ({ ...d, key: d.id }))
      : [
          ...(reading?.assets.map((a) => ({
            key: `${a.kind}-${a.id}`,
            label: a.name,
            detail: `${a.kind} · ${a.access} · #${a.id}`,
            href: a.href,
            section: '',
            group: '',
            description: `${a.kind} · ${a.access} · #${a.id}`,
            icon: (a.kind === 'base' ? 'bases' : 'vehicles') as NavigationIcon,
          })) ?? []),
          ...(query.trim() && storage
            ? [
                {
                  key: 'item-finder',
                  label: `Find items: ${query.trim()}`,
                  detail: 'Opens the existing finder; search starts only when you confirm there.',
                  href: `${storage}?find=${encodeURIComponent(query.trim())}#finder-title`,
                  section: '',
                  group: '',
                  description: 'Opens the existing finder; search starts only when you confirm there.',
                  icon: 'storage' as NavigationIcon,
                },
              ]
            : []),
        ];
  // Presentation only: consecutive results that share a menu section are shown under one heading.
  const sections: { name: string; rows: { item: (typeof results)[number]; index: number }[] }[] = [];
  results.forEach((item, index) => {
    const last = sections.at(-1);
    if (last && last.name === item.section) last.rows.push({ item, index });
    else sections.push({ name: item.section, rows: [{ item, index }] });
  });
  const invalidate = () => {
    request.current?.abort();
    request.current = null;
    setReading(null);
    setHealth(emptyHealth());
    setBusy(false);
    setError('');
    setActive(0);
  };
  useEffect(() => {
    const element = dialog.current;
    const opener = returnFocus;
    const unlockScroll = lockPageScroll(document.body);
    element?.showModal();
    input.current?.focus();
    const hide = () => {
      if (document.visibilityState !== 'visible') onClose();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      request.current?.abort();
      element?.close();
      document.removeEventListener('visibilitychange', hide);
      unlockScroll();
      restoreFocus(opener);
    };
  }, [onClose, returnFocus]);
  useEffect(() => {
    if (pathname !== initialPath.current) onClose();
  }, [pathname, onClose]);
  async function lookup() {
    if (request.current || !query.trim()) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setHealth((previous) => beginCheck(previous));
    setReading(null);
    setError('');
    setActive(0);
    const timer = setTimeout(() => controller.abort('timeout'), 16000);
    let failureMessage = 'Asset lookup could not be confirmed. Try again explicitly.';
    let accessDenied = false;
    try {
      const response = await fetch(`/api/v2/commands/assets?q=${encodeURIComponent(query.trim())}`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      const raw: unknown = await response.json();
      if (!response.ok) {
        accessDenied = [401, 403, 409].includes(response.status);
        failureMessage =
          response.status === 401
            ? 'Your session ended. Sign in again.'
            : response.status === 403
              ? 'Link a verified character before looking up assets.'
              : response.status === 429
                ? 'Search capacity reached. Try again later.'
                : failureMessage;
        throw new Error('Lookup failed');
      }
      const parsed = assetLookupSchema.safeParse(raw);
      if (!parsed.success) throw new Error('Invalid lookup response');
      if (!controller.signal.aborted && request.current === controller) {
        setReading(parsed.data);
        setHealth((previous) => successfulRead(previous, parsed.data.checkedAt, parsed.data.partial));
      }
    } catch {
      if (request.current === controller) {
        setHealth((previous) => failedRead(previous, accessDenied));
        setError(
          controller.signal.aborted ? 'Asset lookup cancelled or timed out. No results retained.' : failureMessage,
        );
      }
    } finally {
      clearTimeout(timer);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="command-title"
      aria-describedby="command-help"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose();
          return;
        }
        containTabFocus(event, dialog.current);
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) {
          const r = dialog.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
        }
      }}
    >
      <div className={styles.header}>
        <span className={styles.mark} aria-hidden="true">
          ⌘K
        </span>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>
            <Phrase>{'Arrakis Control'}</Phrase>
          </p>
          <h2 id="command-title">
            <Phrase>{'Command palette'}</Phrase>
          </h2>
        </div>
        <div role="group" aria-label={tr('Command mode')} className={styles.modes}>
          {(['navigation', 'assets'] as const).map((value) => (
            <Button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => {
                invalidate();
                setMode(value);
                input.current?.focus();
              }}
            >
              {value === 'navigation' ? <Phrase>{'Navigation'}</Phrase> : <Phrase>{'Asset lookup'}</Phrase>}
            </Button>
          ))}
        </div>
        <Button type="button" className={styles.close} onClick={onClose} aria-label={tr('Close command palette')}>
          <Phrase>{'Esc ×'}</Phrase>
        </Button>
      </div>
      <p id="command-help" className="sr-only">
        <Phrase>
          {
            'Ctrl/Command + K opens commands outside editors. Use ↑/↓ to select, Enter to open and Escape to close. No game actions run here.'
          }
        </Phrase>
      </p>
      <form
        className={styles.search}
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === 'assets') void lookup();
        }}
      >
        <label htmlFor="command-query" className="sr-only">
          {mode === 'navigation' ? (
            <Phrase>{'Search dashboard destinations'}</Phrase>
          ) : (
            <Phrase>{'Search your bases, vehicles or items'}</Phrase>
          )}
        </label>
        <div className={styles.field}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.searchIcon}>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            ref={input}
            id="command-query"
            type="search"
            autoComplete="off"
            maxLength={80}
            value={query}
            placeholder={
              mode === 'navigation' ? tr('Search dashboard destinations') : tr('Search your bases, vehicles or items')
            }
            aria-controls="command-results"
            onChange={(e) => {
              invalidate();
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (['ArrowDown', 'ArrowUp'].includes(e.key) && results.length) {
                e.preventDefault();
                const next = e.key === 'ArrowDown' ? 0 : results.length - 1;
                dialog.current?.querySelector<HTMLAnchorElement>(`[data-command-index="${next}"]`)?.focus();
              } else if (e.key === 'Enter' && mode === 'navigation' && results.length) {
                e.preventDefault();
                dialog.current
                  ?.querySelector<HTMLAnchorElement>(`[data-command-index="${Math.min(active, results.length - 1)}"]`)
                  ?.click();
              }
            }}
          />
        </div>
        {mode === 'assets' && (
          <Button type="submit" className={styles.primary} disabled={busy || !query.trim()}>
            <Phrase>{'Search bases and vehicles'}</Phrase>
          </Button>
        )}
        {busy && (
          <Button
            type="button"
            onClick={() => {
              invalidate();
              setError('Asset lookup cancelled. No results retained.');
            }}
          >
            <Phrase>{'Cancel lookup'}</Phrase>
          </Button>
        )}
      </form>
      {(error || mode === 'assets') && (
        <div className={styles.notices}>
          {error && <p role="alert">{error}</p>}
          {mode === 'assets' && <DataFreshness label={tr('Command asset freshness')} health={health} />}
        </div>
      )}
      <div className={styles.body}>
        <ul
          id="command-results"
          className={styles.results}
          aria-label={tr('Command results')}
          onKeyDown={(e) => {
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) || !results.length) return;
            e.preventDefault();
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? results.length - 1
                  : (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
            dialog.current?.querySelector<HTMLAnchorElement>(`[data-command-index="${next}"]`)?.focus();
          }}
        >
          {sections.map((section, at) => (
            <li key={`${section.name}-${at}`} className={styles.section}>
              {section.name && (
                <h3 id={`command-section-${at}`} className={styles.sectionTitle}>
                  {section.name}
                </h3>
              )}
              <ul aria-labelledby={section.name ? `command-section-${at}` : undefined}>
                {section.rows.map(({ item, index }) => (
                  <li key={item.key}>
                    <NavigationLink
                      href={item.href}
                      prefetch={false}
                      className={styles.row}
                      data-command-index={index}
                      data-selected={active === index || undefined}
                      onFocus={() => setActive(index)}
                      onMouseEnter={() => setActive(index)}
                      onClick={onClose}
                    >
                      <span className={styles.icon} aria-hidden="true">
                        <NavigationGlyph icon={item.icon ?? 'more'} className="size-[18px]" />
                      </span>
                      <span className={styles.text}>
                        <strong>{item.label}</strong>
                        {item.description && <span>{item.description}</span>}
                      </span>
                      {item.group && <span className={styles.group}>{item.group}</span>}
                      <span className={styles.enter} aria-hidden="true">
                        ↵
                      </span>
                    </NavigationLink>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        {!results.length && !busy && (
          <p className={styles.empty}>
            <Phrase>{'No matching'}</Phrase>{' '}
            {mode === 'navigation' ? <Phrase>{'destinations'}</Phrase> : <Phrase>{'results yet'}</Phrase>}
            <Phrase>{'. Try another query.'}</Phrase>
          </p>
        )}
      </div>
      <div className={styles.footer}>
        <p role="status">
          {busy ? (
            <Phrase>{'Checking current asset access…'}</Phrase>
          ) : mode === 'navigation' ? (
            `${results.length} destinations.`
          ) : reading ? (
            `${reading.assets.length} authorized assets. ${reading.partial ? 'Partial coverage: some assets or sources were unavailable or excluded.' : 'Checked the bounded player-scoped lists.'} Checked ${reading.checkedAt}.`
          ) : (
            <Phrase>{'Type a query and explicitly search. Asset results are never kept after closing.'}</Phrase>
          )}
        </p>
        <p className={styles.keys} aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> <Phrase>{'Select'}</Phrase>
          </span>
          <span>
            <kbd>↵</kbd> <Phrase>{'Open page'}</Phrase>
          </span>
          <span>
            <kbd>Esc</kbd> <Phrase>{'Close'}</Phrase>
          </span>
        </p>
      </div>
    </dialog>
  );
}
