// Little kitchen sounds made by the browser itself: no audio files to load or
// license. Nothing plays until the maker does something, and the choice to
// turn them off is remembered in this browser.
const key = 'kidzone.gingerbread-workshop.sound';

// Each sound is a few notes: start time, pitch, length, loudness and shape.
export const recipes = {
  pop:     [[0, 520, .09, .22, 'sine', 880]],
  icing:   [[0, 300, .16, .10, 'triangle', 190]],
  undo:    [[0, 480, .10, .14, 'sine', 300]],
  sweep:   [[0, 700, .22, .12, 'triangle', 160]],
  puff:    [[0, 190, .18, .16, 'sine', 90]],
  shutter: [[0, 1400, .03, .14, 'square', 900], [.07, 900, .05, .12, 'square', 500]],
  chime:   [[0, 659, .3, .16, 'sine'], [.11, 784, .3, .16, 'sine'], [.22, 1047, .55, .18, 'sine']]
};

export function createSounds(win = globalThis.window) {
  let audio, master;
  let on = true;
  try {
    on = win.localStorage.getItem(key) !== 'off';
  } catch {
    // Private windows may refuse storage. Sound then stays on for the visit.
  }
  function ready() {
    const Context = win?.AudioContext ?? win?.webkitAudioContext;
    if (!on || !Context || win.document?.hidden) return false;
    audio ??= new Context();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (!master) {
      master = audio.createGain();
      master.connect(audio.destination);
    }
    return true;
  }
  return {
    get on() { return on; },
    set(next) {
      on = next;
      if (!on) this.hush();
      try {
        win.localStorage.setItem(key, on ? 'on' : 'off');
      } catch {
        // The choice still holds until the page closes.
      }
    },
    play(name, delay = 0) {
      if (!ready()) return;
      for (const [at, pitch, length, loudness, shape, slide] of recipes[name]) {
        const start = audio.currentTime + delay + at;
        const tone = audio.createOscillator(), level = audio.createGain();
        tone.type = shape;
        tone.frequency.setValueAtTime(pitch, start);
        if (slide) tone.frequency.exponentialRampToValueAtTime(slide, start + length);
        level.gain.setValueAtTime(.0001, start);
        level.gain.exponentialRampToValueAtTime(loudness, start + .012);
        level.gain.exponentialRampToValueAtTime(.0001, start + length);
        tone.connect(level).connect(master);
        tone.start(start);
        tone.stop(start + length + .02);
      }
    },
    // Stops anything still waiting to play, such as the rest of the assembly.
    hush() {
      master?.disconnect();
      master = null;
    }
  };
}
