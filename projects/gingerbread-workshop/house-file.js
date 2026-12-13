import {validateDesign} from './design.js';
import {panels} from './model.js';

// Browser libraries and portable houses have separate versions. A file
// represents one seven-piece kit and contains no library or session metadata.
const format = 'kidzone-gingerbread';
const kit = 'cottage-7';
const maxBytes = 1024 * 1024;
const header = ['format', 'version', 'kit', 'design'];
const fields = ['tool', 'points', 'color', 'size', 'layer'];
const ids = panels.map(panel => panel.id);

function checkKeys(record, allowed) {
  if (!record || typeof record !== 'object' || Array.isArray(record) ||
      Object.keys(record).some(key => !allowed.includes(key))) {
    throw new Error('Unexpected house data.');
  }
}

function checkHouse(design) {
  checkKeys(design, ids);
  let items = 0;
  let samples = 0;
  for (const id of ids) {
    const list = design[id];
    if (!Array.isArray(list)) throw new Error('Missing house piece.');
    items += list.length;
    if (items > 500) throw new Error('Too many decorations.');
    for (const item of list) {
      checkKeys(item, fields);
      if (!Array.isArray(item.points)) throw new Error('Missing decoration points.');
      samples += item.points.length;
      if (samples > 30000 || (item.tool !== 'icing' && item.points.length !== 1)) {
        throw new Error('Unsupported drawing size.');
      }
      if (item.layer > 10000000) throw new Error('Unsupported layer.');
    }
  }
  return validateDesign(design);
}

export function encodeHouse(design) {
  const json = JSON.stringify({format, version: 1, kit, design: checkHouse(design)});
  if (new TextEncoder().encode(json).length > maxBytes) throw new Error('House file too large.');
  return json;
}

export function decodeHouse(json) {
  if (new TextEncoder().encode(json).length > maxBytes) throw new Error('House file too large.');
  const house = JSON.parse(json);
  checkKeys(house, header);
  if (house.format !== format || house.version !== 1 || house.kit !== kit) {
    throw new Error('Unsupported house format.');
  }
  return checkHouse(house.design);
}

export async function readHouse(file) {
  if (file.size > maxBytes) throw new Error('House file too large.');
  return decodeHouse(await file.text());
}
