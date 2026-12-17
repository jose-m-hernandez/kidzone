# Choosing an episode — main menu approved

Status: The author approved two illustrated episode cards on the main title screen, with both mysteries available immediately. The author also approved the Choose Episode button and confirmation flow. The menu is implemented in the first playable.

## Main title screen

Keep the large series title, “Desiree & the Usual Suspects,” above the cast. Add the invitation “Choose a Mystery” with two large illustrated cards:

- Episode 1: A Very Merry Cat-astrophe — a glittery gold ornament beside the title.
- Episode 2: The Case of the Midnight Snack — a turkey dish and fork beside the title. The author confirmed the original title; do not add the proposed Thanksgiving subtitle.

Click the desired card to begin that episode’s opening. Episode 2 is available immediately; the player does not have to finish Episode 1 first. A click on the background should not accidentally choose a mystery.

Use original code-drawn artwork that matches the game. Keep the titles readable and pair the illustrations with text. The cards should work with mouse clicks and standard keyboard button controls, and stack vertically on narrow screens.

## Returning to the menu — approved

Place a clearly labelled “Choose Episode” button in the top toolbar beside Sound and Start over, outside the illustrated scene. Keep it reachable during exploration, dialogue, and the cartoon. Let the toolbar wrap on narrow screens so the scene and other buttons stay usable. Keep the action in the Clues ordering dialog, but remove it from individual clue close-ups. The player closes an inspection to use the top-toolbar episode control.

During an unfinished episode, clicking it pauses the game and opens a light, cartoony confirmation:

**Return to episode selection?**

“This mystery will start over when you play it again.”

- **Keep playing** — dismiss the confirmation and continue the same investigation at the same point.
- **Return to episodes** — stop the episode and show the two illustrated episode cards. The next episode chosen starts fresh, even if it is the same one.

Default focus to Keep playing. Escape also cancels and resumes. Pausing or cancelling must retain collected clues, picture order, dialogue position, and one-time events. Confirming must stop the old episode’s audio and animation so nothing carries into the menu or another episode. These are lifecycle requirements for implementation, not extra text for the player.

On a completed episode’s The End screen, show Choose Episode beside Play again. It returns directly to the episode cards without the unfinished-progress confirmation.

Start over continues to restart only the current episode with its own confirmation. Keep the existing local-only approach; episode switching adds no persistent saves or storage.

## Episode 1’s ending

Once Episode 2 is playable, replace “Episode 2 Coming Soon” with an invitation to play “The Case of the Midnight Snack”. Keep Episode 1’s story and affectionate ending intact. The player chooses when to start the next mystery.

## Next question

Do you like the refrigerator joke after closing the fridge, the detective joke after Arlo’s clue, and the stuffed-leftovers joke after Tippie’s clue?
