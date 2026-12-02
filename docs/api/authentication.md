# API: authentication

## Sign-in routes

| Route                            | What it does                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/auth/signin/discord`   | Redirects (303) to Discord with `state` and a PKCE S256 challenge; sets the 10-minute `arrakis_oauth` cookie. `?next=` takes same-site paths only |
| `GET /api/auth/callback/discord` | Discord's redirect URI. Signs in only when `state` matches the cookie; then 303 to `/post-login?next=`, otherwise to `/login?error=<code>`        |
| `POST /api/auth/signout`         | Same-origin only (403 otherwise); deletes this browser's session and clears the cookie. Returns `{ "ok": true }`                                  |

- The Discord callback URL is `<APP_URL>/api/auth/callback/discord` ([Discord OAuth](../configuration/discord-oauth.md)).
- Error codes on `/login?error=`: `expired` (state missing, mismatched or older than 10 minutes), `cancelled`, `denied`,
  `role`, `guild`, `unavailable`.
- Password sign-in is a server action on `/login` (`email`, `password`; password at most 128 characters), rate limited
  ([rate limits](rate-limits.md)).
- All three routes share a per-address limit of 120 requests a minute.

## `GET /api/session`

Reports whether the cookie maps to a live server-side session.

|      |                                                                        |
| ---- | ---------------------------------------------------------------------- |
| Auth | Session cookie                                                         |
| 200  | `{ "ok": true, "cacheScope": "<opaque>", "expiresAt": 1799999999999 }` |
| 401  | `{ "error": "Unauthorized" }` and the stale cookie is cleared          |

`cacheScope` is a derived value the UI uses to keep per-user caches apart; it is not the session ID.

## `POST /api/v2/auth/password`

Finish Discord signup by attaching a password to the Discord-verified email on the session.

|        |                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth   | Session cookie; same-origin                                                                                                                            |
| Limit  | 6 per 15 minutes per member; body ≤ 2048 bytes                                                                                                         |
| Body   | `{ "password": "…", "confirmPassword": "…" }` (12 to 128 characters, must match)                                                                       |
| 200    | `{ "ok": true }`                                                                                                                                       |
| Errors | 401 `UNAUTHORIZED`; 403 `INVALID_ORIGIN`; 409 `NO_VERIFIED_EMAIL`, `PASSWORD_EXISTS`; 413 `BODY_TOO_LARGE`; 422 `INVALID_PASSWORD`; 429 `RATE_LIMITED` |

The email always comes from the session, never from the body. Audit: `auth.password_set`.

## Revocation
