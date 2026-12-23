# Accessibility report

Where the dashboard stands as of version 3.0.2, and what is left.

## What is checked

- Every page without an id in its address is opened signed out and signed in, and checked with axe-core against WCAG 2.0, 2.1 and 2.2 A and AA (`tests/browser/accessibility.spec.ts`). A new serious or critical finding fails the build. Lesser findings are not gated.
- Pages with an id in their address are not part of that sweep. Some are checked by their own browser tests.
- The test account is a normal member, so staff pages are checked as a member sees them.
- Keyboard use, high contrast and phone layouts are covered for particular features by their browser tests, not for every page.

## Known findings

| Where                   | Finding                                                                                                 | Status                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Arrakeen map, signed in | Some fixed hub markers are closer together than 24 px at the fitted zoom. They separate when zoomed in. | Recorded in `tests/browser/accessibility-baseline.json`. Needs marker clustering or new spacing. |

Running the browser tests in Microsoft Edge on Windows also reports more touch-target findings on that map and on the help page than the Chromium run the build uses.

## Not yet done

- A manual pass with a screen reader, such as NVDA or VoiceOver.
- A check of staff pages with a staff account.
- A review of charts and map layers for colour-blind readers.
- Keyboard alternatives for every drag action have not been audited.

Automated checks find only part of what can go wrong, so this report does not claim that the dashboard conforms to WCAG.
