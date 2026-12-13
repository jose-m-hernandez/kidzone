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

#### Direct first-action layout
- Fresh loads now open as a blank Cottage on the front wall with gumdrop selected and a door-positioned marker.
- Added “Put a gumdrop over the door.” as an inline status prompt that disappears after the first successful decoration.
- “New house” remains available for choosing Cottage, A-frame or Lodge.
- Desktop and phone first-action Playwright scenarios pass.

#### Starter-name recovery
- Restored `view.js` and `model.js` from the committed baseline after an accidental edit corruption.
- Reapplied only the Peppermint Cottage, Starry Cabin, and Blank starter names.
- Unit tests and repository checks pass after recovery.
- Direct desktop/phone startup and Starry Cabin Playwright scenarios pass.

#### Quilt, rug, and starter identities
- Added Quilt and Rug selectors with validated Vanilla, Berry, and Mint palettes.
- Browser saves and portable house JSON now include optional room style; older entries remain compatible.
- Renamed silhouettes to Peppermint Cottage, Starry Cabin, and Blank.
- 26 Gingerbread unit tests pass, the repository checker passes, and focused desktop/phone/Starry Cabin/quilt-rug browser tests pass.

#### Procedural cookie bump texture
- Added a shared 512px CanvasTexture bump map to baked cookie panel materials.
- Used deterministic raised and recessed crumbs with a subtle bump scale of 0.018.
- Kept the texture fully procedural and offline with no external asset download.
- Unit tests, repository checks, and live inside-view browser capture pass without console errors.

**Status:** In Progress — implementation verified; commit and push pending.
