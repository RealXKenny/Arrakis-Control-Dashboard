import { Phrase } from '../../lib/i18n/context';
import type { SVGProps } from 'react';

/** Dune-ridge mark. Mirrors `src/app/icon.svg` so the favicon and logo stay one identity. */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" {...props}>
      <path d="M6 46 L24 18 L34 32 L42 22 L58 46 Z" className="fill-spice-500" />
      <path d="M6 46 L24 18 L24 46 Z" className="fill-spice-700" />
      <rect x="6" y="50" width="52" height="4" className="fill-sand-200" />
    </svg>
  );
}

/** The running dashboard version, set from package.json at build time (see next.config.ts). */
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '';

/** The logo with its version badge for the header. */
export function BrandLockup({
  size = 'default',
  badgeClassName = 'hidden min-[1840px]:inline-block',
}: {
  size?: 'default' | 'large';
  /** Visibility of the badge. The header hides it on narrow screens. */
  badgeClassName?: string;
}) {
  return (
    <span className="flex items-center gap-3">
      <Logo size={size} />
      {APP_VERSION ? (
        // The badge text is drawn by CSS (`.version-badge::before` in console.css) with empty alternative text, so
        // it is not part of the header link's visible label. The link is named "Arrakis Control home"; with the
        // version as real text the visible label would be "Arrakis Control v2.1.1", which WCAG 2.5.3 (Label in
        // Name, axe-core `label-content-name-mismatch`) rejects. The sidebar version link announces the version.
        <span
          title={`Dashboard version ${APP_VERSION}`}
          data-version={`v${APP_VERSION}`}
          className={`version-badge h-8 min-w-8 shrink-0 rounded-full border border-spice-500/45 bg-spice-500/5 px-2.5 text-center font-mono text-[0.625rem] leading-[30px] tracking-wider text-spice-300 ${badgeClassName}`}
        />
      ) : null}
    </span>
  );
}

export function Logo({ className = '', size = 'default' }: { className?: string; size?: 'default' | 'large' }) {
  const large = size === 'large';
  return (
    <span className={`inline-flex items-center ${large ? 'gap-2.5 min-[400px]:gap-4' : 'gap-3'} ${className}`}>
      <LogoMark
        className={large ? 'size-9 min-[1840px]:size-11 drop-shadow-[0_0_12px_rgb(240_160_32/0.2)]' : 'size-8'}
      />
      {/* Under 480px the header keeps only the mark so Home, sound, notifications and the menu keep full-size touch targets. */}
      <span className={`flex flex-col leading-none ${large ? 'max-[479px]:hidden' : ''}`}>
        <span
          className={`${large ? 'text-base tracking-[0.14em] min-[400px]:text-lg min-[400px]:tracking-[0.2em] min-[1840px]:text-xl min-[1840px]:tracking-[0.22em]' : 'text-sm tracking-monolith'} font-extrabold uppercase text-sand-50`}
        >
          <Phrase>{'Arrakis'}</Phrase>
        </span>
        {/* The space keeps the two stacked words apart in the visible text ("Arrakis Control", not "ArrakisControl"),
            which the header link's name "Arrakis Control home" must contain (WCAG 2.5.3 Label in Name). */}{' '}
        <span
          data-brand-word
          className={`mt-1.5 font-mono uppercase ${large ? 'text-[0.6875rem] tracking-[0.3em] min-[400px]:tracking-[0.4em]' : 'text-[0.625rem] tracking-stark'} text-spice-400`}
        >
          <Phrase>{'Control'}</Phrase>
        </span>
      </span>
    </span>
  );
}
