# Gingerbread Workshop: decorate, reveal, make a card

Status audited against local Workshop implementation at **fcfdea8** on
`DEV-20261213-42-gingerbread-autosave`. The broader
[workshop roadmap](gingerbread-workshop.md) tracks later features. The
[house format](gingerbread-house-format.md) documents data and geometry.

**The main workshop flow is implemented.** Remove one and Undo complete the
placed-decoration workflow. To change a decoration, remove it and place a new
one. Future feature work can wait while we finish the end-to-end review,
replace the shelf screenshot, and check recovery and exports.

| Status | Meaning |
| --- | --- |
| **Completed** | Present on the branch or settled by an explicit decision. |
| **Partially completed** | Core behavior exists and the row identifies remaining work or verification. |
| **Still to do** | Open work or an optional follow-up. Parked ideas are marked explicitly. |

The [structure and setting shortlist](gingerbread-workshop.md#ideas-to-review-with-desiree)
is open for review with Desiree. The seven-piece Gingerbread Bakery with a flat
shopfront is the front-runner to replace Maple Lodge in **New house**. Build
work is on hold. Saved Maple Lodges keep their original kit, and Desiree has selected Sugar Windmill and its Tulip Canal setting for the
current follow-up. The Bakery remains an earlier proposal. The [next creative review round](gingerbread-workshop.md#next-creative-review-round-with-desiree)
uses left/right before-and-after comparisons for the cookie styling, candy
picker, and separate icing tool, including tapered and hold-to-build strokes.
Desiree can choose which treatments to keep.

## Design, reveal and postcard

| Plan item | Status | Current behavior or remaining work |
| --- | --- | --- |
| Layout and flow | **Completed** | Removed the old take-home and saved-creations sections and the large Decorating table heading. Start with New house, choose scenery and a piece on the left, preview and name the house on the right, and use See it come together below the viewer. |
| Scenery and visual piece selection | **Completed** | Three in-game scenery thumbnails switch the scene on tap. Seven keyboard-operable shape tiles follow the chosen kit and mark left/right. Tapping a face in 3D updates the flat selection. |
| Stable controls and accessible feedback | **Partially completed** | My houses and New house share the right side of the header. Save status sits below the viewer and mirroring below the drawing surface. Tool settings keep their slots. Piece/count and camera state remain available to screen readers. The decoration cap still produces visible feedback. The latest layout deserves a visual pass at desktop and phone widths. |
| Choose the next stamp’s angle | **Completed** | A slider and live placement overlay rotate directional stamps. One candy cane tool includes Flip, and a sugar snowflake fills the spare slot. The angle carries into the flat view, 3D view and exports. |
| Correct a placed decoration | **Completed** | Remove one targets the topmost visible candy or a whole icing stroke in the flat editor, with keyboard selection and undo. Jose closed the proposals for moving, rotating, resizing and duplicating already-placed items. Rotate and Flip still apply before placement. |
| Mode-specific help and action icons | **Completed** | One editor help line switches to removal instructions. The viewer says Tilt up/down outside and Step forward/back inside. A trash can marks Remove one and saved-house deletion, with a broom for Clear this piece. Decorative icons keep their text labels. |
| Gable and fixture proportions | **Completed** | The flat editor and 3D mesh share a physical panel outline. Doors keep their proportions through the A-frame eave; fixed side windows scale uniformly. Existing drawing anchors retain their original saved coordinates. |
| Assembly | **Completed** | Animated assembly, Skip and Back to decorating work. Reduced motion goes to the finished house. The animation leads into framing before any download. |
| Framing | **Completed** | Drag and keyboard controls adjust the picture, with turn, tilt and zoom under Camera controls. The captured picture uses that frame. Scenery and lighting are picked in the editor and carry into the shot. The decorating view is restored on return. |
| Greeting and retake | **Completed** | A saved house name prefills the editable greeting. Retake preserves greeting and framing without replaying assembly. Greeting edits affect the postcard and leave the stored house name intact. |
| Postcard controls | **Completed** | Back to decorating is in the header, Retake is beside the preview, and the highlighted PNG action sits beside the viewer ZIP button. Jose explicitly chose this placement after the disclosure experiment. |
| Camera presets, frames and greeting styles | **Still to do · optional** | Front/Cozy corner/Inside presets and alternate card styles remain ideas. |

## Autosave and My houses

| Plan item | Status | Current behavior or remaining work |
| --- | --- | --- |
| Persistence decision and older data | **Completed** | Jose chose the existing localStorage v1 library and manual console recovery for incompatible data. Automatic migration, the proposed v2 store, migration fixtures from personal data, and IndexedDB are closed alternatives. A synthetic v1 fixture checks old names, IDs, order, layers and missing dates. |
| Active house and save timing | **Completed** | A blank visit suggests a playful house name and creates no saved row. The first completed change creates an ID. Subsequent edits including undo/redo, room colors and naming update the same row after a debounce. Active-house ID and successful save time persist with the library. The save flushes on house transitions and attempts an early flush when the page hides. |
| Restore scope | **Partially completed** | Reload restores which house is open, its kit, name, decorations, layers and room colors. Undo history and unfinished gestures stay out of storage. Scenery and day/night lighting now restore with the house. Snow now also restores and travels in editable JSON. Greeting and camera framing after reload remain a separate decision; greeting and framing already survive a retake. |
| House list and copy | **Completed** | The list comes first, with the name or model fallback, model icon and locale-formatted save time. Older undated copies use a short code. The active row says Editing now. Tap a different row to open it. Duplicate keeps the original, gives the copy a playful editable name, and switches future edits to it. Done and Escape return to the chooser when it opened My houses. |
| New house, starter and import | **Completed** | Pending edits flush before switching. Opening a JSON creates a new house. A starter with candy saves as its own house. If a pending save fails, the maker can stay, make a copy where possible, download a backup or discard explicitly. |
| Delete and full library | **Completed** | Delete identifies the house and asks for confirmation. Clear this piece stays separate. At 20 houses, deleting an older row lets the unsaved house retry automatically. Deleting the active house reopens the same house chooser so the maker can open a saved house or start a new one. |
| Save status, storage help and recovery | **Completed** | Saving, success and error messages describe the actual write result. House files and storage explains browser-local retention and contains JSON backup/import. An unreadable library is left intact with a visible error and documented console recovery. |
| Cross-tab conflicts | **Partially completed** | Writes reread the library and reject a changed or deleted active entry. Storage events refresh the list without replacing open artwork. Make and edit a copy and JSON backup preserve local work. localStorage read and write are separate operations, so simultaneous writes can still race. A targeted same-house two-tab walkthrough remains open. |
| Documentation and privacy | **Completed** | Updated the guide, browser-storage explanation, project metadata and project index. Editable JSON and viewer ZIP omit the browser name. The PNG includes the editable greeting, which can start with that name. |

## Downloads and follow-ups

| Plan item | Status | Current behavior or remaining work |
| --- | --- | --- |
| PNG, ZIP and editable JSON | **Completed** | PNG captures the scene and greeting. The viewer ZIP preserves the scenery, lighting, snow and room colors with viewing controls. One-house JSON is available under My houses with an import action. File validation and limits remain separate from browser autosave. |
| Manual sharing guidance | **Completed** | The postcard says the PNG can be attached in Messages or email and explains that only the picture includes the greeting. |
| Single-file viewer | **Completed** | The ZIP contains one HTML file with the scene, scripts, styles, design and required notices. Safe encoding and validation remain in place, and the viewer has WebGL fallback guidance. Browser compression reduces the roughly 2.3 MiB stored download to about 456 KB for the Starry Cabin starter. Older browsers can still download the stored ZIP. |
| Viewer module size | **Completed** | The explicit viewer module list excludes editor UI, storage, history and postcard modules. Keep shared rendering code readable, and verify any added dependency is needed in the offline viewer. The renderer uses one panel orientation and builds each raised stamp’s polygon data once. |
| Offline/device checks | **Partially completed** | Archive checks pass and Jose opened a download. A recorded airplane-mode desktop/phone pass and a phone PNG save are still open. |
| Native postcard sharing | **Partially completed** | Share picture opens the native share sheet on a deliberate tap when the browser accepts the actual PNG file. The picture is the only supplied attachment. Cancellation leaves the postcard and manual download available. Verify the real share sheet on iPhone and supported desktop browsers. |
| Artifact adaptation | **Still to do · parked** | Claude artifact adaptation remains separate. Public posting and accounts remain outside this workshop pass. |

## Review and release checks

| Plan item | Status | Current behavior or remaining work |
| --- | --- | --- |
| Incremental review | **Completed** | Jose and Desiree reviewed and steered the postcard, library, scenery, tiles, names and cane controls. Keep visual slices small and review before extending them. |
| Full-flow review | **Partially completed** | Individual screens and behaviors were reviewed incrementally. Walk the current sequence once with Desiree, from setup through saving, framing, retake and downloading, at desktop and phone widths. Include tool changes, the stable status/mirror placement, and removal and undo. Jose reviewed screenshots of the removal mode, assembled house, and postcard. |
| Automated checks | **Partially completed** | All 40 Workshop unit tests and the Kidzone check passed at `fcfdea8`. Browser scenarios cover portions of autosave and the revised UI. The latest browser suite was not run, and Jose asked to move on from the local Chromium issue. |
| Recovery walkthrough | **Partially completed** | Unit tests cover legacy reads, invalid data protection and storage errors. Browser scenarios cover reload, incompatible and full libraries and tab activity. Test a legacy copy round trip, a failed save with backup available, and conflicting edits/deletion in two tabs on the current build. |
| Gallery layout companion | **Partially completed** | Wider gallery cards, larger previews, shorter copy and badge styling landed in PR #62. A separate Desiree review is not recorded. |
| Current shelf image and public preview | **Partially completed** | The Open Graph image already exists. Replace the old shelf screenshot with a decorated house and current drawing surface. Check the public preview URL and unfurl after publication. |
| Contributor workflow | **Still to do · companion** | The proposal below is recorded. No rollout into Make a game, a PR template or contributor notes is recorded. |

## Feedback on the feedback loop

**Status: Still to do as a repository-wide contributor change.** The workshop
used this review approach during its own polish.

Desiree's feedback from this session: the way we worked is worth building into
Kidzone's repository and contributor experience. Small changes, before-and-after
pictures, and checking the actual result together are good developer discipline.
Help new contributors and kids learn this as part of making a game, rather than
assuming they already know how to review and explain a change.

Proposed lightweight loop for Jose to weave into the repo and Make a game guide:

1. **Notice one thing.** What looks awkward, feels confusing, or could be more fun?
   Describe it in one sentence and take a before picture of the relevant view.
2. **Try one small change.** Say what you expect it to improve. Keep the existing
   project character and working behavior unless changing them is the point.
3. **Look together.** Try it in the browser. Show an after picture at the same
   size and a comparable state. Ask: is this clearer, easier, or more fun? What
   should we keep, adjust, or undo? Stop for feedback before expanding the change.
4. **Keep a bite-sized record.** Add a before/after pair and a few sentences to
   the pull request: what we noticed, what we tried, and what the review taught us.
   Capture intermediate decisions when they explain the result, such as making
   category labels look different from age and privacy badges.
5. **Check the important behavior.** Play the affected path and watch for real
   breakage. Use existing checks and focused regression coverage where needed,
   especially for saved work. Do not write a large UI test suite around an
   unreviewed first draft or turn each visual tweak into a heavy release process.

A friendly PR prompt could be:

> I noticed…
>
> I tried…
>
> Before / After: [pictures]
>
> We looked at it and decided…
>
> I checked…
>
> One thing to try next…

Let contributors repeat this little block for each small decision. A reviewer
should be able to follow the progression without reading a whole chat or guessing
from the final diff. Distinguish committed changes from uncommitted previews and
future ideas. Use demo content in screenshots, keep personal information out,
and add short captions so the explanation is understandable without the image.

Possible homes to review with Jose: a short PR template, the existing contributor
notes, and a small section in Make a game. These are proposals, not instructions
to implement new onboarding screens or repository gates in this polish pass.

## Optional Peppermint Beach surprise

**Status: Still to do · parked.**

A playful nod to the Poseidon/José mix-up: an original candy sea god could peek
out of Peppermint Beach's water after a deliberate **Who's in the waves?** tap.
Keep it optional, friendly and quiet, with a dismiss/replay control and a DOM
description. Use a small elapsed-time rise owned by the existing scene lifecycle;
pause when hidden, show a still pose for reduced motion, and keep it out of
photo capture unless the maker deliberately wants it there. No sound, tracking,
new storage, external assets, timers competing with the renderer, or jump scare.
Review a still sketch first. Keep this separate from merge-critical save fixes.
