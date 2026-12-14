import test from 'node:test';
import assert from 'node:assert/strict';
import {turrets} from '../parts.js';
import {contains, kitPanels} from '../model.js';
import {houseFromReply} from '../ideas.js';
import {decodeHouse, encodeHouse} from '../house-file.js';

const wall = {shape: 'cylinder', at: [-2.3, 0, 0], size: [1, 4, 1], color: '#334455'};
const cone = {shape: 'cone', at: [-2.3, 4, 0], size: [1.4, 1.6, 1.4], color: '#223344'};
const tree = {shape: 'cone', at: [3, 0.6, 3], size: [1, 1.5, 1], color: '#116633'};

test('tall cylinders and the cones on them are turrets; trees and posts are not', () => {
  const found = turrets({parts: [wall, cone, tree, {...wall, size: [0.3, 3, 0.3]}]});
  assert.deepEqual([found.walls.length, found.roofs.length], [1, 1]);
  assert.equal(found.roofs[0], cone);
});

test('turret candy is dropped from a house without turrets', () => {
  const house = houseFromReply({wall: 2.6, rise: 1.2, parts: [], decorations: [
    {piece: 'left', tool: 'mint', color: '#ffffff', x: 30, y: 30},
    {piece: 'turret-wall', tool: 'mint', color: '#ffffff', x: 157, y: 200}
  ]});
  assert.equal(house.design['turret-wall'].length, 0);
});

test('turret paint is kept with a custom house, and older files without it open', () => {
  const [wallPiece, roofPiece] = kitPanels('custom-260-120').filter(panel => panel.turret);
  assert.ok(contains(roofPiece, roofPiece.sector.x, roofPiece.sector.y + 20) && contains(wallPiece, 157, 200));
  const house = houseFromReply({wall: 2.6, rise: 1.2, parts: [wall, cone],
    decorations: [{piece: 'turret-wall', tool: 'mint', color: '#ffffff', x: 157, y: 200}]});
  assert.equal(house.design['turret-wall'].length, 1);
  const file = JSON.parse(encodeHouse(house.design, house.kit, undefined, house.environment, house.style));
  delete file.design['turret-wall'];
  assert.deepEqual(decodeHouse(JSON.stringify(file), true).design['turret-wall'], []);
});
