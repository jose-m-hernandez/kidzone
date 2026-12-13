# Gingerbread Workshop · From first gumdrop to keepsake

[Workshop guide](../projects/gingerbread-workshop/README.md) · [House format](gingerbread-house-format.md) · [Browser scenarios](../tests/gingerbread-workshop.spec.mjs)

This Kidzone roadmap tracks `gingerbread-catalog` through `a9c9737`. Implemented means present on the branch. Release checks are tracked separately.

**Next recommendation — let a child fix one candy.** If the first gumdrop lands beside the door, the maker should be able to move it after adding icing, without undoing the icing. That same selection behavior will support editing from the 3D view later.

## What works today

- **Start making.** A fresh visit opens Peppermint Cottage with a gumdrop selected. **New house** offers Peppermint Cottage, Starry Cabin and Maple Lodge, each blank or decorated. Choosing a model starts a new build. There is no shape switch during editing.
- **Decorate.** The flat piece and 3D house sit side by side on desktop. A dropdown selects one of seven pieces and faces the camera toward it. Each kit has its own wall, gable and roof proportions. Fixed artwork disables the color palette. Undo and redo operate by piece.
- **Mirror.** Starry Cabin starts with independent mirroring enabled for the side walls and roof. Linked placements undo together. A separate roof-copy action previews replacement before committing it.
- **Explore.** Turn the house, lift the roof or step inside. See through wall windows, light the room at night and change quilt and rug colors while the room is visible.
- **Choose a setting.** Snowy Woods has optional falling snow, a cookie path and a smoking chimney. Peppermint Beach has palms and striped umbrellas. Candy Meadow has flowers and lollipops. Changing the scene preserves the house. Returning to the woods restores the snow preference.
- **Enjoy the reveal.** Seven pieces float into place in overlapping flights. Each landing kicks up powdered sugar. Candy grows into view and icing traces its saved path from one rounded end to the other. The completed composition holds indefinitely with weather frozen. Skip and reduced motion land on the same frame. **Take a picture** opens the editable postcard. **Back to decorating** restores the previous view without requiring a download. Without WebGL, the postcard uses the selected flat piece.

### What each keepsake carries

| Choice | What the maker gets | What stays out |
| --- | --- | --- |
| Download PNG | A 1600 × 1200 postcard with the chosen greeting and captured scene | Editor controls, save name and editable data |
| HTML5 viewer ZIP | An offline 3D viewer with the house, room colors, scenery, lighting, snow preference and viewing controls | Editor, library, greeting and separate JSON file |
| Save house file | One editable JSON house with kit, decorations, layers and room colors | Scenery, lighting, camera, greeting, history and library metadata |
| Save a copy | One named, editable browser copy, up to 20 per library | Other devices and automatic publishing |

The viewer embeds the design it renders. View-only describes its controls, not protection against copying. The editable file is the route back into the workshop.

## Ten workshop suggestions

Checked items are implemented on the branch. The detailed sections below separate follow-up ideas from the original work.

- [ ] **1. Fix one decoration.** Select, move or remove a candy or icing stroke without undoing later work.
- [x] **2. Pick a piece in 3D.** Tap a visible surface or its candy to open the corresponding flat piece. Drag to turn.
- [ ] **3. Decorate directly in 3D.** Start with a single stamp and reuse the flat editor’s placement rules.
- [x] **4. Make phone editing and recovery easier.** Keep a compact live preview above the table and offer Save a copy, Discard or Cancel before switching houses. Offer a direct file download.
- [ ] **5. Share a postcard from a phone.** Review adult help and privacy before offering native PNG sharing.
- [ ] **6. Give Maple Lodge a distinct shape.** Test its silhouette beside the cottage at thumbnail size.
- [ ] **7. Open the front door.** Let a child enter the room through the door and move a prop.
- [ ] **8. Decorate the yard.** Try placing a short candy path in each setting.
- [x] **9. Dust the landings with powdered sugar.** Each puff clears before the camera frame. Icing now draws from end to end.
- [ ] **10. Offer optional creative prompts.** Suggest a project such as a path of stars and let the maker ignore it.

## Recommended build order

Each slice should leave a playable static project. The first three address the most common editing and recovery problems. Later ideas can ship independently.

### 1. Pick and correct one decoration

- [ ] Start in the flat editor. Pick the topmost visible stamp or entire icing stroke under a tap. Match the actual paint order, including legacy decorations with missing or tied layers. Show an outline and announce the selected item and piece.
- [ ] Ship **Move** and **Remove** first. Preview a drag without changing the saved design. Commit once on release. Escape, pointer cancellation, a tool change or a panel switch cancels an unfinished move. Keep all points on the cookie, including near sloping gable edges.
- [ ] Offer keyboard nudging, Enter or Space to confirm and visible touch controls. Keep selection separate from placement so tapping a candy never adds a second candy by accident.
- [ ] Decide how later edits to a mirrored pair behave. Proposed default for existing files is to edit only the selected item. Never guess its partner from coordinates. Keep undo of the original paired placement safe.
- [ ] Follow with **Resize** and **Duplicate**, including size shortcuts and a fresh layer for the duplicate. Defer rotation until flat artwork, 3D geometry, window cutouts, mirroring and file compatibility can agree.

**Try it** — Put a gumdrop under a line of icing, grab its exposed edge and move it. Undo, redo, clear and restore. Repeat on a steep cabin gable. Reopen the JSON and compare the drawing, house and postcard.

### 2. Select a piece from the house

- [x] A tap on a visible wall or roof selects its flat panel. A drag still turns the house. Let a tap on candy resolve to its parent panel. Ignore scenery, furniture and hidden roof pieces.
- [ ] Keep the dropdown and keyboard path. Add illustrated piece choices if they help children distinguish left from right. Highlight the active face and explain how to reach the floor.
- [ ] Once selection is reliable, prototype direct 3D stamping. Convert the hit to the same saved coordinates as the flat editor. Reuse the same bounds, history and mirror rules. Leave freehand 3D icing for a separate decision.

**Try it** — Tap a decorated roof, rotate past a palm tree, lift the roof and choose the floor. No camera drag should place candy. A stamp placed from either surface should appear at the same point on the other.

### 3. Protect work and simplify the phone layout

- [x] Use one **Save a copy / Discard / Cancel** decision before replacing unsaved work from New house, a browser copy or a file. A failed or blocked save keeps the current house open. Make the editable file reachable without replaying the reveal as a recovery option.
- [x] At 390 px, test a compact live house above the drawing with a one-tap expanded view. Keep the active tool, undo and redo close to the drawing.
- [ ] Try a short row of favorites with a labeled tray for the rest.
- [ ] Check whether children can find New house, distinguish fixed windows from placed frosting windows, and revisit the room controls. Keep the direct gumdrop start. Observe without adding analytics.

### 4. Make the keepsake easier to share

- [ ] Consider **Share postcard** for supported phones after the child-safety and adult-help review. Check file support for the actual PNG with `navigator.canShare`. Only a deliberate tap should open the native share sheet. Let the device owner choose the recipient.
- [ ] Keep Download PNG available. Canceling or failing to share must leave the greeting and postcard intact. Do not send a house file, library, link or save name. Update the privacy declaration before enabling sharing.
- [ ] Test the downloaded viewer after extraction without a network connection on desktop and mobile. Include plain-language opening instructions and a useful WebGL fallback.

### 5. Explore visual improvements after editing

- [ ] Give Maple Lodge a more distinctive silhouette. Compare a wide chalet with a turreted cookie castle. Preserve existing `lodge-7` houses if the new geometry needs different pieces.
- [ ] Try a door-opening entrance, a few movable interior props or a small yard decorating area. Start with one reversible interaction and check that it works in all three settings.
- [x] Use seeded cookie texture, rounded piping, progressive icing strokes and a half-second puff of powdered sugar on landing. Keep reduced motion immediate and the final camera frame still.
- [ ] Evaluate subtle landing shadows in all three settings.
- [ ] Offer optional prompts such as “Make a path of stars” without scores or completion pressure.

**Parked** — Christmas lights, fine-grained icing erasure and additional scenery packs. The current work does not include public galleries, accounts or automatic sharing.

## Engineering boundaries

- Keep the project self-contained, static and usable below a GitHub Pages repository path. ZIP creation reads published same-origin assets. Keep downloads local and avoid third-party requests.
- [Geometry](../projects/gingerbread-workshop/model.js) maps stable file coordinates to each kit. [History](../projects/gingerbread-workshop/history.js) owns reversible edits. Keep gesture previews and selections out of the portable format.
- [Browser copies](../projects/gingerbread-workshop/saves.js) and [portable files](../projects/gingerbread-workshop/house-file.js) have distinct validation boundaries. Preserve the storage key, older defaults, array order and explicit layers. Portable limits are 1 MiB, 500 decorations and 30,000 points.
- [Rendering](../projects/gingerbread-workshop/view.js) owns the clock and camera. [Assembly](../projects/gingerbread-workshop/assembly.js) derives playback from existing artwork. Keep the [viewer](../projects/gingerbread-workshop/viewer.js) independent of editor controls and storage.
- Profile a heavily iced house on a phone before adding more motion. Measure drag latency and frame cost while drawing, rotating and assembling. Check that tabs and offscreen views pause, static scenes stop requesting frames and repeated scene changes reuse resources.

## Release checks

- [x] Branch checkpoint at `a23a7f1` — 30 project unit tests passed. Kidzone checks passed on a tracked-source copy excluding the sandbox-blocked `.codex` directory. Archive integrity and viewer script syntax passed for all three settings.
- [x] Exercised desktop and phone-width previews, full playback, skip, manual capture and return to editing. Opened an extracted beach viewer over local HTTP and checked interior navigation.
- [x] At `1757019`, 31 workshop unit tests passed and Kidzone checks passed on a tracked copy excluding the restricted .codex directory. Checked wall selection, cancellation, the decorated cabin reveal and the 390 px layout in the in-app browser.
- [ ] Run all 36 Playwright scenarios on a host where Chromium launches. The last local attempt stopped at macOS browser startup. Test discovery alone does not establish a pass.
- [ ] Verify real touch and Safari, direct offline opening of the extracted ZIP, and a saved PNG on a phone. Compare the three export formats against the table above.
- [ ] Reopen a legacy library with a gable stroke, mixed sizes and overlapping layers. Edit a copy and verify both versions. Try a damaged file, a full library and blocked storage.
- [ ] Replace the stale [shelf image](../projects/gingerbread-workshop/screenshot.jpg) with a decorated house and visible drawing surface. Refresh metadata and the project index when capabilities change. Record tested devices and remaining gaps in the PR.

### Link preview

- [x] Add static Open Graph and large-image card metadata with a 1200 × 630 preview of the public Peppermint Cottage starter. Use the full Pages project path and keep greetings private.
- [ ] After deployment, verify the public image URL and inspect the preview in a link unfurler. The landing page shelf image is separate.
