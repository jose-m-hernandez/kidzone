import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDesign, panels, oppositeRoof, mirrorRoof} from '../model.js';
import {createHistory} from '../history.js';

const star = {tool: 'star', color: '#fff3d5', points: [[120, 130]]};

test('editing another piece preserves redo and reserves the undone layer', () => {
  const house = createDesign();
  const edits = createHistory(house);
  edits.add('front', star);
  edits.undo('front');
  edits.add('back', star);
  assert.ok(edits.canRedo('front'));
  edits.redo('front');
  assert.ok(house.front[0].layer < house.back[0].layer);
  edits.undo('front');
  edits.add('front', star);
  assert.equal(edits.canRedo('front'), false);
});

test('whole-piece edits undo and redo around individual stamps', () => {
  const house = createDesign();
  const edits = createHistory(house);
  edits.add('front', star);
  edits.replace('front', []);
  edits.add('front', {...star, tool: 'mint'});
  edits.undo('front');
  edits.undo('front');
  assert.equal(house.front[0].tool, 'star');
  edits.redo('front');
  assert.deepEqual(house.front, []);
  edits.redo('front');
  assert.deepEqual(house.front.map(item => item.tool), ['mint']);
  assert.equal(createHistory(house).canUndo('front'), false);
});

test('mirroring flips icing and canes without changing the source or losing the destination', () => {
  const house = createDesign();
  const edits = createHistory(house);
  const left = panels.find(panel => panel.id === 'roof-left');
  const right = oppositeRoof(left.id);
  assert.equal(right, 'roof-right');
  assert.equal(oppositeRoof(right), left.id);
  assert.equal(oppositeRoof('front'), null);
  edits.add(left.id, {...star, tool: 'candy-cane', size: 1.5});
  edits.add(left.id, {...star, tool: 'icing', points: [[0, 10], [215, 80]]});
  edits.add(right, star);
  const original = structuredClone(house);
  const copy = mirrorRoof(left, house[left.id]);
  assert.equal(copy[0].tool, 'candy-cane-flipped');
  assert.deepEqual(copy[0].points, [[320, 130]]);
  assert.deepEqual(copy[1].points, [[440, 10], [225, 80]]);
  assert.deepEqual(mirrorRoof(left, copy), original[left.id]);
  edits.replace(right, copy);
  assert.deepEqual(house[left.id], original[left.id]);
  assert.equal(house[right][0].size, 1.5);
  assert.ok(house[right][0].layer > original[right][0].layer);
  edits.undo(right);
  assert.deepEqual(house, original);
  edits.redo(right);
  assert.equal(house[right].length, 2);
});
