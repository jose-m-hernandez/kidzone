import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateDesign} from '../design.js';
import {readCreations, writeCreations} from '../saves.js';

test('the documented Star Cottage survives a browser save and reload', async () => {
  const file = new URL('../examples/star-cottage.json', import.meta.url);
  const original = JSON.parse(await readFile(file, 'utf8'));
  const design = validateDesign(structuredClone(original));

  // Only the browser copy needs a name and ID. Keep the example portable.
  const values = new Map();
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  writeCreations(storage, [{id: 'example', name: 'Star Cottage', design}]);

  // Editing after saving must leave the saved stroke and stamp intact.
  design.front.length = 0;
  design['roof-left'].length = 0;
  const [copy] = readCreations(storage);
  assert.deepEqual(copy.design, original);
});
