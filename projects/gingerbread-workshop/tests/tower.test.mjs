import test from 'node:test';
import assert from 'node:assert/strict';
import {contains, createDesign, kitPanels, panelLayout} from '../model.js';
import {decodeHouse, encodeHouse} from '../house-file.js';

test('the round tower has a wrapped wall and a fan-shaped roof', () => {
  const [wall, roof] = kitPanels('tower-7');
  assert.deepEqual([wall.id, roof.id], ['tower-wall', 'tower-roof']);
  assert.ok(wall.w > 800 && contains(wall, 0, 0) && contains(wall, wall.w, wall.h));
  const {x, y, radius} = roof.sector;
  assert.ok(contains(roof, x, y) && contains(roof, x, y + radius - 1));
  assert.ok(!contains(roof, x, y - radius / 2), 'the gap in the fan is not roof');
  assert.equal(panelLayout(wall, 'tower-7').door.x, wall.w / 2 - 40);
  const design = createDesign(kitPanels('tower-7'));
  design['tower-wall'].push({tool: 'mint', color: '#ffffff', points: [[40, 40]], layer: 1});
  assert.equal(decodeHouse(encodeHouse(design, 'tower-7'), true).design['tower-wall'].length, 1);
});

test('the mushroom has a stem and a disc cap, with starter spots', async () => {
  const {starter} = await import('../starters.js');
  const [stem, cap] = kitPanels('mushroom-7');
  assert.deepEqual([stem.id, cap.id], ['stem', 'cap']);
  assert.ok(contains(cap, cap.sector.x, cap.sector.y - cap.sector.radius + 1) && !contains(cap, 2, 2));
  const design = starter('mushroom-7', true);
  assert.equal(design.cap.length, 6);
  assert.equal(decodeHouse(encodeHouse(design, 'mushroom-7'), true).design.cap.length, 6);
});
