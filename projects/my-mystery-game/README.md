# Desiree & the Usual Suspects

The on-screen magnifying-glass **Clues** control opens the collected event pictures and ordering puzzle (formerly labelled Bag). Its icon is original inline SVG with no external assets.

Episode one: **A Very Merry Cat-astrophe** (previous working title: The Tree).

The game opens on a title screen with the cast and Christmas tree. Click the screen or choose Click to start; Enter/Space also starts from that button. This reveals the bedroom opening and activates the repeating opening clinks. Gameplay and opening sounds wait until the title screen is dismissed.

Open `index.html` directly in a browser. No server, installation, accounts, or internet connection is needed. Desktop/laptop is the design target. All dialogue is in `story.js`.

Explore directly in the scene: left-click the floor to walk, an object to pick it up or interact, a pet to interact, Jose to talk, or a doorway at the scene edge to change rooms. Right-click an object or furnishing to observe it and read a description. Looking at the ornament does not pick it up; left-click it to collect it. Pick up Max to inspect his paws. Right-click the tree gown or Tippie’s face to uncover their clues. Furniture and ordinary room areas also have descriptions.

The room flow advances to the right: bedroom → bathroom → kitchen → living room. Use the left edge to go back. Exit areas have directional arrow cursors without visible labels.

Bedroom exception: its bathroom exit is now the open doorway where the window used to be. Hover there for an upward arrow and click to walk through. An almost-closed door and warm light are visible beyond it; the neon-pink opening clink caption appears there. Other scenes retain their existing side exits.

On return from the bathroom, Desiree enters through that same doorway and walks into the bedroom. Her legs alternate bent-knee and foot poses while she walks, including doorway movement, and return to a standing pose when she stops. Reduced motion skips the walking animation.

Desiree keeps the same size in bed, while getting up, and while walking through rooms and doorways. Getting up lifts/folds her side of the covers, moves her into a seated pose on the bed edge, swings her legs down, and steps onto the floor. Jose’s proportions match, with a slightly taller sprite.

Both characters have since been made about 10% smaller while preserving that proportion and consistent scale. Click Desiree’s side of the bed to get in or out. She walks to it before getting in, then reverses the covers/bed-edge animation. This can be repeated without resetting the clues or entrance reactions.

When back in bed, Desiree lies with her head on the pillow and pulls the covers up; she does not stay upright. Getting out sits her up first. Clicking the glitter trail describes it without highlighting exits; highlights come only from requested hints.

Jose also lies on his pillow beneath the covers. When Desiree is resting beside him, his arm makes a gentle back-rubbing motion. It uses the existing elapsed-time animation loop and pauses with the page; reduced motion shows a still comforting pose. His dialogue target follows his lowered position.

Desiree rests on her side with her back toward Jose. Once Tippie has arrived from the bathroom, she remains visible on the bed even while Desiree is lying down or getting in and out.

During the back rub, Jose also turns onto his side facing Desiree. In the first bedroom scene, Desiree starts lying down and sits up when the first actual clink sound begins. Muted play leaves her lying down until she chooses to get up; reduced motion skips the sit-up animation. Restart resets the wake-up sequence.

Tippie appears in bed with Jose only after Desiree has looked at or picked up the ornament in the bathroom. Her bedroom descriptions, inspection target, and face clue follow that arrival state. Starting over resets it.

Tippie first runs visibly out of the bathroom. Her bed arrival and face target become available after she finishes running. Reduced motion skips the animation while preserving the sequence.

Updated entrance sequence: first entering the bathroom now counts as seeing Max playing with the ornament. Desiree immediately yells in the main scene; click to continue her line, then Tippie reacts/runs to the bedroom and Jose laughs afterward. No ornament close-up or picture is awarded on entry. Click the ornament to open its close-up and collect the picture; the yell is not repeated there. Max’s paw and the ornament animate during the entrance and normal exploration until pickup, using the existing elapsed-time loop. Reduced motion uses a still playing pose. The entrance reaction runs only once per playthrough.

Scene targets do not highlight on mouse hover or click; yellow highlighting is reserved for requested hints. Keyboard navigation keeps a subtle dotted focus marker.

The first click in the bedroom gets Desiree out of bed; she remains in the room. Exit clicks make her walk to the edge before changing rooms, then stop inside the next room. A floor click sets a new walking destination and cancels a pending exit. Reduced motion uses immediate transitions. Opening clinks continue while she is still in the bedroom and stop at first bathroom entry.

Click dialogue to reveal the full line; during the opening, jokes, or ending, another click continues. Click an inspection picture/text to reveal it, then click again to close. Bag and hint icons are inside the scene. Picture cards reorder only by dragging and dropping; keyboard users can pick up with Space, move with arrows, and drop with Space. Find all four clues to unlock the ordering puzzle. There is no losing. Native controls support Tab and Enter/Space; Shift+F10 observes a focused object.

Jose tells occasional random dad jokes during clue hunting, with the first guaranteed after two exploration interactions. Each joke pauses exploring for four player-paced lines: Jose calls “Hey, Desiree!”, gives the setup, Desiree responds, and Jose delivers the punchline. Click the scene to reveal or advance each line; there are no corner joke buttons. Keyboard users can focus the dialogue and use Enter or Space. Clue inspections finish before a queued joke starts. Joke timing is tied to actions rather than interrupting idle play. The seed resets with the chapter for reproducible debugging. Talk to Jose to hear another joke.

Automatic jokes happen outside the bedroom. Returning to the bedroom clears the carried-over joke; use Talk to Jose there instead.

Automatic jokes happen at most once per room per playthrough. Jokes are not repeated across rooms either. Talking to Jose uses an untold joke; once all are told, he saves the next one for later. Starting over resets the joke history; nothing is saved between sessions.

Sound starts enabled, including after Start again. Browsers may require the first click or keypress to activate audio; opening clinks play as soon as that gesture permits. A distinctive double glass-clink repeats until the first bathroom entry. CLINK CLINK is shown only during each actual playback and disappears between pairs. Mute, blur, hidden tabs, and bathroom entry cancel pending repeats. Use Sound to mute during play. The game includes a recorded cat meow during Max’s paw inspection, a real purr when Arlo is clicked, recorded laughter for Jose, and a recorded whimper when Tippie’s face is inspected, plus quiet synthesized clinks and soft music. The synthesized sounds remain electronic placeholders. All cues also have text. Hidden/blurred pages pause audio and movement. Movement uses elapsed time and becomes immediate with reduced motion. The solved reconstruction plays automatically using the shared animation clock. Muting, hiding, blurring, or restarting stops and rewinds the recorded meow.

Dialogue is shown inside the main scene, with speaker names and colours: Desiree light blue, Jose gold, Max green, Arlo lavender, and Tippie pink. Long dialogue panels scroll so they do not cover the clue controls.

Descriptions use warm ivory and no speaker name. Actual character speech keeps its name and colour; inspection dialogue is separate from the descriptive clue text.

Lines appear gradually with a typewriter effect. Choose Show full text to reveal dialogue immediately; in inspections, click the picture or text. Reduced motion shows complete lines immediately. Complete dialogue labels remain available to assistive technology; the main dialogue is announced once rather than letter by letter. This is a visual text effect, not spoken narration.

## Scope and known rough edges

This is an untested-by-new-player first version. The author elected to build without an available paper tester. It has the whole clue-to-ending path, but the finished painted 256-colour art, real vocal sound assets, and polished walking/pet animations remain future work. The discovery evidence suggests rather than logically proves every causal link; the event cards provide the intended reconstruction. Revisit after someone new plays.

The kitchen is a passage, not an additional puzzle. Replay advances at the player’s pace.

## Assets and versions

All art in `art.js` and the layout mock-up is original code-drawn placeholder pixel art authored for this project. Synthesized sounds are created locally by `game.js`. These original art and synthesized sound assets are available under CC0-1.0. Story and character choices belong to the author. No remote assets, fonts, or libraries are loaded while playing.

Recorded asset: `assets/max-meow.mp3`, “cat meow” by tuberatanka, [original Freesound recording](https://freesound.org/people/tuberatanka/sounds/110011/), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). MP3 obtained December 9, 2026 from the [Slap Alert distribution page](https://slapalert.com/sounds/cat-meow), which credits the same recording and licence. Bundled unchanged; plays at 55% volume. This is a real cat recording, not a recording of the author’s own Max. The browser playback test verifies the media `playing` event and mute behavior offline; subjective audio quality has not been checked by ear.

Recorded asset: `assets/arlo-purr.mp3`, [“Cat Purr” #0436](https://bigsoundbank.com/cat-purr-s0436.html) by Joseph SARDIN / BigSoundBank, CC0. Downloaded December 9, 2026, bundled unchanged, at 65% volume. Arlo purrs when left-clicked in the live scenes; clicking him during a paused joke does not advance it. Repeat clicks toggle his purr off. The cartoon has its own synchronized purr cue. Leaving a room stops his purr.

Recorded asset: `assets/jose-laugh.mp3`, [“Wholesome Genuine Laugh (male)”](https://freesound.org/people/JotrainG/sounds/720133/) by JotrainG, CC0. Downloaded December 9, 2026 from the source’s high-quality MP3 preview, bundled unchanged, at 50% volume. Plays at Jose’s joke punchlines and other existing laugh cues. This is a licensed performer recording, not a recording of Jose himself.

Both recordings are local, optional, and controlled by Sound. Mute, blur, hidden tabs, and restart stop/rewind them. Playback-event and mute checks cover recorded purrs and laughter; subjective sound quality still needs the author’s review.

`mockup.html` is the approved layout prototype, retained for comparison. `versions/layout-approved.html` is its pre-game backup. Every saved working version stays local.

`versions/first-playable/` is the tested first-game backup. Open its `index.html` to compare it after later changes.

## Validation

- `node --test projects/my-mystery-game/logic.test.mjs`
- `node ./scripts/check.mjs`
- `node projects/my-mystery-game/browser-check.mjs` (uses the repository’s existing Playwright installation).
- Browser path: opening → bathroom ornament and paws → kitchen → living-room gown → bedroom Tippie → bag → arrange → automatic cartoon → click-paced ending.
- Test wrong orders, hints, revisit, restart, sound toggle, keyboard controls, narrow viewport, reduced motion, console errors, and offline file opening.

The draft design pages and `7-playtest.md` remain the record for future author and new-player review.

First-version results: all three rule tests and repository checks passed. Desktop and phone-width/reduced-motion offline browser playthroughs passed, including wrong orders, picture hints, four-clue gate, replay, ending, restart, keyboard inspection, sound toggle and blur/focus. No page/console errors or network requests occurred. Screenshots were inspected. Physical phones, audio quality by ear, and a new-player comprehension test have not been checked.

Recorded asset: `assets/tippie-whimper.wav`, a four-second excerpt (0:00–0:04) of [“Whining Dog.flac”](https://freesound.org/people/qubodup/sounds/184808/) by qubodup, CC0. Downloaded December 9, 2026 from the source’s MP3 preview, converted to 16-bit mono WAV with short edge fades. Plays at 65% volume. No new library or installation. Stops on inspection close, room change, mute, hidden/blur, or restart. Browser tests verify the media playing event during face inspection and stop on close; subjective audio quality is for the author to review.

Opening asset: `assets/opening-clinks.wav`, adapted from [“Glass tap” by Slap Alert](https://slapalert.com/sounds/glass-tap), released under CC0 1.0 on the source page. Downloaded December 9, 2026; converted to mono PCM WAV and mixed into two taps 0.42 seconds apart, with the second at 88% of the first and peaks limited to avoid clipping. Plays at 80% media volume. `opening-clinks.js` owns one player and a cancellable 1.8-second gap between pairs. Captions follow `playing`/`ended`/`pause` media events, not an unrelated visual timer.

- Dialogue animates the speaking character’s mouth as the sentence appears. Jose visibly laughs at his punchlines and after Desiree’s bathroom yell; his dialogue remains visible while he is off-screen, with no floating portrait. Animations use the owned scene frame loop, pause when hidden, and respect reduced motion. Desktop and phone playthroughs, focused mouth/laughter checks, project tests, and repository checks passed.

The cartoon magnifying-glass cursor marks inspectable objects and furnishings; exits keep their directional arrows. The cursor SVG is original project art.

Clue close-ups use original bright cartoon illustrations. Once all clues are found, drag and drop event cards into order. No selection or arrow buttons remain; Space, arrow keys, and Space provide keyboard pickup, movement, and drop, with Escape to cancel.

Single-click exits to walk to the next room, or double-click to enter immediately. Arlo follows into the kitchen, where Jose tells his Arlo joke once.

After solving the picture order, Play the scene runs the animated reconstruction automatically through pet action and synchronized local sound effects, without visible narration. It pauses when the page is hidden and uses still poses with reduced motion. The final conversation continues by clicks.

After the final joke and Jose’s laugh, another click opens The End, with the full cast gathering around the title and an Episode 2 coming soon reveal. The replay purr stops when the bedroom returns.

Desiree reacts to Jose’s dad jokes with a wry eye roll, gentle head shake, and one-sided half smile.

On The End screen, Episode 2 Coming Soon spirals into the center, then the whole cast waves. Reduced motion shows a still message and raised hands/paws.

The cartoon returns to the bedroom through a soft, warm crossfade. At the waving finale, short meow, purr, and gentle bark clips play in that order, and Tippie shows her tongue. All sounds respect mute and stop on blur, hidden tabs, or restart.

Bark asset: `assets/tippie-bark.wav`, first 0.38 seconds of “LBS_FX DOG Small Alert Bark001.wav” by LittleBigSounds, CC0 1.0, via https://slapalert.com/sounds/dog-bark (original https://freesound.org/people/LittleBigSounds/sounds/163459/). Trimmed, softened, and faded locally; no runtime download.

Original synthesized circus music plays from the first bathroom reaction through Jose’s laugh, briefly on living-room entry, throughout the cartoon, and throughout The End screen. Other moments keep the softer background tune. Music follows the existing mute and pause controls, with no external downloads.

Automatic opening and room-entry narration is hidden. Glitter and bed interactions show their descriptions; explicit right-click inspections and clue close-ups remain available. The bathroom faucet toggles blue water on/off. The arranging dialog uses a light pastel cartoon style, and the human waving arms and hands are slightly smaller.

Both kitchen and bathroom faucets toggle their own blue water streams independently. Click the living-room glitter for its description; click it again to dismiss it.

An open faucet plays a soft running-water loop while its room is active. Turning it off, muting, leaving the room, hiding the tab, or restarting stops that loop. Closing a newly collected clue briefly lights up the Clues magnifying glass and count; repeat inspections do not retrigger it.

- The kitchen bird window bump has a soft, original synthesized thump (a short low tone with a filtered tap), synchronized to contact on the shared animation clock. It respects mute and pause, and plays once per bird visit without a delayed timer.

- Jose no longer tells dad jokes when clicked in the bedroom. In the living room, his joke waits for a click on the tree and does not repeat. A surprised squirrel peeks up at the window on room entry, then ducks away; reduced motion uses a still peek. An original code-drawn framed portrait shows only Desiree, Jose, Max, Arlo, and Tippie, with a description when inspected.

- Reduced the living-room squirrel to 65% and the family portrait to 76% of their previous size, and tightened the portrait inspection area. Bedroom Jose restores his original saving-the-next-joke / solve-your-mystery line. Toilet flushing now shows swirling bowl water for 2.4 seconds; a second click stops it. The effect uses the shared paused clock and a still swirl with reduced motion.

- Reworked the once-per-game kitchen bird beat into a head-on approach, cartoon squash against the glass, and a slow downward slide. The 4.8-second walking pause covers the whole action. Original synthesized wing flutters, a soft splat/glass tap, and two short descending squeaks follow the shared animation clock; mute, blur, and reset retain control. Reduced motion shows a still splat pose.

- Retimed the automatic reconstruction to a roughly 12-second cartoon: brief batting, a half-second accelerating ornament fall, a quick startled wake-up, gown tug and tree topple, then Max’s escape. Smoothed the jump and mouth pickup, added visible bathroom entrances for Max and Arlo, and synchronized clinks, the short dog reaction, rustling, crash, and footsteps to the new action timing.

- Kept the kitchen bird outside the window: glass reflections and the intact window crossbars now draw in front of it throughout approach, splat, and slide. A browser regression compares the window frame against the empty window at several animation positions.

- Refined the small window squirrel with a curved bushy tail, shaded fur, rounded ears, dark alert eyes, a soft muzzle, whiskers, and little paws. Its brief surprised peek and reduced-motion pose remain.

- Desiree now walks in profile when moving left or right and shows her back while walking up through the bedroom doorway. Returning through that doorway shows her front. The new poses retain her size and use the existing elapsed-time gait, with arm swing and alternating steps; resting and dialogue poses remain front-facing.

- Bathroom dialogue advances by scene clicks with no Continue button. The kitchen freezer and refrigerator doors open independently and light their interiors; after five seconds open, two louder, high-pitched appliance beeps sound 0.23 seconds apart, followed by a short pause; the pair repeats every 1.25 seconds while in the kitchen until both doors close. Beeps use the existing paused clock and owned audio nodes, and stop on close, leave, mute, or restart. Refined Desiree’s walking-profile hair into narrower flowing waves with a little gait-driven sway.

- Refined Desiree’s profile neck with a slimmer curved contour. Extended the bathroom mirror slightly toward the sink and offset the reflected view sideways, preserving body height while keeping the reflection visible. Cartoon Max wears green and Arlo blue; pet shadows now fade softly into the surface and stay on the ground during jumps. The return to the bedroom uses concentric image ripples that settle into a crossfade, with reduced motion still skipping the effect.

- The squirrel visits only on the first living-room entry: it creeps up, pops into view, peers inside, gives a short original chittering chuckle with a smiling bob, then slowly ducks down. The six-second sequence and sounds use the paused animation clock; sound stops on leave/mute/reset. Replaced the kitchen plant with an original white orchid whose stems and flowers sway gently as Desiree passes, then settle; reduced motion keeps it still.

- Added five small comedy moments: Max briefly hides his glittery paw when observed (the close-up art is unchanged); Tippie rests her chin on Jose’s arm with a one-time soft sigh after arriving in bed; Arlo follows the swaying orchid with his eyes and looks away; clicking the family portrait gives Desiree’s “Funny. Everyone behaved for the picture.” line; Max washes his paw during the final bedroom conversation. All use the shared paused clock and reduced-motion poses.

- Made Max’s guilty-paw gag more visible: he lifts the glittery paw, sweeps it across his chest, and holds it behind his other foreleg longer. It retriggers on inspection and when Desiree walks past him, with a clear still pose under reduced motion. Arlo now joins Max in the post-cartoon bedroom and appears through the ripple return.

- The clue-search sentence dismisses completely on the next click, even mid-typing, without also walking or activating an item. Clicking Desiree toggles the reminder back on/off; her head target follows her position, and clear body areas are clickable too. Right-clicking her gives a sweet, funny pet-hair-and-detective description in narration style, without a speaker label.

- Added four discoverable jokes: Max freezes with wide eyes at a toilet flush, then resumes playing with an unimpressed look; opening either refrigerator door draws Max into the kitchen while both cats lean and look toward it; the tangled lights have Desiree’s “Well, someone really threw themselves into decorating.” line; Tippie gives an extra little tail wag while Jose’s laughter actually plays in the bedroom. All use existing clocks and respect reduced motion.

- Kitchen Max is clickable while he investigates the refrigerator. Desiree jokes, “Oh, now you’re helping? Funny how the clues always lead you to the fridge.” Clicking again dismisses it. His click target follows his entrance/exit and disappears when he leaves; right-click gives a lighthearted refrigerator-inspector description.

- Clicking Arlo in the kitchen now gives Desiree’s refrigerator-supervision joke while keeping his actual purr. A second click clears the line and stops the purr. Other rooms retain Arlo’s usual response, and the kitchen interaction does not start another dad-joke sequence.

- Kitchen Max now meows with Desiree’s fridge joke; clicking him again stops the meow and clears the line. Kept the original joke and added “Arlo, did Max put you up to this?” Arlo’s kitchen line now wonders whether Max has recruited him as a snack accomplice; his purr remains.

- During Desiree’s kitchen snack-accomplice question, Arlo lowers his ears and tail, tucks his posture slightly, and gives a guilty sideways glance. He keeps purring and returns to normal when the line is dismissed; the pose also works without animation under reduced motion.

- Added five more optional jokes: the bathroom mirror comments on Desiree’s formerly intact decorations; Max holds an offended look when both fridge doors close before leaving; an empty ornament hook gets the “least breakable decoration” line without adding a clue; clicking Jose after the squirrel visit gives a one-time, click-advanced question-and-reply about questioning it; after the cartoon, Arlo slowly edges one paw away from Max. Existing clues, ending joke, and repeat dialogue rules stay in place.

- Made Max’s closed-fridge reaction clearer with flattened ears, bigger narrowed eyes, stronger brows, an exaggerated frown, and a brief tail flick. He holds the offended stare for 3.2 seconds before walking away; reopening a door cancels the sulk, and reduced motion uses a still pose.

- Restored Max’s original subtle offended expression and tail when the fridge closes, while retaining the longer visible pause. His existing annoyed-sounding meow now plays once when both doors close; closing only one while the other is open does not trigger it. The sound uses the existing mute/pause/reset controls.

- Added five optional moments: Max tests the bathroom faucet and shakes his wet paw; a refrigerator magnet gets a “Home Sweet Home” comment; a straightened living-room wreath tilts again after Desiree turns away; Tippie dozes during Jose’s one-time bedroom conversation (“Tough crowd”); and Max sheds a little glitter while Arlo steps aside on The End screen. These use the existing animation, pause, reduced-motion, and reset controls; the four clues and mystery order stay the same. All new artwork is original canvas code.

- Added five optional discoveries: clicking the bathroom mirror sends Max to inspect his reflection and peek behind the frame; opening the fridge brings Tippie peeking around the doorway with Desiree’s pet-doorbell line; Arlo pats one fallen ornament straight when clicked in the living room; Jose’s pillow lifts to reveal a squeaky cat toy; and the family portrait alternates its original comment with the adoption-references joke. Existing clue gates, Jose’s bedroom no-dad-jokes rule, click-to-dismiss dialogue, and the ending are preserved. Animation shares the existing elapsed-time loop, pauses with the tab/dialogs, supports reduced motion, and resets with the chapter. New art and squeak are original code.

- Added four optional pet moments: the living-room window calls the squirrel back briefly to offer an acorn; clicking the bathroom toilet paper sends Max over to unroll a little before sitting innocently; Tippie tugs more blanket over herself when Jose looks away (also available by clicking the covers), with Jose’s mortgage/covers line; and on The End screen Max reaches for the last glitter fleck while Arlo approaches and gently lowers his paw before both resume waving. Existing four clues, dialogue controls, one-time room jokes, and ending sounds remain intact. These original canvas drawings share the game clock and honor pause, reduced motion, and restart.

- Limited Max’s toilet-paper trick to once per chapter. The paper, mirror, and Tippie/fridge comments now dismiss on the next click without cancelling pet animation or clicking through into another action. Tippie enters and leaves the kitchen with a full, connected side-profile body facing her direction of travel. Max’s closed-fridge pause is now 2.2 seconds (previously 3.2), the magnet is centered on the upper door, and Arlo stays anchored after his ending entrance rather than stepping aside or approaching Max. The earlier ending paw-catching gesture has been removed; Max can still reach for glitter. Existing clues and reset rules are unchanged. New profile artwork is original canvas code.

- Tippie now wags her tail and pants with her pink tongue out while an open refrigerator promises treats. Max and Arlo gently sway their connected tails in the live rooms, title, cartoon, and ending; framed photographs stay still. These use the shared elapsed-time animation loop, pause on blur/hidden tabs and open dialogs, and remain still under reduced motion. Max now pauses only 0.75 seconds when the fridge closes, then leaves in 0.55 seconds. Replaced the living-room wreath with three small original pet portraits under the family portrait; Max’s picture is tilted, can be straightened, and tilts back when Desiree walks away in either direction. The four clues and their order remain unchanged.

- Turning on the kitchen faucet now draws Arlo onto the counter in a short hop, where he bats the stream with one paw and makes tiny splashes. Desiree says, “Arlo, I see you’ve traded snack patrol for splash patrol!” The line dismisses on click while he keeps playing. His pet/inspection target follows the jump and still purrs; the faucet remains clickable, and turning it off sends him back to the floor. The shared animation clock pauses with the game and dialogs; reduced motion uses still counter/floor poses. Room changes and restart clear the jump, and the four clues remain unchanged. All artwork is original canvas code.

- The “There. Much better.” line after straightening Max’s picture now dismisses on the next mouse click, without walking Desiree or immediately re-tilting the picture. Arlo briefly widens his eyes, raises his brows, and makes a little surprised mouth at the kitchen bird impact; he returns to his mellow face after two seconds. The reaction follows the existing bird clock, including pause and reduced-motion behavior, and does not change clue progression. Expression artwork is original canvas code.

- Softened Desiree’s side-view hair with curved layers, tapered ends, highlights, and a small walking sway while keeping her chin and neck visible. The tree gown is now white with silver sparkles in the living room, clue close-up, and cartoon. In the cartoon it hangs from the cabinet well above the floor: the ornament hits sleeping Tippie’s nose, she wakes, crouches, jumps up with a clearly open mouth, closes her jaws around the hanging fabric, and pulls the tree down. Added a visible fabric fold between her jaws, bent jumping legs, and cloth/crash sounds timed to the bite and fall. The four clues and their order are unchanged; artwork remains original canvas code.

- Tippie is now clickable while she is in the kitchen. Desiree says, “Tippie, I can hear your tail saying, ‘Cheese, please!’” The next mouse click clears the line without walking or activating another object; clicking the dialogue itself also works. Tippie’s hit target follows her visible position and disappears when she leaves, with a right-click description and keyboard-accessible button. No clues or progression changed.

- Filled the see-through gaps between Desiree’s profile head and flowing hair with a continuous dark-blonde hair underlayer. The fill joins the scalp to the long locks on both walking directions and side poses while leaving her chin and neck visible. No movement, dialogue, or mystery logic changed.

- Reworked Desiree’s walking profile hair as a fuller, continuous silhouette from scalp to nape, with a broad wavy section falling forward over her shoulder and pajama top. The back hair is drawn behind her profile head and the shoulder section in front, so the face stays connected to the hair throughout left/right walking poses. Her chin and the front of her neck remain visible. No game logic changed.

- Made Desiree’s profile bangs slightly fuller with a thicker, softly swept forehead section and matching highlight. Kept the approved flowing shoulder hair, face, and neck as they were.

- Extended Desiree’s profile bangs over the upper corner of her forehead, with a softer lower sweep above the eye. The rest of the fuller shoulder hair is unchanged. The walking-pose hair coverage check now includes that forehead corner in both directions.

## Episode 2: The Case of the Midnight Snack

The title screen now offers both mysteries. Episode 2 is in `episode-2.html`; the main entry remains `index.html`. Choose Episode returns to the two cards, with confirmation during unfinished play. Start over resets the current episode. Neither episode saves progress.

The second episode follows the approved bedroom beep → plate clatter → kitchen discovery. Collect Jose’s fork, Max’s gravy paw print, Arlo’s lid, and Tippie’s gravy nose. Tippie runs to the living room after “Interesting first question, Jose.” Click her wagging rear end beneath the blue-green couch to reveal her head, then click her face to inspect. Arrange Jose → Max → Arlo → Tippie to play the automatic cartoon. The approved refrigerator, detective, and stuffed-leftovers jokes occur once after their respective interactions.

Episode 2 keeps its state, audio, and loop in `snack-game.js`; pure rules are in `snack-logic.js`, story text in `snack-story.js`, and new room/prop art in `snack-art.js`. A small optional drawing callback in `art.js` reuses the original character helpers. Episode 1’s game logic remains separate. `episode-menu.js` bridges its menu controls; navigation reloads the page to dispose of the previous episode completely.

New couch, food, gravy, lid, fork, and menu illustrations are original Canvas code under the same CC0-1.0 terms as the existing code-drawn art. The synthesized beep and music are original local Web Audio code; the plate crash now uses the CC0 recording credited below. Recorded animal sounds and laughter reuse the bundled assets and licences documented above. No new dependencies, storage, permissions, or network access are introduced.

First playable limitations: artwork remains deliberately simple; the second episode’s bathroom is a passage, and its household interactions are limited to the authored mystery. Real phones, Safari, and screen-reader use need further review. Mouse/keyboard gameplay, phone-width layout, reduced motion, menus, and the full clue-to-ending path are covered by `tests/mystery-episode-2.spec.mjs`. The older `browser-check.mjs` starts Episode 1 directly with its query parameter.

Run `node --test projects/my-mystery-game/*.test.mjs`, `node scripts/check.mjs`, and `npx playwright test tests/mystery-episode-2.spec.mjs --global-timeout=280000`. Design decisions are saved under `episodes/episode-2/`.

Episode 2 opens with Desiree asleep and no Click to begin button. She lies down with her head on the pillow and covers up until the player clicks her or the scene, then sits up sleepily before asking, “What is that beeping?” Browsers that restrict audio unlock it on the first normal mouse or keyboard interaction; the scene stays asleep until the player chooses to wake Desiree. Restart returns to the same sleeping opening. Sound captions sit below the dialogue.

The opening sit-up uses the shared elapsed-time loop and pauses with dialogs or hidden tabs. Opening dialogue is positioned above the bed; disabled clue tools are hidden until she gets out of bed so they cannot obscure her first lines.

Both adults now recline on their pillows in Episode 2, with visible neck/shoulder joins tucked into shaped quilt folds. Jose remains lying down while Desiree sits up on the first scene click. These poses are opt-in for Episode 2.

Jose rolls his head toward Desiree during the wake-up and articulates his dream reply. Restart explicitly clears paused state and speech visibility; a normal mouse or keyboard gesture also resumes a visible page if its native focus event was missed. The browser path checks readable first dialogue after restarting from a paused state.

Plate-smash asset: `assets/plate-smash.mp3`, [“Broken plate #3” #1645](https://bigsoundbank.com/broken-plate-3-s1645.html), by Joseph SARDIN / BigSoundBank, released under CC0 1.0. Downloaded December 16, 2026 from the source page’s MP3 file (`https://bigsoundbank.com/UPLOAD/mp3/1645.mp3`), bundled unchanged and played at 45% volume. This real ceramic-break recording replaces Episode 2’s synthesized clatter in the opening and cartoon. Its brief debris tail can continue into the next cartoon shot; mute, page pause, dialogs, restart, and episode switching stop it. The illustrated sturdy dish remains intact.

Episode 2’s sleeping heads are level with the pillows. Dialogue has no rectangular focus outline; keyboard focus underlines the speaker name instead.

The plate crash now precedes a short startled reaction: Desiree flinches, faces the kitchen doorway, then says her fur-children line. The shared clock owns this pause; reduced motion uses the turned pose immediately. Individual clue close-ups in both episodes omit Choose Episode; menu controls remain on the main toolbar, ordering screen, and ending.

Episode 2 uses `assets/inspect-cursor.png`, a transparent 40×40 raster copy of the project’s original CC0 `inspect-cursor.svg`, for interactive scene objects and Clues/Hint controls. Room exits retain directional arrows. New-clue icons reuse the original inline magnifier art; clue flights reuse the local code-drawn clue art.

Episode 2’s automatic reconstruction now includes articulated eating/fullness gestures for Jose, the timed ‘Food coma…’ line, connected walking legs, eased pet approaches, a fast dish fall, a lid catch, and Tippie reacting to footsteps before running toward the living room. Local synthesized rustle, lip-lick, fork-clink, and footstep cues are original project audio under CC0, alongside the existing bundled recordings. No new assets, dependencies, network requests, or stored data. The existing animation clock owns cue timing and short media cutoffs; pause/mute/reset stop audio, and reduced motion uses still key poses.

Episode 2’s ending calls Jose Desiree’s boyfriend. The three-line bedroom conversation stays click-paced, followed by a brief laugh and pets snuggling onto the quilt. One final click opens the waving cast around The End, with ‘Episode 3 coming soon’ spiraling into place. The shared animation clock pauses the snuggle, entrance, and spiral; reduced motion uses the final poses and message. The new resting pet shapes and lid overlay are original local code-drawn art.

Episode 2 music: an original quiet sine-tone melody with soft bass and harmony plays through exploration, dialogue, clue close-ups, and the detective board. The first kitchen discovery gets a four-second bouncy circus flourish; the existing automatic cartoon and waving finale use a continuous circus theme. Music and effects share Sound on/off. Hidden/blurred pages and confirmation dialogs pause the score; restart resets its melody and kitchen cue. Both scores are generated locally under the project’s CC0 original-audio licence, with no new files, downloads, or dependencies.

Episode 2 extra discoveries: Max tries the closed refrigerator once (“The buffet is closed, sir.”), and Tippie hides a turkey crumb with a cushion on the first living-room entry. Each wall portrait has a click comment. Max’s tilted portrait can be straightened repeatedly, tipping again after Desiree walks away. These moments do not change the four-clue puzzle, and restart resets them. Animation uses the existing paused game clock and still poses for reduced motion; art is original code drawing and sound reuses the bundled rustle effect.

Five more Episode 2 discoveries reuse the existing cast: clicking Max in the kitchen makes him check the refrigerator-door reflection and groom his gravy paw; clicking Tippie’s crumb-hiding cushion brings Arlo over to guard it, with a repeatable comment and purr. Arlo returns to his kitchen clue spot when Desiree does. Clicking Jose’s pillow reveals a turkey crumb and his pillow joke. After Tippie’s clue comment, she offers one innocent paw; it stays raised on return visits. During the finale, Max briefly hops behind The End looking for snacks before rejoining the wave. Reduced motion uses settled poses. Optional moments never collect clues, change the picture order, or add to the cartoon; their dialogue uses the existing click-to-dismiss flow. Restart clears their state. Original local code-drawn art; no new assets, dependencies, network access, storage, or audio.
