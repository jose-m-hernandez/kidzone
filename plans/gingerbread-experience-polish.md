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

My houses opens a compact popup with thumbnails, names and saved/last-edited
dates. Offer resume, rename, copy and delete without cluttering the table.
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

- [ ] 1. Show a small workspace/navigation mockup or working layout: play button,
  My houses entry and browser save wording. Do not wire speculative autosave yet.
- [x] 2. Implement and review photo framing, capture, retake and greeting behavior.
  Approved by Desiree on December 13, 2026. Retake preserves the chosen framing
  and greeting without replaying assembly or changing browser saves.
- [ ] 3. Review the My houses popup and storage explanation with example records.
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
