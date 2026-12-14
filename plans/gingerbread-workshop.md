# Gingerbread Workshop · From first gumdrop to keepsake

[Workshop guide](../projects/gingerbread-workshop/README.md) · [House format](gingerbread-house-format.md) · [Browser scenarios](../tests/gingerbread-workshop.spec.mjs)

Audited through local implementation commit `fcfdea8` on `DEV-20261213-42-gingerbread-autosave`. The [experience-polish plan](gingerbread-experience-polish.md) tracks the current workflow in detail. **Completed** means implemented on the branch. Release checks are tracked separately.

**Next checkpoint.** Review the current workshop on desktop and phone, including
removal and undo, save recovery, and exports. Replace the old shelf screenshot.
The current scope for a placed decoration is Remove one and Undo.

## What works today

- **Start making.** A fresh visit opens Peppermint Cottage with a gumdrop selected. **New house** offers Peppermint Cottage, Starry Cabin, Maple Lodge and Sugar Windmill, each blank or decorated. Choosing a model starts a new build. There is no shape switch during editing.
- **Decorate.** The flat piece and 3D house sit side by side on desktop. Seven illustrated tiles select a piece and face the camera toward it. Directional stamps can be rotated before placement. Each kit has its own wall, gable and roof proportions. Fixed artwork disables the color palette. Remove one takes out a single candy or whole icing stroke. Undo and redo operate by piece.
- **Mirror.** Starry Cabin starts with independent mirroring enabled for the side walls and roof. Linked placements undo together. A separate roof-copy action previews replacement before committing it.
- **Explore.** Turn the house, lift the roof or step inside. See through wall windows, light the room at night and change quilt and rug colors while the room is visible.
- **Choose a setting.** Three in-game thumbnails sit above the flat editor. Snowy Woods has optional falling snow, a cookie path and a smoking chimney. Peppermint Beach has palms and striped umbrellas. Candy Meadow has flowers and lollipops. Changing the scene preserves the house. Returning to the woods restores the snow preference.
- **Keep your work.** Completed edits autosave in this browser. My houses reopens the active build after reload, displays names and last-saved times, and offers copy, deletion and JSON recovery.
- **Enjoy the reveal.** Seven pieces float into place in overlapping flights. Each landing kicks up powdered sugar. Candy grows into view and icing traces its saved path from one rounded end to the other. The completed composition holds indefinitely with weather frozen. Skip and reduced motion land on the same frame. **Take a picture** opens the editable postcard. **Back to decorating** restores the previous view without requiring a download. Without WebGL, the postcard uses the selected flat piece.

### What each keepsake carries

| Choice | What the maker gets | What stays out |
| --- | --- | --- |
| Download PNG | A 1600 × 1200 postcard with the chosen greeting and captured scene | Editor controls and editable data. A house name can appear in the editable greeting. |
| HTML5 viewer ZIP | An offline 3D viewer with the house, room colors, scenery, lighting, snow preference and viewing controls | Editor, library, greeting and separate JSON file |
| Save house file | One editable JSON house with kit, decorations, layers, room colors, scenery, lighting and snow | Camera, greeting, history and library metadata |
| Autosave or Duplicate | The editable house, optional name and time of the last save, scenery and day/night lighting, up to 20 houses per browser library | Other devices and automatic publishing |

The viewer embeds the design it renders. View-only describes its controls, not protection against copying. The editable file is the route back into the workshop.

## Ten workshop suggestions

The detailed checks below give the remaining work for each suggestion.

- **Completed.** **1. Correct one decoration.** Remove one works for candies and icing strokes in the flat editor, with undo. Remove and re-place is the chosen workflow.
- **Completed.** **2. Pick a piece in 3D.** Tap a visible surface or its candy to open the corresponding flat piece. Drag to turn.
- **Still to do.** **3. Decorate directly in 3D.** Start with a single stamp and reuse the flat editor’s placement rules.
- **Completed.** **4. Make phone editing and recovery easier.** The phone layout has a compact live preview and Explore. Autosave normally handles switching; a failed save offers Make a copy, Discard, Cancel or JSON backup.
- **Partially completed.** **5. Share a postcard from a phone.** The native share action is implemented, with iPhone and desktop verification still open.
- **Still to do · pending review.** **6. Give the chooser a different silhouette.** The seven-piece Gingerbread Bakery is the front-runner to take Maple Lodge’s slot. Saved Lodges must still open as Lodges.
- **Still to do.** **7. Open the front door.** Let a child enter the room through the door and move a prop.
- **Still to do.** **8. Decorate the yard.** Try placing a short candy path in each setting.
- **Completed.** **9. Dust the landings with powdered sugar.** Each puff clears before the camera frame. Icing now draws from end to end.
- **Still to do.** **10. Offer optional creative prompts.** Suggest a project such as a path of stars and let the maker ignore it.

## Recommended build order

Each slice should leave a playable static project. The first three address the most common editing and recovery problems. Later ideas can ship independently.

### 1. Remove one decoration

- **Completed.** A tap in Remove one mode targets the topmost visible stamp or the whole icing stroke. Arrow keys choose and highlight the target, Enter or Space removes it, and Escape returns to placing decorations.
- **Completed.** Removal preserves the other items’ layers and leaves a mirrored counterpart in place. Undo restores the removed item. The editor help line switches to match the mode.
- **Completed decision.** Jose chose removal and re-placement. Proposals to move, rotate, resize or duplicate a placed decoration are closed. Directional stamps can still be rotated before placing them.

**Try it** — Put a gumdrop under a line of icing. Remove the icing by tapping it,
then use Undo to restore it. Check that the gumdrop stays in place.

### 2. Select a piece from the house

- **Completed.** A tap on a visible wall or roof selects its flat panel. A drag still turns the house. Let a tap on candy resolve to its parent panel. Ignore scenery, furniture and hidden roof pieces.
- **Completed.** Keyboard-operable shape tiles replace the dropdown. The L/R tiles distinguish sides and slopes; the selected tile is highlighted. Choosing Floor shows the lifted-roof view.
- **Still to do.** Once selection is reliable, prototype direct 3D stamping. Convert the hit to the same saved coordinates as the flat editor. Reuse the same bounds, history and mirror rules. Leave freehand 3D icing for a separate decision.

**Try it** — Tap a decorated roof, rotate past a palm tree, lift the roof and choose the floor. No camera drag should place candy. A stamp placed from either surface should appear at the same point on the other.

### 3. Protect work and simplify the phone layout

- **Completed.** Flush before replacing work from New house, a browser house or a file. After a failed save, offer a recovery copy, editable JSON, Discard or Cancel.
- **Partially completed.** The phone layout has the compact preview, Explore and nearby editing controls. Older 390 px browser checks passed; review the current layout after the scenery, piece-tile and tool changes.
- **Still to do.** Try a short row of favorites with a labeled tray for the rest.
- **Partially completed.** The direct gumdrop start is implemented. Check whether children can find New house, distinguish fixed windows from placed frosting windows, and revisit the room controls. Observe without adding analytics.

### 4. Make the keepsake easier to share

- **Partially completed.** **Share picture** checks the actual PNG with `navigator.canShare` and opens the native share sheet on a deliberate tap. Verify the handoff on iPhone and desktop.
- **Partially completed.** Download PNG is available. Native sharing offers only the chosen PNG and leaves the postcard available on cancellation or error. The project’s privacy and adult-help notes describe the share action.
- **Partially completed.** The one-file viewer includes opening instructions and a WebGL fallback. Jose opened a download. Record a desktop and phone test with the network disabled.

### 5. Explore visual improvements later

- **Partially completed.** Kit-defined rectangular panels support more pieces and different orientations. An L-shaped kitchen-wing kit with six exterior walls passes data and editing tests. It remains a candidate for a fourth playable house, pending chooser artwork, rendering and navigation review.

- **Still to do · pending review.** Review the Gingerbread Bakery with Desiree before building it. The planned replacement is for the new-house chooser. Keep `lodge-7` registered for saved houses, imported files, and viewer exports.
- **Still to do.** Try a door-opening entrance, a few movable interior props or a small yard decorating area. Start with one reversible interaction and check that it works in all three settings.
- **Completed.** Use seeded cookie texture, rounded piping, progressive icing strokes and a half-second puff of powdered sugar on landing. Keep reduced motion immediate and the final camera frame still.
- **Still to do.** Evaluate subtle landing shadows in all three settings.
- **Still to do.** Offer optional prompts such as “Make a path of stars” without scores or completion pressure.

**Parked** — Christmas lights, fine-grained icing erasure and scenery packs beyond the fourth-setting shortlist. The current work does not include public galleries, accounts or automatic sharing.

## Ideas to review with Desiree

These are **review candidates**. Sugar Windmill now joins the original three structures; the three
existing settings remain available alongside the new Tulip Canal setting. Pick a structure for its silhouette
and decorating surfaces, and a setting for how it reads in a thumbnail.

### Next structure

**Desiree’s choice (December 13): Sugar Windmill.** Added as a fourth house
choice, with four broad turning cookie blades, vanilla lattice piping and
a peppermint hub. Desiree then requested a Dutch-style house: stepped gables
and shuttered windows now accompany the sails, with pause and reduced motion. Existing choices and saved kits remain available. The Bakery
below remains an earlier proposal; Desiree chose a Dutch tulip-and-canal setting, now available as Tulip Canal,
then added distant mountains and a canal winding through rolling hills.


**Front-runner: Gingerbread Bakery.** Use seven gingerbread pieces: four walls,
two roof slopes, and one floor. Keep the shopfront flat. A wide display window,
icing sign, and striped candy trim can identify it as a bakery without adding
pieces. The recessed entrance can stay as an idea for a later kit.

If approved, give the bakery a new kit ID. Keep the existing `lodge-7` ID,
geometry, and panel coordinates so old Maple Lodges open as they were saved.
The bakery would replace Maple Lodge only in the **New house** choices.
Build work waits for Jose’s review with Desiree.

| Idea | What to try |
| --- | --- |
| Gingerbread Bakery | **Front-runner.** Flat shopfront, wide display window, icing sign and striped trim on a seven-piece cookie shell. |
| Candy Train Station | A long station with a ticket-office wing, clock face, platform canopy and station sign. |
| Peppermint Lighthouse | A square striped tower with a lantern room and an attached keeper’s house. |
| Cookie Rowhouse | A tall, narrow townhouse with stacked windows and a stoop for icing trim. |
| Gumdrop Greenhouse | Broad glazed panels for frosting windows, with candy plants visible inside. |
| Gingerbread Firehouse | Two oversized garage doors, a bell tower and space for a candy number. |
| Sugar Windmill | A compact mill with four broad cookie blades. Static blades already give it a distinctive silhouette. |
| Waffle Courtyard House | Two short wings around a small courtyard, with inside-facing walls to decorate. |
| Marshmallow Observatory | A squat building with a stepped roof, a chocolate telescope and room for sugar stars. |
| Chocolate Castle Gatehouse | Two square towers with a gate in between and gumdrops along the battlements. |
| Licorice Theater | A marquee, poster panels and wide double doors for an imaginary show. |
| Cookie Houseboat | A boxy house on a flat deck, with frosting railings and a life ring. Try it against Peppermint Beach. |

### Fourth setting

**Selected by Desiree:** Tulip Canal, a Dutch setting with tulip rows, a little
canal and an arched bridge. The following shortlist is retained as earlier ideas.

Keep the first pass small. A ground treatment, a sky, and a few repeated
props can give the thumbnail a recognizable identity.

| Idea | What to try |
| --- | --- |
| Gingerbread Village Square | Wafer cobblestones, distant cookie storefronts and peppermint lampposts. |
| Cocoa Canyon | Chocolate cliffs, biscuit sand and icing-capped mesas. |
| Pumpkin Patch | Amber grass, candy pumpkins and a wafer fence. |
| Sugarplum Orchard | Rows of round fruit trees and a pale gravel lane. Try reusing the woods’ tree placements. |
| Frosting Rooftops | Distant cookie chimneys and tiled roofs below the house. |
| Marshmallow Moon | Pale ground, shallow craters and a big planet in the sky. |
| Lantern Garden | Short hedges, a stone path and lanterns that read well with the existing Night control. |
| Pretzel Park | Pretzel-shaped trees, a looping path and a couple of benches. |
| Caramel Dunes | Soft butterscotch hills, wafer grasses and a peach-colored sky. |
| Blueberry Bog | Blue pools, sugar reeds and stepping cookies. |
| Candy Carnival | Striped tents and a distant, still Ferris wheel silhouette. |
| Shortbread Harbor | A wafer boardwalk, dock posts and sailboat silhouettes. Try reusing the beach water. |

**Pair to discuss first.** Gingerbread Bakery and Gingerbread Village Square.
The square could give the flat shopfront a place in town and work with the
existing houses. Desiree subsequently chose Tulip Canal: tulip beds, a little canal and an arched footbridge.

### Panel and save format check

- **Fits the current model.** A kit can have more than seven rectangular panels,
  each with its own ID, local drawing bounds, position and facing. A panel’s
  two edge vectors must meet at a right angle. Different walls can face
  different directions. A recessed bakery entrance, station wing or courtyard
  can be assembled from panels like these.
- **Verified in the model and file tests.** A test-only L-shaped structure
  uses six walls, two roof panels and two floor panels. Its artwork can be
  added, removed, undone, saved and reopened in both the browser library and
  portable JSON. The original kits keep their existing IDs and coordinates.
- **Review for the chosen kit.** The fixture does not establish visual fit,
  framing, interior navigation or collision. Rounded roofs, nonrectangular
  decorating surfaces and moving parts would need additional support. These
  can be static scenery or trim if they do not need their own decorating surface.
- **Register the chosen setting under a stable ID.** Wire the same ID through
  the picker, renderer, editable JSON validation and offline viewer. The
  environment is stored separately from the kit and the panel artwork.

## Next creative review round with Desiree

**Status: proposed for comparison.** Prepare small previews and review them
together before choosing which changes to keep. Use the same house, scenery,
decoration state, and screen width for each pair. Put the current version on
the left and a proposed version on the right. When comparing two alternatives,
label each clearly and keep the current version available as a reference.
Use stills for appearance and short matched clips or playable previews for
drawing behavior. Show the Workshop at desktop and phone widths.

| Comparison | What Desiree can choose |
| --- | --- |
| Current tray and piece tiles versus a more edible CSS treatment | Try warm baked gradients, a darker cookie edge, and a few crumb specks. Try a cream icing ring for selected tiles and a soft highlight and darker lower edge on candy buttons. Keep keyboard focus visible. Leave large surfaces and dialogs quiet so the house has room to stand out. |
| Current candy picker versus a revised lineup | Try the same decorating task with both trays. Ask which candies she reaches for, which feel too similar, and what she'd like to add or swap. A shorter favorites row is one option. Existing houses should still render any candy removed from the picker. |
| Icing in the candy tray versus its own **Draw icing** control | Put icing and candy placement in distinct parts of the UI. Keep color and thickness easy to find while drawing, and keep tap-to-place controls near the candy. Compare how easy it is to switch back and forth. |
| Current constant-width icing versus tapered icing | Try a stroke that starts and ends thin and gets fuller through the middle. Compare a slow curve, a quick line, and a single dot in the flat editor and on the assembled house. |
| Current stationary press versus icing that keeps flowing | Let icing build up in place while the button or touch is held. Compare a short press with a long pause mid-stroke. Use elapsed time and cap the buildup. Releasing, canceling, or switching tools stops the flow. Keep the entire stroke undoable in one step. |

Review the two brush behaviors separately first. If Desiree likes both,
compare how they feel together before deciding. Include touch, mouse, and
keyboard placement in the preview. If variable thickness ships, preserve
existing fixed-width strokes and save enough stroke data for the flat editor,
3D house, reveal, and downloaded viewer to reproduce the same icing.

## Engineering boundaries

- Keep the project self-contained, static and usable below a GitHub Pages repository path. ZIP creation reads published same-origin assets. Keep downloads local and avoid third-party requests.
- [Geometry](../projects/gingerbread-workshop/model.js) maps stable file coordinates to each kit. [History](../projects/gingerbread-workshop/history.js) owns reversible edits. Keep gesture previews and selections out of the portable format.
- [Browser copies](../projects/gingerbread-workshop/saves.js) and [portable files](../projects/gingerbread-workshop/house-file.js) have distinct validation boundaries. Preserve the storage key, older defaults, array order and explicit layers. Portable limits are 1 MiB, 500 decorations and 30,000 points.
- [Rendering](../projects/gingerbread-workshop/view.js) owns the clock and camera. [Assembly](../projects/gingerbread-workshop/assembly.js) derives playback from existing artwork. Keep the [viewer](../projects/gingerbread-workshop/viewer.js) independent of editor controls and storage.
- **Still to do.** Profile a heavily iced house on a phone before adding more motion. Measure drag latency and frame cost while drawing, rotating and assembling. Check that tabs and offscreen views pause, static scenes stop requesting frames and repeated scene changes reuse resources.

## Release checks

- **Completed.** Branch checkpoint at `a23a7f1` — 30 project unit tests passed. Kidzone checks passed on a tracked-source copy excluding the sandbox-blocked `.codex` directory. Archive integrity and viewer script syntax passed for all three settings.
- **Completed.** Exercised desktop and phone-width previews, full playback, skip, manual capture and return to editing. Opened an extracted beach viewer over local HTTP and checked interior navigation.
- **Completed.** At `1757019`, 31 workshop unit tests passed and Kidzone checks passed on a tracked copy excluding the restricted .codex directory. Checked wall selection, cancellation, the decorated cabin reveal and the 390 px layout in the in-app browser.
- **Partially completed.** At `fcfdea8`, all 40 Workshop unit tests and the Kidzone check passed. Earlier browser walkthroughs covered desktop, phone width and selected viewer interactions. The current Playwright suite remains unverified; the latest local attempt was stopped at Chromium startup, and Jose asked to leave Chrome aside for this pass.
- **Partially completed.** Jose opened the current single-file viewer package. Check real touch, Safari, offline extraction on desktop and phone, and saving a PNG on a phone. Compare the outputs against the keepsake table.
- **Partially completed.** Unit tests cover an older library with layered artwork, unreadable data and blocked/full storage handling. Browser scenarios cover portions of reload and recovery. A current real-browser round trip and same-house two-tab conflict/deletion walkthrough remain.
- **Partially completed.** Metadata and project index reflect capability changes. Replace the stale [shelf image](../projects/gingerbread-workshop/screenshot.jpg) with a decorated house and visible current drawing surface. Record tested devices and the gaps in the PR.

### Link preview

- **Completed.** Add static Open Graph and large-image card metadata with a 1200 × 630 preview of the public Peppermint Cottage starter. Use the full Pages project path and keep greetings private.
- **Still to do.** After deployment, verify the public image URL and inspect the preview in a link unfurler. The landing page shelf image is separate.
