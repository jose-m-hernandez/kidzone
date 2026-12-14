import test from 'node:test';
import assert from 'node:assert/strict';
import {houseFromReply, housePrompt, progressMessage} from '../ideas.js';
import {customKitId, getKit, isKit} from '../model.js';
import {decodeHouse, encodeHouse} from '../house-file.js';

test('a custom shape is clamped, named by its id and survives a house file', () => {
  assert.equal(customKitId(99, 99), 'custom-325-125');
  assert.equal(customKitId(-1, 'x'), 'custom-85-65');
  assert.equal(getKit('custom-85-360').rise, 3.6);
  for (const bad of ['custom-999-999', 'custom-085-360', 'custom-1-1', 'castle', null]) assert.equal(isKit(bad), false);
  const {design, kit} = houseFromReply({wall: 1.5, rise: 3, decorations: [{piece: 'front', tool: 'mint', color: '#ffffff', x: 200, y: 100}]});
  assert.equal(decodeHouse(encodeHouse(design, kit), true).kit, 'custom-150-300');
});

test('decorations that do not fit are dropped and values are kept in range', () => {
  const good = {piece: 'left', tool: 'star', color: '#ffffff', x: 10, y: 10, size: 9, rotation: -90};
  const house = houseFromReply({name: 'x'.repeat(90), scenery: 'mars', night: 'yes', decorations: [
    good, null, {...good, piece: 'tower'}, {...good, tool: 'laser'}, {...good, color: 'red'},
    {...good, x: 9999}, {...good, x: '10'},
    {piece: 'roof-left', tool: 'icing', color: '#ffffff', points: [[1, 1], [50, 50]]}
  ]});
  assert.equal(house.design.left.length, 1);
  assert.equal(house.design.left[0].size, 2);
  assert.equal(house.design.left[0].rotation, 270);
  assert.equal(house.design['roof-left'][0].points.length, 2);
  assert.deepEqual(house.environment, {scenery: 'woods', night: false, snow: true});
  assert.equal(house.name.length, 60);
});

test('an empty or wrong reply makes no house', () => {
  for (const reply of [null, {}, {decorations: []}, {decorations: [{piece: 'front'}]}]) {
    assert.throws(() => houseFromReply(reply));
  }
});

test('the prompt quotes a short wish', () => {
  const prompt = housePrompt('a "castle"' + 'x'.repeat(500));
  assert.ok(prompt.includes('\\"castle\\"'));
  assert.ok(!prompt.includes('x'.repeat(201)));
});

test('progress names the piece first and tallies decorations by type', () => {
  assert.equal(progressMessage('{"name": "Ca'), 'Shaping the walls and roof…');
  const partial = '{"decorations":[{"piece":"front","tool":"gumdrop"},{"piece":"front","tool":"candy-cane"},' +
    '{"piece": "roof-left", "tool": "gumdrop"},{"piece":"roof-left","tool":"candy-cane-flipped"},{"piece":"roof-left","tool":"gumdrop"},{"piece":"roof-left","to';
  assert.equal(progressMessage(partial), 'Fitting the left roof · 3 gumdrops, 2 candy canes');
  assert.equal(progressMessage('{"piece":"tower","tool":"laser"'), 'Fitting your house');
});

test('doors and windows are left clear', () => {
  const stamp = {piece: 'front', tool: 'mint', color: '#ffffff', x: 200, y: 340};
  const {design} = houseFromReply({wall: 2.6, rise: 1.2, decorations: [
    stamp,
    {...stamp, x: 40},
    {piece: 'left', tool: 'mint', color: '#ffffff', x: 200, y: 100},
    {piece: 'front', tool: 'icing', color: '#ffffff', points: [[20, 340], [380, 340]]},
    {piece: 'back', tool: 'icing', color: '#ffffff', points: [[180, 320], [220, 330]]}
  ]});
  assert.equal(design.left.length, 0);
  assert.equal(design.back.length, 0);
  const [candy, ...lines] = design.front;
  assert.equal(candy.points[0][0], 40);
  assert.equal(lines.length, 2);
  assert.ok(lines[0].points.at(-1)[0] < 160 && lines[1].points[0][0] > 240);
});
