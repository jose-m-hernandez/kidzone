import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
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
