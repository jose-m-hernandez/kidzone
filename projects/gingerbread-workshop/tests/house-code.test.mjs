import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeCode, encodeCode} from '../house-code.js';

const json = JSON.stringify({format: 'kidzone-gingerbread', note: 'icing '.repeat(200)});

test('a house code round-trips, is shorter, and survives line wrapping', async () => {
  const code = await encodeCode(json);
  assert.ok(code.startsWith('GH1.'));
  assert.ok(code.length < json.length);
  assert.equal(await decodeCode(`  ${code.slice(0, 20)}\n${code.slice(20)}  `), json);
});

test('plain house file text is accepted', async () => {
  assert.equal(await decodeCode(json), json);
});

test('other text, damaged codes and oversized codes are refused', async () => {
  await assert.rejects(decodeCode('hello'));
  await assert.rejects(decodeCode('GH1.not a code'));
  await assert.rejects(decodeCode(await encodeCode('x'.repeat(2 * 1024 * 1024))));
});
