import {panels, contains} from './model.js';
import {tools} from './tools.js';

/** @typedef {{id: string, name: string, design: import('./model.js').Design}} Creation */
/** @typedef {{version: 1, creations: Creation[]}} Library */

export const SAVE_KEY = 'kidzone.gingerbread-workshop.creations.v1';
const toolIds = new Set(tools.map(tool => tool.id));

function validPoint(panel, point) {
  return Array.isArray(point) && point.length === 2 &&
    point.every(Number.isFinite) && contains(panel, point[0], point[1]);
}

function validDecoration(panel, item) {
  // The editor writes one point per stamp. Keep accepting older records with
  // extra points, checking each one even though only the first is drawn.
  return toolIds.has(item.tool) && /^#[0-9a-f]{6}$/i.test(item.color) &&
    Array.isArray(item.points) && item.points.length > 0 &&
    item.points.every(point => validPoint(panel, point)) &&
    (item.size === undefined || (Number.isFinite(item.size) && item.size >= 0.5 && item.size <= 2)) &&
    (item.layer === undefined || (Number.isSafeInteger(item.layer) && item.layer >= 1));
}

/**
 * Check one house independently of its browser name, ID and library version.
 * This checks existing saves. A future file importer also needs resource limits.
 * @returns {import('./model.js').Design}
 */
export function validateDesign(design) {
  for (const panel of panels) {
    const items = design?.[panel.id];
    if (!Array.isArray(items)) throw new Error('Invalid saved panel.');
    for (const item of items) {
      if (!validDecoration(panel, item)) throw new Error('Invalid saved decoration.');
    }
  }
  return design;
}

/** @returns {Library} */
export function validateLibrary(value) {
  if (value?.version !== 1 || !Array.isArray(value.creations) || value.creations.length > 20) {
    throw new Error('Unrecognized saved creations.');
  }
  for (const entry of value.creations) {
    if (typeof entry.id !== 'string' || typeof entry.name !== 'string' || entry.name.length > 60 || !entry.design) {
      throw new Error('Invalid saved creation.');
    }
    validateDesign(entry.design);
  }
  return value;
}

export function readCreations(storage) {
  const raw = storage.getItem(SAVE_KEY);
  return raw ? validateLibrary(JSON.parse(raw)).creations : [];
}

export function writeCreations(storage, creations) {
  // Validate before replacing the previous library so a bad edit cannot erase it.
  const library = validateLibrary({version: 1, creations});
  storage.setItem(SAVE_KEY, JSON.stringify(library));
}
