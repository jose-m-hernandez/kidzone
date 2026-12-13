# PR 62: a visual record of small decisions

Actual browser captures, December 13, 2026. Desktop comparisons use 1280 × 900; phone comparisons use 390 × 844. Screenshots are JPEGs, not generated mockups. Generic demo houses were used; timestamps reflect the demonstration save, not original project creation.

Sources: original = `b3158bd`; gallery intermediate = `4cbac15`; first house popup = `92abfa1`; committed after views = `ec1c4be`. The gallery after view matches that committed code. Retake images alone show a local uncommitted preview on top of `ec1c4be`. Historical pages were served from those Git objects without checking out or changing the working tree.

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

## Retake picture — uncommitted preview

| Before | After |
| --- | --- |
| The committed card has no route back to framing. | Local preview: Retake returns to the chosen angle and keeps the greeting. This feature is not committed. |
| ![The committed card has no route back to framing.](./postcard-after.jpg) | ![Local preview: Retake returns to the chosen angle and keeps the greeting. This feature is not committed.](./draft-retake-card.jpg) |

The local Retake preview returns to the framing controls without replaying the reveal:

![Uncommitted Retake preview, returned to the chosen framing angle](./draft-retake-framing.jpg)

## Capture credits and limits

Screenshots were captured from Kidzone’s own pages using the browser. Underlying artwork and bundled dependencies retain their existing project credits and licenses. No new artwork, external image assets or tracking were introduced. These are visual review evidence, not a claim of testing every browser or physical device. Keyboard focus outlines are visible where used to navigate. Animation/weather timing can differ between captures.

Retake code remains uncommitted pending Desiree’s review. Its existing camera-path check verifies that an unchanged retake preserves the final card image and greeting, an adjusted retake changes the picture, and browser storage remains unchanged.
