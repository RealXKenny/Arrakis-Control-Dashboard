# Owner guide

Running a community day to day. It says what to look at and how often, and links to the guide for each task.

## Every day

- Open the Bot page: the bot should show as online.
- Read new alerts ([monitoring](monitoring.md)).
- Look at open tickets and moderation cases with your staff.

## Every week

- Check that backups ran ([backups](backups.md)).
- Review sign-in and admin warnings and dependency updates ([maintenance](maintenance.md)).
- Ask staff what members struggle with. Teach the chatbot the answers to repeated questions.

## Every few months

- Rotate secrets that several people have seen ([maintenance](maintenance.md#rotating-secrets)).
- Practise a restore ([disaster recovery](disaster-recovery.md)).
- Remove staff roles people no longer need ([staff roles](staff-roles.md)).

## Updating

Read the release notes, back up, then update one application at a time ([updating](../installation/updating.md)).
Releases list whether the bot and the dashboard need each other's new version. If something is wrong, follow
[rollback](../deployment/rollback.md).

## Announcing things

- On the site: the announcement banner in the administrator pages shows a message on every page, which is enough to
  announce planned maintenance.
- In Discord: write or schedule an announcement on the Bot page.

## When something breaks

Start with [troubleshooting](../troubleshooting/README.md). For a suspected leak of a secret or an account, follow
[incident response](../security/README.md) and rotate the affected secret first.
