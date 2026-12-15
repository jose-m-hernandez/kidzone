# Known bugs and next steps

Found in the December 2026 architecture review. Each needs a browser to fix
and confirm, so none is fixed yet. When you fix one, add a test that would have
caught it and delete its line here.

## Bugs a player would notice

- **Cat City Mayhem: Play Again can't be pressed from the keyboard.** The
  document-level key handler in `game.js` calls `preventDefault()` on Enter and
  Space whatever has focus, so the focused Play Again button never activates.
  Fix: return early from `handleKey` when the event target is a button.
- **Dad's Dodge Dance: a finished level can fail to end.** If the player
  reloads while the last balloon is in the air, `beginVictory` runs during the
  1.2-second reload and returns early. The meter sits at full until one more
  balloon hits. Fix: start the victory when the reload finishes and the meter
  is full.
- **World of Poo can't be played at phone width.** The 1200×800 SVG has no
  `viewBox` and the page hides overflow, so on a phone the starting goo and the
  goal are off screen, although `project.json` lists touch. Fix: add
  `viewBox="0 0 1200 800"`, scale the SVG to the width, and convert taps with
  `getScreenCTM().inverse()`. Until then, consider removing `touch`.
- **World of Poo: no win sound, and the win screen is a dead end.** The
  `AudioContext` is never resumed after a click, and the win shows an
  `alert()` with no next level. Picking up one of a level's starting goo balls
  also adds a free ball to the count.
- **Janice Puppet Workshop: keyboard focus is lost after every button.** Each
  click rebuilds all the controls, so focus drops to the page. Holding an arrow
  key restarts the walk on every key repeat, so it freezes on its first frame.
- **Old Rules runs on frame counts, not elapsed time.** On a 120 Hz screen
  everything moves twice as fast. Cheese World's fixed-step loop is the model.
- **Cheese World: a preset level's background is ignored.** `startLevel`
  overwrites the background that `applyLevelData` set. No preset level exists
  yet, so nobody sees it today.

## Smaller rough edges

- Photo by Numbers: choosing the same file again after Back does nothing, and
  Capture before the camera is ready silently does nothing.
- Splat Lab: the physics time accumulator in `view.js` has no cap, so after a
  long pause the physics fast-forwards for a while.
- Astro Bot Screensaver and Photo by Numbers have no link back to the shelf.
- Astro Bot Screensaver keeps two image files it doesn't use.
- `capture-screenshots.mjs` only warns, never fails, when a picture is too big
  or the page logged console errors.

## Next steps

- Run the Playwright specs in CI once the browser download is cached, so the
  main path of every game is checked on each pull request.
- Give each game a "back to Kidzone" link in one consistent place.
