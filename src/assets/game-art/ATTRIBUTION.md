# Game Art Attribution

These pictures were imported from RedBlink's dune-awakening-selfhost-docker Console
(MIT, revision fb77b8c, `console/web/public/images/{vehicles,research,placeables,specialization,landsraad}`):

- `vehicles/`: the rendered icon of each vehicle's assembly group (8 files).
- `research/`: pictures of the Research screen's Water Discipline tab entries that are not items (14 files).
- `placeables/`: base container icons (35 files).
- `specialization/`: the five specialization track icons.
- `houses/` and `decrees/`: the 25 Landsraad house symbols and 15 decree pictures (`landsraad/houses`, `landsraad/decrees` upstream).

They are game textures extracted from the Dune: Awakening client and scaled down for list use.
Dune: Awakening artwork belongs to its respective rights holders, including Funcom; this file does
not relicense it. Which texture belongs to which key is in `src/features/game-art/pictures.json`,
generated from the Console's `console/web/src/lib/gamePictures/*.json` and research picture lists.
See the repository [NOTICE](../../../NOTICE.md) for the project disclaimer.
