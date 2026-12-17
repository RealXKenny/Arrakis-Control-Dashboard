import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: unknown }) => createElement('a', { href }, children as never),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/admin/audit',
  useSearchParams: () => new URLSearchParams(),
}));

import { StaffActivityPanel } from '../../../src/features/staff/components/staff-activity-panel';
import { Hero, Panel, panelId } from '../../../src/features/staff/components/staff-dashboard';
import { AuditTable } from '../../../src/features/staff/components/staff-ui';
import { staffActivitySummary } from '../../../src/features/staff/server/staff-activity';
import { LocaleProvider } from '../../../src/lib/i18n/context';
import { phraseDictionary, translatePhrase } from '../../../src/lib/i18n/phrases';

/** Staff pages in the reader's language (#140): server-rendered panels take `locale`, client tables the provider. */
describe('staff pages in the reader’s language', () => {
  const activity = staffActivitySummary([], [], Date.parse('2027-01-29T12:00:00.000Z'));

  it('renders the staff activity panel headings in German and Japanese', () => {
    const german = renderToStaticMarkup(createElement(StaffActivityPanel, { activity, locale: 'de' }));
    expect(german).toContain('Team-Aktivität');
    expect(german).toContain('>Woche<');
    expect(german).toContain('Eröffnete Fälle');
    expect(german).not.toContain('Cases opened');
    const japanese = renderToStaticMarkup(createElement(StaffActivityPanel, { activity, locale: 'ja' }));
    expect(japanese).toContain('スタッフのアクティビティ');
    // English stays the default for callers that do not pass a language.
    expect(renderToStaticMarkup(createElement(StaffActivityPanel, { activity }))).toContain('Cases opened');
  });

  it('labels the dashboard summary in the reader’s language', () => {
    const html = renderToStaticMarkup(
      createElement(Hero, { tier: 'x', title: 'y', text: 'z', chips: [{ label: 'c' }], locale: 'ja' }),
    );
    expect(translatePhrase('ja', 'Summary')).not.toBe('Summary');
    expect(html).toContain(`aria-label="${translatePhrase('ja', 'Summary')}"`);
    expect(html).toContain(`aria-label="${translatePhrase('ja', 'Status')}"`);
  });

  it('gives translated panel titles distinct heading ids, even without ASCII letters', () => {
    expect(panelId('Staff activity')).toBe('panel-staff-activity');
    const ids = ['スタッフのアクティビティ', 'ケースの待ち行列', '工具', '工作人员活动'].map(panelId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^panel-[0-9a-z]+$/);
    expect(panelId('Активность персонала')).toBe(panelId('Активность персонала'));
    const html = renderToStaticMarkup(createElement(Panel, { title: '工具', children: 'x' }));
    expect(html).toContain(`aria-labelledby="${panelId('工具')}"`);
    expect(html).toContain(`id="${panelId('工具')}"`);
  });

  it('renders the audit table headers through the catalog in the browser components', () => {
    const html = renderToStaticMarkup(
      createElement(
        LocaleProvider,
        { locale: 'fr', phrases: phraseDictionary('fr') } as never,
        createElement(AuditTable, {
          caption: 'Audit',
          rows: [
            {
              id: '1',
              at: '2027-01-01T00:00:00.000Z',
              event: 'auth.login',
              outcome: 'success',
              actor: null,
              details: null,
            },
          ] as never,
        }),
      ),
    );
    expect(html).toContain('Événement');
    expect(html).not.toContain('>Event<');
  });
});
