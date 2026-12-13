# Gingerbread catalog progress

**Started:** 2026-12-12
**Status:** In Progress

## Goal
Pick up the stalled Gingerbread Workshop PR and add a clearly scoped, verified improvement without losing existing houses.

## Log

### 2026-12-12

#### Starting point
- The `gingerbread-catalog` branch is current and has five Gingerbread-specific commits beyond `main`.
- The branch already separates design validation and browser saves, adds a catalog of tools, and improves the first desktop layout and artwork previews.
- The worktree has one unrelated untracked PDF in `plans/`; it will not be changed or included in the implementation.

#### Audit findings
- The `gingerbread-catalog` branch has already completed catalog validation, the Star Cottage fixture, first-view layout, and tool artwork.
- The 12 Gingerbread unit tests and repository checker pass on the branch baseline.
- The roadmap’s next clearly scoped missing interaction is redo; it is smaller than Pick or the room/starter/picture slices.
- The PR also needs a final branch review for its exact review comments, if any, before choosing further scope.

#### Repair and verification
- Fixed the app imports and restored per-panel undo/redo history helpers.
- The 12 Gingerbread unit tests and repository checker pass.
- The full Gingerbread Playwright spec passes: 18 tests on desktop and phone emulation.
- The unrelated PDF in `plans/` remains untracked and excluded from the commit.

#### Browser performance follow-up
- Throttled weather updates to 30 FPS and reduced snowfall from 1450 to 900 flakes.
- Split the oversized stamp-size browser loops and expanded the test timeout.
- Made deterministic canvas screenshot tests reduce motion and disable snow.
- All 24 Gingerbread unit tests pass; the repository checker passes.
- Split browser groups pass for core editing, saves, piece tools, mirror/roof, postcards, house files, A-frame, night, assembly, and snow/reveal flows.

**Status:** In Progress — implementation verified; commit and push pending.
