# Moderator case workspace (N079)

Members can submit player reports at `/reports` with a 120-character subject, 1,000-character summary and 4,000-character text evidence. Intake is limited to three reports/account/hour. Reporters see only their own subject, summary, status, decision and timestamps; internal evidence/history, assignee details and other members' cases are not exposed.

`MODERATOR_DISCORD_ROLE_IDS` is required for `/moderation` and every case API. Current guild membership and role are verified directly with Discord on every privileged page, read and action. Missing, revoked, malformed or unverifiable authorization denies access before evidence is loaded. Moderator roles grant no backup, event-review, guild-leadership or other privileges, and no administrator workspace or `/api/admin/*` route exists.

## Cases and evidence

The queue supports direct `player-report` records and `assistance-abuse` cases derived from help-request reports. Derived cases become an immutable evidence snapshot on the first moderator action; the original assistance record remains separate. Case evidence contains only bounded text, never uploaded executables or arbitrary attachment URLs. Public assistance views continue to show only that a report exists, not its reporter/reason.

Moderators can filter by status/type, search text, assign a case to themselves, unassign it, record a confirmed/dismissed decision with a 10–2,000 character reason, and close resolved cases. No game enforcement, account sanction or Console mutation is performed.

Each case keeps at most 30 history entries with action, actor display name, timestamp and decision reason. Global security audit events also record report/case actions with the actor and case ID. Owner account IDs remain server-side and are omitted from moderator and reporter views.

## Merging duplicate reports (#106)

When several members report the same player for the same incident, moderators merge their reports into one case and answer everyone at once.

- Tick **Pick to merge** on the duplicate reports (up to 10 at a time), then press **Merge picked reports into this case** on the case that should stay. Only member reports (`player-report`, `listing-report`) that are open or assigned can be merged, in either role; assistance abuse cases come from help requests and cannot.
- The kept case keeps its own report, status and assignee. Each merged report (reporter name, summary, evidence and time, plus anything merged into it before) is listed under **Merged reports** in its evidence, and the merged cases leave the queue. A `merge` history entry names the reporters, and the `moderation.case_merge` audit event lists the merged case ids. A case holds at most 20 merged reports.
- Every reporter keeps following the outcome: a member whose report was merged sees the kept case on `/reports`, with its status and decision and a note that their report was merged, so they learn the decision when the case is closed. Reporter account ids stay on the server; moderators see names only.
- `POST /api/v2/moderation/cases/[caseId]` with `{ action: 'merge', revision, sources: [{ id, revision }] }` (1–10 sources). One Lua script checks that the kept case and every source are still at the revision the moderator saw and still open or assigned, then saves the kept case and removes the sources, all in the one cases hash. A stale revision answers 409 and changes nothing.

## Case templates (#172)

Pre-written templates for common rule breaks speed up decisions. In the decision form of an assigned case, **Start from a template** fills in the decision (Confirmed) and the reason as three lines: `Rule:`, `Action:` (the usual action) and `Message to the member:`. Every word can still be changed before **Confirm decision**; the case stores the final text, never a link to the template, so editing a template later never rewrites old decisions. The template id goes into the `moderation.case_decide` audit event as `template`, for reporting only.

Four templates ship as a starting point: Spam (rule 2.3), Griefing (rule 6.1), Exploit (rule 8.3) and Harassment (rule 1.2). The rule numbers follow the built-in rule book (`features/rule-book/default-book.ts`); update the templates if you renumber the rule book on `/admin/rules`.

Administrators and owners edit the list in **Case templates** at the top of `/moderation` (moderators don't see the editor): add, edit, reorder and remove, up to 20 templates with a unique name (60 characters), rule (300), usual action (200) and message (1,000). The usual action is text only; nothing is enforced from it. Saving sends the whole list after the admin step-up and is recorded as `moderation.templates_saved`.

- `GET /api/v2/moderation/templates`: fresh moderator authorization, 30 requests/account/minute; answers `revision`, `templates`, `updatedAt` and `updatedByName`.
- `POST /api/v2/moderation/templates` `{ action: 'save', revision, templates }`: administrator or owner (`requireAdminApi`), same origin, step-up, 64 KiB body, strict schema (unique ids and names, no control characters).
- Storage: one JSON record at `arrakis:{moderation}:templates` with no expiry. Revision 0 means nothing has been saved yet and the built-in templates apply. One Lua script checks the revision before writing, so of two saves from the same revision only one wins; the other gets `409 TEMPLATES_CONFLICT` and reloads. A damaged record answers `TEMPLATES_CORRUPT` and is never silently replaced by the built-in list. If the templates can't be read, `/moderation` still loads the case queue without the picker.

## Report trends (#210)

The **Report trends** card at the top of `/moderation` shows how many reports arrived over the last 90 days, so staff can plan when they are needed most:

- **By hour of the day**, **By day of the week** and **By day** bar charts, in the reader's own time zone, with the total, the busiest hour and the busiest day.
- A **Category** filter: all types, player reports, base listings or assistance abuse.
- Counts only: no reporter, subject or text is kept for the trends. Every bar is also listed as text for screen readers.

Every report is counted when it is saved: member reports and base listing reports in `createPlayerReport`, assistance abuse reports when the help request's `report` action succeeds. Counts are kept apart from the case queue, because the queue holds 200 cases and merging removes reports from it; a trend read from the queue would lose exactly the busy periods. A count that cannot be written is logged and never turns a saved report into an error.

The first time the card is read it also counts, once, the reports already in the queue (including merged reports) that were filed before counting started, so the chart does not start empty. "Counted since" shows when counting started while that date is inside the 90-day window.

Storage: one hash per UTC day, `arrakis:{report-trends}:day:<YYYY-MM-DD>` (fields `HH:<type>` -> count), expiring 92 days after its last write, plus the no-expiry `arrakis:{report-trends}:meta` hash (`since`, `seeded`). All three scripts (count, seed, read) use only `{report-trends}` keys, so they run on Redis Cluster. Code: `src/features/moderation/trends.ts` (browser-safe shaping), `server/trends-store.ts`, `components/report-trends.tsx`. A failed read only hides the card.

## Storage, concurrency and retention

Cases live in one bounded Redis hash at `arrakis:{moderation}:cases`, capped at 200 records and 64 KiB each (24 KiB before 2.1.1; raised so a case can hold its merged reports), with 90-day inactivity retention. Assignment/decision/closure use UUID compare-and-set and required lifecycle states. Concurrent decisions have one winner; stale revisions cannot overwrite newer evidence or decisions. No automatic mutation retries occur.

`GET/POST /api/v2/reports` provides session-owned intake/status. `GET /api/v2/moderation/cases` and `POST /api/v2/moderation/cases/[caseId]` require fresh moderator authorization, same-origin bounded JSON writes and 30 requests/account/minute. Responses are no-store and privileged errors do not include provider details.

Unit/API tests cover view privacy, fail-closed authorization and origin checks. Browser coverage exercises private intake, persistence, cross-member isolation, denied evidence loading, 390px layout and axe accessibility. Templates are covered by `tests/unit/moderation/templates.test.ts`, `tests/api/moderation-templates.test.ts` and `tests/integration/redis-case-templates.test.ts`. Merging is covered by `tests/unit/moderation/merge.test.ts` and, on real Redis, `tests/integration/redis-moderation.test.ts`, which also covers real standalone/Cluster assignment, concurrent decisions, closure, history, retention and derived evidence snapshots with a disposable target.

## Practice cases

The moderator cases page has made-up practice cases for new moderators. Choosing an answer shows the recommended call. Nothing is saved and no member is affected.

## Adding evidence

Under **Evidence and case history**, a moderator can add evidence (10 to 1,000 characters) to any case that is not closed. It is appended with the moderator name and date and recorded in the history. A case holds up to 4,000 characters.
