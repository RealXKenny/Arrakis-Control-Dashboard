import { AppLink as Link } from './app-link';
import { menuItemClass } from './control-styles';

export interface SegmentedItem {
  id: string;
  label: string;
  count?: number;
  href: string;
}

/** Tab bar; state lives in the URL. Tabs are AppLinks, so the browser offers no "open in new tab" menu on them. */
export function SegmentedNav({ label, items, active }: { label: string; items: SegmentedItem[]; active: string }) {
  // Every column is the same width (`minmax(0, 1fr)`), so a row only works while its widest label fits one column.
  // Past eight tabs (My Guild has eleven for leaders) one row cannot hold labels like "Onboarding" (about 77px of
  // 14px semibold text plus 16px of padding) at max-w-4xl: they overflowed their tab in every engine, though only
  // Firefox reported it through scrollWidth. Such bars get a wider limit and, until the 2xl breakpoint where the
  // workspace column is wide enough for one row, wrap into rows of six. Tailwind emits the max-* variants from the
  // widest breakpoint down, so max-lg (three columns) and max-sm (two) still win on narrower screens.
  const many = items.length > 8;
  const width = many ? 'max-w-6xl' : items.length > 6 ? 'max-w-4xl' : items.length > 4 ? 'max-w-3xl' : 'max-w-md';
  return (
    <nav
      aria-label={label}
      className={`mb-6 grid gap-1 rounded-[calc(var(--radius-control)+4px)] border border-[color:var(--ui-line)] bg-[var(--ui-surface-sunken)] p-1 ${width} ${many ? 'max-2xl:grid-cols-6!' : ''} ${items.length > 4 ? 'max-lg:grid-cols-3!' : ''} ${items.length > 3 ? 'max-sm:grid-cols-2!' : ''}`}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          replace
          aria-current={active === item.id ? 'page' : undefined}
          className={menuItemClass({ active: active === item.id, layout: 'segment' })}
        >
          {item.label}
          {item.count !== undefined && <span className="font-mono opacity-70">{item.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
