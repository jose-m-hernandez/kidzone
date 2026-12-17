# Episode 2 progress

Branch: `feat/mystery-episode-2`

## Accepted

- Confirmed title: The Case of the Midnight Snack. The author chose to keep the original title.
- Same characters: Desiree, Jose, Max, Arlo, and Tippie.
- Main menu: two illustrated episode cards beneath the series title; either mystery is available immediately.
- Return flow is approved: Choose Episode at the top opens a cartoony confirmation during play, with Keep playing and Return to episodes; The End returns directly.
- Jose’s clue-hunting jokes are approved in `dad-jokes.md`: stuffed leftovers, the investi-gobbler, and the cool refrigerator. Keep the established click-through conversations, laugh, and Desiree’s eye roll with a half smile.
- Joke timing is approved: refrigerator joke after closing the fridge, detective joke after Arlo’s inspection, and stuffed-leftovers joke after Tippie’s inspection. Each plays once and waits until inspection dialogue finishes.
- The accepted plot, four clue ideas, squirrel cameo, and ending joke are saved in `plot.md`.
- Continue one creative step at a time in plain words.
- The refrigerator beeps first, waking Desiree.
- The bedroom opening dialogue is approved, including Jose’s “I was hoping that was part of my dream.”
- A plate clatters from the kitchen as Desiree gets out of bed to investigate, after the opening exchange.
- Desiree responds: “Oh no… what are those fur-children up to now?”
- The kitchen discovery scene is approved: Desiree calls the pets three very full suspects; Jose asks whether the pie is okay; Desiree replies, “Interesting first question, Jose.”
- Jose’s fork sits on the kitchen counter, and Desiree’s table-manners line is approved.
- Max’s gravy paw print and smear toward the counter edge, matching gravy on his paw, and picture of him pushing the turkey dish down are approved.
- Max’s clue line is approved: “Max, were you serving dinner, or launching it?”
- Arlo’s crooked-lid pose, with his paw trying to hide it, is approved.
- Arlo’s clue line is approved: “Arlo, that’s a very suspicious accessory for an innocent bystander.”
- Tippie’s satisfied pose, gravy on her nose, wagging tail, and peeking tongue are approved.
- Tippie’s clue line is approved: “Tippie, I see you’ve been helping with the dishes.”
- Tippie runs into the living room; the player follows her there to inspect her clue. The empty turkey dish stays in the kitchen.
- Tippie hides under a living-room couch with her rear end sticking out and her tail wagging. Clicking her makes her head peek out so the player can inspect the gravy clue.
- Tippie’s run starts on the click after Desiree’s “Interesting first question, Jose.” Show the departure once, then let the player choose when to follow.
- The sturdy serving dish and lightweight plastic lid are approved; the dish makes the clatter and stays intact.
- Four-picture order is approved: Jose leaves the dish out and refrigerator open → Max knocks the dish down → Arlo tries a piece and catches the lid → Tippie finishes the cleanup.

- The opening scene starts with Desiree asleep and no Click to begin button. She lies down with her head on the pillow and covers pulled up. The player’s click makes her sit up sleepily before she says, “What is that beeping?” Restart returns to the same sleeping state. Beep captions sit below the dialogue.

## Current step

The first playable is implemented in `../../episode-2.html`, reached from the shared episode-selection screen in `../../index.html`. The approved blue-green couch and two-click reveal flow are implemented. Both mysteries keep separate live state; episode switching reloads a fresh page.

## Implemented

- Bedroom opening, refrigerator beeps, get-out-of-bed animation and plate clatter.
- Kitchen discovery and Tippie’s one-time run.
- Four collectible clues, optional hints, mouse drag and keyboard picture ordering.
- Living-room couch, visible wagging rear end, click-to-peek and click-to-inspect.
- All three authored clue-hunting jokes with their approved timing.
- Automatic four-event cartoon, closing exchange, and The End.
- Episode picker, cancellation/confirmation during play, restart and sound controls.
- Existing character art and licensed recordings, with new original room/prop art and synthesized cues.

## Validation

See the project README for commands. The Episode 2 Playwright spec plays desktop and phone-width/reduced-motion paths; the existing Episode 1 browser check protects its main path. Project rules have Node tests. Real-device, Safari, and screen-reader testing remain future work.

## Next step

The author plays Episode 2 and chooses the next small change. Do not invent additional scenes or mechanics before that feedback.
