# Mini-Project Template

`node ./scripts/new-project.mjs` copies this folder to
`projects/<project-slug>/`, sets the page title and heading, writes a starter
`project.json`, and refreshes the project index:

```sh
node ./scripts/new-project.mjs light-race "Light Race"
```

The new project starts off the shelf (`"shelf": false`) with "TBD" in its age
range and safety notes. Fill those in following
[the project contract](../PROJECT_CONTRACT.md), then remove the `shelf` line.

The links in this starter stay relative so the copied project runs on GitHub
Pages even when Kidzone is published below a repository path.

The quality bar is in [AGENTS.md](../../AGENTS.md#game-quality): motion that
uses elapsed time and pauses when hidden, status in the DOM, one owner for
timers and listeners, and a test for any bug a kid would notice. List where
your assets came from and their licence in the project README.
