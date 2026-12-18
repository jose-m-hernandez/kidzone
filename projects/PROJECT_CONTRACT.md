# Kidzone Project Contract

Each publishable Kidzone project should be small, static by default, and clear
about kid safety before it appears on the landing page.

## Required Files

```text
projects/<project-slug>/
  index.html
  project.json
```

Projects may use a different entry file when `project.json` sets `entry`, but
the entry must stay inside the project folder.

## Required Metadata

`project.json` is the source of truth for the landing page and safety review:

```json
{
  "title": "Paper Plane Lab",
  "summary": "Build paper planes and test tiny flight changes.",
  "description": "A playful experiment about changing wings and watching what happens.",
  "date": "2026-05-23",
  "dateSource": "project metadata",
  "updatedAt": "2026-05-23T12:00:00Z",
  "updatedAtSource": "initial release",
  "entry": "index.html",
  "cta": "Start experimenting",
  "tags": ["science", "craft"],
  "order": 90,
  "ageRange": "7-11",
  "interaction": ["pointer", "touch", "keyboard"],
  "safety": {
    "privacy": "Local-only play with no accounts, chat, sharing, or saved data.",
    "adultHelp": "None required for ordinary play.",
    "notes": "No timer pressure, public posting, or open-ended communication."
  },
  "runtime": {
    "type": "static",
    "requiresServer": false,
    "networkAccess": "none",
    "storesData": false,
    "externalDependencies": []
  }
}
```

The shelf shows **Created** using `date`, the original creation date. Preserve
that date and its `dateSource` when updating a project, including projects that
predate this repository. Do not substitute a migration or screenshot date.

The shelf sorts **most recently updated first by `updatedAt`**, an ISO timestamp
with a timezone. Bump it when shipping changes to a project's playable content,
controls, artwork or behavior, and briefly explain the source in `updatedAtSource`.
Gallery-only previews, documentation and metadata housekeeping do not count as
a new playable update. The initial timestamps were seeded from the latest
project-content commits, excluding those housekeeping files. They describe
repository content updates, not original authorship or deployment times.
Older metadata without `updatedAt` falls back to `date`; `order` then title break
ties. Run `node scripts/update-project-index.mjs` and then
`node scripts/update-social-meta.mjs` after metadata updates.

Set `"shelf": false` to keep a
project published and in `projects/index.json` but off the shelf (the
`make-a-game` starter uses this; the hero links to it instead). New projects
from `new-project.mjs` start this way. A project on the shelf may not say
"TBD" in `ageRange` or any `safety` field; the index script refuses it.

`date` is a calendar date (`YYYY-MM-DD`). A project whose `networkAccess` is
`declared-external-dependency` lists at least one `externalDependencies` entry.

## Safety Defaults

- Prefer active creation, experiments, puzzles, and making things.
- Avoid accounts, public sharing, chat, leaderboards, streak pressure, and
  surveillance unless the project has an explicit safety design.
- Declare camera, microphone, uploads, downloads, storage, external scripts, and
  optional servers in metadata before shipping. `check.mjs` fails when code
  uses the camera (`camera`), asks for audio input (`microphone`), opens a file
  picker (`file-upload`) or browser storage (`runtime.storesData`), or names an
  outside URL, protocol-relative ones included, that isn't declared.
- Keep project links and assets relative so GitHub Pages works under a repository
  path such as `/kidzone/`.

## Runtime Defaults

The default runtime is static HTML, CSS, and JavaScript served from the repository
root. External scripts and per-project servers should be rare and declared in
`runtime` with a reason.

## Interaction And Behavior Contract

- Only list an input in `interaction` if you tried it and it works.
- Motion uses elapsed time or a fixed step, pauses when the tab is hidden, and
  respects reduced motion.
- Put the important status and instructions in the DOM, not only on the canvas.
- Add a regression test when you fix a bug a kid would notice, such as a crash,
  a game that can't be won, or broken controls.

## Verification And Assets

Before publishing, play it on desktop and at phone width, try each declared
input, and check the console is clean. Camera, microphone, or other permission
flows must start from an explicit user action and handle denial. Mention
untested devices in the PR.

Document asset authorship or source and license in the project README (or an
adjacent credits file). Remove unused assets or state why they are retained.
