# Gingerbread Workshop · From first gumdrop to keepsake

Proposed Kidzone roadmap for [Gingerbread Workshop](../projects/gingerbread-workshop/README.md). Baseline `2e0e45f`. Each numbered slice should leave a playable static site.

**The promise** — A child can put a star above the door, see it on the house right away, fix a crooked candy, turn on the lights, step inside and keep a picture of what they made. The house should feel like theirs before they have to learn the whole tool tray.

**Implementation status, 2026-12-12:** `[x]` is implemented, `[~]` is partial, and `[ ]` remains to build. Status reflects the `gingerbread-catalog` branch; implementation work and browser/unit coverage may differ until the PR is merged.

## What to keep and what to change

Keep the warm paper and bakery styling, seven pieces, live SVG and Three.js views, raised candy, walkable room, keyboard controls and up to 20 named local copies. Keep the browser-only, no-account, no-network experience for ages six and up with help.

The checked-in [shelf image](../projects/gingerbread-workshop/screenshot.jpg) cuts off most of the house and hides the drawing surface below a large tool grid. Check the current layout live before redesigning. The first improvement should make the connection between the piece and the house obvious. More candy can wait.

## 1. Put the house and the active piece first

- [x] Start with the front wall, a selected colorful gumdrop, a visible door and the prompt “Put a gumdrop over the door.” Fresh loads now open directly on the Cottage front wall and gumdrop; the prompt clears after the first placed decoration. Other starters remain available through “New house.”
- [~] Keep the active piece, a framed whole house and a short row of common tools together. Undo, redo and the selected tool remain visible; the making UI and saved-copy layout are improved, but the candy tray is not yet split into a short row plus labeled expandable tray.
- [~] At phone width, use a compact live house view above the work surface with a large Explore view one tap away. Phone Chromium coverage exists, but the layout is two stacked sections rather than the compact house-first split and has not been checked on a real touch/Safari device.
- [x] Add seven illustrated piece selectors with accessible names and a clear selected state. The seven-panel selector exists; choosing a piece faces the matching wall or changes the roof/floor view. Camera movement is not mixed into a stroke.
- [~] Give the editor and house the same door and window guides. Matching panel shapes and fixed landmarks are present, but fixed-feature spoken/visual labels and the final painted-window safety treatment can be clearer.

**Try it** — At 390px and on desktop, place the first candy without hunting through tools. Find it on the house, switch to a roof panel, draw and come back. Repeat using only the keyboard. Record where a first-time player hesitates, without adding analytics.

## 2. Make a design independent of the page

- [x] Keep the existing panel units and gable bounds. `model.js` owns geometry, placement, mirroring and bounded interior movement; panel coordinates remain compatible.
- [x] Split single-house validation and version conversion from browser saves. `design.js`, `house-file.js`, and `saves.js` separate portable validation, file limits, and browser storage.
- [x] A design carries kit and format versions, seven panel lists and persistent decoration style. Stable tool IDs, colors, sizes, ordered points and layers are validated for portable files.
- [x] `app.js` connects controls to edits and reports status. `history.js` owns reversible per-piece edits and shared layer allocation.
- [x] `view.js` owns Three.js resources, camera, invalidation and PNG capture. DOM and save decisions stay outside rendering.
- [x] `saves.js` owns browser access, names, copy IDs, limits, cross-tab updates and errors. Browser copies remain separate from portable house files.
- [x] Preserve saved array and layer order, supply older-save defaults, and keep compatibility fixtures. Unit coverage includes Star Cottage and legacy-size/layer cases.

**Compatibility check** — Keep a representative v1 library fixture with a gable stroke, overlapping decorations and mixed sizes. Open it, edit and save a new copy, then reopen both. Preserve the original and the existing storage key. If the library format must change, validate the replacement before writing and retain a recovery path. A failed save must leave the active design usable.

## 3. Make mistakes cheap

- [ ] Add a Pick tool that edits existing artwork. Tapping or clicking a decoration selects the topmost decoration under the pointer, using the saved `layer` and panel array order as the hit-test order. A visible outline and status name identify the selected stamp or icing stroke. The tool can **Move**, **Resize**, **Duplicate**, or **Remove** one selected decoration or whole icing stroke; fine-grained erasing remains deferred. Dragging starts an uncommitted preview and commits one history edit on release; keyboard arrow keys nudge, `[` / `]` change size, Enter/Space confirms, Escape cancels, and touch gets visible Move / size / duplicate / remove controls. Starting or finishing a stroke, switching pieces, opening a house or changing tools cancels an unfinished move without writing a half-applied edit.
- [x] Keep undo and redo scoped to each piece. `history.js` reserves shared layer numbers, makes strokes, stamps and clear/replace operations single edits, and invalidates redo after a branch. Cancelled strokes leave no half-applied edit.
- [x] Add “Mirror to other roof.” It previews both roofs, asks before replacement, flips candy canes and icing, and records the mirrored edit for undo on the destination.
- [~] Keep in-progress work safe when opening a copy or starting over. Browser and file flows confirm replacement and failed saves leave the working house usable. The welcome/starter flow still needs the plan’s explicit Save a copy / Discard / Cancel wording and behavior.

**Try it** — Move an old gumdrop without disturbing newer icing, undo, redo, clear and restore. Switch panels between actions. Confirm the editor, house and reopened copy agree.

## 4. Give the house a finished look

- [~] Before adding effects, profile heavy icing and cache fixed surfaces. The cookie surfaces are baked once and decoration meshes are rebuilt separately, but the plan’s before/after device measurement and the final performance record are not complete.
- [x] Give exposed cookie edges visible thickness, add piped seams and soft contact shadows, and frame the house on a sugared base. Face mapping, roof lift and layered decorations are preserved.
- [~] Add Day and Cozy Night. Night mode, moonlight, painted-window glow and warm room lighting are implemented. Quilt/rug palettes and saving those choices with the house are not yet implemented.
- [~] Offer Blank, Peppermint Cottage and Starry Cabin. The three silhouettes now use these names and a decorator starter; quilt/rug palette choices remain a separate follow-up.
- [ ] Add a few optional decorating ideas such as “Make a path of stars.” No scoring or checklist; no particle effects are required.

**Try it** — Follow one sugar star from flat panel to assembled roof to lifted roof and back. Inspect both lighting modes inside and outside. Verify idle rendering stops, hidden tabs pause and reduced motion works. If 3D fails, keep the editor, saves and a flat preview usable.

## 5. Give the maker something to keep

1. [x] **Save picture** — PNG postcard preview and download are implemented. Capture leaves the player camera untouched, and flat SVG fallback is used when WebGL is unavailable. Interface text and browser save names are not included in the picture.
2. [x] **Save house file / Open house file** — Versioned JSON export/import is implemented with 1 MiB, 500-decoration and 30,000-point limits, strict known-field validation, unsupported-version rejection, preview, and confirmation before replacement.
3. [x] Keep named browser copies as the everyday option. Device-only saves, reload/safety copy guidance and 20-copy limits are implemented. Failed saves leave the active house usable; file export remains available when browser storage is blocked or full.

**Try it** — Move a house to a fresh browser using only the file. Compare all panels, lighting, room colors and layers. Try a broken file, cancel a replacement and simulate a full library. The current house must survive each case. Inspect the actual downloaded picture on a phone.

## Release and scope

- [~] Ship slices 1–3 first, then polish and keepsakes. Core slices and new house geometry are shipped, but the Pick tool and the exact first-action layout remain unfinished.
- [x] Run project unit tests and the repository checker for project changes. The expanded Gingerbread browser suite is split into bounded desktop and phone groups.
- [~] Play on desktop and phone with pointer, touch and keyboard. Chromium desktop/phone emulation is covered; Safari and a real touch device remain unverified.
- [~] Update project metadata, README and assets when capabilities change. Project metadata and index are updated; a fresh actual-decorated-house shelf image and final external-artifact review remain needed.
- [~] Ready when a maker can decorate, correct, explore and keep a house without hidden controls. Core round-trips work; first-run discoverability and the remaining Pick tool are the main release gaps.
