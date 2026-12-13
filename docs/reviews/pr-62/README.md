# PR 62: a visual record of small decisions

Actual browser captures, December 13, 2026. Desktop comparisons use 1280 × 900; phone comparisons use 390 × 844. Screenshots are JPEGs, not generated mockups. Generic demo houses were used; timestamps reflect the demonstration save, not original project creation.

Sources: original = `b3158bd`; gallery intermediate = `4cbac15`; first house popup = `92abfa1`; committed after views = `ec1c4be`. The gallery after view matches that committed code. Retake images were captured during review on top of `ec1c4be`; that reviewed Retake implementation is now included on this branch. Historical pages were served from those Git objects without checking out or changing the working tree.

The original colors, outlines, shadows and procedural artwork remain. Each comparison explains a distinct decision; it is not a proposal to redesign every screen at once.

## Gallery proportions and provenance

| Before | After |
| --- | --- |
| Four narrow, tall cards with small previews. | Three wider cards, larger previews, short summaries, original creation dates and update-based ordering. |
| ![Four narrow, tall cards with small previews.](./gallery-before.jpg) | ![Three wider cards, larger previews, short summaries, original creation dates and update-based ordering.](./gallery-after.jpg) |

## Categories and practical information

| Before | After |
| --- | --- |
| Intermediate pass: categories and practical details both looked like pills. | Categories became shelf labels; age, input and privacy details stayed badges. |
| ![Intermediate pass: categories and practical details both looked like pills.](./gallery-intermediate.jpg) | ![Categories became shelf labels; age, input and privacy details stayed badges.](./gallery-after.jpg) |

## Workshop navigation

| Before | After |
| --- | --- |
| Kidzone occupied the top-left space. | My houses uses that space once work or browser copies exist; Kidzone moved to the footer. |
| ![Kidzone occupied the top-left space.](./workspace-before.jpg) | ![My houses uses that space once work or browser copies exist; Kidzone moved to the footer.](./workspace-after.jpg) |

## One clear card action

| Before | After |
| --- | --- |
| Reveal, file controls and browser-copy controls competed below the editor. | Make a card contains the play action; house-file controls moved into My houses. |
| ![Reveal, file controls and browser-copy controls competed below the editor.](./house-controls-before.jpg) | ![Make a card contains the play action; house-file controls moved into My houses.](./make-card-after.jpg) |

## The saved-house collection

| Before | After |
| --- | --- |
| First popup pass: named copies in a dropdown. | Reviewed refinement: model icons and last-saved times in rows, no naming field. |
| ![First popup pass: named copies in a dropdown.](./house-controls-intermediate.jpg) | ![Reviewed refinement: model icons and last-saved times in rows, no naming field.](./house-controls-after.jpg) |

## Download cues

| Before | After |
| --- | --- |
| PNG, HTML5 ZIP and Save house file offered little visual distinction. | Picture, ZIP and editable JSON downloads have distinct icons and explicit file extensions. |
| ![PNG, HTML5 ZIP and Save house file offered little visual distinction.](./postcard-before.jpg) | ![Picture, ZIP and editable JSON downloads have distinct icons and explicit file extensions.](./postcard-after.jpg) |

## Frame a picture

| Before | After |
| --- | --- |
| The completed cinematic held a locked view. | Drag, turn, tilt and zoom before capture, without changing saved work. |
| ![The completed cinematic held a locked view.](./framing-before.jpg) | ![Drag, turn, tilt and zoom before capture, without changing saved work.](./framing-after.jpg) |

## Retake picture — implemented

| Before | After |
| --- | --- |
| Before Retake, the card had no route back to framing. | Implemented: Retake returns to the chosen angle and keeps the greeting. |
| ![Before Retake, the card had no route back to framing.](./postcard-after.jpg) | ![Implemented: Retake returns to the chosen angle and keeps the greeting.](./retake-card.jpg) |

Retake returns to the framing controls without replaying the reveal:

![Retake, returned to the chosen framing angle](./retake-framing.jpg)

## Capture credits and limits

Screenshots were captured from Kidzone’s own pages using the browser. Underlying artwork and bundled dependencies retain their existing project credits and licenses. No new artwork, external image assets or tracking were introduced. These are visual review evidence, not a claim of testing every browser or physical device. Keyboard focus outlines are visible where used to navigate. Animation/weather timing can differ between captures.

Retake is implemented and approved by Desiree. Its existing camera-path check verifies that an unchanged retake preserves the final card image and greeting, an adjusted retake changes the picture, and browser storage remains unchanged.


## Final postcard cleanup: keep JSON in My houses

The reviewed follow-up removes the duplicate editable JSON action from the card.
Picture and 3D viewer downloads stay there; backup/import remain in My houses.
Saving behavior is unchanged. The after image is a 390 × 844 phone capture;
the earlier Retake image is the desktop comparison, so compare the actions
rather than card dimensions.

| Before: three file choices | After: picture and bonus 3D viewer |
| --- | --- |
| ![Retake card with picture, ZIP and JSON downloads](./retake-card.jpg) | ![Card with picture and 3D viewer only](./postcard-two-downloads.jpg) |


## José's review: visible manual-save status

Moving Save a copy into My houses hid the manual-save reminder. The header now
says **Not saved yet · Save in My houses**, changing to **Saved in this browser**
only after a successful browser save or loading a stored copy. House edits make
it unsaved again; downloading a file does not claim a browser save.

| Before: no visible save state | After: truthful manual-save reminder |
| --- | --- |
| ![Header without save status](./workspace-after.jpg) | ![Header with Not saved yet reminder](./manual-save-notice.jpg) |

Older copies without dates now have stable short copy codes (no renamed or
rewritten records). Keeping the chooser underneath the library means Done or
Escape returns to the chooser; opening a house closes both as expected.

![Legacy house with an identifying copy code](./legacy-copy-code.jpg)

Focused browser checks cover desktop/phone save/reload, blocked storage, and
legacy distinction/chooser return; the latter also verifies that edit/undo
updates the notice and does not rewrite the old library. The sea-god surprise
is an optional plan note only, separate from these review fixes.
