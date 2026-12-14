import {panels, contains, canRotateStamp} from './model.js';
import {tools} from './tools.js';

const toolIds = new Set(tools.map(tool => tool.id));

function validPoint(panel, point) {
  return Array.isArray(point) && point.length === 2 &&
    point.every(Number.isFinite) && contains(panel, point[0], point[1]);
}

function validDecoration(panel, item) {
  // RegExp.test converts its input to text, so even ['#ffffff'] would match.
  if (!item || typeof item.color !== 'string') return false;

  // The editor writes one point per stamp. Keep accepting older records with
  // extra points, checking each one even though only the first is drawn.
  return toolIds.has(item.tool) && /^#[0-9a-f]{6}$/i.test(item.color) &&
    Array.isArray(item.points) && item.points.length > 0 &&
    item.points.every(point => validPoint(panel, point)) &&
    (item.size === undefined || (Number.isFinite(item.size) && item.size >= 0.5 && item.size <= 2)) &&
    (item.rotation === undefined || (canRotateStamp(item.tool) && Number.isInteger(item.rotation) && item.rotation >= 0 && item.rotation < 360)) &&
    (item.layer === undefined || (Number.isSafeInteger(item.layer) && item.layer >= 1));
}

/**
 * Check one house independently of its browser name, ID and library version.
 * This checks existing saves. A future file importer also needs resource limits.
 * @returns {import('./model.js').Design}
 */
export function validateDesign(design, panelList = panels) {
  for (const panel of panelList) {
    if (panel.optional && design && design[panel.id] === undefined) design[panel.id] = [];
    const items = design?.[panel.id];
    if (!Array.isArray(items)) throw new Error('Invalid saved panel.');
    for (const item of items) {
      if (!validDecoration(panel, item)) throw new Error('Invalid saved decoration.');
    }
  }
  return design;
}
