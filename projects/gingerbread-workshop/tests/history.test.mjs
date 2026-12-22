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

test('paired wall and roof edits undo from either piece without losing solo work', () => {
  for (const [a,b,width] of [['left','right',400], ['roof-right','roof-left',440]]) {
    const house = createDesign();
    const edits = createHistory(house);
    edits.add(b, star);
    edits.add(a, {...star, tool:'candy-cane'}, true);
    assert.deepEqual(house[b][1].points, [[width-120,130]]);
    assert.equal(house[b][1].tool, 'candy-cane-flipped');
    edits.add(b, star);
    assert.equal(edits.canUndo(a), false);
    edits.undo(b);
    edits.undo(a);
    assert.equal(house[b].length, 1);
    edits.redo(b);
    assert.equal(house[a].length, 1);
    edits.undo(b);
    edits.add(a, star);
    assert.equal(edits.canRedo(b), false);
  }
});

// Over either house-file limit, the house code, house file and ZIP all fail,
// so undo and redo must not be a way past them.
const stroke = points => ({tool: 'icing', color: '#fff3d5', points: Array(points).fill([120, 130])});
const filled = count => Array.from({length: count}, () => structuredClone(star));

test('undo refuses to bring back a 501st decoration and keeps its history', () => {
  const house = createDesign();
  house.front = filled(500);
  const edits = createHistory(house);
  edits.remove('front', 0);
  edits.add('back', star);
  const before = structuredClone(house);
  assert.equal(edits.undo('front'), false);
  assert.deepEqual(house, before);
  assert.equal(edits.canUndo('front'), true);
  assert.equal(edits.canRedo('front'), false);
  // With room again, the same undo still brings the decoration back.
  edits.undo('back');
  edits.undo('front');
  assert.equal(house.front.length, 500);
});

test('redo refuses a mirrored pair that would pass 500 decorations', () => {
  const house = createDesign();
  house.front = filled(498);
  const edits = createHistory(house);
  edits.add('left', star, true);
  edits.undo('left');
  edits.add('back', star);
  const before = structuredClone(house);
  assert.equal(edits.redo('left'), false);
  assert.equal(edits.refusedBy(), 'decorations');
  assert.deepEqual(house, before);
  assert.equal(edits.canRedo('left'), true);
  assert.equal(edits.canRedo('right'), true);
  assert.equal(edits.canUndo('left'), false);
});

test('undo refuses to bring back icing past 30000 points', () => {
  const house = createDesign();
  house.front = [stroke(20000)];
  const edits = createHistory(house);
  edits.remove('front', 0);
  edits.add('back', stroke(20000));
  const before = structuredClone(house);
  assert.equal(edits.undo('front'), false);
  assert.equal(edits.refusedBy(), 'icing');
  assert.deepEqual(house, before);
  assert.equal(edits.canUndo('front'), true);
  assert.equal(edits.canRedo('front'), false);
});

test('undo still shrinks a house that is already over both limits', () => {
  const house = createDesign();
  house.back = [...filled(600), stroke(31000)];
  const edits = createHistory(house);
  edits.add('front', star);
  edits.undo('front');
  assert.deepEqual(house.front, []);
  assert.equal(edits.canRedo('front'), true);
});

test('removing one decoration preserves layers and the mirrored partner through undo and redo', () => {
  const house = createDesign();
  const edits = createHistory(house);
  edits.add('left', star, true);
  edits.add('left', {...star, tool: 'icing', points: [[120, 130], [180, 180]]});
  edits.add('left', {...star, tool: 'gumdrop'});
  const before = structuredClone(house);
  assert.equal(edits.remove('left', 1), true);
  assert.deepEqual(house.left, [before.left[0], before.left[2]]);
  assert.deepEqual(house.right, before.right);
  edits.undo('left');
  assert.deepEqual(house, before);
  edits.redo('left');
  assert.deepEqual(house.left, [before.left[0], before.left[2]]);
  edits.undo('left');
  edits.undo('left');
  edits.undo('left');
  edits.undo('left');
  assert.deepEqual(house.left, []);
  assert.deepEqual(house.right, []);
});
