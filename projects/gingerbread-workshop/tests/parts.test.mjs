import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanStyle, maxParts} from '../parts.js';
import {houseFromReply, progressMessage} from '../ideas.js';
import {decodeHouse, encodeHouse} from '../house-file.js';

const tower = {shape: 'cylinder', at: [-2.5, 0, 0], size: [1, 4, 1], color: '#AA22CC', tilt: [0, 0, 0]};

test('parts are limited to known solids, kept in range and clear of the door', () => {
  const style = cleanStyle({paint: {walls: '#112233', roof: 'red', chimney: '#ffffff'}, parts: [
    tower,
    {...tower, shape: 'script'}, {...tower, color: 'url(x)'}, {...tower, at: [1, 2]}, null,
    {...tower, at: [0, 0, 2.4]},
    {...tower, at: [99, -5, -99], size: [50, 50, 0], tilt: [999, 0, 0]}
  ]});
  assert.deepEqual(style.paint, {walls: '#112233'});
  assert.equal(style.parts.length, 2);
  assert.deepEqual(style.parts[0], {shape: 'cylinder', at: [-2.5, 0, 0], size: [1, 4, 1], color: '#aa22cc'});
  assert.deepEqual(style.parts[1].at, [4, 0, -4]);
  assert.deepEqual(style.parts[1].size, [4, 5, 0.05]);
  assert.equal(cleanStyle({parts: Array(500).fill(tower)}).parts.length, maxParts);
  assert.equal(cleanStyle({parts: [], paint: {}}), undefined);
});

test('a described house keeps its parts and paint through a house file', () => {
  const house = houseFromReply({paint: {door: '#000000'}, parts: [tower], snow: false,
    decorations: [{piece: 'left', tool: 'mint', color: '#ffffff', x: 30, y: 30}]});
  assert.equal(house.environment.snow, false);
  const again = decodeHouse(encodeHouse(house.design, house.kit, undefined, house.environment, house.style), true);
  assert.deepEqual(again.style, house.style);
  assert.equal(again.style.parts.length, 1);
});

test('progress counts parts before the decorations begin', () => {
  assert.equal(progressMessage('{"parts":[{"shape":"box"},{"shape": "cone"'), 'Building the shape · 2 parts so far');
});
