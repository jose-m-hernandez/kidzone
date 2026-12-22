import {validateDesign} from './design.js';
import {isKit, kitPanels, models, validRoom, validEnvironment} from './model.js';
import {cleanStyle} from './parts.js';

// Browser libraries and portable houses have separate versions. A file
// represents one registered kit and contains no library or session metadata.
const format = 'kidzone-gingerbread';

const maxBytes = 1024 * 1024;
// The most decorations one house file may hold, counted across all panels.
// The editor shares this number (app.js refuses a placement that would pass it),
// so a house the editor will let you make can always be downloaded.
// checkHouse below enforces it on both download and open, so changing it changes
// what a house file may contain: review both sides together.
export const maxDecorations = 500;
// The same promise for drawing points (a stamp is one, icing is many): the
// editor and undo/redo stop here so a long scribble can still be downloaded.
export const maxSamples = 30000;
export const sampleCount = lists => lists.reduce((total, list) =>
  list.reduce((n, item) => n + item.points.length, total), 0);
const header = ['format', 'version', 'kit', 'design', 'room', 'environment', 'style'];
const fields = ['tool', 'points', 'color', 'size', 'layer', 'rotation'];

function checkKeys(record, allowed) {
  if (!record || typeof record !== 'object' || Array.isArray(record) ||
      Object.keys(record).some(key => !allowed.includes(key))) {
    throw new Error('Unexpected house data.');
  }
}

function checkHouse(design, kit) {
  const panels = kitPanels(kit);
  const ids = panels.map(panel => panel.id);
  checkKeys(design, ids);
  let items = 0;
  let samples = 0;
  for (const panel of panels) {
    const {id} = panel;
    if (panel.optional && design[id] === undefined) design[id] = [];
    const list = design[id];
    if (!Array.isArray(list)) throw new Error('Missing house piece.');
    items += list.length;
    if (items > maxDecorations) throw new Error('Too many decorations.');
    for (const item of list) {
      checkKeys(item, fields);
      if (!Array.isArray(item.points)) throw new Error('Missing decoration points.');
      samples += item.points.length;
      if (samples > maxSamples || (item.tool !== 'icing' && item.points.length !== 1)) {
        throw new Error('Unsupported drawing size.');
      }
      if (item.layer > 10000000) throw new Error('Unsupported layer.');
    }
  }
  return validateDesign(design, panels);
}

function checkEnvironment(environment) {
  checkKeys(environment, ['scenery', 'night', 'snow']);
  if (!validEnvironment(environment)) throw new Error('Invalid house environment.');
}

export function encodeHouse(design, kit = models[0].id, room, environment, style) {
  if (!isKit(kit)) throw new Error('Unknown model.');
  const checked = checkHouse(design, kit);
  const house = {format, version: 1, kit, design: checked};
  if (room !== undefined) {
   if (!validRoom(room)) throw new Error('Invalid room palette.');
   house.room = {...room};
  }
  if (environment !== undefined) {
    checkEnvironment(environment);
    house.environment = {...environment};
  }
  const look = cleanStyle(style);
  if (look) house.style = look;
  const json = JSON.stringify(house);
  if (new TextEncoder().encode(json).length > maxBytes) throw new Error('House file too large.');
  return json;
}

export function decodeHouse(json, withKit = false) {
  if (new TextEncoder().encode(json).length > maxBytes) throw new Error('House file too large.');
  const house = JSON.parse(json);
  checkKeys(house, header);
  if (house.format !== format || house.version !== 1 || !isKit(house.kit)) {
    throw new Error('Unsupported house format.');
  }
  const design = checkHouse(house.design, house.kit);
  if (house.room !== undefined && !validRoom(house.room)) throw new Error('Invalid room palette.');
  if (house.environment !== undefined) checkEnvironment(house.environment);
  if (!withKit) return design;
  const result = {design, kit: house.kit};
  if (house.room !== undefined) result.room = {...house.room};
  if (house.environment !== undefined) result.environment = {...house.environment};
  const look = cleanStyle(house.style);
  if (look) result.style = look;
  return result;
}

export async function readHouse(file, withKit = false) {
  if (file.size > maxBytes) throw new Error('House file too large.');
  return decodeHouse(await file.text(), withKit);
}
