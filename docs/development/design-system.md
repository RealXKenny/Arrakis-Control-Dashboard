# Arrakis design system

The 2.0.29 look: a contemporary game-companion dashboard on a graphite canvas lit by a dusk haze, with sandstone accents, softly rounded layered panels, hairline borders, a static sand grain and a soft glow only on interactive elements. It extends the Obsidian/Sand/Spice tokens; it does not replace them, and the appearance studio keeps working.

## Palette

| Role                                                     | Default                                     | Used for                                                              |
| -------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| Sandstone `dune-400` `#C9A46A`                           | `--ui-heading`, `--ui-primary`, `--ui-tick` | Page and panel titles, filled buttons, corner brackets, focus outline |
| Deep desert brown `dune-800` `#3B2F2F`                   | `--ui-primary-ink`, tint in `--ui-surface`  | Text on sandstone buttons, the warm cast of panels                    |
| Atreides green `atreides-900` `#0F3D2E` / `atreides-300` | `--ui-live-surface`, `--ui-live`            | Live and online states                                                |
| Fremen blue `ibad-500` `#4A90E2`                         | `--ui-info` (`ibad-400`)                    | Information callouts, links to live data                              |
| Metallic steel `steel-400` `#A8A8A8`                     | `--ui-label`                                | Section labels, sidebar headings, metadata                            |

`dune`, `atreides` and `steel` are fixed hues: the appearance engine does not rewrite them. Read them through the `--ui-*` roles, which switch to the themed palette under `html[data-appearance]`, rather than with raw utilities such as `text-dune-400`.

## Shape, depth and texture

- Radii: `--radius-control` 9px, `--radius-card` 14px; Tailwind `rounded-*` maps to 4–18px, `rounded-full` stays for pills and avatars.
- Surfaces are the canvas lifted by a little of the text colour: `--ui-surface-sunken` (2.5%), `--ui-surface` (5%), `--ui-surface-raised` (8%, hover). Every theme layers the same way.
- `.ui-card` and `.panel` add `--ui-sheen`, a faint top-lit gradient, a `--ui-line` hairline and `--shadow-card`, one long faint shadow.
- On desktop, pages sit directly on the canvas: the top bar and page frame have no box of their own, so cards are the only containers.
- The body draws `--ui-atmosphere` (sandstone haze and spice glow at the top of the canvas) under `--ui-grain`, a static inline-SVG noise that needs no request and passes the CSP.
- `--ui-glow` is the hover/focus glow for buttons, tabs, interactive panels and top-bar actions. Idle elements have no glow.
- Tab rows (`.console-tabs`) are a segmented track; the open tab is a raised pill.
- The Portal's title row is a hero band over the Hagga Basin artwork, with the glance tiles laid over its lower edge. It is the only signed-in surface with imagery and has no animation.
- Bare `input`, `select` and `textarea` get a soft outline (text colour at 14%) that turns sandstone on focus; a utility such as `border-0` still removes it. `.btn-secondary` is an alias of `.btn-ghost`.
- Loading states use `Skeleton` and `SkeletonCard` from `src/components/ui/skeleton.tsx`, shaped like the cards they stand in for (`loading.tsx` for the workspace, Portal and Character). The `.shimmer` sweep stops under reduced motion and in browser tests.
- Feature styles that draw their own dark art (season pages, the live map's canvas, the casino tables) either use `--ui-*` roles or pin the default palette on their root, so light themes never put themed dark text on a fixed dark backdrop.

## Type

Archivo carries everything. Page titles (`h1`) and the brand use its wider cut (`--font-stretch-display`, 118%); body text stays at normal width. JetBrains Mono is reserved for figures and version strings. Section labels (`.eyebrow`) are sentence case in steel behind a short sandstone rule; tracked capitals are kept only for the sidebar's category index.

## Motion

`--duration-fast` (140ms) and `--duration-base` (220ms) with `--ease-out`. Motion answers an action (hover, focus, open); the global `prefers-reduced-motion` rule removes all of it. Never animate an ancestor of the map or full-screen base preview layers.
