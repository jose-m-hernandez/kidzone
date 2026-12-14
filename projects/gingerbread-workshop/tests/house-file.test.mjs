import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {candyParts} from '../candy.js';
import {createDesign, models, panels, kitPanels, panelLayout, reflect} from '../model.js';
import {createHistory} from '../history.js';
import {offset, revealDuration} from '../assembly.js';
import {readLibrary, writeCreations} from '../saves.js';
import {decodeHouse, encodeHouse, readHouse} from '../house-file.js';

const example = JSON.parse(await readFile(new URL('../examples/star-cottage.json', import.meta.url), 'utf8'));

test('one house round-trips without any library metadata', async () => {
  const text = encodeHouse(example);
  assert.deepEqual(Object.keys(JSON.parse(text)), ['format', 'version', 'kit', 'design']);
  const opened = await readHouse(new Blob([text]));
  assert.deepEqual(opened, example);
  opened.front[0].points[0][0] = 0;
  assert.equal(example.front[0].points[0][0], 160);
});

test('reject oversized input before reading it or constructing geometry', async () => {
  await assert.rejects(readHouse({size: 1048577, text: () => assert.fail()}), /too large/);
  const large = structuredClone(example);
  large.front = Array(501).fill(example.front[0]);
  assert.throws(() => encodeHouse(large), /Too many/);
  large.front = [{...example.front[0], points: Array(30001).fill([0, 120])}];
  assert.throws(() => encodeHouse(large), /size/);
});

test('unknown versions, metadata, artwork and off-panel points cannot load', () => {
  for (const change of [
    h => h.version++, h => h.kit = 'other', h => h.name = 'private',
    h => h.design.attic = [], h => delete h.design.floor,
    h => h.design.front[0].note = 'extra', h => h.design.front[0].tool = 'unknown',
    h => h.design.front[0].points.push([0, 0]),
    h => h.design['roof-left'][0].points.push([1, 1])
  ]) {
    const house = JSON.parse(encodeHouse(example));
    change(house);
    assert.throws(() => decodeHouse(JSON.stringify(house)));
  }
});

test('all three house profiles retain the same drawing coordinates', () => {
  for (const kit of ['cottage-7', 'aframe-7', 'lodge-7']) {
    assert.deepEqual(decodeHouse(encodeHouse(example, kit), true), {kit, design: example});
  }
});

import {starter} from '../starters.js';
test('each starter is a fresh editable house with portable decorations', () => {
  for (const kit of ['cottage-7','aframe-7','lodge-7']) {
    const decorated = starter(kit, true);
    assert.ok(decorated.front.length);
    assert.deepEqual(decodeHouse(encodeHouse(decorated, kit)), decorated);
    decorated.front.length = 0;
    assert.ok(starter(kit, true).front.length);
    assert.equal(starter(kit, false).front.length, 0);
  }
});

test('quilt and rug palettes round-trip with a house file', () => {
 const room={quilt:'#ce5262',rug:'#65a596'};
 const text=encodeHouse(example,'cottage-7',room);
 assert.deepEqual(decodeHouse(text,true),{kit:'cottage-7',design:example,room});
 assert.throws(()=>encodeHouse(example,'cottage-7',{quilt:'red',rug:'#65a596'}),/room palette/i);
});

test('room values must match the selectable colors for each furnishing', () => {
  const valid = {quilt: '#739b91', rug: '#fff7e3'};
  for (const quilt of [['#ce5262'], '#123456', valid.rug]) {
    const room = {...valid, quilt};
    assert.throws(() => encodeHouse(example, 'cottage-7', room), /room palette/i);
    const input = {...JSON.parse(encodeHouse(example)), room};
    assert.throws(() => decodeHouse(JSON.stringify(input), true), /room palette/i);
  }
});

test('candy cane angles travel with a house and mirror with the cane', () => {
  const design = createDesign();
  const panel = panels.find(piece => piece.id === 'front');
  const cane = {tool: 'candy-cane', color: '#ffffff', points: [[150, 200]], rotation: 90};
  const mirrored = reflect(panel, cane);
  assert.equal(mirrored.rotation, 270);
  assert.deepEqual(reflect(panel, mirrored), cane);
  const [originalPoint] = candyParts(cane.tool, cane.color)[0].points;
  const [turnedPoint] = candyParts(cane.tool, cane.color, cane.rotation)[0].points;
  assert.ok(Math.abs(turnedPoint[0] + originalPoint[1]) < 1e-9);
  assert.ok(Math.abs(turnedPoint[1] - originalPoint[0]) < 1e-9);
  design.front.push(cane, mirrored, {...cane, rotation: 15}, {tool: 'snowflake', color: '#ffffff', points: [[250, 200]], rotation: 30},
    {tool: 'arched-window', color: '#ffffff', points: [[250, 220]], rotation: 15});
  assert.deepEqual(decodeHouse(encodeHouse(design)), design);
  for (const invalid of [{...cane, rotation: 360}, {...cane, tool: 'gumdrop'}]) {
    design.front = [invalid];
    assert.throws(() => encodeHouse(design), /Invalid saved decoration/);
  }
});

test('every cabin kit round-trips with the environment independent of its panel artwork', () => {
  const environment = {scenery: 'dutch', night: true, snow: false};
  for (const {id: kit} of models.filter(model => !model.round)) {
    const original = {kit, design: example, environment};
    assert.deepEqual(decodeHouse(encodeHouse(example, kit, undefined, environment), true), original);
  }
  for (const invalid of [null, {scenery: 'unknown'}, {night: 1}, {snow: 'false'}, {other: true}]) {
    assert.throws(() => encodeHouse(example, 'cottage-7', undefined, invalid));
  }
});

test('an L-shaped kit uses its own six walls and four horizontal or sloped panels', () => {
  const wallHeight = 2.6;
  const outline = [[-2, -2], [-2, 2], [0, 2], [0, 0], [2, 0], [2, -2]];
  const walls = outline.map(([x, z], i) => {
    const [nextX, nextZ] = outline[(i + 1) % outline.length];
    return {
      id: `wall-${i + 1}`, name: `Wall ${i + 1}`, w: 400, h: 260, role: 'wall',
      pose: {origin: [x, wallHeight, z], across: [nextX - x, 0, nextZ - z], down: [0, -wallHeight, 0]}
    };
  });
  const horizontal = (id, role, y, z, width, depth) => ({
    id, name: id, role, w: width * 100, h: depth * 100,
    pose: {origin: [-2, y, z], across: [width, 0, 0], down: [0, 0, depth]}
  });
  const kit = {
    id: 'lodge-l-test', name: 'Kitchen Wing', wall: wallHeight, rise: 0,
    panels: [...walls, horizontal('main-roof', 'roof', wallHeight, -2, 4, 2),
      horizontal('wing-roof', 'roof', wallHeight, 0, 2, 2),
      horizontal('main-floor', 'floor', 0, -2, 4, 2),
      horizontal('wing-floor', 'floor', 0, 0, 2, 2)]
  };
  models.push(kit);
  try {
    const parts = kitPanels(kit.id);
    assert.equal(parts.filter(panel => panel.role === 'wall').length, 6);
    assert.equal(parts.length, 10);
    const innerWall = panelLayout(walls[2], kit.id);
    assert.equal(innerWall.width, 200);
    assert.equal(innerWall.projectX(200), 100);
    assert.equal(innerWall.unprojectX(100), 200);
    assert.throws(() => panelLayout({...walls[0], pose: {...walls[0].pose, down: [0, -2, 1]}}, kit.id), /perpendicular/);
    assert.deepEqual(offset('wall-6', revealDuration), [0, 0, 0]);

    const design = createDesign(parts);
    const history = createHistory(design, parts);
    const stamp = {tool: 'star', color: '#fff3d5', points: [[200, 130]]};
    assert.equal(history.add('wall-6', stamp), true);
    assert.equal(history.remove('wall-6', 0), true);
    history.undo('wall-6');
    assert.deepEqual(design['wall-6'][0], {...stamp, layer: 1});
    assert.deepEqual(decodeHouse(encodeHouse(design, kit.id), true), {kit: kit.id, design});

    let raw = null;
    const storage = {getItem: () => raw, setItem: (_, value) => { raw = value; }};
    const entry = {id: 'wing', name: 'Kitchen Wing', kit: kit.id, design};
    writeCreations(storage, [entry], entry.id);
    assert.deepEqual(readLibrary(storage).creations, [entry]);
    assert.throws(() => encodeHouse(design, 'cottage-7'));
  } finally {
    models.pop();
  }
});
