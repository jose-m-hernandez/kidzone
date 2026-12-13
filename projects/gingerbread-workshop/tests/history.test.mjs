import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDesign} from '../model.js';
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
