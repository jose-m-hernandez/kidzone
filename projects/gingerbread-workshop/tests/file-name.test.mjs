import test from 'node:test';
import assert from 'node:assert/strict';
import {fileName} from '../keepsakes.js';

test('a download is named after the house', () => {
  assert.equal(fileName('  Dragon  Tower ', 'png', 'x'), 'Dragon-Tower.png');
  assert.equal(fileName("The Dragon's Castle", 'zip', 'x'), "The-Dragon's-Castle.zip");
  assert.equal(fileName('a/b\\c: d?*"<>|', 'json', 'x'), 'a-b-c-d.json');
  assert.equal(fileName('..', 'png', 'gingerbread-postcard'), 'gingerbread-postcard.png');
  assert.equal(fileName('y'.repeat(90), 'png', 'x').length, 64);
});
