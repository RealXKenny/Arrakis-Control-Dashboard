# Visual checks

Screenshot comparison of the main pages (#118, January 2027 roadmap), so an unintended layout change is caught before a release.

## What is checked

`tests/browser/visual.spec.ts` opens ten pages as the same fixture member, on a 1920 × 1080 desktop and on Playwright's Pixel 7 phone, and compares each full-page picture with its reference in `tests/browser/visual.spec.ts-snapshots/` (`desktop-portal.png`, `phone-portal.png` and so on). The pages are listed in `tests/helpers/visual-pages.ts`:

| Page                | Path        |
| ------------------- | ----------- |
| Portal              | `/`         |
| Holdings            | `/holdings` |
| Base upkeep         | `/upkeep`   |
| Storage             | `/storage`  |
| Player bank         | `/bank`     |
| Market              | `/market`   |
| Solaris leaderboard | `/solaris`  |
| PvP leaderboard     | `/pvp`      |
| Guilds              | `/guilds`   |
| Service status      | `/status`   |

The live map is left out: its WebGL terrain differs by a few pixels from run to run.

What would change between two runs of the same code is held still or hidden:

- the browser clock is fixed at 2027-01-15 12:00 UTC, the time zone is UTC and the language English;
- animations, transitions and the caret are off, and reduced motion is on;
- the sand and film grain (SVG noise) and the seasonal look (`data-holiday`, which follows the server's date) are removed;
- `time` elements, `[data-freshness]` readings and anything marked `data-visual-mask` are painted over. Their size and position are still compared, their text is not.
- the Portal's season pass card (`[data-season-pass-card]`, #207) is not drawn at all. In the browser fixture the automatic season is created by the `seasons` background worker a few seconds to a minute after the server starts, so whether the card is there depends on timing, not on the code.

A page passes when at most 0.2% of its pixels differ (Playwright `maxDiffPixelRatio: 0.002`, per-pixel `threshold: 0.2`).

## Where it runs

Reference pictures only compare from one browser build on one operating system. Font smoothing differs between Chromium versions and between Linux distributions, so a picture taken on a laptop does not match one taken in CI. The checks therefore run only in the [Visual Checks workflow](../../.github/workflows/visual-checks.yml) on its Ubuntu 24.04 runner with Playwright's Chromium headless shell. They are not part of `npm run test:browser` or of the CI browser shards: `playwright.config.ts` defines the `visual` project only when `VISUAL_CHECKS=1`, which `npm run test:visual` sets.

The workflow is not part of `CI / Required Checks`. A visual difference fails `Visual Checks / Compare pages`, which a reviewer reads before merging, but never blocks the required gate.

## Reading a failure

When pictures differ, the job summary lists them and the `visual-differences` artifact (kept 14 days) holds, for each one, the expected, actual and difference pictures (`*-expected.png`, `*-actual.png`, `*-diff.png`). The difference picture marks changed pixels in red.

## Accepting an intended change

1. Add the `visual: update references` label to the pull request (only for a branch in this repository).
2. `Visual Checks / Take new references` builds the pull request's head commit and takes every picture again with `--update-snapshots`, in a job with read-only access.
3. `Visual Checks / Publish new references` runs no pull request code. It checks that the pictures are only PNG files named `desktop-*.png` or `phone-*.png` (at most 40, 8 MiB each) and pushes them as one commit with no parent to `visual-references/pr-<number>`. It is the only job in the workflow with `contents: write`; that branch is outside the rulesets, which protect only the default branch and `release/*`.
4. Look at the new pictures, then copy them into the pull request as the job summary shows:

   ```sh
   git fetch origin visual-references/pr-<number>
   git checkout FETCH_HEAD -- tests/browser/visual.spec.ts-snapshots
   git commit -m "Update visual references" -- tests/browser/visual.spec.ts-snapshots
   ```

5. Remove the label. Adding it again takes new pictures.

The `visual-references/pr-*` branches hold only pictures and can be deleted once the pull request is merged.

## Running it locally

`npm run test:visual` runs the same tests against the local browser fixture. Expect differences against the committed references unless the machine matches the workflow runner; use it to see that the pages render and settle, or with `-- --update-snapshots` to compare two local runs. Never commit pictures taken outside the workflow.

The pictures are excluded from release archives (`export-ignore` in `.gitattributes`), so they never reach a Pterodactyl installation.

## Limits

- Masked times and readings are not compared, only their boxes.
- Text that the server builds from its own clock (for example a countdown rendered on the server) is not covered by the fixed browser clock; mark such an element `data-visual-mask` if it makes a page change from day to day. A mask hides the words but not their length, so when the length can move the layout, give the element a fixed box in `tests/helpers/visual.css` as the leaderboards' reading ages do (`data-visual-mask="age"`).
- Only Chromium is checked.
