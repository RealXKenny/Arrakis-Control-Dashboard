# Administration

Day-two operations for a running dashboard.

| Guide                                       | Covers                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| [Administrators](administrators.md)         | Administrator role, step-up and two-step verification, the `/admin` tools              |
| [Staff backends](staff.md)                  | Owner, administrator and moderator tiers; `/mod`, `/admin` and `/owner` tools          |
| [Staff roles](staff-roles.md)               | Mapping the bot's six staff roles to the dashboard's three tiers                       |
| [Database viewer](database-viewer.md)       | Owner-only, read-only browser for the dashboard's Redis and the bot's PostgreSQL       |
| [Session management](session-management.md) | Revoking sessions, secret rotation effects                                             |
| [Backups and restore](backups.md)           | What to back up (Redis, the re-key backup, upstream system backups) and how to restore |
| [Maintenance](maintenance.md)               | Routine tasks, updates, key and secret rotation                                        |
| [Monitoring](monitoring.md)                 | What to watch and alert on                                                             |
| [Disaster recovery](disaster-recovery.md)   | Rebuilding after loss of Redis, the host or secrets                                    |

Owners: start with the [owner guide](owner-guide.md).
