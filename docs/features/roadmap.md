# Roadmap

`/roadmap` is a public page (no sign-in) that shows planned, in-development, testing and released work for the dashboard and the bot. It is listed under **Community → News & status**.

## The roadmap file

The roadmap is kept in `src/features/roadmap/roadmap.json` and ships with each dashboard release. To change it, edit the file: each entry has a `project` (`bot` or `dashboard`), a `number` that must stay the same so votes and follows keep working, a `title`, a `status` (`planned`, `in-progress`, `testing` or `released`), and optionally a `summary`, `target` month (`2027-03`), `priority` and `version`. Numbers are unique within a project. Entries from the file carry no link. A test fails if the file is not valid.

## GitHub issues, when the file is empty

While the file has no entries, the roadmap is instead built from GitHub issues in the repositories named by `ROADMAP_REPOSITORIES` (default: both Arrakis Control repositories). Nothing is maintained twice.

An issue appears only when **all** of these hold:

- it carries the approval label (`ROADMAP_LABEL`, default `roadmap`) — only maintainers can apply labels, so this is the explicit approval step;
- it is an issue, not a pull request;
- none of its labels mention security, vulnerability, private, internal, confidential or embargo;
- it is open, or it was closed as completed (closed as "not planned" or duplicate removes it).

| GitHub field                                                                          | Roadmap meaning                                                                                                         |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `status: planned`, `status: in progress`, `status: testing`, `status: released` label | Status of an open issue (Planned without one). An issue closed as completed is always Released, whatever its label says |
| `area: dashboard`, `area: bot`, `area: integrations`, `area: infrastructure` label    | Category. Without a label the repository decides (Dashboard or Bot)                                                     |
| Any `area: …` label (such as `area: community`)                                       | Area, shown as a tag and offered in the Area filter                                                                     |
| `target: january 2027` (or `target: jan 2027`, `target: 2027-01`) label               | Planned month, shown on the card; the page filters and sorts by it                                                      |
| Milestone named like `2.1.0` or `v2.1.0`                                              | Confirmed target version                                                                                                |
| Milestone due date                                                                    | Shown only when a maintainer set one                                                                                    |
| `## Roadmap summary` section in the issue body, else the first paragraph              | Plain-text summary (HTML, images, code blocks and comments are removed)                                                 |

Do not put security reports on the roadmap; use the private process in `SECURITY.md`.

## Page layout

The page groups entries by the quarter of their target month (a `target: december 2026` entry lands in Q4 2026, before
Q1 2027), then **Not scheduled yet** for open entries without a month, then **Released** for released entries without a
month. Released entries that have a month stay in their quarter and count towards its progress bar (released share).

- Quarter tiles at the top pick one section; inside a quarter the entries are grouped by month and the **Target month**
  filter narrows to one month.
- Each section is collapsible and shows its first 8 entries on the overview (40 inside one quarter) with **Show more**.
- **List** (compact rows, default) or **Cards**; sort by plan order (status, month, priority), most votes or last update.
- Filters: search, status (quick buttons with counts), app (category), area, priority, type and target month. The view is
  kept in the page link (`?quarter=2027-Q2&app=bot&status=planned&view=cards&sort=votes`); since the address bar shows
  only `/`, **Copy link to this view** copies the full link.

## Caching and outages

One shared reading per `ROADMAP_REFRESH_SECONDS` (default 20 minutes) serves every visitor. Up to 500 approved issues per repository are read (five GitHub pages). Refreshes send `If-None-Match`, so an unchanged repository costs a 304 that does not count against GitHub's rate limit. The last good reading is kept for 30 days, so a GitHub outage or rate limit leaves the page on its cached copy with a "Cached copy" badge. Visitors never trigger their own GitHub request.

`ROADMAP_GITHUB_TOKEN` is optional. Without it the dashboard uses GitHub's anonymous limit (60 requests per hour per IP), which is plenty at the default interval. If you set one, use a fine-grained token with read-only access to public repositories and no other permissions; it is server-only and never logged.

## Votes

Signed-in members can vote for entries that are not released yet (one vote per account per entry, up to 100 entries, click
again to remove it). Everyone sees the counts; nobody sees who voted. Votes live in Redis under the `{roadmap-votes}` hash tag:
a counts hash, one voter set per entry and one entry set per member, all changed together by one script so counts stay exact on
Cluster too. Members are stored only as a salted SHA-256 of their account ID. A vote is accepted only for an entry on the current
cached roadmap, so voting never makes a GitHub request. `GET /api/v2/roadmap/votes` is public (counts, plus your own votes when
signed in) and uses the shared read budget; `POST` with `{entry, vote}` needs a session, same origin and allows 30 votes per
minute. Votes on an entry stay if it is later released. Following an entry for inbox notifications is not built yet.

## Follow

Signed-in members can **Follow** an entry that is not released yet (up to 100). When a followed entry's status changes,
for example to Testing or Released, the member gets an inbox alert in the Roadmap category (and a Web Push
notification when they turned push on). Changes are noticed by comparing the status at the time of following with the
roadmap reading the shared cache already holds, so following never makes a GitHub request; the alert stays until it is
dismissed or the member stops following. Follows are a small per-member hash under the `{roadmap-votes}` tag, keyed by
a salted SHA-256 of the account ID, kept for 400 days after the last change. `GET /api/v2/roadmap/follows` lists your
follows; `POST` with `{entry, follow}` needs a session and same origin (30 changes per minute).

## Adding an entry

1. Open (or pick) an issue that describes confirmed work.
2. Add the `roadmap` label, one `status: …` label and, if useful, one `area: …` label.
3. For a quarter plan, add one `target: <month> <year>` label. It is a plan, not a promise: the card shows the month, and the **Target month** filter picks a single month or a whole quarter (such as Q1 2027).
4. Assign a version milestone only when the target release is confirmed.

The page picks the change up at the next refresh.
