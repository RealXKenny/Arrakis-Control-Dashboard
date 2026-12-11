# Arrakis design system

The 2.0.29 look: a desert sci-fi console on a graphite canvas, with sandstone accents, angular panels, thin borders, a static sand grain and a soft glow only on interactive elements. It extends the Obsidian/Sand/Spice tokens; it does not replace them, and the appearance studio keeps working.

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

- Radii: `--radius-control` 2px, `--radius-card` 3px; Tailwind `rounded-*` maps to 2–6px, `rounded-full` stays for pills and avatars.
- Depth comes from hairlines (`--ui-line`, `--ui-line-strong`) and `--shadow-card` (a 1px drop), never large blurred shadows.
- `.ui-card` and `.panel` draw `--ui-corners`, two sandstone brackets inside the top-left and bottom-right corners. Inside the desktop page panel, nested cards drop the brackets so each page has one bracketed frame.
- `--ui-glow` is the hover/focus glow for buttons, tabs, interactive panels and top-bar actions. Idle elements have no shadow.
- `--ui-grain` is a static inline-SVG noise on the body; it needs no request and passes the CSP.

## Type

Archivo carries everything. Page titles (`h1`) and the brand use its wider cut (`--font-stretch-display`, 118%); body text stays at normal width. JetBrains Mono is reserved for figures and version strings. Section labels (`.eyebrow`) are sentence case in steel behind a short sandstone rule; tracked capitals are kept only for the sidebar's category index.

## Motion

`--duration-fast` (140ms) and `--duration-base` (220ms) with `--ease-out`. Motion answers an action (hover, focus, open); the global `prefers-reduced-motion` rule removes all of it. Never animate an ancestor of the map or full-screen base preview layers.
