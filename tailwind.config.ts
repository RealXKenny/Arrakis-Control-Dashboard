import type { Config } from 'tailwindcss';

/**
 * Arrakis default palette (graphite canvas, sandstone accents) with stable Obsidian/Sand/Spice utility names.
 *
 * Tailwind v4 loads this through `@config` in `src/app/globals.css`.
 * Rules of the system:
 *  - Shared CSS roles drive the default and all browser appearance choices.
 *  - Soft corners, layered surfaces, hairline borders; interactive elements glow softly on hover and focus.
 *  - Readable sentence-case headings leave tracked labels for small metadata.
 */
const config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/features/**/*.{ts,tsx}',
    './src/ui/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    // Arrakis radii (2.0.29): soft, modern corners; full remains available for status pills.
    borderRadius: {
      none: '0',
      sm: '4px',
      DEFAULT: '6px',
      md: '8px',
      lg: '10px',
      xl: '12px',
      '2xl': '14px',
      full: '9999px',
    },
    extend: {
      colors: {
        /** Graphite Console canvas, panels and raised surfaces. */
        obsidian: {
          50: '#f5f6f7',
          100: '#e6e9eb',
          200: '#cbd0d5',
          300: '#a4abb1',
          400: '#7f878f',
          500: '#565d66',
          600: '#42474e',
          700: '#2b3035',
          800: '#202428',
          900: '#171a1d',
          950: '#0d0f12',
        },
        /** Muted desert sand: panels, body copy, hairlines. */
        sand: {
          50: '#fff1d4',
          100: '#f3efe7',
          200: '#e6e0d6',
          300: '#ceb894',
          400: '#ad9f89',
          500: '#9f9586',
          600: '#7f705a',
          700: '#5f503f',
          800: '#423a30',
          900: '#2d271f',
          950: '#1b1713',
        },
        /** Spice Melange: primary CTAs, active states, accents. */
        spice: {
          50: '#fff6e8',
          100: '#ffedd4',
          200: '#ffdeb2',
          300: '#ffd08a',
          400: '#d49a5c',
          500: '#c68b4a',
          600: '#b87b3f',
          700: '#9b5f2a',
          800: '#8d5328',
          900: '#683d20',
          950: '#3e2415',
        },
        /** Ibad blue: the single cool counterpoint, used sparingly for info and links. */
        ibad: {
          300: '#b3d1f5',
          400: '#7db0ec',
          500: '#4a90e2',
          600: '#3570b8',
        },
        /** Semantic status colours, desaturated to sit on obsidian. */
        status: {
          ok: '#9be6bd',
          warn: '#ffd08a',
          danger: '#ffb4a8',
        },
        /**
         * Arrakis reference hues: sandstone and deep desert brown, Atreides green, metallic steel. These are fixed
         * (the appearance studio does not rewrite them); prefer the themed `--ui-*` roles in tokens.css.
         */
        dune: {
          300: '#dcc296',
          400: '#c9a46a',
          800: '#3b2f2f',
          900: '#261f1f',
        },
        atreides: {
          300: '#8fd3b2',
          500: '#2e7d5b',
          900: '#0f3d2e',
        },
        steel: {
          300: '#c6c6c6',
          400: '#a8a8a8',
          600: '#6e6e6e',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        /** Uppercase headers, kept as tight as the RedBlink Console's sidebar headings. */
        monolith: '0.08em',
        /** Eyebrows and micro-labels. */
        stark: '0.1em',
      },
      /** Panels at 12–14px, controls at 8–10px, the largest surfaces at 18px. */
      borderRadius: {
        lg: '10px',
        xl: '12px',
        '2xl': '14px',
        '3xl': '18px',
      },
      boxShadow: {
        /** Harsh, unblurred "high noon" shadows. */
        sun: '6px 6px 0 0 rgb(0 0 0 / 0.6)',
        'sun-sm': '3px 3px 0 0 rgb(0 0 0 / 0.6)',
        'sun-spice': '6px 6px 0 0 rgb(174 69 8 / 0.9)',
        /** Fremen visor: 1px inner highlight on the top edge. */
        visor: 'inset 0 1px 0 0 rgb(241 233 216 / 0.08)',
        /** Layered depth roles from tokens.css (2.0.44), tinted by the active theme. */
        control: 'var(--shadow-control)',
        card: 'var(--shadow-card)',
        raised: 'var(--shadow-raised)',
        well: 'var(--shadow-inset)',
      },
      backgroundImage: {
        /** Architectural blueprint grid. */
        grid: 'linear-gradient(to right, rgb(241 233 216 / 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgb(241 233 216 / 0.045) 1px, transparent 1px)',
        /** Low sun on the horizon, flat banding rather than a soft glow. */
        horizon: 'linear-gradient(to bottom, transparent 0%, rgb(238 130 9 / 0.1) 100%)',
      },
      backgroundSize: {
        grid: '48px 48px',
      },
      maxWidth: {
        shell: '80rem',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 600ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
      },
    },
  },
  plugins: [],
} satisfies Config;

// Shared CSS properties drive utilities and feature modules alike. Fallbacks preserve the baseline without JS.
for (const [group, shades] of Object.entries(config.theme.extend.colors)) {
  for (const [shade, color] of Object.entries(shades)) {
    (shades as Record<string, string>)[shade] = `var(--color-${group}-${shade}, ${color})`;
  }
}
export default config;
