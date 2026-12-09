'use client';

import { useEffect, useRef } from 'react';

/**
 * Keeps a swipeable tab row useful on phones: the current tab is scrolled into view on load (without moving
 * the page), and `data-scrolled-end` drops the right-edge fade once nothing more is hidden.
 */
export function useTabRow(current?: string) {
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const active = element.querySelector<HTMLElement>('[aria-current="page"], [aria-selected="true"]');
    if (active && element.scrollWidth > element.clientWidth) {
      const left = active.offsetLeft - element.offsetLeft - 16;
      element.scrollLeft = Math.max(0, left);
    }
    const update = () => {
      const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
      if (end) element.setAttribute('data-scrolled-end', '');
      else element.removeAttribute('data-scrolled-end');
    };
    update();
    element.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      element.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [current]);
  return row;
}
