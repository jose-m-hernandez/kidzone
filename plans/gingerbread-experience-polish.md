# Gingerbread Workshop: decorate, reveal, make a card

December 13, 2026 · Agreed direction for incremental review, not an implemented feature list.

This plan builds on [the workshop roadmap](gingerbread-workshop.md) and
[the portable house format](gingerbread-house-format.md). It supersedes the
manual save/keepsake UI direction where they conflict. Preserve existing houses.

## Working agreement

Make small changes and check them with Desiree before moving to the next slice.
Show the actual page at phone and desktop sizes. Ask whether the interaction
and wording match what she wants; revise before treating that UI as settled.
Do not implement this whole plan at once. Do not write a large UI test suite
or lock down speculative copy/layout before she has seen and clarified it.
Use the existing checks for real breakage. Add focused regression coverage
only where it protects work, such as autosave loss, migration or broken controls.
Keep review commits small and distinguish proposals from completed behavior.

## Primary experience

Decorate → watch the house come together → frame a photo → add a greeting →
download the picture → attach it to a text or email.

The animation and snapshot are the reward. The 3D viewer is a bonus. JSON is
a data escape hatch, not a competing primary action. No accounts, public
posting, automatic sending or new server storage.

### Decorating workspace

Remove the bottom Take it home and Your saved creations sections. Offer a
prominent play-style **See it come together** button, **My houses**, and
**New house**. Keep decorating tools and exploration close to the work.
A quiet save status should say **Saved in this browser**, never merely
“saved on your device.” Use Saving… and a clear failure state truthfully.

### Reveal

Play the cinematic assembly, keeping Skip and Back to decorating available.
Reduced motion should show the completed house immediately. Finishing the
reveal leads naturally into composing the card; do not force a download.

### Snapshot maker

Let the maker rotate and zoom the house before capture, with visible controls
and keyboard access as well as dragging. Let them choose scenery and lighting.
Take photo captures that exact composition. Retake returns to framing without
losing the greeting or the house. Editing greeting text updates the card.
Keep the original decorating view intact when returning to the table.

Possible later addition, to review: Front / Cozy corner / Inside camera presets.
Optional card frames or greeting styles are another later polish idea, not
part of the first implementation. Avoid adding more tools just to add features.

### Download hierarchy

1. **Download picture** is prominent. It downloads a PNG with the greeting.
   Explain: attach the downloaded picture in Messages or email. Downloading
   and sending are separate actions. The workshop address does not carry a house.
2. **Download a 3D tour** is secondary. Someone can explore the house without
   the editor. Explain that the greeting is only in the picture. Keep selected
   scenery, lighting and room colors in the tour.
3. **Download a backup house file (.json)** lives under My houses → About
   browser storage (or an equally quiet, discoverable location reviewed first).
   Include a restore/import option there. This preserves control of the data
   and lets someone move or keep decorating a house elsewhere.

No download sends anything automatically. Do not add native sharing in the
first slice; that would need its own device, consent and metadata review.

## Automatic saving and My houses

Refresh should restore the last house the maker was working on. Edits update
that house automatically, not a growing list of manually created save slots.
New house preserves the previous house. Make a copy is an intentional action
for creating a variation. Changing houses must not lose pending edits.

My houses now opens a compact popup with model icons and recorded save times,
without a naming field or dropdown. Keep this reviewed row design; do not
reintroduce names or add artwork thumbnails as part of autosave. Offer resume,
copy and delete without cluttering the table.
Show dates in the user's locale. Do not invent historical save dates if old
records do not have them; label them as older copies without a known date.

Use browser storage honestly as a small technology lesson:

> Your houses are saved in this browser’s storage. They aren’t uploaded to
> Kidzone. Another browser or device won’t have them, and clearing browser
> data can erase them. Download a house file to keep a backup or move it
> somewhere else.

Private browsing and storage limits can also remove or prevent saves. Do not
claim success before a write succeeds. If saving fails, keep the live work,
show a clear warning, and make the backup download easy to reach as recovery.
Never silently delete old houses to make room.

Before implementing autosave, decide and review these details:

- Preserve and migrate existing named browser copies without overwriting them.
- Keep a stable house ID, active-house pointer, and created/updated timestamps.
- Decide how much working state refresh restores: decorations, kit, room colors,
  scenery, lighting, greeting and composition. Identify any deliberate exceptions.
- Save completed edits efficiently; do not persist every animation frame or
  thumbnail on every pointer move. Flush pending work before switching houses.
- Preserve the existing cross-tab protection. Two tabs must not silently
  overwrite each other; define a conflict/recovery choice before implementation.
- Keep file validation and current portable limits. A backup is one house,
  not the whole browser library. Explain what is and is not in that file.
- Provide a safe, clear delete interaction. Resetting a scene is not deleting a house.

Update privacy/storage metadata and the workshop guide when behavior ships.

## Minimal offline viewer package

Aim for a ZIP containing one clearly named **Open my gingerbread house.html**.
Embed the house data, viewer code, styles and procedural assets. Include
required license and attribution text inside the HTML if the license permits;
otherwise retain the minimum required credit files. Do not omit notices.

The recipient extracts the ZIP and opens that one HTML file on a computer.
No separate scripts, assets folder, server or external network should be needed.
Verify that file opening actually works without a network connection, rather
than assuming local module imports work. Give useful WebGL failure guidance.
The viewer has no editing controls, but its embedded design is not copy-protected.
Avoid executing imported house text as code; retain validation and safe encoding.

## Review slices (stop for user feedback between slices)

- [x] 1. Review workspace/navigation: play button and conditional My houses popup.
  Browser autosave status remains pending; do not imply autosave exists yet.
- [x] 2. Implement and review photo framing, capture, retake and greeting behavior.
  Approved by Desiree on December 13, 2026. Retake preserves the chosen framing
  and greeting without replaying assembly or changing browser saves.
- [x] 3. Review the My houses popup: model-icon rows and last-saved times approved.
  Expanded browser-storage explanation will be reviewed with autosave status.
- [ ] 4. Implement autosave and old-save migration after agreeing on the popup and
  data behavior. Use a few meaningful loss/reload/conflict checks.
- [ ] 5. Simplify the downloadable viewer to the minimum offline package.
- [ ] 6. Review the complete flow and make small visual/copy adjustments together.

Keep every slice static, GitHub Pages friendly and self-contained. Check the
main interaction at desktop and phone width, keyboard/touch where affected,
console errors, existing project tests and repository checks as applicable.
Keep QA proportional; no broad new UI suite before the design is approved.

## Separate immediate companion: Kidzone gallery

On the same review branch, make one small gallery layout pass: wider cards,
larger previews, shorter summaries and less dominant metadata. Keep age,
input and privacy badges visible, all project links and relative asset paths.
Show it to Desiree before extending the redesign. This companion does not
implement the Gingerbread plan above.

## Review feedback from Jose (2026-12-13)

- Polish the workshop where it sits. Adapting it to a Claude artifact comes later and is not part of this work; don't build anything that would prevent it.
- Keep the card maker separable: it takes a house picture and a greeting and doesn't depend on saved houses or a server. Keep all browser storage access in one place.
- Moving or removing one candy stays on the roadmap; much of the editing support is already built underneath.
- Autosave migration has to be right. Before building it, back up the one existing house with "Save house file". Test with a copy of that save: nothing lost or overwritten after migrating and reloading.

## Feedback on the feedback loop: make this a Kidzone habit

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


## Autosave implementation proposal and UI checkpoints

December 13 follow-up: **planning only**. Current browser saves remain manual
snapshots. The duplicate JSON action is being removed from the postcard;
backup download and import remain in My houses, with the existing recovery
file action still available if saving fails.

### Target experience

- The first meaningful edit creates a house identity. A blank opening screen
  does not create a new saved row every visit. Decorations, clearing/undoing,
  room colors and choosing an editable starter count as meaningful edits.
- Further edits update that same house. Refresh resumes the active house.
- My houses opens an existing house for continued editing, rather than making
  an unnamed working copy that needs manual saving. Mark the active row
  **Editing now** and update its time only after a successful write.
- Replace **Save a copy** with **Make a copy** only when the new behavior works:
  duplicate the current house, switch to that duplicate, and autosave future
  edits there. The original stays intact.
- New house first saves pending edits, then lets the maker choose a model.
  Opening a JSON imports a new house; it must not replace an existing saved row.
- Deleting a saved house remains distinct from clearing decorations. Ask for
  confirmation identifying its model and last-saved date, and explain the
  deletion. Choose another house or return to the blank start when the active
  house is deleted; do not immediately autosave it back into existence.

### First UI preview (no writes or pretend success)

Show a small mockup or explicit preview of a quiet **Saved in this browser**
status near My houses, a current-house marker in the popup, **Make a copy**,
and expandable **About browser storage** help containing backup/import controls.
Review placement and wording with Desiree before wiring it. Do not put a fake
Saved indicator in the working app while saves are still manual.

Review these states as part of the same small UI slice:

| State | Wording / action |
| --- | --- |
| Write pending | Saving… |
| Write confirmed | Saved in this browser |
| Storage blocked, full, or write fails | Could not save in this browser. Your work is still here. Download a backup. |
| Another tab changed this house | This house changed in another tab. Keep this version as a copy, or open the other version. |
| Old copy without a timestamp | Date not recorded; keep it until a real edit is saved |

Storage help should teach the mechanism: browser storage belongs to this site's
browser profile, is not uploaded to Kidzone, is not present in another browser,
and can be cleared. A downloaded file is a separate backup. Saving is not sending.
Keep the existing file handlers and validation independent of the autosave UI.

### Protect the real saved house before implementation

1. Use My houses to open the existing saved house, then download its editable
   JSON backup. Verify that backup opens using an isolated preview/browser
   storage area. Do not experiment on the original browser library.
2. Copy the legacy storage payload to a local migration fixture. Treat this as
   private recovery material, not a screenshot or repository asset to publish.
3. Prototype the new repository against that copied data. Preserve every old
   ID, stored name, decoration/layer, kit, room color, and known timestamp.
   Unknown creation/save times remain unknown; record import time separately.
4. Keep the v1 storage key untouched as rollback data. Migration writes to a
   distinct v2 store, validates it, reads it back, and only then marks import
   complete. Interrupted/failed migration must leave v1 readable and be safely
   repeatable without duplicate houses. An empty v2 library must not cause
   deleted legacy copies to be reimported on the next visit.
5. Show the migrated copy after reload to Desiree before switching real use.
   Keep the old library and downloaded backup until explicit cleanup approval.

### Persistence design to review before coding

Keep all browser storage access behind one repository adapter in/alongside
saves.js. app.js requests operations; neither the renderer nor the separable
picture-and-greeting card maker should know storage keys or schemas.

A v2 house needs a stable ID, model/design/room, nullable creation time,
last successful update time, and revision. The library needs an active-house
pointer and a migration-completion marker. Maintain one active document;
ordinary edits must not append snapshots or consume all 20 places. Keep a
capacity limit and offer backup/delete choices rather than silent eviction.

Recommend transactional writes (for example an IndexedDB adapter) so saving
can atomically compare a house revision and update that document. Do not
assume that rereading a localStorage list followed by setItem is atomic across
tabs: the current protection against sequential overwrites is not enough for
simultaneous autosave. Confirm this choice with Jose before committing to a
storage migration. Avoid adding a framework or hosted service.

Detect revision conflicts before writing. Never silently overwrite newer work
from another tab or resurrect a deleted house. Keep the current unsaved design
in memory and offer a recovery copy or download. Use a deletion marker/revision
or equivalent transaction rule. Refresh lists on cross-tab changes without
replacing the design under someone's pointer. Resolve a stale active pointer
explicitly if its house has been deleted elsewhere.

Use one owner for pending writes, with a short debounce after completed edits.
Do not write on every drawing point, camera frame or weather tick. Serialize
writes and scope them by house ID/revision, so an old promise cannot update a
newly selected house or set a misleading Saved status. Flush and await before
switching, copying, importing or starting another house. If flushing fails,
keep the current work and offer recovery instead of navigating away. Attempt
an early flush when the page hides; do not rely on async unload work succeeding.

### Restore scope, in deliberately small slices

First restore the house identity, kit, decorations/layers, room colors and
active-house selection. Do not persist undo/redo history or incomplete gestures;
refresh opens a stable completed edit. Save undo/redo results as normal edits.

Then review a separate view-preferences slice: scenery, night/snow choices,
greeting and the last chosen photo framing. Keep these beside the house data
without changing the portable JSON format silently. Persist camera choices on
finished gestures, not animation frames. Reopening never replays the cinematic
automatically; greeting/framing restore must not start renderer timers.

### Build and review order

- [ ] A. Review the autosave status, active row, Make a copy and storage-help UI.
- [ ] B. Back up the real house; agree on the store/transaction strategy with Jose.
- [ ] C. Exercise migration against copied data and demonstrate reload/rollback.
- [ ] D. Wire completed decoration/room edits and refresh restore for one house.
- [ ] E. Wire house switching, Make a copy, New house, import and deliberate delete.
- [ ] F. Review restored view/greeting/framing preferences separately.
- [ ] G. Retire manual-save prompts only after the new success, failure and conflict
  flows work. Update the guide, privacy metadata and visual PR comparisons.

Stop for Desiree's feedback between letters. Add only focused checks for lost
artwork, failed/interrupted migration, a pending write going to the wrong house,
and two-tab conflict/deletion. Reuse current main paths; no large speculative
UI suite. Real-browser tries should include a reload after editing, a restored
legacy copy, a failed save with backup available, and two tabs editing the same
house. Autosave is not ready merely because a green Saved label appears.


### Handoff to Jose: what this round intentionally leaves alone

This round removes only the duplicate postcard JSON button and its event binding;
the existing My houses backup/import and recovery-file handlers still do the work.
Fallback messages now point to My houses. Save a copy is still a manual browser
snapshot. No existing house records, storage keys, validators, portable formats,
write timing, cross-tab handling or delete semantics were changed in this round.

The autosave section above is a proposal, not a partially enabled implementation.
There is no Saved indicator implying autosave, no migration on load, and no new
transaction store. IndexedDB is a candidate for discussion, not an adopted
architecture. We held back because these changes could lose work or change what
Save a copy means. Review the UI, back up the actual house, agree on persistence
with Jose, and test migration on copied data before touching the live library.

Single-file viewer packaging, public/native sharing and Claude artifact adaptation
are also deferred. Continue with one small reviewed slice; do not take this plan
as permission to implement the full autosave roadmap in one pass.


## Review follow-up: manual-save clarity and small navigation fixes

José's three review points are implemented and checked: a truthful manual
save-status line by My houses; stable short copy codes for legacy rows without
dates; and retaining the house chooser beneath My houses so Done/Escape returns
to it. No autosave or migration is introduced. Only a successful browser save
or opening an existing browser copy can show Saved in this browser. Subsequent
house/room edits show Not saved yet; downloading JSON does not mark it saved.
Deleting that stored copy removes the saved claim. Copy codes distinguish older
same-model houses without rewriting their records or asking for names.

### Optional sea-god idea — considered, not implemented

A playful nod to the Poseidon/José mix-up: an original candy sea god could peek
out of Peppermint Beach's water after a deliberate **Who's in the waves?** tap.
Keep it optional, friendly and quiet, with a dismiss/replay control and a DOM
description. Use a small elapsed-time rise owned by the existing scene lifecycle;
pause when hidden, show a still pose for reduced motion, and keep it out of
photo capture unless the maker deliberately wants it there. No sound, tracking,
new storage, external assets, timers competing with the renderer, or jump scare.
Review a still sketch first. Keep this separate from merge-critical save fixes.
