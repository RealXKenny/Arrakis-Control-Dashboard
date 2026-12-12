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
  const width = items.length > 6 ? 'max-w-4xl' : items.length > 4 ? 'max-w-3xl' : 'max-w-md';
  return (
    <nav
      aria-label={label}
      className={`mb-6 grid gap-1 rounded-[calc(var(--radius-control)+4px)] border border-[color:var(--ui-line)] bg-[var(--ui-surface-sunken)] p-1 ${width} ${items.length > 4 ? 'max-lg:grid-cols-3!' : ''} ${items.length > 3 ? 'max-sm:grid-cols-2!' : ''}`}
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
