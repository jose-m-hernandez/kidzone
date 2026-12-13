import {models,validRoom} from './model.js';
import {validateDesign} from './design.js';

/** @typedef {{id: string, name: string, kit?: string, design: import('./model.js').Design}} Creation */
/** @typedef {{version: 1, creations: Creation[]}} Library */

export const SAVE_KEY = 'kidzone.gingerbread-workshop.creations.v1';

/** @returns {Library} */
export function validateLibrary(value) {
  if (value?.version !== 1 || !Array.isArray(value.creations) || value.creations.length > 20) {
    throw new Error('Unrecognized saved creations.');
  }
  for (const entry of value.creations) {
    if (typeof entry.id !== 'string' || typeof entry.name !== 'string' || entry.name.length > 60 || !entry.design) {
      throw new Error('Invalid saved creation.');
    }
    if (entry.kit !== undefined && !models.some(model => model.id === entry.kit)) {
      throw new Error('Unknown house model.');
    }
    if (entry.room !== undefined && !validRoom(entry.room)) {
      throw new Error('Invalid room palette.');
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
