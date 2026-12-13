// Start a new piece before the previous one lands. The far walls arrive
// first so the viewer can still see the floor and the furnished room.
const flights = {
  floor:        [   0,  0, 1.25,  0],
  back:         [ 350,  0, 1.45, -2],
  left:         [ 750, -2, 1.65,  0],
  right:        [1200,  2, 1.65,  0],
  front:        [1650,  0, 1.45,  2],
  'roof-left':  [2300, -1.5, 2.4, 0],
  'roof-right': [2750,  1.5, 2.4, 0]
};
const duration = 1400;
export const revealDuration = 4700;

// A half-second plume fits between the last landing and the still frame.
export function sugarProgress(id, elapsed) {
  return progress(elapsed - flights[id][0] - duration, 500);
}

// Cinematic reveal order is derived from the saved design. Do not add replay,
// timestamps or sequence fields to the portable house format.
export function decorationRevealOrder(design, panels) {
 const entries=[];
 for(const [panelIndex,panel] of panels.entries()) {
  for(const [itemIndex,item] of (design[panel.id]||[]).entries()) {
   entries.push({panel,item,itemIndex,panelIndex,
    rank:item.layer ?? 1000000+(panelIndex*1000)+itemIndex});
  }
 }
 return entries.sort((a,b)=>a.rank-b.rank||a.panelIndex-b.panelIndex||a.itemIndex-b.itemIndex);
}

// Absolute elapsed time makes the path independent of the frame rate.
// Smoothstep gives zero speed at takeoff and landing.
export function progress(elapsed, span) {
  const t = Math.min(1, Math.max(0, elapsed / span));
  return t * t * (3 - 2 * t);
}

export function offset(id, elapsed) {
  const [start, x, y, z] = flights[id];
  const remaining = 1 - progress(elapsed - start, duration);
  return [x * remaining, y * remaining, z * remaining];
}

// Stamp shapes grow around a local anchor. Icing points are already in
// world coordinates, so scaling them would pull the stroke off the wall.
// Save the original material flags for both early exit and postcard capture.
export function decorationFlight(mesh, start) {
  const scale = mesh.scale.clone();
  const fades = [];
  if (mesh.userData.icing) {
    mesh.traverse(part => {
      if (!part.isMesh) return;
      const {material} = part;
      fades.push({material, opacity: material.opacity, transparent: material.transparent});
    });
  }

  function restore() {
    mesh.visible = true;
    mesh.scale.copy(scale);
    for (const {material, opacity, transparent} of fades) {
      material.opacity = opacity;
      material.transparent = transparent;
    }
  }

  function draw(elapsed) {
    const amount = progress(elapsed - start, 260);
    if (amount === 1) return restore();
    mesh.visible = amount > 0;
    if (!mesh.userData.icing) mesh.scale.copy(scale).multiplyScalar(amount);
    for (const {material, opacity} of fades) {
      material.transparent = true;
      material.opacity = opacity * amount;
    }
  }
  return {draw, restore};
}
