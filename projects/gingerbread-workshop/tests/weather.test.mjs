import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flakeAt} from '../weather.js';

test('snow follows elapsed time and stays outside the furnished room', () => {
  const point = {};
  for (let i = 0; i < 1450; i++) {
    for (const time of [0, 1.5, 13, 3600]) {
      flakeAt(i, time, point);
      assert.ok(point.y >= 0 && point.y <= 10);
      assert.ok(Math.hypot(point.x, point.z) > Math.hypot(2.2, 2.2));
    }
  }
  flakeAt(0, 1, point);
  const first = {...point};
  flakeAt(0, 2, point);
  assert.ok(point.y < first.y);
  flakeAt(0, 1, point);
  assert.deepEqual(point, first);
});
