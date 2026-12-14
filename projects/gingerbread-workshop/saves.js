import {isKit,kitPanels,validRoom,validEnvironment} from './model.js';
import {validateDesign} from './design.js';
import {cleanStyle} from './parts.js';

/** @typedef {{id: string, name: string, kit?: string, scenery?: string, night?: boolean, snow?: boolean, design: import('./model.js').Design}} Creation */
/** @typedef {{version: 1, creations: Creation[]}} Library */

export const SAVE_KEY = 'kidzone.gingerbread-workshop.creations.v1';

const houseAdjectives = ['Cozy', 'Frosted', 'Twinkling', 'Candied', 'Snowy', 'Sunny'];
const houseNames = ['Cookie Corner', 'Sugar Nook', 'Candy Cabin', 'Icing Lodge', 'Gumdrop Grove', 'Gingerbread Hideaway'];

export function suggestHouseName(names, random = Math.random) {
  const used = new Set(names.map(name => name.trim().toLowerCase()));
  const available = houseAdjectives.flatMap(adjective => houseNames.map(name => `${adjective} ${name}`))
    .filter(name => !used.has(name.toLowerCase()));
  return available[Math.floor(random() * available.length)];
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
    if (entry.kit !== undefined && !isKit(entry.kit)) {
      throw new Error('Unknown house model.');
    }
    if (entry.room !== undefined && !validRoom(entry.room)) {
      throw new Error('Invalid room palette.');
    }
    if (!validEnvironment(entry)) throw new Error('Invalid saved environment.');
    validateDesign(entry.design, kitPanels(entry.kit));
    if (entry.style !== undefined) entry.style = cleanStyle(entry.style);
  }
  return value;
}

export function readLibrary(storage) {
  const raw = storage.getItem(SAVE_KEY);
  return raw === null ? {version: 1, creations: []} : validateLibrary(JSON.parse(raw));
}

export function readCreations(storage) {
  return readLibrary(storage).creations;
}

export function writeCreations(storage, creations, activeId) {
  const library = {...readLibrary(storage), creations};
  if (activeId !== undefined) library.activeId = activeId;
  validateLibrary(library);
  storage.setItem(SAVE_KEY, JSON.stringify(library));
}
