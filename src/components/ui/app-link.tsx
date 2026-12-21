'use client';

import { useRouter } from 'next/navigation';
import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent } from 'react';

type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  prefetch?: boolean;
  replace?: boolean;
  /** Load the destination as a full document (a page with its own content security policy). */
  documentNavigation?: boolean;
};

/**
 * A navigation item that moves within the dashboard without being a browser link: it has no `href`, so the
 * browser offers no "Open link in new tab/window" menu, middle-click or drag for it (Kenny, 2.0.34). It keeps the
 * link role, focus, Enter to follow and `aria-current`, prefetches on hover or focus, and exposes the destination
 * as `data-href` for tests. Use it only for dashboard navigation; content links stay real links.
 */
export function AppLink({
  href,
  prefetch,
  replace,
  documentNavigation,
  onClick,
  onKeyDown,
  onMouseEnter,
  onFocus,
  style,
  ...props
}: AppLinkProps) {
  const router = useRouter();
  const go = () => {
    if (documentNavigation) window.location.assign(href);
    else if (replace) router.replace(href);
    else router.push(href);
  };
  const warm = () => {
    if (!documentNavigation && prefetch !== false) router.prefetch(href);
  };
  return (
    <a
      role="link"
      tabIndex={0}
      data-href={href}
      style={{ cursor: 'pointer', ...style }}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        go();
      }}
      onKeyDown={(event: KeyboardEvent<HTMLAnchorElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== 'Enter') return;
        event.preventDefault();
        go();
      }}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        warm();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        warm();
      }}
      {...props}
    />
  );
}
