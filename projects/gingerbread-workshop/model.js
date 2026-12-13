// Panel units stay the same when the editor resizes. The 3D view maps them
// onto a house face by dividing x by its width and y by its height.
export const panels = /** @type {const} */ ([
 {id:'front',name:'Front wall',w:400,h:380,gable:true},
 {id:'back',name:'Back wall',w:400,h:380,gable:true},
 {id:'left',name:'Left wall',w:400,h:260},
 {id:'right',name:'Right wall',w:400,h:260},
 {id:'roof-left',name:'Left roof',w:440,h:257},
 {id:'roof-right',name:'Right roof',w:440,h:257},
 {id:'floor',name:'Floor',w:400,h:400}
]);

/**
 * @typedef {typeof panels[number]['id']} PanelId
 * @typedef {[number, number]} Point
 * @typedef {object} Decoration
 * @property {import('./tools.js').ToolId} tool
 * @property {string} color Six hexadecimal digits prefixed with #.
 * @property {Point[]} points At least one point, including for a dot of icing.
 * @property {number} [size] Scale from 0.5 to 2. Older saves default to 1.
 * @property {number} [layer] Drawing order across panels, absent in older saves.
 */

/** @typedef {Record<PanelId, Decoration[]>} Design */

// The sloping edges meet at (200, 0) and reach the walls at y = 120.
export function contains(panel,x,y){return x>=0&&x<=panel.w&&y>=0&&y<=panel.h&&(!panel.gable||y>=120*Math.abs(x-200)/200);}
/** @returns {Design} */
export function createDesign() {
  // Make a fresh array for every panel so drawing on one never changes another.
  return /** @type {Design} */ (Object.fromEntries(panels.map(p => [p.id, []])));
}
/**
 * @param {Design} design
 * @param {PanelId} id
 * @param {Decoration} item
 * @param {number} [layer] History can reserve layers for undone edits.
 */
export function addDecoration(design, id, item, layer = nextLayer(design)) {
  const panel = panels.find(p => p.id === id);
  if (!panel || !item.points.length || !item.points.every(([x, y]) => contains(panel, x, y))) {
    return false;
  }
  // Copy the nested points too. The editor can keep moving its cursor after placement.
  design[id].push({...structuredClone(item), layer});
  return true;
}
export function undo(design,id){return design[id].pop();}
export function moveInside(position,yaw,distance){const x=position.x-Math.sin(yaw)*distance,z=position.z-Math.cos(yaw)*distance;
 const blocked=(x>-.8&&x<.65&&z>-.95&&z<1.35)||(x> -1.75&&x<-.85&&z>-.95&&z<-.05);
 return Math.abs(x)>1.7||Math.abs(z)>1.7||blocked?position:{x,z};}

export function decorationScale(item){return Math.max(.5,Math.min(2,Number(item.size)||1));}

export function nextLayer(design){return 1+Math.max(0,...Object.values(design).flat().map(item=>item.layer||0));}

// Each slope is drawn looking at it from outside. Their horizontal axes
// point in opposite directions, while both run downhill from the ridge.
export function oppositeRoof(id) {
  if (id === 'roof-left') return 'roof-right';
  if (id === 'roof-right') return 'roof-left';
  return null;
}

export function mirrorRoof(panel, items) {
  if (!oppositeRoof(panel.id)) throw new Error('Choose a roof piece.');
  return items.map(item => reflect(panel, item));
}

export function reflect(panel, item) {
  return {
    ...item,
    tool: item.tool === 'candy-cane' ? 'candy-cane-flipped'
      : item.tool === 'candy-cane-flipped' ? 'candy-cane' : item.tool,
    points: item.points.map(([x, y]) => [panel.w - x, y])
  };
}

// All three kits use the same drawing paper. Only the height of the walls
// and the rise above the eaves change when we fold it into a house.
export const models = [
  {id: 'cottage-7', name: 'Peppermint Cottage', wall: 2.6, rise: 1.2},
  {id: 'aframe-7', name: 'Starry Cabin', wall: 0.85, rise: 3.6},
  {id: 'lodge-7', name: 'Maple Lodge', wall: 3.25, rise: 0.65}
];

export function partner(id) {
  if (id === 'left') return 'right';
  if (id === 'right') return 'left';
  return oppositeRoof(id);
}

// Files keep the original panel coordinates. On screen, 100 drawing units
// equal one 3D unit in BOTH directions, so a circle stays round. A gable
// needs two scales because the wall and the triangle meet at the eaves.
export function panelLayout(panel, kit) {
  const {wall, rise} = models.find(model => model.id === kit);
  const eave = rise * 100;
  const height = panel.gable ? eave + wall * 100
    : oppositeRoof(panel.id) ? Math.hypot(220, 110 * rise)
    : panel.id === 'floor' ? panel.h : wall * 100;

  function project(y) {
    if (!panel.gable) return y * height / panel.h;
    return y <= 120 ? y * eave / 120 : eave + (y - 120) * wall * 100 / 260;
  }
  function unproject(y) {
    if (!panel.gable) return y * panel.h / height;
    return y <= eave ? y * 120 / eave : 120 + (y - eave) * 260 / (wall * 100);
  }
  const path = panel.gable
    ? `M0 ${eave}L200 0L400 ${eave}V${height}H0Z`
    : `M0 0H${panel.w}V${height}H0Z`;
  return {height, project, unproject, path};
}

export const roomPalettes = {
 quilt: [['Sage','#739b91'],['Berry','#ce5262'],['Mint','#65a596']],
 rug: [['Vanilla','#fff7e3'],['Berry','#ce5262'],['Mint','#65a596']]
};
export const defaultRoom = {quilt: roomPalettes.quilt[0][1], rug: roomPalettes.rug[0][1]};
export function validRoom(room) {
  if (!room || typeof room !== 'object' || Array.isArray(room)) return false;
  const fields = Object.keys(roomPalettes);
  return Object.keys(room).length === fields.length && fields.every(key =>
    Object.hasOwn(room, key) && roomPalettes[key].some(([, hex]) => room[key] === hex));
}
