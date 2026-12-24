# Kidzone architecture

Kidzone is a static site: a home page plus one folder per game, published to
GitHub Pages straight from `main` with no build step. A small set of Node
scripts keeps the games' metadata honest, and CI refuses a push that breaks
it.

## The pieces

```text
projects/<slug>/project.json ──► scripts/update-project-index.mjs ──► projects/index.json ──► landing.js (home page cards)
          │                                                                  ▲
          └──────────────► scripts/check.mjs (CI) ─── also reads each project's code ┘ and refuses a stale index
```

| Piece | What it does | Where |
|---|---|---|
| Game | Self-contained HTML, CSS and JavaScript in one folder. Links stay relative, so the site works under `/kidzone/` on Pages and at `/` locally. | `projects/<slug>/` |
| Contract | Each game's title, age range, inputs, privacy, storage, network use and outside libraries. | `projects/<slug>/project.json`, rules in [PROJECT_CONTRACT.md](../projects/PROJECT_CONTRACT.md) |
| Index | One generated file listing every game, sorted newest update first. Validates each contract as it builds. | `scripts/update-project-index.mjs` writes `projects/index.json` |
| Home page | Fetches the index and draws a card per game with safety badges. Projects with `"shelf": false` are published but not shown. | `index.html`, `landing.js`, `styles.css` |
| Safety gate | Syntax-checks every script, refuses a stale index, and scans each game's code for outside URLs, camera, microphone, file pickers and browser storage that its contract doesn't declare. Every game needs a screenshot. | `scripts/check.mjs` |
| Scaffold | Copies `projects/_template` to a new folder with a placeholder contract, off the shelf until its safety notes are written. | `scripts/new-project.mjs` |
| Screenshots | Opens each game in Chromium and saves a 960×600 `screenshot.jpg` for its card. | `scripts/capture-screenshots.mjs` |
| Preview server | Serves the repository like GitHub Pages: folder URLs redirect to a trailing slash, and `.git`, `.github` and `node_modules` are not served. | `server.mjs` |

## Tests

- **Logic tests** (`*.test.mjs`, Node's built-in runner) cover pure game rules,
  level solvability, the scripts and the preview server. They live in `tests/`
  or inside a project folder, next to the code they test. CI runs them all with
  `node --test` after `npm ci`; a few import three.js or cannon-es from
  devDependencies.
- **Browser tests** (`tests/*.spec.mjs`, Playwright) cover twelve of the games
  in Chromium, through fourteen spec files. `project-snapshots.spec.mjs` only
  photographs each published page. They need a one-time browser download and
  are run by hand, one spec at a time; CI does not run them.

To test a game's logic without a browser, keep it in a module that doesn't
touch the DOM, as Color Mixer Lab (`logic.js`), Splat Lab (`rules.js`,
`sim.js`) and Old Rules (`old-rules-core.js`) do.

## CI and publishing

- `.github/workflows/checks.yml` runs `check.mjs` and the logic tests on every
  push and pull request.
- `.github/workflows/pages.yml` runs `check.mjs` again and publishes the whole
  repository to GitHub Pages on every push to `main`.

## Decisions worth knowing

- **No build step.** A kid should be able to open a file, change a number and
  reload. Shared code is added only once more than one game needs it.
- **Outside libraries are declared, not bundled, with one exception.** Splat Lab
  and World of Poo load from a CDN and list each URL in
  `runtime.externalDependencies`; the safety gate fails on any URL that isn't
  listed. Gingerbread Workshop is the exception: it ships a copy of Three.js
  0.186.0 in its `vendor/` folder, with its licence beside it, and loads nothing
  over the network. See
  [the cannon-es decision](./decisions/2026-09-12-melon-smash-lab-uses-cannon-es.md).
- **Saved data stays in the browser.** See
  [Cheese World's localStorage decision](./decisions/2026-11-21-cheeseworld-saves-level-shapes-in-localstorage.md).
- **Gingerbread Workshop also runs as a Claude artifact** from the same files.
  `host.js` is the only file that reads the Claude host API (`window.claude`); see the
  [workshop README](../projects/gingerbread-workshop/README.md).

## What the safety gate can't see

`check.mjs` reads source text, so it catches the common ways to reach the
network, the camera, the microphone, files and storage, not every way. A URL
built from pieces at run time, or a library that does these things itself,
gets past it. A person still reviews each pull request with the contract in
hand.
