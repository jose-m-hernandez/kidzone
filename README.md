# Kidzone

[![Checks](https://github.com/jose-m-hernandez/kidzone/actions/workflows/checks.yml/badge.svg)](https://github.com/jose-m-hernandez/kidzone/actions/workflows/checks.yml)

**Fifteen small browser games and creative tools, made by kids with a parent and an AI coding agent, with safety rules the build checks on every push.**

**Play them now: https://jose-m-hernandez.github.io/kidzone/**

![A gingerbread house with candy-striped turrets, a purple icing roof and a stepping-stone path, standing in a snowy field of pine trees](projects/gingerbread-workshop/screenshot.jpg)

*[Gingerbread Workshop](https://jose-m-hernandez.github.io/kidzone/projects/gingerbread-workshop/): paint seven flat panels with icing and candy, then look around the house you built in 3D (three.js). Keep it as a file or a postcard. The same files also run as a Claude artifact.*

A kid brings the idea. An agent drafts the game. The kid and a parent play it,
talk about what should change, and refine it one small pull request at a time.
Every project is plain HTML, CSS and JavaScript that runs from GitHub Pages
with no build step, no accounts and no tracking.

Built by Jose Miguel Hernandez ([jose.io](https://jose.io)) with dezi-bot and a
crew of young game designers.

## See it working

| | | |
|:-:|:-:|:-:|
| [![Dad's Dodge Dance](projects/dads-dodge-dance/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/dads-dodge-dance/) | [![Splat Lab](projects/splat-lab/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/splat-lab/) | [![Cheese World](projects/cheeseworld/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/cheeseworld/) |
| **[Dad's Dodge Dance](https://jose-m-hernandez.github.io/kidzone/projects/dads-dodge-dance/)**<br>Toss soft water balloons while Dad dances across the backyard. Dad is in on the joke and cheers for gentle tosses. | **[Splat Lab](https://jose-m-hernandez.github.io/kidzone/projects/splat-lab/)**<br>Drop fruit from different heights and see what splats. Physics by cannon-es, and every result is written out in words, not only drawn. | **[Cheese World](https://jose-m-hernandez.github.io/kidzone/projects/cheeseworld/)**<br>A platformer with a built-in level editor. Player-made levels stay in this browser. |
| [![Photo by Numbers](projects/photo-by-numbers/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/photo-by-numbers/) | [![Haunted Maze Walk](projects/haunted-maze/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/haunted-maze/) | [![Color Mixer Lab](projects/color-mixer-lab/screenshot.jpg)](https://jose-m-hernandez.github.io/kidzone/projects/color-mixer-lab/) |
| **[Photo by Numbers](https://jose-m-hernandez.github.io/kidzone/projects/photo-by-numbers/)**<br>Turn a photo into a coloring page. Canny, Sobel and Laplacian edge detection, written from scratch in plain JavaScript. | **[Haunted Maze Walk](https://jose-m-hernandez.github.io/kidzone/projects/haunted-maze/)**<br>Ten gently spooky maze levels for pointer, touch or keyboard, with the game's status in text as well as on screen. | **[Color Mixer Lab](https://jose-m-hernandez.github.io/kidzone/projects/color-mixer-lab/)**<br>Mix paint to match five mystery colors. The mixing math is a pure module with its own tests. |

The [live shelf](https://jose-m-hernandez.github.io/kidzone/) has all of them,
newest first, each with its age range and badges for its inputs, camera, network
use and saved data. These pictures are
screenshots of the games with made-up content, and
`node ./scripts/capture-screenshots.mjs <slug>` retakes any of them.

## How it's built

![A kid brings an idea, the new-game skill asks questions, and a parent reviews the plan. Riskier ideas pause for approval. The agent drafts the game, then the kid and parent play and refine it. A small pull request goes through automated checks for undeclared URLs, camera use, file upload, and browser storage. The game goes live on GitHub Pages.](docs/images/production-flow.svg)

What keeps a fast, agent-driven loop safe for kids:

- **A contract for every project.** Each game has a `project.json` that states
  its age range, inputs, privacy, storage, network use and outside libraries
  ([the contract](./projects/PROJECT_CONTRACT.md)). The home page is generated
  from these files, so the badges a parent sees come from the same source the
  checks read.
- **A safety gate in CI.** [`scripts/check.mjs`](./scripts/check.mjs) reads
  every project's code and fails the build when it finds an outside URL, camera,
  microphone, file picker or browser storage that `project.json` doesn't
  declare. A project whose safety notes still say "TBD" can't go on the shelf.
- **Tests that play the games.** More than 200 logic tests run in CI on Node's
  built-in runner, including solvers that prove every Old Rules level can be
  escaped and that no grandparent freezes on patrol. Fourteen Playwright spec
  files cover twelve of the games in a real browser.
- **House rules for agents.** [`AGENTS.md`](./AGENTS.md) and two repo-local
  skills ([new game](./skills/kidzone-new-game/SKILL.md),
  [changing a game](./skills/kidzone-game-iteration/SKILL.md)) have any coding
  agent ask what a game must never do before it builds, and stop for a parent's
  approval on riskier ideas.

How the pieces fit together is in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Run it locally

You need Node.js 22 or later. There's nothing to install just to play.

```sh
node ./server.mjs            # then open http://127.0.0.1:4173
PORT=4174 node ./server.mjs  # if 4173 is busy
```

The preview server answers the way GitHub Pages does, so a game that works here
works there too.

## Run the checks and tests

```sh
node ./scripts/check.mjs   # safety and metadata checks, no install needed
npm install                # three.js and cannon-es, used by a few logic tests
npm test                   # every logic test (node --test)
```

CI runs both on every push and pull request
([checks.yml](./.github/workflows/checks.yml)).

Browser tests need Chromium once (about 90 MB). Run them one game at a time:

```sh
npm run snapshots:install
npx playwright test tests/brush-max.spec.mjs --global-timeout=280000
```

`npm run snapshots` runs every spec and takes several minutes. Playwright starts
its own preview server on port 4173, or reuses one already running there.

## Make a new game

```sh
node ./scripts/new-project.mjs sky-catcher "Sky Catcher"
```

This copies [`projects/_template`](./projects/_template/) to
`projects/sky-catcher/` and lists it in `projects/index.json`, kept off the
shelf until its age range and safety notes are filled in. When they are, remove
`"shelf": false` and run `node ./scripts/update-project-index.mjs`.

The full walk-through, from fork to pull request, is in
[CONTRIBUTING.md](./CONTRIBUTING.md).

## For kids and the grown-ups helping them

Good first changes: a new color, a new level, a different rule, a button that
says something funnier. Keep it kind, clear and fun to explore.

Please don't add personal information, photos of people, addresses, school
names, private API keys, or anything that lets players talk to strangers.

## What Kidzone does not do

- **No accounts, chat, comments or public sharing.** No project sends data to a
  server of its own, and there are no analytics.
- **No backend.** Every project is static (`runtime.type` in `project.json`).
  `server.mjs` only serves files on your own computer.
- **Little saved data, and only in this browser.** Two projects save anything.
  Cheese World keeps the level shapes a player builds (`localStorage`,
  `cheeseworld.levels.v1`). Gingerbread Workshop keeps saved houses and the
  sound setting. Every other project has `runtime.storesData` set to `false`.
- **No hidden network use.** Splat Lab and World of Poo load a library from a
  public CDN, and their `runtime.externalDependencies` say so. When Gingerbread
  Workshop runs as a Claude artifact, it sends a typed house description to
  Claude, and only when the player presses **Build it**.
- **No microphone.** Camera and file upload appear only in projects that list
  them under `interaction`: Photo by Numbers, and file upload in Gingerbread
  Workshop.

## Repository map

```text
index.html, landing.js, styles.css   the home page; reads projects/index.json
projects/<slug>/                     one self-contained game per folder
  project.json                       its contract: age, inputs, privacy, runtime
projects/index.json                  generated from every project.json
projects/_template/                  what new-project.mjs copies
scripts/                             check, index, scaffold and screenshot tools
tests/                               logic tests (*.test.mjs) and Playwright specs (*.spec.mjs)
server.mjs                           local preview server that behaves like Pages
skills/                              agent skills for new games and changes
docs/                                architecture, patterns, decisions, known bugs
plans/                               working plans for the bigger projects
```

## More

- [Contributing](./CONTRIBUTING.md)
- [Project contract](./projects/PROJECT_CONTRACT.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Patterns that worked](./docs/PATTERNS.md)
- [Known bugs and next steps](./docs/NEXT.md)

## License

Kidzone is open source under the [MIT License](./LICENSE).
