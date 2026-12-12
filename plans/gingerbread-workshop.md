# Gingerbread Workshop · From first gumdrop to keepsake

Proposed Kidzone roadmap for [Gingerbread Workshop](../projects/gingerbread-workshop/README.md). Baseline `2e0e45f`. Each numbered slice should leave a playable static site.

**The promise** — A child can put a star above the door, see it on the house right away, fix a crooked candy, turn on the lights, step inside and keep a picture of what they made. The house should feel like theirs before they have to learn the whole tool tray.

## What to keep and what to change

Keep the warm paper and bakery styling, seven pieces, live SVG and Three.js views, raised candy, walkable room, keyboard controls and up to 20 named local copies. Keep the browser-only, no-account, no-network experience for ages six and up with help.

The checked-in [shelf image](../projects/gingerbread-workshop/screenshot.jpg) cuts off most of the house and hides the drawing surface below a large tool grid. Check the current layout live before redesigning. The first improvement should make the connection between the piece and the house obvious. More candy can wait.

## 1. Put the house and the active piece first

- Start with the front wall, a selected colorful gumdrop, a visible door and the prompt “Put a gumdrop over the door.” Let any first action work. No tutorial overlay or completion requirement.
- Keep the active piece, a framed whole house and a short row of common tools together. Put the rest in a labeled, expandable candy tray. Keep undo and the selected tool visible. Move saved copies below the making area.
- At phone width, use a compact live house view above the work surface with a large Explore view one tap away. Return to the same piece, tool, color and size. Check short landscape screens and enlarged text.
- Add seven illustrated piece selectors with accessible names and a clear selected state. Provide “Show this piece” to face the selected wall, look down on the roof or lift it for the floor. Never move the camera during a stroke.
- Give the editor and house the same door and window guides. Label fixed features. Do not let a painted window suggest an opening a child can walk through.

**Try it** — At 390px and on desktop, place the first candy without hunting through tools. Find it on the house, switch to a roof panel, draw and come back. Repeat using only the keyboard. Record where a first-time player hesitates, without adding analytics.

## 2. Make a design independent of the page

Use the [current house types and taxonomy](gingerbread-house-format.md) as the compatibility baseline.

Keep the modules small and local to this project. Introduce a boundary when a feature uses it. Keep relative imports, the vendored Three.js license and the existing no-build deployment.

```text
Pointer, touch, keys       Starter or opened copy
          ↓                         ↓
     Edit actions            Validate and load
          └──────────→ One house design ←────────┘
                              │
              ┌───────────────┼────────────────┐
              ↓               ↓                ↓
         SVG editor       3D scene       Save snapshot
                             ↓                 ↓
                         Postcard        Browser library
```

| Responsibility | Proposed owner and rule |
| --- | --- |
| House and edits | model.js owns panel geometry, placement, layer order and reversible edits. Keep DOM, storage and Three.js out. |
| Design format | Split single-house validation and version conversion from saves.js. A design carries kit and format versions, seven panel lists and any chosen persistent style. Use stable tool IDs, colors, sizes, ordered points and layers. |
| Artwork | candy.js and shared panel descriptions define tool capabilities, scale, colors and fixed landmarks. Both renderers consume these definitions. |
| Session | app.js connects controls to edits and reports status. Selection, in-progress stroke, history, camera and dirty state stay outside the saved design. Isolate editor rendering when the new selection tools arrive. |
| Rendering | view.js owns scene resources, camera, invalidation and a still-image capture operation. It receives the design and changed pieces. It never decides what gets saved. |
| Library | saves.js owns browser access, names, copy IDs, limits, cross-tab updates and errors. Return a fresh design on open. Keep file handling separate from library writes. |

Keep the existing panel units and gable bounds. Convert at the view boundary as today. Changing every coordinate to a fraction risks shifting existing houses for no visible gain. Keep saved layer order across panels, including at seams. Supply deterministic defaults for older entries missing size or layer.

**Compatibility check** — Keep a representative v1 library fixture with a gable stroke, overlapping decorations and mixed sizes. Open it, edit and save a new copy, then reopen both. Preserve the original and the existing storage key. If the library format must change, validate the replacement before writing and retain a recovery path. A failed save must leave the active design usable.

## 3. Make mistakes cheap

- Add a Pick tool. Tap the topmost decoration to move, resize, duplicate or remove it. Show a placement preview. Offer keyboard selection, nudge and cancel plus visible controls for touch. Start with stamps and whole icing strokes. Defer fine-grained erasing.
- Keep undo scoped to the current piece and add redo. One drag, stroke, clear or pattern is one action. A new edit clears redo on that piece. Cancelled gestures leave no half-applied edits. Explain which piece undo affects.
- Add one high-value shortcut, “Mirror to other roof.” Preview the destination, preserve existing work unless replacement is confirmed, and make it undoable on the destination. Check orientation using an asymmetric candy cane.
- Keep in-progress work safe when opening a copy, switching starter or starting over. Offer Save a copy, Discard and Cancel. Never discard after a failed save.

**Try it** — Move an old gumdrop without disturbing newer icing, undo, redo, clear and restore. Switch panels between actions. Confirm the editor, house and reopened copy agree.

## 4. Give the house a finished look

- Before adding effects, measure continuous icing on a heavily decorated house. The current view rebuilds every decoration and repaints all seven textures on update. Cache fixed cookie surfaces, update only changed pieces, and separate the live stroke from completed geometry if profiling warrants it. Dispose replaced resources. Compare the same gesture on the same device before and after.
- Give exposed cookie edges visible thickness, add piped seams and soft contact shadows, and frame the house on a sugared base. Preserve the existing face mapping, roof lift, interior camera clearance and visibility of layered marks.
- Add Day and Cozy Night. At night, painted windows glow, the lamp warms the room and candy stays legible. Let the child choose a quilt and rug palette that matches the exterior. Save these choices with the house. Keep camera position temporary.
- Offer Blank, Peppermint Cottage and Starry Cabin as editable local starters. Build each with ordinary tools and leave a conspicuous place to add something. Starters are immutable originals. Opening one creates a working copy and consumes no save slot.
- Add a few optional decorating ideas such as “Make a path of stars.” No scoring or checklist. Skip particle effects for the first release.

**Try it** — Follow one sugar star from flat panel to assembled roof to lifted roof and back. Inspect both lighting modes inside and outside. Verify idle rendering stops, hidden tabs pause and reduced motion works. If 3D fails, keep the editor, saves and a flat preview usable.

## 5. Give the maker something to keep

1. **Save picture** — Preview a composed PNG with the whole house, chosen lighting and clean margins. Use a dedicated framing that leaves the player's camera untouched. Offer a flat decorated-piece picture when 3D capture is unavailable. Exclude interface text, save names and personal metadata.
2. **Save house file / Open house file** — Export one versioned design as JSON. Explain “A picture is for looking. A house file lets you keep decorating.” Read a selected file locally, check size before parsing, allow only known fields and bounded values, and cap decoration and point counts based on measured large designs. Reject unsupported versions, malformed geometry and excessive work before rendering. Preview before replacing. Never import a whole library or automatically write a save.
3. Keep named browser copies as the easiest everyday option. Explain device-only saves and unsaved reload behavior beside the controls. File export should remain available when local storage is blocked or full.

**Try it** — Move a house to a fresh browser using only the file. Compare all panels, lighting, room colors and layers. Try a broken file, cancel a replacement and simulate a full library. The current house must survive each case. Inspect the actual downloaded picture on a phone.

## Release and scope

- Ship slices 1–3 first. Then ship visual polish and the picture together. File round-trip can follow independently. Defer arbitrary room construction, new house geometry, printable baking templates, public galleries, accounts, chat and online services.
- For each change, run project unit tests, the repository checker and the Gingerbread Playwright spec by itself with the repository timeout. Extend pure tests for edits, migration and file validation. Keep browser coverage focused on making, recovering and reopening a creation.
- Play on desktop and phone width with pointer, touch and keyboard. Check console errors, external requests, reduced motion, focus and spoken status. Try Safari and a real touch device before claiming support. Record gaps.
- Update project.json and regenerate projects/index.json when capabilities change. Declare downloads and local file selection per the project contract, including the file-upload interaction for file inputs. Explain that files stay on device. Update the README, artwork credits and shelf image using an actual decorated house.
- Ready when a first-time maker can decorate, correct, explore and keep a house without help from a hidden control, and an existing maker can still open their original work.
