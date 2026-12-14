// A house's own look: paint colors, and simple solids that add towers, porches
// and whatever else a description asks for. It is plain data with limits, so a
// house file or a reply can never add anything but shapes and colors. This file
// has no imports: the offline viewer ships it as it is.
export const shapes = ['box', 'cylinder', 'cone', 'pyramid', 'dome', 'sphere', 'ring'];
export const paintNames = ['walls', 'roof', 'trim', 'door'];
export const maxParts = 60;

const color = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : null;
const within = (value, low, high) => Math.round(Math.max(low, Math.min(high, value)) * 100) / 100;
const triple = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);

function cleanPart(part) {
  if (!part || !shapes.includes(part.shape) || !color(part.color) || !triple(part.at) || !triple(part.size)) return null;
  // "at" is the middle of the part's base. The house spans -2 to 2.
  const at = [within(part.at[0], -4, 4), within(part.at[1], 0, 7), within(part.at[2], -4, 4)];
  const size = [within(part.size[0], 0.05, 4), within(part.size[1], 0.05, 5), within(part.size[2], 0.05, 4)];
  const clean = {shape: part.shape, at, size, color: color(part.color)};
  if (triple(part.tilt)) {
    const tilt = part.tilt.map(angle => within(angle, -180, 180));
    if (tilt.some(Boolean)) clean.tilt = tilt;
  }
  return clean;
}

// The front door and the step before it stay clear.
function blocksDoor({at: [x, y, z], size: [width, , depth]}) {
  return Math.abs(x) - width / 2 < 0.5 && y < 1.4 && z + depth / 2 > 1.9 && z - depth / 2 < 3.5;
}

// Returns only what is usable, or undefined when nothing is.
export function cleanStyle(style) {
  if (!style || typeof style !== 'object') return undefined;
  const clean = {};
  const paint = {};
  for (const name of paintNames) {
    const value = color(style.paint?.[name]);
    if (value) paint[name] = value;
  }
  if (Object.keys(paint).length) clean.paint = paint;
  if (Array.isArray(style.parts)) {
    const parts = style.parts.slice(0, maxParts).map(cleanPart).filter(part => part && !blocksDoor(part));
    if (parts.length) clean.parts = parts;
  }
  return Object.keys(clean).length ? clean : undefined;
}

// How far the parts reach beyond an ordinary house, so cameras can step back.
export function partsReach(style) {
  let top = 0, side = 2.2;
  for (const {at, size} of style?.parts ?? []) {
    top = Math.max(top, at[1] + size[1]);
    side = Math.max(side, Math.abs(at[0]) + size[0] / 2, Math.abs(at[2]) + size[2] / 2);
  }
  return {top, side};
}

// The parts a maker can paint: tall round walls, and the cones that cap them.
// All of a house's turrets show the same two drawings.
export function turrets(style) {
  const parts = style?.parts ?? [];
  const walls = parts.filter(part => part.shape === 'cylinder' && part.size[0] >= 0.5 && part.size[1] >= 1.2);
  const roofs = parts.filter(cone => cone.shape === 'cone' && walls.some(wall =>
    Math.hypot(cone.at[0] - wall.at[0], cone.at[2] - wall.at[2]) < 0.35 &&
    Math.abs(cone.at[1] - wall.at[1] - wall.size[1]) < 0.45));
  return {walls, roofs};
}
