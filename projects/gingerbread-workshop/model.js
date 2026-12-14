// Panel units stay the same when the editor resizes. The 3D view maps them
// onto a house face by dividing x by its width and y by its height.
export const panels = /** @type {const} */ ([
 {id:'front',name:'Front wall',w:400,h:380,gable:true,role:'wall'},
 {id:'back',name:'Back wall',w:400,h:380,gable:true,role:'wall'},
 {id:'left',name:'Left wall',w:400,h:260,role:'wall',mirror:'right',side:'L',window:true},
 {id:'right',name:'Right wall',w:400,h:260,role:'wall',mirror:'left',side:'R',window:true},
 {id:'roof-left',name:'Left roof',w:440,h:257,role:'roof',mirror:'roof-right',side:'L',chimney:false},
 {id:'roof-right',name:'Right roof',w:440,h:257,role:'roof',mirror:'roof-left',side:'R',chimney:true},
 {id:'floor',name:'Floor',w:400,h:400,role:'floor'}
]);

/**
 * @typedef {string} PanelId
 * @typedef {[number, number]} Point
 * @typedef {object} Decoration
 * @property {import('./tools.js').ToolId} tool
 * @property {string} color Six hexadecimal digits prefixed with #.
 * @property {Point[]} points At least one point, including for a dot of icing.
 * @property {number} [size] Scale from 0.5 to 2. Older saves default to 1.
 * @property {number} [rotation] Clockwise angle in degrees for directional stamps.
 * @property {number} [layer] Drawing order across panels, absent in older saves.
 */

/** @typedef {Record<PanelId, Decoration[]>} Design */

// The sloping edges meet at (200, 0) and reach the walls at y = 120.
export function contains(panel,x,y){return x>=0&&x<=panel.w&&y>=0&&y<=panel.h&&(!panel.gable||y>=120*Math.abs(x-200)/200);}
/** @returns {Design} */
export function createDesign(panelList = panels) {
  // Make a fresh array for every panel so drawing on one never changes another.
  return /** @type {Design} */ (Object.fromEntries(panelList.map(p => [p.id, []])));
}
/**
 * @param {Design} design
 * @param {PanelId} id
 * @param {Decoration} item
 * @param {number} [layer] History can reserve layers for undone edits.
 */
export function addDecoration(design, id, item, layer = nextLayer(design), panelList = panels) {
  const panel = panelList.find(p => p.id === id);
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
export function oppositeRoof(id, panelList = panels) {
  const panel = panelList.find(piece => piece.id === id);
  return panel?.role === 'roof' ? panel.mirror ?? null : null;
}

export function mirrorRoof(panel, items) {
  if (panel.role !== 'roof' || !panel.mirror) throw new Error('Choose a paired roof piece.');
  return items.map(item => reflect(panel, item));
}

export function isCandyCane(tool) {
  return tool === 'candy-cane' || tool === 'candy-cane-flipped';
}

const rotatableStamps = new Set([
  'lollipop', 'candy-corn', 'snowflake', 'poop', 'gingerbread-person',
  'chocolate-bar', 'star', 'frosting-window', 'arched-window'
]);
export function canRotateStamp(tool) {
  return isCandyCane(tool) || rotatableStamps.has(tool);
}

export function reflect(panel, item) {
  return {
    ...item,
    tool: item.tool === 'candy-cane' ? 'candy-cane-flipped'
      : item.tool === 'candy-cane-flipped' ? 'candy-cane' : item.tool,
    ...(item.rotation ? {rotation: 360 - item.rotation} : {}),
    points: item.points.map(([x, y]) => [panel.w - x, y])
  };
}

// These kits use the same drawing paper. Only the height of the walls
// and the rise above the eaves change when we fold it into a house.
export const models = [
  {id: 'cottage-7', name: 'Peppermint Cottage', wall: 2.6, rise: 1.2},
  {id: 'aframe-7', name: 'Starry Cabin', wall: 0.85, rise: 3.6},
  {id: 'lodge-7', name: 'Maple Lodge', wall: 3.25, rise: 0.65},
  {id: 'windmill-7', name: 'Sugar Windmill', wall: 4.4, rise: 1.8}
];

export function getKit(id = models[0].id) {
  const model = models.find(kit => kit.id === id);
  if (!model) throw new Error('Unknown model.');
  return model;
}

export function kitPanels(id) {
  return getKit(id).panels ?? panels;
}

export function partner(id, panelList = panels) {
  return panelList.find(panel => panel.id === id)?.mirror ?? null;
}

// Pose vectors are the full horizontal and vertical edges of a cookie.
// Authored panels can supply their own orthogonal edges and position.
export function panelPose(panel, kit) {
  if (panel.pose) {
    const {origin, across, down} = panel.pose;
    if (![origin, across, down].every(vector => Array.isArray(vector) &&
        vector.length === 3 && vector.every(Number.isFinite))) {
      throw new Error(`Invalid pose for panel ${panel.id}.`);
    }
    const area = Math.hypot(...across) * Math.hypot(...down);
    const dot = across.reduce((sum, value, index) => sum + value * down[index], 0);
    if (!area || Math.abs(dot) > area * 1e-9) throw new Error(`Panel ${panel.id} needs perpendicular edges.`);
    if (panel.gable) throw new Error(`Authored panel ${panel.id} must use a rectangular outline.`);
    return panel.pose;
  }
  const {wall, rise} = getKit(kit);
  const peak = wall + rise;
  const roofDepth = kit === 'windmill-7' ? 2 : 2.2;
  const facadeDepth = kit === 'windmill-7' ? 2.025 : 2;
  return {
    front: {origin: [-2, peak, facadeDepth], across: [4, 0, 0], down: [0, -peak, 0]},
    back: {origin: [2, peak, -facadeDepth], across: [-4, 0, 0], down: [0, -peak, 0]},
    left: {origin: [-2, wall, -2], across: [0, 0, 4], down: [0, -wall, 0]},
    right: {origin: [2, wall, 2], across: [0, 0, -4], down: [0, -wall, 0]},
    'roof-left': {origin: [0, peak, -roofDepth], across: [0, 0, roofDepth * 2], down: [-2.2, -rise * 1.1, 0]},
    'roof-right': {origin: [0, peak, roofDepth], across: [0, 0, -roofDepth * 2], down: [2.2, -rise * 1.1, 0]},
    floor: {origin: [-2, .015, -2], across: [4, 0, 0], down: [0, 0, 4]}
  }[panel.id];
}

// Files keep the original panel coordinates. On screen, 100 drawing units
// equal one 3D unit in BOTH directions, so a circle stays round. A gable
// needs two scales because the wall and the triangle meet at the eaves.
export function panelLayout(panel, kit) {
  const {wall, rise} = getKit(kit);
  const eave = rise * 100;
  const {across, down} = panelPose(panel, kit);
  const width = Math.hypot(...across) * 100;
  const height = Math.hypot(...down) * 100;

  function project(y) {
    if (!panel.gable) return y * height / panel.h;
    return y <= 120 ? y * eave / 120 : eave + (y - 120) * wall * 100 / 260;
  }
  function unproject(y) {
    if (!panel.gable) return y * panel.h / height;
    return y <= eave ? y * 120 / eave : 120 + (y - eave) * 260 / (wall * 100);
  }
  let outline = panel.gable
    ? [[0, height], [width, height], [width, eave], [width / 2, 0], [0, eave]]
    : [[0, height], [width, height], [width, 0], [0, 0]];
  // Dutch stepped gables stand in front of the sloping roof. Keep legacy
  // drawing coordinates intact so saved decorations retain their positions.
  const dutch = kit === 'windmill-7' && panel.gable;
  if (dutch) outline = [[0,height],[width,height],[width,eave],
    [width,eave*.58],[width*.82,eave*.58],[width*.82,eave*.108],
    [width*.66,eave*.108],[width*.66,eave*.10],[width*.58,eave*.10],
    [width*.58,0],[width*.42,0],[width*.42,eave*.10],
    [width*.34,eave*.10],[width*.34,eave*.108],[width*.18,eave*.108],
    [width*.18,eave*.58],[0,eave*.58],[0,eave]];
  const facadeWindows = dutch ? [height-325,height-195].flatMap(y =>
    [45,width-115].map(x => ({x,y,width:70,height:90}))) : [];
  const path = 'M' + outline.map(point => point.join(' ')).join('L') + 'Z';

  // Built-in features use physical panel units. They do not move or stretch
  // with the legacy coordinates used to store decoration anchors.
  const door = panel.gable || panel.door
    ? {x: width / 2 - 40, y: height - 134, width: 80, height: 134, trim: 6,
       knobX: width / 2 + 21, knobY: height - 56, knobRadius: 5}
    : null;
  let window = null;
  if (panel.window) {
    const scale = Math.min(1, height / 120);
    window = {x: width / 2 - 59 * scale, y: height * .4 - 43 * scale,
      width: 118 * scale, height: 86 * scale, trim: 7 * scale};
  }
  return {width, height, project, unproject, outline, path, door, window, facadeWindows,
    projectX: x => x * width / panel.w, unprojectX: x => x * panel.w / width};
}

export const defaultEnvironment = {scenery: 'woods', night: false, snow: true};

export function validEnvironment({scenery, night, snow}) {
  return (scenery === undefined || ['woods', 'beach', 'meadow', 'dutch'].includes(scenery)) &&
    (night === undefined || typeof night === 'boolean') &&
    (snow === undefined || typeof snow === 'boolean');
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
