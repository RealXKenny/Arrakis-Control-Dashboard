'use client';
import { Card } from './card';
import { usePhrase } from '../../lib/i18n/context';
import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  const p = usePhrase();
  return (
    <header className="page-header mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pb-5">
      <div className="min-w-0">
        <p className="eyebrow">{p(eyebrow)}</p>
        <h1 className="mt-1.5 text-[1.5rem] leading-[1.2] sm:text-[1.875rem]">{p(title)}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sand-400 sm:text-[0.9375rem]">{p(description)}</p>
        )}
      </div>
      {children}
    </header>
  );
}

export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn';
  title: string;
  children?: ReactNode;
}) {
  const p = usePhrase();
  return (
    <Card
      as="div"
      role="status"
      className={`panel notice p-5 sm:p-6 ${tone === 'warn' ? 'notice-warn' : 'notice-info'}`}
    >
      <p className="text-sm font-semibold text-sand-50">{p(title)}</p>
      {children && <p className="mt-2 max-w-prose text-sm leading-relaxed text-sand-400">{children}</p>}
    </Card>
  );
}
