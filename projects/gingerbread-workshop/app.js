import {archive} from './archive.js';
import {starter} from './starters.js';
import {encodeHouse, maxDecorations, readHouse} from './house-file.js';
import {download, postcard} from './keepsakes.js';
import {SAVE_KEY,readCreations,writeCreations} from './saves.js';
import {candyParts} from './candy.js';
import {tools} from './tools.js';
import {panelLayout,partner,models,panels,createDesign,contains,decorationScale,oppositeRoof,mirrorRoof,roomPalettes,defaultRoom,validRoom} from './model.js';
import {createHistory} from './history.js';
const $=id=>document.getElementById(id),svgNS='http://www.w3.org/2000/svg';
const design=createDesign();let selected=panels[0],tool='icing',color='#fff3d5',cursor=[200,190],stroke=null,view=null,decorationSize=1;
let firstAction=false;
// Navigation appears after making something, or when this browser has copies.
// Keep it available through undo/clear once decorating has begun this visit.
let startedDecorating = false, hasSavedHouses = false;
function updateHouseLink() {
  $('my-houses').hidden = !startedDecorating && !hasSavedHouses;
  $('house-access').hidden = $('my-houses').hidden;
}
$('my-houses').onclick = () => {
  release();
  $('saved-houses').showModal();
};
$('close-houses').onclick = () => $('saved-houses').close();
let edits = createHistory(design);

let kit = models[0].id;
let room = {...defaultRoom};
let layout = panelLayout(selected, kit);
let linked = {walls: false, roof: false};
const pairType = () => oppositeRoof(selected.id) ? 'roof' : 'walls';
function chooseModel(id = models[0].id) {
  kit = id;
  $('studio-title').textContent = models.find(m => m.id === id).name + ' · Decorating table';
  linked = {walls: id === 'aframe-7', roof: id === 'aframe-7'};
  view?.setModel(id);
}
$('paired').onchange = () => {
  linked[pairType()] = $('paired').checked;
  render();
};
// Set when a placement is refused for the house-file limit; the status line
// shows the full message until the next edit clears it.
let houseFull = false;
const decorationTotal = () => Object.values(design).reduce((n, list) => n + list.length, 0);
function place(item) {
  // A mirrored placement adds one decoration to each of two pieces, so it needs two places.
  const mirrored = linked[pairType()] && partner(selected.id);
  if (decorationTotal() + (mirrored ? 2 : 1) > maxDecorations) {
    houseFull = true;
    return;
  }
  if (edits.add(selected.id, item, linked[pairType()])) {
    houseFull = false;
    if (firstAction) {
      firstAction=false;
      if ($('first-action')) $('first-action').hidden=true;
    }
  }
}
const snapshot = () => JSON.stringify({kit, design, room});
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
    const parts = candyParts(id, tint);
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
for (const {id, icon, label} of tools) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.tool = id;
  button.setAttribute('aria-pressed', String(id === tool));
  button.setAttribute('aria-label', `${icon} ${label}`);
  button.append(toolPicture(id), label);
  tray.append(button);
}
const colors=[['Vanilla','#fff3d5'],['Berry','#ce5262'],['Mint','#65a596'],['Honey','#edbd59'],['Cocoa','#684333']];
$('panel').replaceChildren(...panels.map(p=>{const option=document.createElement('option');option.value=p.id;option.textContent=p.name;return option;}));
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
  if (entry.colorMode === 'palette') {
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
  const parts = candyParts(item.tool, item.color);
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
    drawStamp(ghost, {tool, color, size: decorationSize, points: [[0, 0]]});
    // Only placed stamps count as decorations in the editor.
    ghost.firstChild.removeAttribute('data-candy');
    ghost.querySelector('[data-sparkles]')?.removeAttribute('data-sparkles');
    preview.append(ghost);
  }
  preview.firstChild.setAttribute('transform', `translate(${x} ${layout.project(y)})`);
}

function drawDecoration(parent, saved, paper = layout) {
  // Move anchors onto the actual cookie without stretching the candy itself.
  const item = {...saved, points: saved.points.map(([x, y]) => [x, paper.project(y)])};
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
 updateManualSaveStatus();
 if (decorationTotal() > 0) startedDecorating = true;
 updateHouseLink();
 hidePreview();
 $('decoration-size-value').textContent=`${Math.round(decorationSize*100)}%`;
 const p = selected;
 const {path, height, project} = layout;
 $('clip-shape').setAttribute('d', path);
 $('editor').setAttribute('viewBox', `-20 -20 ${p.w+40} ${height+40}`);
 $('art').replaceChildren(
   element('path',{d:path,fill:'url(#baked)',stroke:'#824020','stroke-width':12,'stroke-opacity':.45}),
   element('path',{d:path,fill:'url(#crumbs)',stroke:'#743718','stroke-width':3})
 );
 if (p.gable) {
   $('art').append(
     element('rect',{x:160,y:project(246),width:80,height:height-project(246),fill:'#77472f',stroke:'#fff3d5','stroke-width':6}),
     element('circle',{cx:221,cy:project(324),r:5,fill:'#edbd59'})
   );
 }
 if (p.id === 'left' || p.id === 'right') {
   $('art').append(
     element('rect',{x:141,y:project(61),width:118,height:project(147)-project(61),fill:'#a8c7ba',stroke:'#fff3d5','stroke-width':7}),
     element('path',{d:`M200 ${project(61)}V${project(147)}M141 ${project(104)}H259`,stroke:'#fff3d5','stroke-width':6})
   );
 }
 for (const item of design[p.id]) drawDecoration($('art'), item);
 if (stroke) drawDecoration($('art'), stroke);
 $('link-pair').hidden = !partner(p.id);
 $('paired').checked = linked[pairType()];
 $('pair-label').textContent = oppositeRoof(p.id) ? 'Mirror new decorations on both roof pieces' : 'Mirror new decorations on both side walls';
 $('mirror').hidden = !oppositeRoof(p.id) || linked.roof;
 $('mirror').disabled = !design[p.id].length;
 $('marker').setAttribute('transform',`translate(${cursor[0]} ${project(cursor[1])})`);
 $('undo').disabled=!edits.canUndo(p.id);
 $('redo').disabled=!edits.canRedo(p.id);
 $('clear').disabled=!design[p.id].length;
 const total=Object.values(design).reduce((n,list)=>n+list.length,0),toolLabel=tools.find(entry=>entry.id===tool).label;
 const count = design[p.id].length;
 const noun = count === 1 ? 'decoration' : 'decorations';
 $('first-action').hidden = !firstAction || p.id !== 'front';
 $('active-tool').textContent = toolLabel + ' ↓';
 $('status').textContent = houseFull
   ? `This house is full: ${maxDecorations} decorations. Take one off to add another.`
   : `${p.name} · ${count} ${noun} here · ${total} on your house · ${toolLabel}`;
 if(view)view.update(stroke?{...design,[p.id]:[...design[p.id],stroke]}:design,panels);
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
  selected = panels.find(panel => panel.id === id);
  layout = panelLayout(selected, kit);
  $('panel').value = id;
  cursor = [selected.w / 2, layout.unproject(layout.height / 2)];
  view?.facePanel(id);
  render();
}
$('panel').onchange = () => selectPanel($('panel').value);

// The modal holds a proposed copy only. Cancel and Escape leave both
// panels and their histories untouched.
const mirrorDialog = $('mirror-dialog');
$('mirror').onclick = () => {
  release();
  const target = panels.find(panel => panel.id === oppositeRoof(selected.id));
  if (!target || !design[selected.id].length) return;
  const current = design[target.id];
  const proposal = mirrorRoof(selected, design[selected.id]);
  // The copy replaces the other roof's list. Refuse only when it would grow the house past the limit.
  const after = decorationTotal() - current.length + proposal.length;
  if (after > maxDecorations && after > decorationTotal()) {
    houseFull = true;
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
function editPiece(action) {
  release();
  houseFull = false;
  action(selected.id);
  render();
}
$('undo').onclick = () => editPiece(edits.undo);
$('redo').onclick = () => editPiece(edits.redo);
$('clear').onclick = () => editPiece(id => edits.replace(id, []));
function point(event) {
  const screen = new DOMPoint(event.clientX, event.clientY);
  const pt = screen.matrixTransform($('editor').getScreenCTM().inverse());
  return [Math.round(pt.x), Math.round(layout.unproject(pt.y) * 100) / 100];
}
let pointer=null;
function drawAt(pt){
 if(!contains(selected,...pt)){
  // Leaving a piece ends this segment, but the held brush can come back in.
  finishStroke();
  return;
 }
 if(!stroke)stroke={tool:'icing',color,size:decorationSize,layer:edits.nextLayer(),points:[pt]};
 else{
  const prev=stroke.points.at(-1);
  if(Math.hypot(pt[0]-prev[0],layout.project(pt[1])-layout.project(prev[1]))<2)return;
  stroke.points.push(pt);
 }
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
 const pt=point(e);
 if(tool==='icing')drawAt(pt);
 else if(contains(selected,...pt)){
  cursor=pt;
  place({tool,color,size:decorationSize,points:[pt]});
  render();
 }
});
$('editor').addEventListener('pointermove',e=>{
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
 finishStroke();
 if(id!==null&&$('editor').hasPointerCapture(id))$('editor').releasePointerCapture(id);
}
$('editor').addEventListener('pointerup',e=>{
 if(e.pointerId!==pointer)return;
 if(tool==='icing')drawAt(point(e));
 release();
});
for(const event of ['pointercancel','lostpointercapture'])$('editor').addEventListener(event,e=>{if(e.pointerId===pointer)release();});
$('editor').addEventListener('blur',release);
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
$('editor').addEventListener('keydown', event => {
  const key = event.key;
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(key)) return;
  event.preventDefault();
  finishStroke();
  if (key === ' ' || key === 'Enter') {
    place({tool, color, size: decorationSize, points: [[...cursor]]});
  } else {
    // Move ten visible units even when crossing from the gable to the wall.
    const dx = key === 'ArrowLeft' ? -10 : key === 'ArrowRight' ? 10 : 0;
    const dy = key === 'ArrowUp' ? -10 : key === 'ArrowDown' ? 10 : 0;
    const next = [cursor[0] + dx, layout.unproject(layout.project(cursor[1]) + dy)];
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
function showPhotoFraming() {
  if (!show.open) return;
  $('show-title').textContent = 'Your gingerbread house';
  scene.inert = false;
  scene.setAttribute('aria-label', 'Photo view. Drag or use arrow keys to turn and tilt the house. Plus and minus zoom.');
  $('postcard').hidden = true;
  $('stage').hidden = false;
  $('photo-framing').hidden = false;
  $('skip').hidden = true;
  $('snapshot').hidden = false;
  $('snapshot').focus({preventScroll: true});
}
async function finishCard() {
  const run = presentation;
  if (!show.open) return;
  try {
    const {card, flat, caption} = await postcard(view, $('editor'));
    if (!show.open || presentation !== run) return;
    const greeting = $('greeting');
    greeting.oninput = () => caption(greeting.value);
    caption(greeting.value);
    $('picture-preview').replaceChildren(card);
    $('retake').hidden = flat;
    $('picture-note').textContent = (flat ? 'This shows your selected piece. ' : '') +
      'Only the PNG includes your greeting. Leave out private details.';
    $('download-picture').onclick = () => {
      card.toBlob(png => {
        if (png) download(png, 'gingerbread-postcard.png');
        else $('export-status').textContent = 'Could not make a picture. Please try again.';
      }, 'image/png');
    };
  } catch {
    if (!show.open || presentation !== run) return;
    $('picture-note').textContent = 'Picture unavailable. You can still download the viewer, or return to My houses for a house file.';
    $('download-picture').disabled = true;
  }
  $('show-title').textContent = 'Your postcard';
  $('stage').hidden = true;
  $('photo-framing').hidden = true;
  $('postcard').hidden = false;
  $('skip').hidden = true;
  $('finish-show').focus({preventScroll: true});
  show.scrollTop = 0;
}
$('reveal').onclick = () => {
  release();
  presentation++;
  $('show-title').textContent = 'Building your house…';
  $('export-status').textContent = '';
  $('download-picture').disabled = false;
  $('postcard').hidden = true;
  $('stage').hidden = !view;
  $('skip').hidden = !view;
  $('snapshot').hidden = true;
  $('photo-framing').hidden = true;
  $('retake').hidden = true;
  if (view) {
    $('stage').append(scene);
    scene.inert = true;
  }
  show.showModal();
  if (view) view.beginShow(showPhotoFraming);
  else finishCard();
};
$('skip').onclick = () => view.skipShow();
$('snapshot').onclick = () => {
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

let creations=[],storage=null,kept=snapshot(),selectedCreationId='';
let savedWorkingSnapshot = null, savedWorkingId = null;
function updateManualSaveStatus() {
  const saved = savedWorkingSnapshot === snapshot() && creations.some(c => c.id === savedWorkingId);
  $('manual-save-status').textContent = saved ? 'Saved in this browser' : 'Not saved yet · Save in My houses';
}
const welcome = $('welcome');
function startHouse(shape, candidate, showFirstAction = false, nextRoom = defaultRoom, savedCopyId = null) {
  release();
  chooseModel(shape);
  Object.assign(design, candidate);
  room = validRoom(nextRoom) ? {...nextRoom} : {...defaultRoom};
  $('quilt-color').value = room.quilt;
  $('rug-color').value = room.rug;
  edits = createHistory(design);
  kept = snapshot();
  savedWorkingSnapshot = savedCopyId ? kept : null;
  savedWorkingId = savedCopyId;
  $('file-status').textContent = '';
  welcome.close();
  $('saved-houses').close();
  tool = 'gumdrop';
  color = '#fff3d5';
  decorationSize = 1;
  $('decoration-size').value = '100';
  for (const button of document.querySelectorAll('[data-tool]')) button.setAttribute('aria-pressed', String(button.dataset.tool === tool));
  updateToolControls();
  updateToolPicture(tool);
  selectPanel('front');
  cursor = [221, 324];
  firstAction = showFirstAction;
  if ($('first-action')) $('first-action').hidden = !showFirstAction;
  render();
  view?.setRoom(room);
  view?.home();
}
for (const [index, model] of models.entries()) {
  const button = document.createElement('button');
  button.dataset.kit = model.id;
  const eave = 105 - model.wall * 18;
  const peak = eave - model.rise * 18;
  const trim = ['#ac3844', '#417991', '#23715e'][index];
  // Draw the roof from the same rise and wall height as the 3D model.
  button.innerHTML = `<svg viewBox="0 0 130 120" aria-hidden="true">
    <ellipse cx="65" cy="106" rx="57" ry="6" fill="#ead6ba"/>
    <path d="M20 105V${eave}L65 ${peak}L110 ${eave}V105Z" fill="#bf733f" stroke="#884622" stroke-width="3"/>
    <path d="M14 ${eave+4}L65 ${peak-4}L116 ${eave+4}" stroke="${trim}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 ${eave+1}L65 ${peak-7}L116 ${eave+1}" stroke="#fff7df" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M53 105V85a12 12 0 0 1 24 0V105" fill="#743d29" stroke="#fff7df" stroke-width="4"/>
    <circle cx="65" cy="56" r="8" fill="${trim}" stroke="#fff7df" stroke-width="4"/>
    <circle cx="70" cy="93" r="2.5" fill="#ffd582"/>
  </svg>${model.name}`;
  button.onclick = () => {
    beforeReplacing(() => startHouse(model.id, starter(model.id, $('starter').checked)));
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
}
welcome.oncancel = event => {
  if ($('back-to-house').hidden) event.preventDefault();
};
$('new-house').onclick = () => showWelcome(false);
$('back-to-house').onclick = () => welcome.close();
$('browse-file').onclick = () => $('house-file').click();
$('browse-saves').onclick = () => {
  // Keep the chooser underneath so Done/Escape returns to the same choices.
  $('my-houses').click();
};
// Opening a file or starter changes the working copy only after confirmation.
// Show the most decorated piece so a roof-only design never looks empty.
function offerHouse({design: candidate, kit: shape, room: chosenRoom}, title) {
  const dialog = $('open-dialog');
  const featured = panels.reduce((best, p) =>
    candidate[p.id].length > candidate[best.id].length ? p : best);
  const count = panels.reduce((sum, p) => sum + candidate[p.id].length, 0);
  $('open-title').textContent = title;
  $('open-summary').textContent = `${models.find(m => m.id === shape).name} · ${featured.name} · ${count} decoration${count === 1 ? '' : 's'} on the house`;
  $('open-note').textContent = 'This opens a working copy. Your saved houses stay the same.';
  $('confirm-open').textContent = 'Open house';
  const sample = $('open-preview');
  const paper = panelLayout(featured, shape);
  sample.setAttribute('viewBox', `0 0 ${featured.w} ${paper.height}`);
  sample.replaceChildren();
  for (const item of candidate[featured.id]) drawDecoration(sample, item, paper);
  $('confirm-open').onclick = () => {
    dialog.close();
    beforeReplacing(() => {
      startHouse(shape, candidate, false, chosenRoom);
      selectPanel(featured.id);
      $('editor').focus();
      $('editor').scrollIntoView({block: 'center'});
      $('file-status').textContent = 'Opened a working copy. Save it to keep your changes.';
    });
  };
  dialog.onclose = () => {
    sample.replaceChildren();
    $('confirm-open').onclick = null;
  };
  dialog.showModal();
}

$('cancel-open').onclick = () => $('open-dialog').close();
$('zip').onclick = async () => {
  release();
  $('zip').disabled = true;
  $('export-status').textContent = 'Packing your viewer…';
  try {
    const file = await archive(encodeHouse(design, kit, room), {
      scenery: $('scenery').value,
      night: $('night').getAttribute('aria-pressed') === 'true',
      snow: $('snow').getAttribute('aria-pressed') === 'true'
    });
    download(file, 'gingerbread-viewer.zip');
    $('export-status').textContent = 'Unzip the folder and open index.html to view your house offline.';
  } catch {
    $('export-status').textContent = 'Could not pack the viewer. Return to My houses to download an editable house file.';
  } finally {
    $('zip').disabled = false;
  }
};
function downloadHouse(status) {
  release();
  try {
    const json = encodeHouse(design, kit, room);
    download(new Blob([json], {type: 'application/json'}), 'gingerbread-house.json');
    status.textContent = 'Check your downloads for gingerbread-house.json before switching houses.';
  } catch {
    status.textContent = 'Could not download this house. Your work is still here.';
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
 const model = models.find(model => model.id === entry.kit) ?? models[0];
 const date = entry.updatedAt ? new Date(entry.updatedAt) : null;
 const when = date && Number.isFinite(date.getTime())
   ? 'Last saved ' + new Intl.DateTimeFormat(undefined, {dateStyle:'medium', timeStyle:'short'}).format(date)
   : 'Date not recorded';
 return {model, when};
}
function showCreations(preferred){
 hasSavedHouses = creations.length > 0;
 updateHouseLink();
 selectedCreationId = creations.some(c => c.id === preferred) ? preferred
   : creations.some(c => c.id === selectedCreationId) ? selectedCreationId : creations[0]?.id ?? '';
 const list = $('house-list');
 list.replaceChildren();
 if (!creations.length) list.textContent = 'No saved houses yet.';
 for (const entry of creations) {
   const {model, when} = savedHouseLabel(entry);
   const row = document.createElement('button');
   row.className = 'house-row';
   row.dataset.houseId = entry.id;
   row.setAttribute('aria-pressed', String(entry.id === selectedCreationId));
   // Reuse the original chooser artwork so the silhouette matches the model.
   const icon = document.querySelector(`[data-kit="${model.id}"] svg`).cloneNode(true);
   const text = document.createElement('span');
   const title = document.createElement('strong');
   title.textContent = model.name;
   const stamp = document.createElement('span');
   stamp.textContent = when;
   text.append(title, stamp);
   if (when === 'Date not recorded') {
     const code = document.createElement('span');
     // Grow the suffix if needed to distinguish old copies without renaming them.
     const peers = creations.filter(c => savedHouseLabel(c).model.id === model.id && savedHouseLabel(c).when === 'Date not recorded');
     let length = Math.min(8, entry.id.length);
     while (length < entry.id.length && peers.some(c => c.id !== entry.id && c.id.slice(-length) === entry.id.slice(-length))) length++;
     code.textContent = 'Earlier copy · ' + entry.id.slice(-length);
     text.append(code);
   }
   row.append(icon, text);
   row.onclick = () => {
     selectedCreationId = entry.id;
     for (const button of list.children) button.setAttribute('aria-pressed', String(button === row));
   };
   list.append(row);
 }
 $('load-creation').disabled=$('delete-creation').disabled=!creations.length;
 updateManualSaveStatus();
}
try{storage=window.localStorage;creations=readCreations(storage);}
catch{storage=null;$('save-status').textContent='Saved houses could not be read. Browser storage may be blocked or the saved data may be damaged. Decorating still works; existing data was left unchanged.';}
showCreations();$('save-creation').disabled=!storage;
// Read again before every mutation so another tab's saved copies are preserved.
window.addEventListener('storage',event=>{
 if(!storage||(event.key!==SAVE_KEY&&event.key!==null))return;
 try{
  const selectedId=selectedCreationId;
  creations=readCreations(storage);showCreations(creations.some(c=>c.id===selectedId)?selectedId:undefined);
  $('save-status').textContent='Saved-house list updated from another tab. Your current design is unchanged.';
 }catch{$('save-status').textContent='The saved-house list could not be refreshed. Your current design is unchanged.';}
});
function saveCopy() {
 release();
 try{
  const latest=readCreations(storage);
  if(latest.length>=20){creations=latest;showCreations();$('save-status').textContent='You have 20 saved houses. Delete an older copy to make room.';return false;}
  const name=models.find(model => model.id === kit).name;
  const entry={id:crypto.randomUUID(),name,kit,updatedAt:new Date().toISOString(),room:{...room},design:structuredClone(design)};
  const next=[entry,...latest];writeCreations(storage,next);kept=snapshot();savedWorkingSnapshot=kept;savedWorkingId=entry.id;creations=next;showCreations(entry.id);$('save-status').textContent='Saved a copy in this browser.';
  return true;
 }catch{$('save-status').textContent='Could not save this copy. Browser storage may be full, blocked, or unreadable. Your current design is still here.';return false;}
}
$('save-creation').onclick = saveCopy;

// Hold onto the chosen destination while saving changes the saved-house list.
// A download alone cannot tell us whether the child kept the file.
function beforeReplacing(open) {
  release();
  if (snapshot() === kept) return open();
  welcome.close();
  const dialog = $('unsaved');
  $('recovery-status').textContent = '';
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
$('load-creation').onclick=()=>{
 const entry=creations.find(c=>c.id===selectedCreationId);if(!entry)return;
 beforeReplacing(() => {
   startHouse(entry.kit, structuredClone(entry.design), false, entry.room, entry.id);
   selectedCreationId = entry.id;
   $('save-status').textContent = 'Opened this house. Save another copy to keep changes.';
 });
};
$('delete-creation').onclick=()=>{
 const id=selectedCreationId;
 try{
  const latest=readCreations(storage),entry=latest.find(c=>c.id===id);
  if(!entry){creations=latest;showCreations();$('save-status').textContent='This saved copy was already removed in another tab.';return;}
  const next=latest.filter(c=>c.id!==id);writeCreations(storage,next);creations=next;showCreations();$('save-status').textContent='Deleted the selected copy. Your current design is unchanged.';
 }catch{$('save-status').textContent='Could not delete this saved copy. Existing saved houses were left unchanged.';}
};

for (const [key, colors] of Object.entries(roomPalettes)) {
 const id = key + '-color';
 for (const [name, hex] of colors) $(id).add(new Option(name, hex));
 $(id).onchange = () => {
  room = {...room,[key]:$(id).value};
  startedDecorating = true;
  view?.setRoom(room);
  render();
 };
}

render();
startHouse('cottage-7', createDesign(), true);
try{
 const {createView}=await import('./view.js');
 view=createView($('scene'),({mode,lifted,text})=>{
   $('room-palette').hidden = mode !== 'inside' && !lifted;
   $('view-status').textContent=text;$('outside').setAttribute('aria-pressed',String(mode==='outside'));$('inside').setAttribute('aria-pressed',String(mode==='inside'));$('roof').setAttribute('aria-pressed',String(lifted));$('roof').textContent=lifted?'Put roof back':'Lift roof';$('zoom-in').disabled=$('zoom-out').disabled=mode==='inside';$('view-help').textContent=mode==='inside'?'Drag to look. Step with buttons or ↑ / ↓; turn with ← / →. Furniture and walls keep you inside.':'Tap a piece to decorate it. Drag or use arrows to turn. Lift the roof to find the floor.';}, id => {
   selectPanel(id);
   if ($('explore').offsetWidth) {
     expandHouse(false);
     $('house').scrollIntoView({block:'start'});
   }
 });
 view.setModel(kit);
 // The maker can open a house while the 3D module is loading.
 view.setRoom(room);
 $('reveal').disabled = false;
 $('scenery').onchange = () => {
   const id = $('scenery').value;
   $('snow').hidden = id !== 'woods';
   view.setScenery(id);
 };
 $('scenery').onchange();
 $('snow').onclick = () => {
   const snow = $('snow').getAttribute('aria-pressed') !== 'true';
   $('snow').setAttribute('aria-pressed', String(snow));
   view.setSnow(snow);
 };
 $('night').onclick = () => {
   const night = $('night').getAttribute('aria-pressed') !== 'true';
   $('night').setAttribute('aria-pressed', String(night));
   view.setNight(night);
 };
 if (selected !== panels[0]) view.facePanel(selected.id);
 for(const id of ['outside','inside','roof','turn-left','turn-right','forward','backward','zoom-in','zoom-out'])$(id).onclick=()=>view.action(id);render();
}catch(error){$('scenery').disabled=true;$('reveal').disabled=false;$('reveal').textContent='Make a postcard';$('scene').replaceChildren(Object.assign(document.createElement('p'),{textContent:'The 3D view needs WebGL. You can still decorate the flat pieces here. Try another browser for the house preview.'}));for(const b of document.querySelectorAll('.view-tools button'))b.disabled=true;$('view-status').textContent='3D preview unavailable';}
