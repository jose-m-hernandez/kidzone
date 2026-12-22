import {archive} from './archive.js';
import {starter} from './starters.js';
import {encodeHouse, maxDecorations, maxSamples, readHouse, sampleCount} from './house-file.js';
import {download, fileName, postcard} from './keepsakes.js';
import {adaptPage, askClaude, canAsk, postcardDisplay} from './host.js';
import {houseFromReply, housePrompt, progressMessage, waitingLines} from './ideas.js';
import {decodeCode, encodeCode} from './house-code.js';
import {turrets} from './parts.js';
import {createSounds} from './sounds.js';
import {SAVE_KEY,readLibrary,writeCreations,suggestHouseName} from './saves.js';
import {candyParts} from './candy.js';
import {tools} from './tools.js';
import {panelLayout,partner,models,getKit,kitPanels,createDesign,contains,decorationScale,oppositeRoof,mirrorRoof,isCandyCane,canRotateStamp,roomPalettes,defaultRoom,defaultEnvironment,validRoom} from './model.js';
import {createHistory} from './history.js';
const $=id=>document.getElementById(id),svgNS='http://www.w3.org/2000/svg';
const sounds = createSounds();
let activePanels = kitPanels();
let design=createDesign(activePanels);let selected=activePanels[0],tool='icing',color='#fff3d5',cursor=[200,190],stroke=null,view=null,decorationSize=1;
let firstAction=false;
const stampAngles = new Map();
const stampAngle = id => stampAngles.get(id) ?? 0;
let caneFlipped = false;
let {scenery: selectedScenery, night: nightLighting, snow: snowEnabled} = defaultEnvironment;
const houseEnvironment = () => ({scenery: selectedScenery, night: nightLighting, snow: snowEnabled});
const sceneryButtons = [...$('scenery').querySelectorAll('button')];

function setHouseScenery(id) {
  selectedScenery = id;
  $('snow').hidden = id !== 'woods';
  for (const button of sceneryButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.scenery === id));
  }
  view?.setScenery(id);
}
function setHouseLighting(night) {
  nightLighting = night;
  $('night').setAttribute('aria-pressed', String(night));
  view?.setNight(night);
}

function setHouseSnow(snow) {
  snowEnabled = snow;
  $('snow').setAttribute('aria-pressed', String(snow));
  view?.setSnow(snow);
}

let removing = false, removalTarget = null, removalPress = null;
const caneTool = () => caneFlipped ? 'candy-cane-flipped' : 'candy-cane';
$('my-houses').onclick = () => {
  release();
  showCreations();
  $('saved-houses').showModal();
};
$('close-houses').onclick = () => $('saved-houses').close();
let edits = createHistory(design, activePanels);

let kit = models[0].id;
// Paint colors and extra shapes, when a description gave the house its own.
let houseStyle;
let room = {...defaultRoom};
let layout = panelLayout(selected, kit);
let linked = {walls: false, roof: false};
const pairType = () => selected.role === 'roof' ? 'roof' : 'walls';
// The pieces a house really has: turret drawings only count with a turret to show them.
const builtPanels = (id, style) =>
  kitPanels(id).filter(panel => !panel.turret || turrets(style)[panel.turret].length);
function chooseModel(id = models[0].id) {
  kit = id;
  activePanels = builtPanels(id, houseStyle);
  // The last house's piece may not exist on this one.
  selected = activePanels[0];
  layout = panelLayout(selected, kit);
  buildPanelButtons();
  linked = {walls: id === 'aframe-7', roof: id === 'aframe-7'};
  view?.setModel(id);
}
$('paired').onchange = () => {
  linked[pairType()] = $('paired').checked;
  render();
};
// The message for the house-file limit that just refused something, or false.
// The status line shows it until the next edit clears it.
let houseFull = false;
const decorationsFull = `A house can hold up to ${maxDecorations} decorations. Take some off to add more.`;
const icingFull = 'This house has all the icing it can hold. Take some off to draw more.';
// The stroke the icing limit cut short, so placing it does not clear the message.
let cappedStroke = null;
const decorationTotal = () => Object.values(design).reduce((n, list) => n + list.length, 0);
const sampleTotal = () => sampleCount(Object.values(design));
// A mirrored placement lands on two pieces, so it costs twice the room.
const copies = () => linked[pairType()] && partner(selected.id, activePanels) ? 2 : 1;
function place(item) {
  const rotation = stampAngle(item.tool);
  if (rotation) item.rotation = rotation;
  if (isCandyCane(item.tool)) item.tool = caneTool();
  if (decorationTotal() + copies() > maxDecorations) {
    houseFull = decorationsFull;
    return;
  }
  if (sampleTotal() + item.points.length * copies() > maxSamples) {
    houseFull = icingFull;
    return;
  }
  if (edits.add(selected.id, item, linked[pairType()])) {
    sounds.play(item.tool === 'icing' ? 'icing' : 'pop');
    houseFull = item === cappedStroke && icingFull;
    if (firstAction) {
      firstAction=false;
      if ($('first-action')) $('first-action').hidden=true;
    }
  }
}
const houseName = $('house-name');
const snapshot = () => JSON.stringify({kit, design, room, style: houseStyle, name: houseName.value.trim(), ...houseEnvironment()});
houseName.oninput = queueAutosave;
// Fit each candy's own outline into the same small square. This keeps a
// narrow cane and a wide window recognizable without stretching either one.
function toolPicture(id) {
  // Only the active tool previews the chosen swatch. Keep the others
  // recognizable even when vanilla icing is selected on the cream tray.
  const sample = {icing: '#fff3d5', gumdrop: '#65a596', mint: '#ce5262'};
  const tint = id === tool ? color : (sample[id] ?? '#995737');
  const svg = element('svg', {viewBox: '-16 -16 32 32', 'aria-hidden': 'true'});
  if (id === 'icing') {
    svg.append(element('path', {d: 'M-12 5 Q-5 -15 0 0 T12 -5', fill: 'none',
      stroke: tint, 'stroke-width': 5, 'stroke-linecap': 'round'}));
  } else if (id === 'mint' || id === 'gumdrop') {
    const mint = id === 'mint';
    svg.append(element('circle', {r: 11, fill: tint,
      stroke: '#fff3d5', 'stroke-width': mint ? 4 : 1}));
    svg.append(mint
      ? element('path', {d: 'M-9 0H9 M0 -9V9', stroke: '#fff3d5', 'stroke-width': 3})
      : element('circle', {cx: -3, cy: -4, r: 3, fill: '#ffffffab'}));
  } else {
    const activeCane = id === tool && isCandyCane(id);
    const parts = candyParts(activeCane ? caneTool() : id, tint, id === tool ? stampAngle(id) : 0);
    const points = parts.flatMap(part => part.points);
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const left = Math.min(...xs) - 3;
    const top = Math.min(...ys) - 3;
    svg.setAttribute('viewBox', [left, top, Math.max(...xs) - left + 3, Math.max(...ys) - top + 3].join(' '));
    for (const part of parts) {
      svg.append(element('polygon', {points: part.points.join(' '), fill: part.color}));
    }
  }
  return svg;
}

const tray = document.querySelector('.tools');
for (const {id, icon, label} of tools.filter(entry => entry.id !== 'candy-cane-flipped')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.tool = id;
  button.setAttribute('aria-pressed', String(id === tool));
  button.setAttribute('aria-label', `${icon} ${label}`);
  button.append(toolPicture(id), label);
  tray.append(button);
}
const colors=[['Vanilla','#fff3d5'],['Berry','#ce5262'],['Mint','#65a596'],['Honey','#edbd59'],['Cocoa','#684333']];
let panelButtons;
function buildPanelButtons() {
  panelButtons = activePanels.map(panel => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.piece = panel.id;
    button.append(panelIcon(panel), panel.name);
    button.onclick = () => selectPanel(panel.id);
    return button;
  });
  $('panel').replaceChildren(...panelButtons);
}
buildPanelButtons();

function panelIcon(panel) {
  const {width, height, path} = panelLayout(panel, kit);
  const icon = element('svg', {viewBox: `-14 -14 ${width + 28} ${height + 28}`, 'aria-hidden': 'true'});
  icon.append(element('path', {d: path, fill: '#cc8b49', stroke: '#8a4a23', 'stroke-width': 14}));
  if (panel.role === 'roof') {
    icon.append(element('path', {d: `M0 0H${width}`, stroke: '#fff3d5', 'stroke-width': 24}));
  }
  if (panel.role === 'blade') icon.append(lattice(panelLayout(panel, kit), 12));
  if (panel.role === 'floor') {
    icon.append(element('path', {d: `M0 ${height / 2}H${width}M${width / 2} 0V${height}`,
      stroke: '#fff3d5', 'stroke-width': 12}));
  }
  if (panel.side) {
    const side = element('text', {x: width / 2, y: height / 2, dy: '.35em',
      'text-anchor': 'middle', 'font-size': height * .66, 'font-weight': 800,
      fill: '#542c17'});
    side.textContent = panel.side;
    icon.append(side);
  }
  return icon;
}
const palette = document.querySelector('.palette');
for (const [name, value] of colors) {
  const swatch = document.createElement('button');
  swatch.type = 'button';
  swatch.title = name;
  swatch.setAttribute('aria-label', name);
  swatch.value = value;
  swatch.style.setProperty('--swatch', value);
  swatch.onclick = () => {
    release();
    hidePreview();
    color = value;
    updateToolControls();
    updateToolPicture(tool);
  };
  palette.append(swatch);
}

function updateToolPicture(id) {
  const entry = tools.find(item => item.id === id);
  if (entry.colorMode === 'palette' || canRotateStamp(id)) {
    tray.querySelector(`[data-tool="${id}"] svg`).replaceWith(toolPicture(id));
  }
}

function updateToolControls() {
  const current = tools.find(entry => entry.id === tool);
  // Keep the last swatch in memory, but show no selection for fixed artwork.
  const canTint = current.colorMode === 'palette';
  for (const swatch of palette.children) {
    swatch.disabled = !canTint;
    swatch.setAttribute('aria-pressed', String(canTint && swatch.value === color));
  }
  const rotation = stampAngle(tool);
  const slider = $('rotate-stamp');
  slider.disabled = !canRotateStamp(tool);
  slider.value = String(rotation);
  slider.setAttribute('aria-valuetext', rotation + ' degrees');
  $('stamp-angle').value = rotation + '°';
  $('flip-cane').disabled = !isCandyCane(tool);
  $('flip-cane').setAttribute('aria-pressed', String(isCandyCane(tool) && caneFlipped));
  $('color-name').textContent = canTint ? colors.find(([, value]) => value === color)[0] : 'Fixed';
  $('tool-hint').textContent = current.kind === 'stroke'
    ? 'Slide to make your next icing line thinner or thicker.'
    : !canTint
      ? 'This decoration keeps its own colors. You can change its size.'
      : 'Choose a color and size for your next decoration.';
}
updateToolControls();

function element(tag,attributes){const el=document.createElementNS(svgNS,tag);for(const [key,value]of Object.entries(attributes))el.setAttribute(key,value);return el;}
function drawStamp(parent, item) {
  const parts = candyParts(item.tool, item.color, item.rotation);
  if(parts.length){const [x,y]=item.points[0],group=element('g',{transform:`translate(${x} ${y}) scale(${decorationScale(item)})`,'data-candy':item.tool});for(const part of parts)group.append(element('polygon',{points:part.points.map(pt=>pt.join(',')).join(' '),fill:part.color}));parent.append(group);}
  else {const [x,y]=item.points[0];const stamp=element('g',{transform:`translate(${x} ${y}) scale(${decorationScale(item)}) translate(${-x} ${-y})`,'data-candy':item.tool});parent.append(stamp);stamp.append(element('circle',{cx:x,cy:y,r:11,fill:item.color,stroke:'#fff6dc','stroke-width':item.tool==='mint'?4:1}));if(item.tool==='mint')stamp.append(element('path',{d:`M${x-6} ${y}h12M${x} ${y-6}v12`,stroke:'#fff3d5','stroke-width':3}));else {
   stamp.append(element('circle',{cx:x-3,cy:y-4,r:3,fill:'#ffffff70'}));
   const sugar=element('g',{'data-sparkles':'gumdrop','pointer-events':'none'});
   for(const [dx,dy] of [[-6,2],[2,5],[6,-2],[-1,-7]])sugar.append(element('circle',{cx:x+dx,cy:y+dy,r:.8,fill:'#fffdf1'}));
   for(const [dx,dy,r] of [[-4,-4,3],[5,3,2.5]])sugar.append(element('path',{d:`M${x+dx-r} ${y+dy}l${r*.7} ${-r*.3}l${r*.3} ${-r*.7}l${r*.3} ${r*.7}l${r*.7} ${r*.3}l${-r*.7} ${r*.3}l${-r*.3} ${r*.7}l${-r*.3} ${-r*.7}Z`,fill:'#ffffff'}));
   stamp.append(sugar);
  }}
}

// A preview lives outside the saved artwork. Moving it changes one SVG
// transform and never asks the 3D renderer to rebuild the house.
const preview = $('stamp-preview');
function hidePreview() {
  preview.replaceChildren();
}
function previewAt([x, y]) {
  if (tool === 'icing' || !contains(selected, x, y)) {
    hidePreview();
    return;
  }
  if (!preview.firstChild) {
    const ghost = element('g', {});
    drawStamp(ghost, {tool: isCandyCane(tool) ? caneTool() : tool, color, size: decorationSize, points: [[0, 0]],
      rotation: stampAngle(tool)});
    // Only placed stamps count as decorations in the editor.
    ghost.firstChild.removeAttribute('data-candy');
    ghost.querySelector('[data-sparkles]')?.removeAttribute('data-sparkles');
    preview.append(ghost);
  }
  preview.firstChild.setAttribute('transform', `translate(${layout.projectX(x)} ${layout.project(y)})`);
}

// The wooden slats a blade already has, so the flat piece looks like one.
function lattice(paper, width = 5) {
  const rungs = [1, 2, 3].map(step => `M0 ${paper.height * step / 4}H${paper.width}`).join('');
  return element('path', {d: `M${paper.width / 2} 0V${paper.height}` + rungs,
    stroke: '#fff3d5', 'stroke-width': width, 'stroke-opacity': .55, fill: 'none'});
}

const paintFor = (panel, style) => panel.color ? panel.color
  : panel.turret ? turrets(style)[panel.turret][0]?.color
  : panel.role === 'floor' || panel.role === 'blade' ? undefined
  : style?.paint?.[panel.role === 'roof' ? 'roof' : 'walls'];

function drawDecoration(parent, saved, paper = layout) {
  // Move anchors onto the actual cookie without stretching the candy itself.
  const item = {...saved, points: saved.points.map(([x, y]) => [paper.projectX(x), paper.project(y)])};
  if (item.tool !== 'icing') return drawStamp(parent, item);
  const width = 7 * decorationScale(item);
  if (item.points.length === 1) {
    const [cx, cy] = item.points[0];
    parent.append(element('circle', {cx, cy, r: width / 2, fill: item.color}));
  }
  parent.append(element('polyline', {
    points: item.points.join(' '), fill: 'none', stroke: item.color,
    'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
  }));
}

function render(){
 queueAutosave();
 hidePreview();
 $('decoration-size-value').textContent=`${Math.round(decorationSize*100)}%`;
 const p = selected;
 const {path, width: panelWidth, height, project, projectX, door, window: sideWindow, facadeWindows} = layout;
 $('clip-shape').setAttribute('d', path);
 $('editor').setAttribute('viewBox', `-20 -20 ${panelWidth+40} ${height+40}`);
 $('art').replaceChildren(
   element('path',{d:path,fill:paintFor(p,houseStyle) ?? 'url(#baked)',stroke:'#824020','stroke-width':12,'stroke-opacity':.45}),
   element('path',{d:path,fill:'url(#crumbs)',stroke:'#743718','stroke-width':3})
 );
 for (const {x,y,width,height} of facadeWindows) {
   $('art').append(
    element('rect',{x:x-18,y,width:14,height,fill:'#a83e43'}),
    element('rect',{x:x+width+4,y,width:14,height,fill:'#a83e43'}),
    element('rect',{x,y,width,height,fill:'#688f96',stroke:'#fff3d5','stroke-width':7}),
    element('path',{d:`M${x+width/2} ${y}v${height}M${x} ${y+height/2}h${width}`,stroke:'#fff3d5','stroke-width':7})
   );
 }
 if (p.role === 'blade') $('art').append(lattice(layout, 3));
 if (kit === 'windmill-7' && p.gable) $('art').append(element('path',{d:path,fill:'none',stroke:'#fff3d5','stroke-width':7}));
 if (door) {
   const {x, y, width, height, trim, knobX, knobY, knobRadius} = door;
   $('art').append(
     element('rect',{x,y,width,height,fill:houseStyle?.paint?.door ?? '#77472f',stroke:'#fff3d5','stroke-width':trim}),
     element('circle',{cx:knobX,cy:knobY,r:knobRadius,fill:'#edbd59'})
   );
 }
 if (sideWindow) {
   const {x, y, width, height, trim} = sideWindow;
   const centerX = x + width / 2, centerY = y + height / 2;
   $('art').append(
     element('rect',{x,y,width,height,fill:'#a8c7ba',stroke:'#fff3d5','stroke-width':trim}),
     element('path',{d:`M${centerX} ${y}V${y + height}M${x} ${centerY}H${x + width}`,
       stroke:'#fff3d5','stroke-width':trim})
   );
 }
 for (const [index, item] of design[p.id].entries()) {
   const decoration = element('g', {'data-decoration-index': index});
   drawDecoration(decoration, item);
   $('art').append(decoration);
 }
 $('remove-decoration').disabled = !removing && !design[p.id].length;
 updateRemovalTarget();
 if (stroke) drawDecoration($('art'), stroke);
 $('link-pair').hidden = !partner(p.id, activePanels);
 $('paired').checked = linked[pairType()];
 $('pair-label').textContent = oppositeRoof(p.id, activePanels) ? 'Mirror new decorations on both roof pieces' : 'Mirror new decorations on both side walls';
 $('mirror').hidden = !oppositeRoof(p.id, activePanels) || linked.roof;
 $('mirror').disabled = !design[p.id].length;
 $('marker').setAttribute('transform',`translate(${projectX(cursor[0])} ${project(cursor[1])})`);
 $('undo').disabled=!edits.canUndo(p.id);
 $('redo').disabled=!edits.canRedo(p.id);
 $('clear').disabled=!design[p.id].length;
 const total = decorationTotal(), toolLabel = tools.find(entry => entry.id === tool).label;
 const count = design[p.id].length;
 const noun = count === 1 ? 'decoration' : 'decorations';
 $('first-action').hidden = !firstAction || p.id !== 'front';
 $('active-tool').textContent = toolLabel + ' ↓';
 const atLimit = houseFull || (total >= maxDecorations && decorationsFull) ||
   (sampleTotal() >= maxSamples && icingFull);
 $('status').classList.toggle('quiet-status', !atLimit);
 $('status').textContent = atLimit ||
   `${p.name} · ${count} ${noun} here · ${total} on your house · ${toolLabel}`;
 if(view)view.update(stroke?{...design,[p.id]:[...design[p.id],stroke]}:design);
}
let pending=0;
function scheduleRender(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;render();});}
function finishStroke(){if(!stroke)return;place(stroke);stroke=null;render();}
$('decoration-size').oninput=()=>{release();decorationSize=Number($('decoration-size').value)/100;render();};
function expandHouse(expanded) {
  $('house').classList.toggle('expanded', expanded);
  $('explore').setAttribute('aria-expanded', String(expanded));
  $('explore').textContent = expanded ? 'Decorate' : 'Explore';
}
$('explore').onclick = () => {
  const expand = !$('house').classList.contains('expanded');
  expandHouse(expand);
  if (!expand) view?.facePanel(selected.id);
  $('house').scrollIntoView({block:'start'});
};
function selectPanel(id) {
  release();
  setRemoveMode(false);
  selected = activePanels.find(panel => panel.id === id);
  layout = panelLayout(selected, kit);
  for (const button of panelButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.piece === id));
  }
  cursor = [selected.w / 2, layout.unproject(layout.height / 2)];
  view?.facePanel(id);
  render();
}

// The modal holds a proposed copy only. Cancel and Escape leave both
// panels and their histories untouched.
const mirrorDialog = $('mirror-dialog');
$('mirror').onclick = () => {
  release();
  const target = activePanels.find(panel => panel.id === oppositeRoof(selected.id, activePanels));
  if (!target || !design[selected.id].length) return;
  const current = design[target.id];
  const proposal = mirrorRoof(selected, design[selected.id]);
  // The copy replaces the other roof's list. Refuse only when it would grow the house past the limit.
  const after = decorationTotal() - current.length + proposal.length;
  if (after > maxDecorations && after > decorationTotal()) {
    houseFull = decorationsFull;
    render();
    return;
  }
  const samplesAfter = sampleTotal() - sampleCount([current]) + sampleCount([proposal]);
  if (samplesAfter > maxSamples && samplesAfter > sampleTotal()) {
    houseFull = icingFull;
    render();
    return;
  }
  $('mirror-title').textContent = `Mirror onto the ${target.name.toLowerCase()}?`;
  $('mirror-note').textContent = current.length
    ? 'This replaces the decorations shown under Now. Your starting piece stays the same.'
    : 'Your starting piece stays the same. You can undo the copy on the other roof.';
  $('apply-mirror').textContent = current.length ? 'Replace decorations' : 'Copy decorations';
  const paper = panelLayout(target, kit);
  for (const [svg, items] of [[$('roof-before'), current], [$('roof-after'), proposal]]) {
    svg.setAttribute('viewBox', `0 0 ${target.w} ${paper.height}`);
    svg.replaceChildren();
    for (const item of items) drawDecoration(svg, item, paper);
  }
  $('apply-mirror').onclick = () => {
    edits.replace(target.id, proposal);
    houseFull = false;
    mirrorDialog.close();
    selectPanel(target.id);
    $('undo').focus({preventScroll: true});
  };
  mirrorDialog.showModal();
};
$('cancel-mirror').onclick = () => mirrorDialog.close();
mirrorDialog.onclose = () => {
  $('apply-mirror').onclick = null;
  $('roof-before').replaceChildren();
  $('roof-after').replaceChildren();
};

for (const button of tray.children) {
  button.onclick = () => {
    release();
    setRemoveMode(false);
    const previous = tool;
    tool = button.dataset.tool;
    if (previous !== tool) {
      updateToolPicture(previous);
      updateToolPicture(tool);
      updateToolControls();
    }
    for (const option of tray.children) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    render();
  };
}
function refreshStampPreview() {
  updateToolControls();
  updateToolPicture(tool);
  hidePreview();
  previewAt(cursor);
}
$('rotate-stamp').oninput = event => {
  stampAngles.set(tool, Number(event.currentTarget.value));
  refreshStampPreview();
};
$('flip-cane').onclick = () => {
  caneFlipped = !caneFlipped;
  refreshStampPreview();
};
function editPiece(action) {
  release();
  houseFull = false;
  // Only undo and redo answer false, when a limit refuses them.
  if (action(selected.id) === false) {
    houseFull = edits.refusedBy() === 'icing' ? icingFull : decorationsFull;
  }
  render();
}
$('undo').onclick = () => { sounds.play('undo'); editPiece(edits.undo); };
$('redo').onclick = () => { sounds.play('pop'); editPiece(edits.redo); };
$('clear').onclick = () => { sounds.play('sweep'); editPiece(id => edits.replace(id, [])); };
function point(event) {
  const screen = new DOMPoint(event.clientX, event.clientY);
  const pt = screen.matrixTransform($('editor').getScreenCTM().inverse());
  return [Math.round(layout.unprojectX(pt.x)), Math.round(layout.unproject(pt.y) * 100) / 100];
}
function decorationIndex(node) {
  const group = node?.closest('[data-decoration-index]');
  return group && $('art').contains(group) ? Number(group.dataset.decorationIndex) : null;
}
function updateRemovalTarget(index = removalTarget) {
  const previous = $('art').querySelector('[data-remove-target]');
  const next = removing && index !== null && $('art').querySelector(`[data-decoration-index="${index}"]`);
  if (previous !== next) {
    previous?.removeAttribute('data-remove-target');
    if (next) next.setAttribute('data-remove-target', '');
  }
  removalTarget = next ? index : null;
  const item = design[selected.id][removalTarget];
  if (item) {
    const label = tools.find(entry => entry.id === item.tool).label;
    const message = `${label}, decoration ${index + 1} of ${design[selected.id].length} on the ${selected.name.toLowerCase()}.`;
    if ($('remove-status').textContent !== message) $('remove-status').textContent = message;
  }
}
function setRemoveMode(enabled) {
  removing = enabled;
  $('remove-decoration').setAttribute('aria-pressed', String(enabled));
  $('remove-decoration').disabled = !enabled && !design[selected.id].length;
  $('edit-help').textContent = enabled
    ? 'Tap to remove. Use arrow keys to choose and Enter to remove.'
    : 'Drag for icing or tap for candy. On a keyboard, use arrows and Space.';
  $('editor').toggleAttribute('data-removing', enabled);
  $('editor').setAttribute('aria-label', enabled
    ? 'Remove decorations. Arrow keys choose a decoration. Enter or Space removes it. Escape exits.'
    : 'Panel decorator. Arrow keys move the marker; Space places candy or icing. Drag to draw icing.');
  updateRemovalTarget(enabled && design[selected.id].length ? design[selected.id].length - 1 : null);
  if (!enabled) $('remove-status').textContent = '';
}
function removeDecoration(index) {
  if (!edits.remove(selected.id, index)) return;
  sounds.play('undo');
  houseFull = false;
  removalTarget = null;
  render();
  $('remove-status').textContent = 'Decoration removed. Undo to put it back.';
}
$('remove-decoration').onclick = () => {
  release();
  setRemoveMode(!removing);
  if (removing) $('editor').focus();
};

let pointer=null;
function drawAt(pt){
 if(!contains(selected,...pt)){
  // Leaving a piece ends this segment, but the held brush can come back in.
  finishStroke();
  return;
 }
 const prev=stroke?.points.at(-1);
 if(prev&&Math.hypot(pt[0]-prev[0],layout.project(pt[1])-layout.project(prev[1]))<2)return;
 // Stop taking points when the house file has no room for more. What is already
 // drawn stays, and placing it must still fit, mirrored copy included.
 if(sampleTotal()+((stroke?.points.length??0)+1)*copies()>maxSamples){
  cappedStroke=stroke;
  houseFull=icingFull;
  scheduleRender();
  return;
 }
 if(!stroke)stroke={tool:'icing',color,size:decorationSize,layer:edits.nextLayer(),points:[pt]};
 else stroke.points.push(pt);
 cursor=pt;
 scheduleRender();
}
$('editor').addEventListener('pointerdown',e=>{
 if(e.button!==0||pointer!==null)return;
 e.preventDefault();
 hidePreview();
 finishStroke();
 $('editor').focus({preventScroll:true});
 pointer=e.pointerId;
 $('editor').setPointerCapture(e.pointerId);
 if (removing) {
  removalPress = decorationIndex(e.target);
  return;
 }
 const pt=point(e);
 if(tool==='icing')drawAt(pt);
 else if(contains(selected,...pt)){
  cursor=pt;
  place({tool,color,size:decorationSize,points:[pt]});
  render();
 }
});
$('editor').addEventListener('pointermove',e=>{
 if (removing) {
  if (!e.buttons && e.pointerType !== 'touch') updateRemovalTarget(decorationIndex(e.target));
  return;
 }
 if (pointer === null && e.pointerType !== 'touch' && !e.buttons && tool !== 'icing') {
  previewAt(point(e));
  return;
 }
 if(pointer!==e.pointerId||tool!=='icing')return;
 e.preventDefault();
 const samples=e.getCoalescedEvents?.()??[];
 for(const sample of samples.length?samples:[e])drawAt(point(sample));
});
$('editor').addEventListener('pointerleave', hidePreview);
function release(){
 hidePreview();
 const id=pointer;
 pointer=null;
 removalPress = null;
 finishStroke();
 if(id!==null&&$('editor').hasPointerCapture(id))$('editor').releasePointerCapture(id);
}
$('editor').addEventListener('pointerup',e=>{
 if(e.pointerId!==pointer)return;
 if (removing) {
  const index = decorationIndex(document.elementFromPoint(e.clientX, e.clientY));
  if (index !== null && removalPress === index) removeDecoration(index);
  release();
  return;
 }
 if(tool==='icing')drawAt(point(e));
 release();
});
for(const event of ['pointercancel','lostpointercapture'])$('editor').addEventListener(event,e=>{if(e.pointerId===pointer)release();});
$('editor').addEventListener('blur',release);
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
$('editor').addEventListener('keydown', event => {
  const key = event.key;
  if (removing) {
    if (key === 'Escape') {
      event.preventDefault();
      setRemoveMode(false);
      ($('remove-decoration').disabled ? $('editor') : $('remove-decoration')).focus();
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (!event.repeat && removalTarget !== null) removeDecoration(removalTarget);
    } else if (key.startsWith('Arrow')) {
      event.preventDefault();
      const count = design[selected.id].length;
      if (!count) return;
      const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
      updateRemovalTarget(removalTarget === null ? count - 1 : (removalTarget + step + count) % count);
    }
    return;
  }
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(key)) return;
  event.preventDefault();
  finishStroke();
  if (key === ' ' || key === 'Enter') {
    place({tool, color, size: decorationSize, points: [[...cursor]]});
  } else {
    // Move ten visible units even when crossing from the gable to the wall.
    const dx = key === 'ArrowLeft' ? -10 : key === 'ArrowRight' ? 10 : 0;
    const dy = key === 'ArrowUp' ? -10 : key === 'ArrowDown' ? 10 : 0;
    const next = [layout.unprojectX(layout.projectX(cursor[0]) + dx), layout.unproject(layout.project(cursor[1]) + dy)];
    if (contains(selected, ...next)) cursor = next;
  }
  render();
  if (key.startsWith('Arrow')) previewAt(cursor);
});
// One dialog carries the finished assembly straight into the card. Capture
// before restoring the editor camera, even if the maker had lifted the roof.
const show = $('show');
const scene = $('scene');
const slot = scene.parentElement;
const editorSceneLabel = scene.getAttribute('aria-label');
for (const button of document.querySelectorAll('[data-photo-action]')) {
  button.onclick = () => view?.action(button.dataset.photoAction);
}
let presentation = 0;
const sharePicture = $('share-picture');
const pictureFilename = () => fileName(houseName.value, 'png', 'gingerbread-postcard');

function prepareSharing(card, run) {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return () => {};
  }
  let timer, revision = 0;
  const current = version => show.open && run === presentation && version === revision;
  return () => {
    const version = ++revision;
    clearTimeout(timer);
    sharePicture.disabled = true;
    timer = setTimeout(() => {
      if (!current(version)) return;
      card.toBlob(png => {
        if (!png || !current(version)) return;
        const payload = {files: [new File([png], pictureFilename(), {type: 'image/png'})]};
        if (!navigator.canShare(payload)) {
          sharePicture.hidden = true;
          return;
        }
        sharePicture.hidden = false;
        sharePicture.disabled = false;
        sharePicture.onclick = async () => {
          if (!current(version)) return;
          sharePicture.disabled = true;
          try {
            await navigator.share(payload);
          } catch (error) {
            if (current(version) && error.name !== 'AbortError') {
              $('export-status').textContent = 'Could not open sharing. Download the picture and attach it in Messages or email.';
            }
          } finally {
            if (current(version)) sharePicture.disabled = false;
          }
        };
      }, 'image/png');
    }, 120);
  };
}
function showPhotoFraming() {
  if (!show.open) return;
  sounds.hush();
  sounds.play('chime');
  $('show-title').textContent = 'Your gingerbread house';
  scene.inert = false;
  scene.setAttribute('aria-label', 'Photo view. Drag or use arrow keys to turn and tilt the house. Plus and minus zoom.');
  $('postcard').hidden = true;
  $('stage').hidden = false;
  $('framing-hint').hidden = false;
  $('photo-framing').hidden = false;
  $('skip').hidden = true;
  $('snapshot').hidden = false;
  $('snapshot').focus({preventScroll: true});
}
async function finishCard() {
  const run = presentation;
  if (!show.open) return;
  sharePicture.hidden = true;
  sharePicture.onclick = null;
  try {
    const {card, flat, caption} = await postcard(view, $('editor'));
    if (!show.open || presentation !== run) return;
    const greeting = $('greeting');
    const refreshSharing = prepareSharing(card, run);
    const display = postcardDisplay(card);
    greeting.oninput = () => {
      caption(greeting.value);
      refreshSharing();
      display.redraw();
    };
    greeting.oninput();
    $('picture-preview').replaceChildren(display.element);
    $('retake').hidden = flat;
    $('picture-note').textContent = (flat ? 'This shows your selected piece. ' : '') +
      'Only the picture includes your greeting. Leave out private details. ' + display.saveHint;
    $('download-picture').onclick = () => {
      card.toBlob(png => {
        const failed = () => { $('export-status').textContent = 'Could not make a picture. Please try again.'; };
        if (png) download(png, pictureFilename()).catch(error => {
          if (error.code !== 'declined') failed();
        });
        else failed();
      }, 'image/png');
    };
  } catch {
    if (!show.open || presentation !== run) return;
    $('picture-note').textContent = 'Picture unavailable. You can still download the viewer, or return to My houses for a house file.';
    $('download-picture').disabled = true;
  }
  $('show-title').textContent = 'Your postcard';
  $('stage').hidden = true;
  $('framing-hint').hidden = true;
  $('photo-framing').hidden = true;
  $('postcard').hidden = false;
  $('skip').hidden = true;
  $('show-title').focus({preventScroll: true});
  show.scrollTop = 0;
}
$('reveal').onclick = () => {
  release();
  presentation++;
  $('show-title').textContent = 'Building your house…';
  $('greeting').value = houseName.value.trim() || 'My gingerbread house';
  $('export-status').textContent = '';
  $('download-picture').disabled = false;
  $('postcard').hidden = true;
  $('stage').hidden = !view;
  $('skip').hidden = !view;
  $('snapshot').hidden = true;
  $('framing-hint').hidden = true;
  $('photo-framing').hidden = true;
  $('retake').hidden = true;
  $('photo-framing').open = false;
  if (view) {
    $('stage').append(scene);
    scene.inert = true;
  }
  show.showModal();
  // A soft landing for each piece while the house comes together.
  if (view && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const at of [1.4, 1.75, 2.15, 2.6, 3.05, 3.7, 4.15]) sounds.play('puff', at);
  }
  if (view) view.beginShow(showPhotoFraming);
  else finishCard();
};
$('skip').onclick = () => view.skipShow();
$('snapshot').onclick = () => {
  sounds.play('shutter');
  scene.inert = true;
  $('snapshot').hidden = true;
  finishCard();
};
$('retake').onclick = () => {
  // Keep the renderer's framing camera and greeting, without replaying assembly.
  presentation++;
  $('greeting').oninput = null;
  $('download-picture').onclick = null;
  $('download-picture').disabled = false;
  $('picture-preview').replaceChildren();
  $('export-status').textContent = '';
  showPhotoFraming();
  scene.focus({preventScroll: true});
  show.scrollTop = 0;
};
$('finish-show').onclick = () => show.close();
show.onclose = () => {
  sounds.hush();
  presentation++;
  sharePicture.onclick = null;
  if (view) {
    view.endShow();
    scene.inert = false;
    scene.setAttribute('aria-label', editorSceneLabel);
    slot.insertBefore(scene, $('navigation'));
  }
  $('greeting').oninput = null;
  $('picture-preview').replaceChildren();
  $('download-picture').onclick = null;
};

let creations=[],storage=null,kept=snapshot();
let activeHouse = null;
let saveTimer;
let saveError = '';
const unreadableLibrary = 'Could not read saved houses. Existing data is intact. Copy the house code to keep your current house.';
function showSaveStatus(message) {
  $('manual-save-status').textContent = message;
  $('save-status').textContent = message;
}
function queueAutosave() {
  if (stroke) return;
  if (snapshot() === kept) {
    clearTimeout(saveTimer);
    showSaveStatus(saveError || (activeHouse ? 'Saved in this browser' : ''));
    return;
  }
  if (saveError) return;
  clearTimeout(saveTimer);
  showSaveStatus('Saving…');
  saveTimer = setTimeout(flushAutosave, 250);
}
function flushAutosave() {
  clearTimeout(saveTimer);
  return snapshot() === kept || saveHouse();
}
const welcome = $('welcome');
function startHouse(shape, candidate, showFirstAction = false, nextRoom = defaultRoom, savedEntry = null, environment = savedEntry, style = savedEntry?.style) {
  release();
  houseStyle = style && structuredClone(style);
  view?.setStyle(houseStyle);
  chooseModel(shape);
  design = {...candidate};
  houseFull = false;
  room = validRoom(nextRoom) ? {...nextRoom} : {...defaultRoom};
  $('quilt-color').value = room.quilt;
  $('rug-color').value = room.rug;
  edits = createHistory(design, activePanels);
  houseName.value = savedEntry?.name ?? suggestHouseName(creations.map(entry => entry.name));
  setHouseScenery(environment?.scenery ?? (shape === 'windmill-7' ? 'dutch' : defaultEnvironment.scenery));
  setHouseLighting(environment?.night ?? defaultEnvironment.night);
  setHouseSnow(environment?.snow ?? defaultEnvironment.snow);
  kept = snapshot();
  activeHouse = savedEntry;
  $('file-status').textContent = '';
  welcome.close();
  $('saved-houses').close();
  tool = 'gumdrop';
  stampAngles.clear();
  caneFlipped = false;
  color = '#fff3d5';
  decorationSize = 1;
  $('decoration-size').value = '100';
  for (const button of document.querySelectorAll('[data-tool]')) button.setAttribute('aria-pressed', String(button.dataset.tool === tool));
  updateToolControls();
  updateToolPicture(tool);
  selectPanel(activePanels[0].id);
  if (selected.id === 'front') cursor = [221, 324];
  firstAction = showFirstAction;
  if ($('first-action')) $('first-action').hidden = !showFirstAction;
  render();
  view?.setRoom(room);
  view?.home();
}
// Draw the roof from the same rise and wall height as the 3D model. The
// windmill has a stepped gable and sails, so it has its own drawing.
function houseDrawing(model, trim = '#ac3844') {
  if (model.id === 'mushroom-7') return `<svg viewBox="0 0 130 120" aria-hidden="true">
    <ellipse cx="65" cy="106" rx="44" ry="6" fill="#ead6ba"/>
    <path d="M45 105L49 66H81L85 105Z" fill="#e8c9a0" stroke="#884622" stroke-width="3"/>
    <path d="M14 68C16 30 40 14 65 14s49 16 51 54c-20 9-82 9-102 0Z" fill="#c4495a" stroke="#fff7df" stroke-width="5" stroke-linejoin="round"/>
    <path d="M55 105V90a10 10 0 0 1 20 0v15" fill="#743d29" stroke="#fff7df" stroke-width="4"/>
    <circle cx="44" cy="44" r="7" fill="#fff7df"/><circle cx="74" cy="30" r="6" fill="#fff7df"/><circle cx="92" cy="52" r="8" fill="#fff7df"/><circle cx="64" cy="56" r="4" fill="#fff7df"/>
  </svg>`;
  if (model.round) return `<svg viewBox="0 0 130 120" aria-hidden="true">
    <ellipse cx="65" cy="106" rx="40" ry="6" fill="#ead6ba"/>
    <path d="M42 105V52H88V105Z" fill="#bf733f" stroke="#884622" stroke-width="3"/>
    <path d="M32 55L65 10L98 55Z" fill="${trim}" stroke="#fff7df" stroke-width="5" stroke-linejoin="round"/>
    <path d="M55 105V88a10 10 0 0 1 20 0V105" fill="#743d29" stroke="#fff7df" stroke-width="4"/>
    <circle cx="65" cy="10" r="5" fill="#fff7df"/>
  </svg>`;
  if (model.id === 'windmill-7') return `<svg viewBox="0 0 130 120" aria-hidden="true">
    <path d="M25 108V40H38V28H49V16H58V7H72V16H81V28H92V40H105V108Z" fill="#ae6240" stroke="#fff3d5" stroke-width="4"/>
    <path d="M55 108V85H75V108M35 68H47V80H35ZM83 68H95V80H83Z" fill="#688f96" stroke="#fff3d5" stroke-width="3"/>
    <g transform="translate(65 49) rotate(45)">
    ${[0,90,180,270].map(angle => `<g transform="rotate(${angle})"><path d="M-4 -5L-10 -38H10L4 -5Z" fill="#bf733f" stroke="#fff3d5" stroke-width="3"/><path d="M-8 -28H8M-6 -18H6" stroke="#fff3d5" stroke-width="2"/></g>`).join('')}
    <circle r="7" fill="#ce5262" stroke="#fff3d5" stroke-width="3"/></g>
  </svg>`;
  const eave = 105 - model.wall * 18;
  const peak = eave - model.rise * 18;
  return `<svg viewBox="0 0 130 120" aria-hidden="true">
    <ellipse cx="65" cy="106" rx="57" ry="6" fill="#ead6ba"/>
    <path d="M20 105V${eave}L65 ${peak}L110 ${eave}V105Z" fill="#bf733f" stroke="#884622" stroke-width="3"/>
    <path d="M14 ${eave+4}L65 ${peak-4}L116 ${eave+4}" stroke="${trim}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 ${eave+1}L65 ${peak-7}L116 ${eave+1}" stroke="#fff7df" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M53 105V85a12 12 0 0 1 24 0V105" fill="#743d29" stroke="#fff7df" stroke-width="4"/>
    <circle cx="65" cy="56" r="8" fill="${trim}" stroke="#fff7df" stroke-width="4"/>
    <circle cx="70" cy="93" r="2.5" fill="#ffd582"/>
  </svg>`;
}
// The mushroom leads. The cottage still opens and starts a blank visit, but it
// looked too like the other two boxes to be offered.
const trims = {'aframe-7': '#417991', 'lodge-7': '#23715e', 'tower-7': '#6d3f8c'};
const offered = ['mushroom-7', 'aframe-7', 'lodge-7', 'windmill-7', 'tower-7'];
for (const model of offered.map(getKit)) {
  const button = document.createElement('button');
  button.dataset.kit = model.id;
  // The drawing is the choice; the name is only for screen readers and hover.
  button.setAttribute('aria-label', model.name);
  button.title = model.name;
  button.innerHTML = houseDrawing(model, trims[model.id]);
  button.onclick = () => {
    beforeReplacing(() => {
      setActiveHouse(null);
      const withCandy = $('starter').checked;
      startHouse(model.id, starter(model.id, withCandy));
      if (withCandy) saveHouse();
    });
  };
  $('models').append(button);
}
function showWelcome(first) {
  release();
  $('back-to-house').hidden = first;
  const saves = $('browse-saves');
  saves.hidden = !creations.length;

  $('welcome-note').textContent = '';
  welcome.showModal();
  // On a touch screen, focus in the text box would raise the keyboard over the shapes.
  const touch = matchMedia('(pointer: coarse)').matches;
  (touch || $('idea').hidden ? $('welcome-title') : $('idea-text')).focus();
}
welcome.oncancel = event => {
  if ($('back-to-house').hidden) event.preventDefault();
};
$('new-house').onclick = () => beforeReplacing(() => showWelcome(false));
$('back-to-house').onclick = () => welcome.close();
$('browse-file').onclick = () => $('house-file').click();
$('browse-saves').onclick = () => {
  // Keep the chooser underneath so Done/Escape returns to the same choices.
  $('my-houses').click();
};
// Opening a file or starter changes the working copy only after confirmation.
// Show the most decorated piece so a roof-only design never looks empty.
function offerHouse({design: candidate, kit: shape, room: chosenRoom, environment, name, style}, title) {
  const dialog = $('open-dialog');
  // A hand-made code can draw on turrets the house lacks; picking or previewing
  // one would leave the editor with no piece selected.
  const panels = builtPanels(shape, style);
  const featured = panels.reduce((best, p) =>
    candidate[p.id].length > candidate[best.id].length ? p : best);
  const count = panels.reduce((sum, p) => sum + candidate[p.id].length, 0);
  $('open-title').textContent = title;
  $('open-summary').textContent = `${getKit(shape).name} · ${style?.parts ? `${style.parts.length} extra shapes · ` : ''}${count} decoration${count === 1 ? '' : 's'} on the house`;
  $('open-note').textContent = 'Adds a new house to My houses. Your current one stays.';
  $('confirm-open').textContent = 'Open house';
  const samples = $('open-preview');
  const decorated = panels.filter(p => candidate[p.id].length);
  samples.replaceChildren(...(decorated.length ? decorated : [featured]).map(panel => {
    const paper = panelLayout(panel, shape);
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = panel.name;
    const sample = element('svg', {viewBox: `0 0 ${paper.width} ${paper.height}`, 'aria-hidden': 'true'});
    const paint = paintFor(panel, style);
    if (paint) sample.style.background = paint;
    for (const item of candidate[panel.id]) drawDecoration(sample, item, paper);
    figure.append(caption, sample);
    return figure;
  }));
  $('confirm-open').onclick = () => {
    dialog.close();
    beforeReplacing(() => {
      startHouse(shape, candidate, false, chosenRoom, null, environment, style);
      if (name) houseName.value = name;
      selectPanel(featured.id);
      $('editor').focus();
      $('editor').scrollIntoView({block: 'center'});
      saveHouse();
    });
  };
  dialog.onclose = () => {
    samples.replaceChildren();
    $('confirm-open').onclick = null;
  };
  dialog.showModal();
}

$('cancel-open').onclick = () => $('open-dialog').close();

// The page cannot read the clipboard inside an artifact, so both directions go
// through a text box. Copy is its own click, which every browser allows.
const codeDialog = $('code-dialog'), codeText = $('code-text');
function showCodeDialog({title, note, code, readOnly, label, action}) {
  $('code-title').textContent = title;
  $('code-note').textContent = note;
  $('code-status').textContent = '';
  codeText.value = code;
  codeText.readOnly = readOnly;
  $('code-action').textContent = label;
  $('code-action').onclick = action;
  codeDialog.showModal();
  codeText.focus();
}
$('close-code').onclick = () => codeDialog.close();
async function showHouseCode() {
  release();
  let code;
  try {
    code = await encodeCode(encodeHouse(design, kit, room, houseEnvironment(), houseStyle));
  } catch {
    showSaveStatus('Could not make a house code. Your work is still here.');
    return;
  }
  showCodeDialog({
    title: 'Copy house code', code, readOnly: true, label: 'Copy',
    note: 'Keep this in a note or send it. Paste it into Gingerbread Workshop to get this house back. It does not include the house name.',
    action: async () => {
      try {
        await navigator.clipboard.writeText(code);
        $('code-status').textContent = 'Copied.';
      } catch {
        codeText.select();
        $('code-status').textContent = 'Could not copy for you. Copy the selected text.';
      }
    }
  });
}
$('copy-code').onclick = showHouseCode;
$('recover-code').onclick = showHouseCode;
$('paste-code').onclick = () => {
  release();
  showCodeDialog({
    title: 'Paste house code', code: '', readOnly: false, label: 'Open',
    note: 'Paste a house code here.',
    action: async () => {
      let candidate;
      try {
        candidate = await readHouse(new Blob([await decodeCode(codeText.value)]), true);
      } catch {
        $('code-status').textContent = 'That is not a complete house code. Your work is unchanged.';
        return;
      }
      if (!codeDialog.open) return;
      codeDialog.close();
      offerHouse(candidate, 'Open this house?');
    }
  });
};
$('zip').onclick = async () => {
  release();
  $('zip').disabled = true;
  $('export-status').textContent = 'Packing your viewer…';
  try {
    const file = await archive(encodeHouse(design, kit, room, houseEnvironment(), houseStyle));
    await download(file, fileName(houseName.value, 'zip', 'gingerbread-viewer'));
    $('export-status').textContent = 'Unzip the download and open “Open my gingerbread house.html” to view your house offline.';
  } catch (error) {
    $('export-status').textContent = error.code === 'declined' ? 'The viewer was not saved.'
      : 'Could not pack the viewer. Return to My houses to download an editable house file.';
  } finally {
    $('zip').disabled = false;
  }
};
async function downloadHouse(status) {
  release();
  try {
    const json = encodeHouse(design, kit, room, houseEnvironment(), houseStyle);
    const name = fileName(houseName.value, 'json', 'gingerbread-house');
    await download(new Blob([json], {type: 'application/json'}), name);
    status.textContent = `Check your downloads for ${name} before switching houses.`;
  } catch (error) {
    status.textContent = error.code === 'declined' ? 'The file was not saved. Your work is still here.'
      : 'Could not download this house. Your work is still here.';
  }
}
$('download-file').onclick = () => downloadHouse($('file-status'));
$('recover-file').onclick = () => downloadHouse($('recovery-status'));
$('open-file').onclick = () => $('house-file').click();
$('house-file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  $('open-file').disabled = true;
  try {
    const candidate = await readHouse(file, true);
    $('file-status').textContent = '';
    offerHouse(candidate, 'Open this house file?');
  } catch {
    $(welcome.open ? 'welcome-note' : 'file-status').textContent = 'Choose a Gingerbread Workshop JSON file up to 1 MB. Your work is unchanged.';
  } finally {
    $('open-file').disabled = false;
  }
};

function savedHouseLabel(entry) {
 const model = getKit(entry.kit);
 const date = entry.updatedAt ? new Date(entry.updatedAt) : null;
 const when = date && Number.isFinite(date.getTime())
   ? 'Last saved ' + new Intl.DateTimeFormat(undefined, {dateStyle:'medium', timeStyle:'short'}).format(date)
   : 'Date not recorded';
 return {model, when, name: entry.name.trim() || model.name};
}
const currentHouseActions = $('current-house-actions');
function showCreations(){
 const list = $('house-list');
 const fallback = $('house-actions-fallback');
 const focusedAction = currentHouseActions.contains(document.activeElement) ? document.activeElement : null;
 fallback.append(currentHouseActions);
 list.replaceChildren();
 if (!creations.length) list.textContent = 'No saved houses yet.';
 for (const entry of creations) {
   const {model, when, name} = savedHouseLabel(entry);
   const row = document.createElement('button');
   row.className = 'house-row';
   row.dataset.houseId = entry.id;
   const current = entry.id === activeHouse?.id;
   if (current) row.setAttribute('aria-current', 'true');
   // Reuse the original chooser artwork so the silhouette matches the model.
   const drawn = document.createElement('template');
   drawn.innerHTML = houseDrawing(model).trim();
   const icon = document.querySelector(`[data-kit="${model.id}"] svg`)?.cloneNode(true) ?? drawn.content.firstChild;
   const text = document.createElement('span');
   const title = document.createElement('strong');
   title.textContent = name;
   const stamp = document.createElement('span');
   stamp.textContent = current ? when + ' · Editing now' : when;
   text.append(title);
   if (name !== model.name) {
     const type = document.createElement('span');
     type.textContent = model.name;
     text.append(type);
   }
   text.append(stamp);
   let earlierCode = '';
   if (when === 'Date not recorded') {
     const code = document.createElement('span');
     // Grow the suffix if needed to distinguish old copies without renaming them.
     const peers = creations.filter(c => savedHouseLabel(c).model.id === model.id && savedHouseLabel(c).when === 'Date not recorded');
     let length = Math.min(8, entry.id.length);
     while (length < entry.id.length && peers.some(c => c.id !== entry.id && c.id.slice(-length) === entry.id.slice(-length))) length++;
     earlierCode = 'Earlier copy · ' + entry.id.slice(-length);
     code.textContent = earlierCode;
     text.append(code);
   }
   row.append(icon, text);
   row.onclick = () => openSavedHouse(entry.id);
   if (current) {
     const item = document.createElement('div');
     item.className = 'current-house';
     item.append(row, currentHouseActions);
     list.append(item);
   } else {
     const item = document.createElement('div');
     item.className = 'saved-house-item';
     const remove = document.createElement('button');
     remove.className = 'delete-saved-house';
     const trash = document.createElement('span');
     trash.setAttribute('aria-hidden', 'true');
     trash.textContent = '🗑️';
     remove.append(trash, ' Delete');
     remove.setAttribute('aria-label', `Delete ${name}, ${when}${earlierCode ? ', ' + earlierCode : ''}`);
     remove.onclick = () => deleteSavedHouse(entry.id);
     item.append(row, remove);
     list.append(item);
   }
 }
 const hasCurrentRow = currentHouseActions.parentElement !== fallback;
 const canRecoverCopy = Boolean(storage) && snapshot() !== kept;
 fallback.hidden = hasCurrentRow || !canRecoverCopy;
 $('delete-creation').hidden = !hasCurrentRow;
 $('save-creation').disabled = !storage;
 focusedAction?.focus({preventScroll: true});
}

function latestLibrary() {
  try {
    storage = window.localStorage;
    return readLibrary(storage);
  } catch {
    throw new Error(unreadableLibrary);
  }
}
function reportSaveError(error) {
  saveError = error.message === unreadableLibrary ? error.message :
    'Could not save in this browser. Your work is still here. Copy its house code to keep it.';
  showSaveStatus(saveError);
  return false;
}
function setActiveHouse(id) {
  try {
    const library = latestLibrary();
    writeCreations(storage, library.creations, id);
    creations = library.creations;
    saveError = '';
  } catch (error) {
    reportSaveError(error);
  }
}
window.addEventListener('storage', event => {
  if (event.key !== SAVE_KEY && event.key !== null) return;
  try {
    creations = latestLibrary().creations;
    showCreations();
  } catch (error) {
    reportSaveError(error);
  }
});
function saveHouse(copy = false) {
  try {
    const {creations: latest} = latestLibrary();
    const existing = copy ? null : activeHouse;
    const index = existing ? latest.findIndex(entry => entry.id === existing.id) : -1;
    if (existing && (index === -1 || JSON.stringify(latest[index]) !== JSON.stringify(existing))) {
      saveError = 'This house changed in another tab. Duplicate it or copy its house code.';
      showSaveStatus(saveError);
      return false;
    }
    if (index === -1 && latest.length >= 20) {
      saveError = 'You have 20 saved houses. Delete one, or copy this house code to keep it.';
      showSaveStatus(saveError);
      return false;
    }
    const currentHouse = JSON.parse(snapshot());
    const name = copy ? suggestHouseName([currentHouse.name, ...latest.map(entry => entry.name)]) : currentHouse.name;
    const entry = {
      id: existing?.id ?? crypto.randomUUID(),
      ...currentHouse,
      name,
      updatedAt: new Date().toISOString()
    };
    if (index === -1) latest.unshift(entry);
    else latest[index] = entry;
    writeCreations(storage, latest, entry.id);
    if (copy) houseName.value = name;
    kept = snapshot();
    activeHouse = entry;
    creations = latest;
    saveError = '';
    showCreations();
    showSaveStatus('Saved in this browser');
    return true;
  } catch (error) {
    return reportSaveError(error);
  }
}
function saveCopy() {
  release();
  clearTimeout(saveTimer);
  return saveHouse(true);
}
$('save-creation').onclick = () => {
  if (saveCopy()) showSaveStatus(`Editing ${activeHouse.name}. The original is still in My houses.`);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushAutosave();
});
window.addEventListener('pagehide', flushAutosave);

// Hold onto the chosen destination while saving changes the saved-house list.
// A download alone cannot tell us whether the child kept the file.
function beforeReplacing(open) {
  release();
  if (flushAutosave()) return open();
  welcome.close();
  const dialog = $('unsaved');
  $('recovery-status').textContent = saveError;
  $('stay').onclick = () => dialog.close();
  $('discard').onclick = () => {
    dialog.close();
    open();
  };
  $('keep-copy').onclick = () => {
    if (!saveCopy()) {
      $('recovery-status').textContent = $('save-status').textContent;
      return;
    }
    dialog.close();
    open();
  };
  dialog.showModal();
}
function openSavedHouse(id) {
 if (id === activeHouse?.id) {
   $('saved-houses').close();
   welcome.close();
   $('editor').focus();
   return;
 }
 beforeReplacing(() => {
   const entry = creations.find(candidate => candidate.id === id);
   if (!entry) return;
   setActiveHouse(entry.id);
   startHouse(entry.kit, structuredClone(entry.design), false, entry.room, entry);
   showCreations();
   $('editor').focus();
 });
}
// An in-page dialog: sandboxed frames ignore window.confirm.
function deleteSavedHouse(id) {
 const entry = creations.find(candidate => candidate.id === id);
 if (!entry) return;
 const {name, when} = savedHouseLabel(entry);
 const dialog = $('delete-dialog');
 $('delete-note').textContent = `Delete ${name}? ${when}. This removes its saved house from this browser.`;
 $('confirm-delete').onclick = () => {
  dialog.close();
  removeSavedHouse(entry);
 };
 dialog.showModal();
}
$('cancel-delete').onclick = () => $('delete-dialog').close();
function removeSavedHouse(entry) {
 const {id} = entry;
 try {
  const {creations: latest, activeId} = latestLibrary();
  if (!latest.some(candidate => JSON.stringify(candidate) === JSON.stringify(entry))) {
    creations = latest;
    showCreations();
    showSaveStatus('This saved house changed. Review it before deleting.');
    return;
  }
  const next = latest.filter(candidate => candidate.id !== id);
  writeCreations(storage, next, activeId === id ? null : activeId);
  creations = next;
  saveError = '';
  if (activeHouse?.id === id) {
    clearTimeout(saveTimer);
    startHouse('cottage-7', createDesign(), true);
    showWelcome(true);
  } else if (snapshot() !== kept) {
    flushAutosave();
  } else {
    queueAutosave();
  }
  showCreations();
 } catch (error) { reportSaveError(error); }
}
$('delete-creation').onclick = () => deleteSavedHouse(activeHouse?.id);

for (const [key, colors] of Object.entries(roomPalettes)) {
 const id = key + '-color';
 for (const [name, hex] of colors) $(id).add(new Option(name, hex));
 $(id).onchange = () => {
  room = {...room,[key]:$(id).value};
  view?.setRoom(room);
  render();
 };
}

adaptPage(document);

const soundButton = $('sound');
function showSound() {
  soundButton.setAttribute('aria-pressed', String(sounds.on));
  soundButton.firstElementChild.textContent = sounds.on ? '🔊' : '🔇';
}
soundButton.onclick = () => {
  sounds.set(!sounds.on);
  showSound();
  sounds.play('pop');
};
showSound();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sounds.hush();
});

// Part of the new house dialog, offered only where the host can ask Claude.
// Nothing is sent until Build.
let ideaRequest = null;
canAsk.then(able => { $('idea').hidden = !able; });
// Leaving the dialog any way, including choosing a shape, stops the request.
$('welcome').addEventListener('close', () => ideaRequest?.abort());
$('build-idea').onclick = async () => {
  const wish = $('idea-text').value.trim();
  if (!wish) {
    $('idea-status').textContent = 'Describe the house first.';
    return;
  }
  const request = ideaRequest = new AbortController();
  $('build-idea').disabled = true;
  // Unchanged text is not rewritten, so screen readers hear each step once.
  const say = message => {
    if ($('idea-status').textContent !== message) $('idea-status').textContent = message;
  };
  let line = 0;
  say(waitingLines[line]);
  const waiting = setInterval(() => say(waitingLines[++line % waitingLines.length]), 4000);
  try {
    const house = houseFromReply(await askClaude(housePrompt(wish), request.signal, partial => {
      clearInterval(waiting);
      if (!request.signal.aborted) say(progressMessage(partial));
    }));
    if (request.signal.aborted) return;
    // Straight to the finished house. It is saved as a new one, so the house
    // that was open is still in My houses.
    $('idea-status').textContent = '';
    beforeReplacing(() => {
      const {design: built, kit: shape, room: chosenRoom, environment, style, name} = house;
      startHouse(shape, built, false, chosenRoom, null, environment, style);
      if (name) houseName.value = name;
      render();
      saveHouse();
      sounds.play('chime');
      $('house').scrollIntoView({block: 'start'});
    });
  } catch (error) {
    clearInterval(waiting);
    if (request.signal.aborted) return;
    // These will not change during this visit, so stop offering the button.
    if (error.code === 'not_granted' || error.code === 'sampling_disabled') $('idea').hidden = true;
    $('idea-status').textContent = {
      rate_limited: 'Too many requests for now. Try again later.',
      not_granted: 'Claude was not allowed, so nothing was sent.',
      sampling_disabled: 'Claude is not available on this account.',
      session_expired: 'Sign in to Claude again, then try once more.'
    }[error.code] ?? 'Could not make a house from that. Your work is unchanged. Try different words.';
    // The section may have just been hidden, so say it where it can be seen.
    if ($('idea').hidden) $('welcome-note').textContent = $('idea-status').textContent;
  } finally {
    clearInterval(waiting);
    $('build-idea').disabled = false;
  }
};

let resume;
try {
  const library = latestLibrary();
  creations = library.creations;
  resume = creations.find(entry => entry.id === library.activeId);
} catch (error) {
  reportSaveError(error);
}
startHouse(resume?.kit ?? 'cottage-7', resume ? structuredClone(resume.design) : createDesign(), !resume, resume?.room, resume);
showCreations();
// A first visit opens on the description where Claude can be asked, unless the
// maker has already started on the blank house.
if (!resume && !creations.length && !saveError) canAsk.then(able => {
  if (!able || decorationTotal() || document.querySelector('dialog[open]')) return;
  $('idea').hidden = false;
  showWelcome(false);
});
try{
 const {createView}=await import('./view.js');
 view=createView($('scene'),({mode,lifted,text,windmill,bladesTurning})=>{
   $('room-palette').hidden = mode !== 'inside' && !lifted;
   $('windmill-blades').hidden = !windmill;
   $('windmill-blades').textContent = bladesTurning ? 'Pause blades' : 'Turn blades';
   $('windmill-blades').disabled = mode === 'inside' || matchMedia('(prefers-reduced-motion: reduce)').matches;
   const status = $('view-status');
   if (status.textContent !== text) status.textContent = text;
   const inside = mode === 'inside';
   $('outside').setAttribute('aria-pressed', String(!inside));
   $('inside').setAttribute('aria-pressed', String(inside));
   $('inside').disabled = Boolean(getKit(kit).round);
   $('roof').setAttribute('aria-pressed', String(lifted));
   $('roof').textContent = lifted ? 'Put roof back' : 'Lift roof';
   $('forward').textContent = inside ? 'Step forward' : 'Tilt up';
   $('backward').textContent = inside ? 'Step back' : 'Tilt down';
   $('zoom-in').disabled = $('zoom-out').disabled = inside;
   $('view-help').textContent = inside
     ? 'Drag to look. Use the arrow keys to turn and step.'
     : 'Drag to turn. Tap a piece to decorate it. Lift the roof to reach the floor.';
 }, id => {
   selectPanel(id);
   if ($('explore').offsetWidth) {
     expandHouse(false);
     $('house').scrollIntoView({block:'start'});
   }
 });
 view.setStyle(houseStyle);
 view.setModel(kit);
 // The maker can open a house while the 3D module is loading.
 view.setRoom(room);
 $('reveal').disabled = false;
 for (const button of sceneryButtons) {
   button.disabled = false;
   button.onclick = () => {
     setHouseScenery(button.dataset.scenery);
     queueAutosave();
   };
 }
 try {
   view.drawSceneryPreviews(sceneryButtons.map(button => ({
     id: button.dataset.scenery, canvas: button.querySelector('canvas')
   })));
 } catch {
   // Scene buttons still work if the small previews cannot be drawn.
 }
 $('snow').onclick = () => {
   setHouseSnow(!snowEnabled);
   queueAutosave();
 };
 setHouseScenery(selectedScenery);
 setHouseLighting(nightLighting);
 setHouseSnow(snowEnabled);
 $('night').onclick = () => {
   setHouseLighting(!nightLighting);
   queueAutosave();
 };
 if (selected !== activePanels[0]) view.facePanel(selected.id);
 for(const id of ['windmill-blades','outside','inside','roof','turn-left','turn-right','forward','backward','zoom-in','zoom-out'])$(id).onclick=()=>view.action(id);render();
}catch(error){$('reveal').disabled=false;$('reveal').textContent='Make a postcard';$('scene').replaceChildren(Object.assign(document.createElement('p'),{textContent:'The 3D view needs WebGL. You can still decorate the flat pieces here. Try another browser for the house preview.'}));for(const b of document.querySelectorAll('.view-tools button'))b.disabled=true;$('view-status').textContent='3D preview unavailable';}
