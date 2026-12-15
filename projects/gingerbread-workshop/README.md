# Gingerbread Workshop

A self-contained, static gingerbread-house decorator. Decorate flat walls,
roof panels, and the floor with icing, gumdrops, peppermints, lollipops, candy
corn, red-and-white candy canes, sugar snowflakes, poop emojis,
gingerbread-person cutouts, chocolate Kisses, chocolate bars, pale-blue sugar stars, and rectangular or arched frosting windows, then inspect
an assembled 3D house. The room includes a bed, bedside table, and lamp.

## Claude artifact

The same files run as a Claude artifact, with no build step and no second copy. `host.js` is the only file that knows about Claude (a unit test checks this): saving goes through the artifact host, download buttons hide where the viewer may not save, the gallery link is absolute, and the postcard is an image that can be pressed and held. Keep anything new that needs Claude behind `host.js`.

The published artifact does not follow the repository; republish after a change:

1. Publish from files, each at its path relative to this folder: `index.html`, `styles.css`, every `*.js` here, `vendor/*.js`, `KIDZONE-LICENSE.txt` and `vendor/THREE-LICENSE.txt`. Leave out tests, examples and images.
2. Declare the `downloads` and `sample` capabilities (once; a republish keeps them).
3. In the artifact, check decorating, reload, a house code round trip, the postcard and the viewer ZIP.
4. If the artifact is already shared, ask the owner before publishing. Afterwards the owner updates the shared version from the artifact's Share menu; until then viewers still see the earlier one.

The artifact stays private until the owner shares it.

**Describe your house** is part of the New house dialog, and appears only where Claude can be asked; a first visit there opens on it. **Build it** opens the new house on the 3D view and saves it beside the others. `ideas.js` writes the request and checks the reply. Claude chooses the wall height, roof rise, scenery, snow, paint colors, decorations and extra solids (`parts.js`: boxes, cylinders, cones, pyramids, domes, spheres and rings) for towers, porches and the like. The footprint stays fixed. Turrets (tall cylinders and the cones on them) get a **Turret wall** and **Turret roof** piece, one drawing each shown on every turret; other solids cannot be edited by hand. A custom shape is stored in the kit id (`custom-<wall>-<rise>`, in hundredths), so a website build without this change refuses such a house.

Downloaded pictures, viewer ZIPs and house files are named after the house. The JSON and ZIP contents still leave the name out.

Short sound effects follow decorating, the assembly and the camera. The speaker button in the header turns them off, and the choice is remembered in this browser. They are synthesized by `sounds.js`; there are no audio files.

## Play

Serve the repository with `node server.mjs` and open
`/projects/gingerbread-workshop/`. No build step or runtime network access.

Fresh visits start directly on a blank Cottage front wall with a gumdrop selected and “Put a gumdrop over the door.” shown. The prompt disappears after the first decoration. Use **New house** for another shape or starter. Pick a panel, tool, and color. Switching pieces turns the house toward
that piece. Selecting the floor lifts the roof and looks down into the room.
Selecting a wall or roof puts the roof back. Drawing leaves the camera alone. Gumdrops have a still, sparkly sugar coating in the flat and 3D views.
Lollipops have six rainbow spiral ribbons with thin vanilla seams. Candy canes, chocolates, candy corn, and
sugar stars have their own fixed colors; the palette colors gingerbread people, icing, gumdrops,
peppermints, and frosting-window frames.

Hold and drag to draw icing with a mouse, pen, or finger; tap to place candy.
Hover with a mouse or move the keyboard marker to preview a stamp at its
chosen size. Click or press Space to place it. Touch places it in one tap.
Icing appears on the 3D house as you draw. You can start a drag on the paper
and move onto the piece; leaving and re-entering starts a new icing segment.
Use Decoration size (50–200%) before placing any candy or window. For icing,
it adjusts line thickness. Each placed decoration keeps its own size in 2D and 3D. New decorations
layer over earlier decorations, including over thicker candy. Use **Rotate decoration** to turn the next directional stamp. **Flip** reverses a candy cane’s hook. The placement preview shows both changes. Undo reveals
the previous layer. Walls still hide decorations on the far side of the house.
Use **Remove one** and tap a candy or icing stroke to remove it. On a keyboard,
use the arrow keys to choose a decoration, Enter or Space to remove it, and
Escape to exit. Undo restores the removed decoration. Undo and clear apply only to the current panel. Redo restores the latest undone decoration or clear for that panel; a new edit in the panel clears redo. Use the visible buttons or keep the piece focused for Space/Enter placement. Outside, drag or use
arrows to orbit; +/− zoom. Inside, drag to look, use left/right to turn and
up/down to step. All navigation also has visible buttons. Walls and furniture
block walking. Lift the roof to inspect the room from above.

Tap a visible wall, roof or decoration in the outside view to select its piece.
On a phone, choose **Explore** for the larger view and room controls.
Tap the active tool name to reach the tray.

On a decorated roof, choose Mirror to other roof to compare the other
slope now and after copying. Candy canes turn around and icing follows
the reflected path. Cancel keeps both pieces unchanged. Confirming replaces
the other slope and selects it so Undo restores its previous design.

**See it come together** traces icing in the direction you drew it as
the pieces land in puffs of powdered sugar. After assembly, drag to turn the finished house or use the turn, tilt and zoom buttons to frame it. Arrow keys turn and tilt; +/− zoom. Snow and smoke stay frozen. These photo adjustments leave the decorating view and saved house unchanged. Choose **Take a picture** for a 1600 × 1200 postcard or return to decorating.
A fresh house gets a suggested **House name** you can change or clear. The name appears in My houses and starts the editable postcard greeting.
Download the PNG with your greeting or attach it in Messages or email. When the
browser supports PNG file sharing, **Share picture** opens the device’s share
sheet with that PNG. The viewer ZIP is a separate download.
Extract the ZIP and open **Open my gingerbread house.html** on a computer in a browser with WebGL enabled. The single file includes the house, viewer, artwork, and both licenses. The browser compresses the ZIP when supported and otherwise downloads a larger stored ZIP. It opens directly from disk without a server or internet connection.
**My houses → Copy house code** shows the house as text to keep in a note or send; **Paste house code** opens it again. The code holds what the house file holds, without the house name. Download an editable JSON house file from **My houses → House files and storage**. Without WebGL the postcard shows
the selected flat piece. **Retake picture** returns to the same framing angle without replaying assembly. Adjust the view and take another picture; your greeting stays. Closing the card restores your original view.

Completed edits, scenery, day/night lighting and snow save to your current house. Reload to resume it. **My houses**
lets you open another house or delete the current one. **Duplicate** opens a copy with a playful generated name you can change. Future edits go to the copy, and the original stays in the list. **New house** keeps the previous saved house. The browser holds
up to 20 houses. If a save fails, download an editable JSON backup before
discarding changes. Houses stay in this browser profile and can be erased by
clearing browser data. There is no sync, upload, analytics or sharing.

If the library cannot be read, the workshop leaves the original data intact.
In DevTools on the same site and browser profile, run this read-only console
command to recover the raw library, even if the format is incompatible:

```js
localStorage.getItem("kidzone.gingerbread-workshop.creations.v1")
```

The house is a visual
sketch, not a measured cutting template. Windows and doors are painted
features; use Step inside to enter. Panels have no modeled material thickness.
Use **Snow** to turn falling snow on or off. The snow-covered cookie path
stays in place. The chimney travels with the right roof and smoke rises once
it lands. Weather freezes with reduced motion and pauses when the scene or
tab is hidden. The procedural weather and chimney are original MIT artwork.
Cookie surfaces use a shared procedural grayscale bump texture for subtle crumbs and baked depth; no external texture assets are loaded.

## Implementation

Start with the [house format and taxonomy](../../plans/gingerbread-house-format.md).
Follow a tool ID from its button into a panel array, then into a saved copy.

- `tools.js`: tool IDs, labels, stroke or stamp kinds, and color behavior.
- `design.js`: checks a single house using panel geometry and the tool catalog.
  It needs no browser, storage key or library version.
- `saves.js`: checks copy names and IDs, then asks `design.js` to check each
  house before reading or replacing the browser library.
- `model.js`: panel shapes, decorations and bounded interior steps.
- `history.js`: one undo and redo timeline per piece, with shared layer numbers.
- `candy.js`: original candy artwork shared by the editor and 3D geometry.
- `app.js`: SVG editing, input ownership, and DOM status.
- `view.js`: Three.js rendering and camera navigation. One pending render frame;
  input is released on blur, pointer cancellation, capture loss, and hiding.
- `vendor/`: Three.js 0.186.0, copied from the repository's pinned package.

Panel coordinates are shared by the SVG editor and the 3D surface mapping.
The fixed kit has front/back gables, two side walls, two roof panels, and a floor.
Simple geometry supplies furniture and raised candy/icing. No physics engine.

## Assets and licenses

All project artwork, furniture geometry, cookie speckles, textures, and interface
are authored in code for Kidzone and covered by the repository MIT license.
No external images, fonts, audio, or generated bitmap assets are used.

Three.js 0.186.0 is MIT licensed, copyright its contributors:
https://github.com/mrdoob/three.js/tree/r186
The license is retained at `vendor/THREE-LICENSE.txt` and in the module headers.
Documentation URLs in vendored comments have their scheme removed so the
repository's source URL scanner does not mistake documentation for network use.
Executable library code is unchanged. There are no runtime external dependencies;
the bundled library is credited here rather than in the contract's network list.

## Verification

```
node --test projects/gingerbread-workshop/tests/*.test.mjs
node scripts/check.mjs
node node_modules/@playwright/test/cli.js test tests/gingerbread-workshop.spec.mjs --global-timeout=280000
```

Browser coverage: desktop Chromium and a 390px Chromium phone emulation,
including touch candy placement, icing, keyboard placement/navigation, undo/redo,
panel isolation, roof controls, interior steps, reduced motion, console errors,
and absence of external requests. Real phones and Safari are not yet tested.

Use **Download editable house (.json)** in **My houses** to take one design to another device. **Open house file** previews it before replacing the working copy. Browser saves stay separate.

## Scenery

Choose Snowy Woods, Peppermint Beach or Candy Meadow above the preview.
The beach and meadow in `landscapes.js` are original procedural MIT artwork.
The postcard and HTML5 viewer keep the chosen scene. Snowfall is available
in Snowy Woods. The editable JSON file stores the house and furnishings.

The snow, shadows, hills, sky and evergreens in `scenery.js` are original
procedural art under the repository MIT license. The editor and postcard
share one landscape. The offline viewer includes the scenery module, so the
house file only needs to carry the kit and decorations.

Choose **Night** to see moonlight and a lit room. The built-in side windows
and frosting windows placed on walls let you see through the cookie from
either side. Roof and floor stamps remain decorative. Lighting is part of
the preview and postcard, and does not change the saved house.

**See it come together** plays a short assembly of your seven decorated
pieces. Skip to the end, or return to the same view at any time. With
reduced motion enabled, the finished house appears immediately.

The **New house** chooser shows five house shapes as drawings: Gumdrop Mushroom, Starry Cabin, Maple Lodge, Sugar Windmill, and Round Tower. A first visit still starts on a blank Peppermint Cottage, and saved cottages open as before. Each can start blank or with editable icing and candy. Step inside or lift the roof to change the quilt and rug colors. The windmill also has a **Blade** piece: one drawing that all four blades show and carry as they turn.

Use the Quilt and Rug selectors to match the room colors. Choices remain temporary in the camera view, but are included with browser copies and portable house files.

## Link preview

`preview.jpg` (1200 × 630) is the link preview and the artifact thumbnail, and `screenshot.jpg` is its crop for the gallery card. Both are original renders of a turret house in Snowy Woods made with the workshop renderer, under the project license in [KIDZONE-LICENSE.txt](KIDZONE-LICENSE.txt). They contain no saved artwork or greeting.

## Sugar Windmill

New house includes Sugar Windmill: a tall Dutch-style seven-piece cookie mill with stepped
gables, shuttered windows, four broad turning cookie blades, vanilla lattice
piping, and a peppermint hub. Pause blades stops the sails. They pause when
hidden or inside, stay still for reduced motion, and freeze for postcard framing.
The blades are trim; decorate the seven house pieces as
usual. They follow the front wall during assembly and travel in the offline
viewer. All windmill artwork is original code-authored MIT artwork.

## Tulip Canal

The Dutch setting has rows of red, pink, yellow and purple tulips, a still blue
canal winding through rolling hills, biscuit banks and a small arched footbridge.
Distant mountains with cream-colored summits frame the tulip fields. New Sugar Windmills start
here; other houses can choose it too. Existing saved settings remain unchanged.
The setting saves with the house and travels in postcards, editable JSON and
the offline viewer, including Night lighting. All canal, bridge and tulip art
is original procedural MIT artwork, with no new external assets or requests.
