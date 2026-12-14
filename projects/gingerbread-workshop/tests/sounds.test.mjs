import test from 'node:test';
import assert from 'node:assert/strict';
import {createSounds} from '../sounds.js';

test('turning sound off is remembered and silences playing', () => {
  const stored = new Map();
  let made = 0;
  const win = {
    localStorage: {getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value)},
    AudioContext: class { constructor() { made++; } }
  };
  const sounds = createSounds(win);
  assert.equal(sounds.on, true);
  sounds.set(false);
  sounds.play('pop');
  assert.equal(made, 0);
  assert.equal(createSounds(win).on, false);
});

test('a browser without audio or storage still works', () => {
  const sounds = createSounds({get localStorage() { throw new Error('blocked'); }});
  sounds.play('chime');
  sounds.set(false);
  sounds.hush();
});
