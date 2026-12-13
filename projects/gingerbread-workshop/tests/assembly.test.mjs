import {test} from 'node:test';
import assert from 'node:assert/strict';
import {offset, revealDuration} from '../assembly.js';
import {panels} from '../model.js';

test('all seven pieces land exactly and adjacent flights overlap', () => {
  const order = ['floor', 'back', 'left', 'right', 'front', 'roof-left', 'roof-right'];
  assert.deepEqual(new Set(order), new Set(panels.map(p => p.id)));
  let lastLanding = 0;
  for (const id of order) {
    let start, landing;
    const initial = offset(id, 0)[1];
    for (let t = 0; t <= revealDuration; t += 10) {
      const y = offset(id, t)[1];
      if (y < initial) start ??= t;
      if (!y) landing ??= t;
    }
    if (lastLanding) assert.ok(start < lastLanding && landing > lastLanding);
    assert.ok(landing < revealDuration);
    assert.ok(offset(id, revealDuration).every(value => value === 0));
    lastLanding = landing;
  }
});
