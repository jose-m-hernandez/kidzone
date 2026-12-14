import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inflateRawSync} from 'node:zlib';
import {archive, paths} from '../archive.js';
import {decodeHouse, encodeHouse} from '../house-file.js';
import {starter} from '../starters.js';

async function readViewerEntry(file) {
  const bytes = Buffer.from(await file.arrayBuffer());
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  const method = bytes.readUInt16LE(8);
  assert.ok(method === 0 || method === 8);
  const packedSize = bytes.readUInt32LE(18);
  const originalSize = bytes.readUInt32LE(22);
  const start = 30 + bytes.readUInt16LE(26);
  assert.equal(bytes.toString('utf8', 30, start), 'Open my gingerbread house.html');
  const end = start + packedSize;
  const packed = bytes.subarray(start, end);
  const html = method === 8 ? inflateRawSync(packed) : packed;
  assert.equal(html.length, originalSize);
  assert.equal(bytes.readUInt32LE(end), 0x02014b50);
  assert.equal(bytes.readUInt16LE(end + 10), method);
  assert.equal(bytes.readUInt32LE(end + 16), bytes.readUInt32LE(14));
  assert.equal(bytes.readUInt32LE(end + 20), packedSize);
  assert.equal(bytes.readUInt32LE(end + 24), originalSize);
  assert.equal(bytes.readUInt32LE(end + 42), 0);
  const trailer = bytes.length - 22;
  assert.equal(bytes.readUInt32LE(trailer), 0x06054b50);
  assert.equal(bytes.readUInt16LE(trailer + 10), 1);
  assert.equal(bytes.readUInt32LE(trailer + 16), end);
  return {method, html: html.toString('utf8')};
}

test('the offline viewer ships the chosen house without workshop UI or library code', async () => {
  const assets = {};
  for (const path of paths) assets[path] = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  assets['viewer.js'] += '\n// </ScRiPt><script>unexpected()</script><!--\n';
  const environment = {night: true, snow: false, scenery: 'dutch'};
  const house = encodeHouse(starter('aframe-7', true), 'aframe-7', undefined, environment);
  const file = await archive(house, {}, assets);
  const result = await readViewerEntry(file);
  assert.equal(result.method, 8);
  assert.ok(file.size < 500_000);
  const {html} = result;
  const compression = globalThis.CompressionStream;
  try {
    globalThis.CompressionStream = undefined;
    const fallback = await readViewerEntry(await archive(house, {}, assets));
    assert.equal(fallback.method, 0);
    assert.equal(fallback.html, html);
  } finally {
    globalThis.CompressionStream = compression;
  }
  assert.match(html, /<style>[\s\S]+?<\/style>/);
  assert.match(html, /Step inside/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<input\b|Save house/);
  for (const path of ['KIDZONE-LICENSE.txt', 'vendor/THREE-LICENSE.txt']) {
    assert.ok(html.includes(assets[path]), `Includes the full ${path}`);
  }
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 2);
  const [payload, bootstrap] = scripts;
  assert.match(payload[0], /^<script type="application\/json" id="viewer-data">/);
  assert.doesNotMatch(payload[1], /</);
  assert.match(bootstrap[1], /JSON\.parse\(document\.getElementById\('viewer-data'\)\.textContent\)/);
  const {sources, house: bundledHouse, settings} = JSON.parse(payload[1]);
  assert.deepEqual(sources, Object.fromEntries(paths.filter(path => path.endsWith('.js')).map(path => [path, assets[path]])));
  const {environment: ignoredEnvironment, ...designAndKit} = decodeHouse(house, true);
  assert.deepEqual(bundledHouse, designAndKit);
  assert.deepEqual(settings, environment);
  assert.doesNotMatch(payload[1], /"app\.js"|"saves\.js"|"history\.js"|workshopHouse/);
});

test('the archive rejects house data with script markup in a decoration', async () => {
  const house = JSON.parse(encodeHouse(starter('aframe-7', true), 'aframe-7'));
  house.design.front[0].color = '</script><script>unexpected()</script>';
  await assert.rejects(archive(JSON.stringify(house), {}, {}), /Invalid saved decoration/);
});
