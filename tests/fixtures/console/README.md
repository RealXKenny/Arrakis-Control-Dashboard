# Console reply examples

One example reply per Dune Console route the dashboard reads (#141). Tests in `tests/unit/console-replies/` run the real readers
against them through `consoleReplay()` in `tests/helpers/console-replies.ts`.

## File format

| Field    | Meaning                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------- |
| `route`  | Method and path template, `{id}` for every path parameter: `GET /api/players/{id}/bases`.          |
| `source` | `recorded` (captured with the recorder), `operator` (sent by the server operator) or `documented`. |
| `notes`  | Optional. Anything a reader depends on that the reply alone does not show.                         |
| `reply`  | The JSON body the Console answers with.                                                            |

`documented` examples were written from the Console API reference and the dashboard's readers. They prove that the readers agree
with that shape, not that the Console still sends it. Replace them with recordings when a server is available.

## Shared example world

The examples describe one small world so that readers which cross-check each other agree: character "Arrakis Demo" (actor 101,
controller 201) in guild 2 "Crimson Skies" with "Sietch Runner" (102/202), base 7001 "Stronghold One" with storage containers 7201
(open to the roster) and 7202 (owner locker, access 0), Sandbike 8001, picked-up base backup 12. Keep new examples consistent with it.

## Recording

```sh
DUNE_API_URL=... DUNE_API_KEY=... node scripts/maintenance/record-console-replies.mjs \
  --player <actor id> --controller <controller id> --base <base id> --vehicle <vehicle id> --guild <guild id> \
  --container <placeable id> --backup <backup id> [--only players-specs,bases-water] > recording.json
node scripts/maintenance/apply-console-recording.mjs < recording.json
```

Recording is two steps. `record-console-replies.mjs` talks to the Console and prints one JSON recording; it never writes a
file. `apply-console-recording.mjs` runs offline without the key, checks every entry again and writes them over the existing
examples, or writes nothing if any entry fails. Keep `recording.json` out of the repository and delete it after use.

Only GET routes are recorded and nothing is written to the server. The given ids become the example ids above, other ids and
names become stand-ins, credentials are redacted and lists are cut to ten entries. Review the diff before committing, then run
`npx vitest run tests/unit/console-replies`.

A reply is only recorded and written when it is a plain JSON tree within the limits in
`scripts/maintenance/console-reply-check.mjs`: no control characters or `__proto__`/`constructor`/`prototype` field names, at
most 24 levels deep, strings up to 20,000 characters and files up to 1 MiB. The apply step also requires a plain example file
name that already exists, the example's own route from `console-routes.mjs` and only the recorder's fields. `--out` must be
this folder or a folder inside it. `reply-check.test.ts` covers these checks.

## Adding a route

When a reader starts reading a new route, `coverage.test.ts` fails until the route has an example here. Add the file, extend a
test in `tests/unit/console-replies/` so the reader parses it, and for a path built from a variable segment add it to `DYNAMIC`
in `coverage.test.ts`.
For a GET route, also add its path to `RECORDABLE_ROUTES` in `scripts/maintenance/console-routes.mjs`: the recorder only
requests listed routes (it sends the Console key), and `recorder-routes.test.ts` fails until the list matches the examples.
