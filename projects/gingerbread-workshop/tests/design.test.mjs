import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDesign} from '../model.js';
import {validateDesign} from '../design.js';
import {tools} from '../tools.js';

test('all original tool IDs still load without size or layer', () => {
  // Keep this list independent of the catalog so a rename cannot silently break old saves.
  const original = [
    'icing', 'gumdrop', 'mint', 'lollipop', 'candy-corn', 'candy-cane',
    'candy-cane-flipped', 'poop', 'gingerbread-person', 'chocolate',
    'chocolate-bar', 'star', 'frosting-window', 'arched-window'
  ];
  const house = createDesign();
  house.front = original.map(tool => ({tool, color: '#Aa1234', points: [[200, 0]]}));
  const before = structuredClone(house);
  assert.deepEqual(validateDesign(house), before);
  assert.equal(new Set(tools.map(tool => tool.id)).size, tools.length);
});

test('a stamp can have extra legacy points but every point must fit the panel', () => {
  const house = createDesign();
  const stamp = {tool: 'star', color: '#fff3d5', points: [[200, 0], [0, 0]]};
  house['roof-left'].push(stamp);
  validateDesign(house);
  house.front.push(stamp);
  assert.throws(() => validateDesign(house), /decoration/);
});

test('a design requires every panel and known tool IDs', () => {
  const house = createDesign();
  delete house.floor;
  assert.throws(() => validateDesign(house), /panel/);
  house.floor = [{tool: 'Peppermint', color: '#ffffff', points: [[0, 0]]}];
  assert.throws(() => validateDesign(house), /decoration/);
});

test('invalid decoration records fail with a consistent validation error', () => {
  const house = createDesign();
  const stamp = {tool: 'star', color: '#ffffff', points: [[200, 190]]};
  for (const item of [{...stamp, color: ['#ffffff']}, null]) {
    house.front = [item];
    assert.throws(() => validateDesign(house), {message: 'Invalid saved decoration.'});
  }
});
