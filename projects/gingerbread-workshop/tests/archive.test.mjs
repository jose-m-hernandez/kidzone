import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {archive, paths} from '../archive.js';
import {encodeHouse} from '../house-file.js';
import {starter} from '../starters.js';

test('the offline viewer ships the chosen house without workshop UI or library code', async () => {
  const assets = {};
  for (const path of paths) assets[path] = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  const house = encodeHouse(starter('aframe-7', true), 'aframe-7');
  const file = await archive(house, {night: true, snow: false, scenery: 'beach'}, assets);
  // Read local ZIP headers. The writer uses stored (uncompressed) entries.
  const data = new DataView(await file.arrayBuffer());
  const files = {};
  let offset = 0;
  while (data.getUint32(offset, true) === 0x04034b50) {
    const length = data.getUint32(offset + 18, true);
    const nameStart = offset + 30;
    const start = nameStart + data.getUint16(offset + 26, true);
    const name = await file.slice(nameStart, start).text();
    offset = start + length;
    files[name] = await file.slice(start, offset).text();
  }
  assert.deepEqual(Object.keys(files), ['index.html','viewer.js','KIDZONE-LICENSE.txt','THREE-LICENSE.txt']);
  assert.match(files['index.html'], /Step inside/);
  assert.doesNotMatch(files['index.html'], /editor|input|Save house/);
  assert.ok(files['viewer.js'].includes(house));
  assert.match(files['viewer.js'], /"night":true,"snow":false,"scenery":"beach"/);
  assert.doesNotMatch(files['viewer.js'], /"app\.js"|"saves\.js"|"history\.js"|workshopHouse/);
});
