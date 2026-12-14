import {furnish} from './furniture.js';
import {createWeather, puff} from './weather.js';
import {sugarProgress, offset, progress, revealDuration, decorationFlight, decorationRevealOrder} from './assembly.js';
import {windowLayer} from './windows.js';
import {createScenery} from './scenery.js';
import {candyParts} from './candy.js';
import * as THREE from './vendor/three.module.js';
import {panelLayout,panelPose,kitPanels,getKit,models,moveInside,decorationScale,validRoom} from './model.js';
// The tube is open at both ends. Match each hemisphere to its end ring
// so the piping has a smooth finish even when viewed along the stroke.
const dome = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI*2, 0, Math.PI/2);
const up = new THREE.Vector3(0,1,0);
export function piping(path, segments, radius, frosting) {
 const tube = new THREE.TubeGeometry(path, segments, radius, 12);
 const mesh = new THREE.Mesh(tube, frosting);
 const first = new THREE.Mesh(dome, frosting);
 const tip = new THREE.Mesh(dome, frosting);
 mesh.add(first, tip);
 first.scale.setScalar(radius);
 tip.scale.setScalar(radius);
 path.getPointAt(0, first.position);
 first.quaternion.setFromUnitVectors(up, tube.tangents[0].clone().negate());
 const indicesPerRing = tube.index.count / segments;
 let previous = -1;
 mesh.userData.drawStroke = amount => {
  const ring = Math.round(amount * segments);
  if (previous === ring) return;
  previous = ring;
  tube.setDrawRange(0, ring * indicesPerRing);
  path.getPointAt(ring / segments, tip.position);
  tip.quaternion.setFromUnitVectors(up, tube.tangents[ring]);
 };
 mesh.userData.drawStroke(1);
 return mesh;
}

// The roof falls by "rise" over a two-unit half span. Cut the whole
// top ring and its closed lid to that slope. A horizontal end would
// still poke through on the downhill side, especially on Starry Cabin.
export function cornerIcing(x, z, wall, rise) {
 const geometry = new THREE.CylinderGeometry(.065, .065, wall, 12);
 geometry.translate(x, 0, z);
 const points = geometry.attributes.position;
 for (let i = 0; i < points.count; i++) {
  if (points.getY(i) > 0) {
   const roofHeight = wall + rise * (1 - Math.abs(points.getX(i))/2);
   points.setY(i, roofHeight - .002);
  } else {
   points.setY(i, 0);
  }
 }
 geometry.computeVertexNormals();
 return geometry;
}

export function panelFrame(panel, profile) {
 const paper = panelLayout(panel, profile);
 const pose = panelPose(panel, profile);
 const origin = new THREE.Vector3(...pose.origin);
 const across = new THREE.Vector3(...pose.across);
 const down = new THREE.Vector3(...pose.down);
 const normal = down.clone().cross(across).normalize();
 const orientation = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
  across.clone().normalize(), down.clone().normalize().negate(), normal
 ));
 const surfacePoint = (x, y, offset = 0) =>
  origin.clone().addScaledVector(across, x).addScaledVector(down, y).addScaledVector(normal, offset);
 const point = (x, y, offset = 0) => surfacePoint(x, paper.project(y * panel.h) / paper.height, offset);
 return {paper, normal, orientation, surfacePoint, point};
}

export function createView(host,report,onPanel){
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#e8ede6');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,1,.05,100);const skyLight=new THREE.HemisphereLight(0xfff4d9,0x8e9d95,2.4);scene.add(skyLight);const sun=new THREE.DirectionalLight(0xffe5c5,3);sun.position.set(3,7,5);scene.add(sun);
 const scenery = createScenery(scene);
 const weather = createWeather(scene);
 let weatherTime = 0, lastFrame = null, weatherFrame = 0;
 let setting = 'woods', snowfall = true;
 function setScenery(id) {
  setting = id;
  scenery.select(id);
  setSnow(snowfall);
 }
 function setSnow(enabled) {
  snowfall = enabled;
  weather.snow.visible = setting === 'woods' && enabled;
  weatherFrame = 0;
  invalidate();
 }
 function paint(lens, now = performance.now()) {
  for (const sail of sails) sail.rotation.z = sail.userData.startAngle - bladeTime * .28;
  scenery.frame(lens);
  // A still frame may be the last draw until the camera button is pressed.
  // Use the final weather positions even between throttled updates.
  const still = motion.matches || (show && show.elapsed >= revealDuration);
  if (still || !weatherFrame || now - weatherFrame >= 33) {
   weatherFrame = now;
   weather.draw(weatherTime, lens, !lifted && (!show || show.elapsed >= 4150));
  }
  renderer.render(scene, lens);
 }
 const house=new THREE.Group();scene.add(house);const decorations=new THREE.Group();house.add(decorations);const roof=new THREE.Group();house.add(roof);
 const mintTextures=new Map();
 function mintTexture(color){if(mintTextures.has(color))return mintTextures.get(color);const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff3d5';ctx.fillRect(0,0,64,64);ctx.fillStyle=color;for(let i=0;i<8;i+=2){ctx.beginPath();ctx.moveTo(32,32);ctx.arc(32,32,45,i*Math.PI/4,(i+1)*Math.PI/4);ctx.closePath();ctx.fill();}const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;mintTextures.set(color,texture);return texture;}
 const gumdropTextures=new Map();
 function gumdropTexture(color){
  if(gumdropTextures.has(color))return gumdropTextures.get(color);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,128,128);
  // Fixed sugar flecks stay still: no flashing, timers, or random shimmer.
  for(let i=0;i<130;i++){
   ctx.fillStyle=i%3?'#fffdf18c':'#ffffff';
   ctx.fillRect((i*47+13)%128,(i*71+19)%128,1.5,1.5);
  }
  ctx.fillStyle='#ffffff';
  for(let i=0;i<14;i++){
   const x=(i*43+21)%116+6,y=(i*67+29)%116+6,r=3;
   ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-1,y-1);ctx.lineTo(x,y-r);ctx.lineTo(x+1,y-1);ctx.lineTo(x+r,y);ctx.lineTo(x+1,y+1);ctx.lineTo(x,y+r);ctx.lineTo(x-1,y+1);ctx.closePath();ctx.fill();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;gumdropTextures.set(color,texture);return texture;
 }
 const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.85});
 const frosting = color => new THREE.MeshStandardMaterial({color, roughness:.55});
 const cream = frosting('#fff3d5');
 // Each panel has one shared coordinate system for flat drawing and 3D placement.
 let specs, headroom;
 let windmill = false, windmillPaused = false, bladeTime = 0;
 let sails = [];
 const shell = new THREE.Group();
 house.add(shell);
 const vec=a=>new THREE.Vector3(...a);
 // Bake each static surface once. Strokes and candy are separate meshes,
 // so a new sprinkle never needs to redraw the cookie underneath it.
 // One seeded crumb pattern drives both the oven color and the tiny
 // bumps that catch the light. Reopening a house gives the same bake.
 const crumbCanvas = document.createElement('canvas');
 crumbCanvas.width = crumbCanvas.height = 512;
 const crumb = crumbCanvas.getContext('2d');
 let seed = 47;
 function grain() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
 }
 crumb.fillStyle = '#808080';
 crumb.fillRect(0,0,512,512);
 // Broad patches of uneven browning, fine pores and scattered sugar.
 for (const [count, size, opacity] of [[480,34,.035],[18000,1.4,.14],[900,3,.25]]) {
  crumb.globalAlpha = opacity;
  for (let i = 0; i < count; i++) {
   crumb.fillStyle = grain() < .52 ? '#201610' : '#fff6df';
   crumb.beginPath();
   crumb.arc(grain()*512, grain()*512, .35 + grain()*size, 0, Math.PI*2);
   crumb.fill();
  }
 }
 const cookieBump = new THREE.CanvasTexture(crumbCanvas);

 function bakePanel(id, paper, canvas) {
  const ctx = canvas.getContext('2d');
  const warmth = ctx.createRadialGradient(235, 200, 10, 256, 256, 360);
  warmth.addColorStop(0, paper.facadeWindows.length ? '#bd7750' : id === 'floor' ? '#dfb783' : '#d89651');
  warmth.addColorStop(1, paper.facadeWindows.length ? '#803c2b' : '#9b5025');
  ctx.fillStyle = warmth;
  ctx.fillRect(0, 0, 512, 512);
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(crumbCanvas,0,0);
  ctx.restore();
  // Trace the real outline so the toasted rim follows the sloped gables.
  ctx.beginPath();
  for (const [x, y] of paper.outline) ctx.lineTo(x * 512 / paper.width, y * 512 / paper.height);
  ctx.closePath();
  ctx.strokeStyle = '#71300e55';
  ctx.lineJoin = 'round';
  for (const width of [28, 14, 6]) {
   ctx.lineWidth = width;
   ctx.stroke();
  }
  ctx.setTransform(512 / paper.width, 0, 0, 512 / paper.height, 0, 0);
  if (paper.facadeWindows.length) {
   // Vanilla trim and berry shutters give the cookie facade a Dutch character.
   ctx.strokeStyle = '#fff3d5'; ctx.lineWidth = 7;
   ctx.beginPath();
   for (const [x,y] of paper.outline) ctx.lineTo(x,y);
   ctx.closePath(); ctx.stroke();
   for (const {x,y,width,height} of paper.facadeWindows) {
    ctx.fillStyle = '#a83e43'; ctx.fillRect(x-18,y,14,height); ctx.fillRect(x+width+4,y,14,height);
    ctx.fillStyle = '#688f96'; ctx.fillRect(x,y,width,height);
    ctx.strokeRect(x,y,width,height);
    ctx.beginPath(); ctx.moveTo(x+width/2,y); ctx.lineTo(x+width/2,y+height);
    ctx.moveTo(x,y+height/2);ctx.lineTo(x+width,y+height/2);ctx.stroke();
   }
  }
  if (paper.door) {
   const {x, y, width, height, trim, knobX, knobY, knobRadius} = paper.door;
   ctx.fillStyle = '#77472f';
   ctx.fillRect(x, y, width, height);
   ctx.strokeStyle = '#fff3d5';
   ctx.lineWidth = trim;
   ctx.strokeRect(x, y, width, height);
   ctx.fillStyle = '#edbd59';
   ctx.beginPath();
   ctx.arc(knobX, knobY, knobRadius, 0, Math.PI * 2);
   ctx.fill();
  }
  if (paper.window) {
   const {x, y, width, height, trim} = paper.window;
   const centerX = x + width / 2, centerY = y + height / 2;
   ctx.fillStyle = '#a8c7ba';
   ctx.fillRect(x, y, width, height);
   ctx.strokeStyle = '#fff3d5';
   ctx.lineWidth = trim;
   ctx.strokeRect(x, y, width, height);
   ctx.beginPath();
   ctx.moveTo(centerX, y);
   ctx.lineTo(centerX, y + height);
   ctx.moveTo(x, centerY);
   ctx.lineTo(x + width, centerY);
   ctx.stroke();
  }
 }

 function pipe(parent, id, start, end) {
  const path = new THREE.LineCurve3(start, end);
  const trim = piping(path, 1, .065, cream);
  trim.userData.panel = id;
  parent.add(trim);
 }

 const {quilt, rug, shade} = furnish(house);
 const glow = new THREE.PointLight('#ffd68c',2,3);
 glow.position.set(-1.3,1.2,-.5);
 house.add(glow);
 let night = false;
 const room = new THREE.PointLight('#ffb456', 0, 6);
 room.position.set(.15, 1.45, .25);
 house.add(room);
 function setRoom(value) {
  if (!validRoom(value)) return;
  quilt.color.set(value.quilt);
  rug.color.set(value.rug);
  invalidate();
 }
 function setNight(value) {
  night = value;
  scenery.light(night);
  skyLight.color.set(night ? '#91adff' : '#fff4d9');
  skyLight.groundColor.set(night ? '#615785' : '#8e9d95');
  skyLight.intensity = night ? .85 : 2.4;
  sun.color.set(night ? '#b9ceff' : '#ffe5c5');
  sun.intensity = night ? 1.15 : 3;
  room.intensity = night ? 13 : 0;
  glow.intensity = night ? 4 : 2;
  shade.material.emissive.set(night ? '#ffad42' : '#000000');
  for (const surface of Object.values(specs)) surface.windows?.light(night);
  invalidate();
 }
 let activePanels;
 function setModel(profile) {
 const model = getKit(profile);
 windmill = profile === 'windmill-7';
 windmillPaused = false; bladeTime = 0; sails = [];
 const {wall, rise} = model;
 activePanels = kitPanels(profile);
 const peak = wall + rise;
 headroom = Math.max(0, peak - 3.9) * .55;
 for (const surface of Object.values(specs ?? {})) surface.windows?.dispose();
 // Only the cookie shell changes. Keep the camera, furniture and event
 // listeners alive, and release the old panel textures before rebuilding.
 for (const group of [shell, roof]) {
  for (const mesh of group.children) {
   mesh.geometry.dispose();
   if (mesh.material !== cream) {
    mesh.material.map.dispose();
    mesh.material.dispose();
   }
  }
  group.clear();
 }
 specs = Object.create(null);
 for (const panel of activePanels) {
  const {id, role} = panel;
  const s = specs[id] = {...panelFrame(panel, profile), roof: role === 'roof', floor: role === 'floor'};
  const {paper, surfacePoint} = s;

  // The mesh and its UVs use the same physical outline as the SVG. Only
  // stored decoration anchors pass through the legacy eave projection.
  const shape = new THREE.Shape(paper.outline.map(([x, y]) => new THREE.Vector2(x / paper.width, 1 - y / paper.height)));
  const geometry = new THREE.ShapeGeometry(shape);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
   const point = surfacePoint(pos.getX(i), 1 - pos.getY(i));
   pos.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  bakePanel(id, paper, canvas);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:texture,bumpMap:cookieBump,bumpScale:.018,side:THREE.DoubleSide,roughness:1}));(s.roof?roof:shell).add(m);
  m.userData.panel = id;
  if (!s.roof && !s.floor) {
   s.windows = windowLayer(m, paper);
   s.windows.light(night);
  }
  if (panel.chimney) weather.mount(m, peak, rise);
  if (s.roof) {
   // The two sloping ends and the eave lift with this half of the roof.
   if (!windmill) for (const x of [0, 1]) pipe(roof, id, s.point(x, 0), s.point(x, 1));
   pipe(roof, id, s.point(0, 1), s.point(1, 1));
  }
 }
 // Cookie sails belong to the front panel: they travel with its reveal
 // and are rebuilt with the shell. Each mesh owns its texture and geometry.
 if (profile === 'windmill-7') {
  for (let blade = 0; blade < 4; blade++) {
   const canvas = document.createElement('canvas');
   canvas.width = canvas.height = 128;
   const ctx = canvas.getContext('2d');
   ctx.fillStyle = '#bc743f'; ctx.fillRect(0, 0, 128, 128);
   ctx.strokeStyle = '#fff3d5'; ctx.lineWidth = 9;
   ctx.strokeRect(5, 5, 118, 118);
   for (const y of [35, 65, 95]) {
    ctx.beginPath(); ctx.moveTo(5, y); ctx.lineTo(123, y); ctx.stroke();
   }
   ctx.beginPath(); ctx.moveTo(64, 5); ctx.lineTo(64, 123); ctx.stroke();
   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   const shape = new THREE.Shape();
   shape.moveTo(-.13, .16); shape.lineTo(-.47, 2.4);
   shape.lineTo(.47, 2.4); shape.lineTo(.13, .16); shape.closePath();
   const geometry = new THREE.ExtrudeGeometry(shape, {depth:.12, bevelEnabled:false});
   const uv = geometry.attributes.uv, positions = geometry.attributes.position;
   for (let i = 0; i < uv.count; i++) uv.setXY(i, (positions.getX(i)+.47)/.94, positions.getY(i)/2.4);
   const sail = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({map:texture, roughness:1}));
   sail.position.set(0, 3.9, 2.26);
   sail.rotation.z = Math.PI / 4 + blade * Math.PI / 2;
   sail.userData.panel = 'front';
   sail.userData.startAngle = sail.rotation.z;
   sails.push(sail);
   shell.add(sail);
  }
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff3d5'; ctx.fillRect(0,0,128,128);
  ctx.fillStyle = '#ce5262';
  for (let i=0;i<8;i++) {ctx.beginPath();ctx.moveTo(64,64);ctx.arc(64,64,64,i*Math.PI/4,i*Math.PI/4+Math.PI/8);ctx.closePath();ctx.fill();}
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.18,32), new THREE.MeshStandardMaterial({map:texture,roughness:1}));
  hub.rotation.x = Math.PI/2; hub.position.set(0,3.9,2.46); hub.userData.panel = 'front'; shell.add(hub);
 }
 // The original gabled shell has icing specific to its ridge and corners.
 if (!model.panels) {
  const ridgeDepth = windmill ? 1.94 : 2.2;
  pipe(roof, 'roof-right', vec([0,peak,-ridgeDepth]), vec([0,peak,ridgeDepth]));
  for (const x of [-2,2]) for (const z of [-2,2]) {
   const seam = new THREE.Mesh(cornerIcing(x, z, wall, rise), cream);
   seam.userData.panel = z > 0 ? 'front' : 'back';
   shell.add(seam);
  }
 }
 }
 setModel(models[0].id);
 let mode='outside',lifted=false,yaw=.65,pitch=.27,radius=9.7,insideYaw=0,insidePitch=0,position={x:1.25,z:1.35},frame=0;
 let inView = true, ambient = 0, frameCost = 0;
 function invalidate() {
  if (!document.hidden && inView && !frame) frame = requestAnimationFrame(draw);
 }
 // Snow and smoke ask for a frame on their own 33 ms tick, not every display
 // frame. Where drawing is slow (software WebGL, an old laptop), one frame can
 // hold the page for 100 ms or more, so idle weather backs off until it uses
 // about a quarter of the time and taps and keys stay responsive.
 function scheduleAmbient() {
  if (ambient) return;
  const start = performance.now();
  // A zero timer set during a frame runs once that frame has been drawn.
  ambient = setTimeout(() => {
   const cost = performance.now() - start;
   frameCost = frameCost ? frameCost * .7 + cost * .3 : cost;
   const delay = Math.min(500, Math.max(33, frameCost * 3));
   ambient = setTimeout(() => { ambient = 0; invalidate(); }, Math.max(0, delay - cost));
  }, 0);
 }
 const viewport = new THREE.Vector2();
 function draw(now) {
  frame = 0;
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  renderer.getSize(viewport);
  if (viewport.x !== w || viewport.y !== h) renderer.setSize(w, h, false);
  if (camera.aspect !== w/h) {
   camera.aspect = w/h;
   camera.updateProjectionMatrix();
  }
  // One clock drives the reveal and the weather. Do not advance hidden
  // time or request another frame when there is no visible motion.
  const chimneyVisible = !lifted && (show || mode === 'outside');
  // Freeze weather with the completed composition until the maker
  // takes a snapshot or returns to the editor.
  const moving = !motion.matches && (!show || show.elapsed < revealDuration) && (weather.snow.visible || chimneyVisible || (windmill && !windmillPaused && mode === 'outside'));
  if (moving) {
   if (lastFrame !== null) {
    const elapsed = (now - lastFrame) / 1000;
    weatherTime += elapsed;
    if (windmill && !windmillPaused && !show && mode === 'outside') bladeTime += elapsed;
   }
   lastFrame = now;
   // The reveal requests its own frames; ambient weather waits for its tick.
   if (!show) scheduleAmbient();
  } else lastFrame = null;
  if (show) {
   drawShow(now);
   return;
  }
  if(mode==='outside'){camera.position.set(Math.sin(yaw)*radius*Math.cos(pitch),1.3+headroom+Math.sin(pitch)*radius,Math.cos(yaw)*radius*Math.cos(pitch));camera.lookAt(0,1.35+headroom,0);}else{camera.position.set(position.x,1.15,position.z);camera.lookAt(position.x-Math.sin(insideYaw)*Math.cos(insidePitch),1.15+Math.sin(insidePitch),position.z-Math.cos(insideYaw)*Math.cos(insidePitch));}paint(camera, now);
 }
 function status(step = '') {
  const text = mode === 'outside'
   ? `Outside · roof ${lifted ? 'lifted' : 'on'}`
   : 'Inside · bed, bedside table, and lamp' + (step ? ' · ' + step : '');
  const bladesTurning = windmill && !windmillPaused && !motion.matches && mode === 'outside';
  report({mode, lifted, text: text + (windmill ? ` · Sugar Windmill · blades ${bladesTurning ? 'turning' : 'still'}` : ''), windmill, bladesTurning});
  invalidate();
 }
 function update(design){
  for(const old of [...decorations.children]){decorations.remove(old);old.traverse(child=>{if(child.geometry!==dome){child.geometry?.dispose();child.material?.dispose();}});}
  const revealRank=new Map(decorationRevealOrder(design,activePanels).map((entry,index)=>[entry.item,index]));
  for(const p of activePanels){
   const s = specs[p.id];
   s.windows?.update(design[p.id]);
   for(const item of design[p.id]){
    // Decoration visibility follows its panel when the roof is lifted.
    let mesh;
    const size = decorationScale(item);
    const parts = item.tool === 'icing' || item.tool === 'chocolate' ? []
     : candyParts(item.tool, item.color, item.rotation);
    if(item.tool==='icing'){
     const points=item.points.map(([x,y])=>s.point(x/p.w,y/p.h,.035*size));
     const radius = .035*size;
     if (points.length === 1 || points.every(point => point.equals(points[0]))) {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(radius,12,10), frosting(item.color));
      mesh.position.copy(points[0]);
     } else {
      const curve = new THREE.CatmullRomCurve3(points);
      const segments = Math.min(400, Math.max(24, points.length*3, Math.ceil(curve.getLength()*40)));
      mesh = piping(curve, segments, radius, frosting(item.color));
     }
    }else if(item.tool==='chocolate'){
     const profile=[[0,-.15],[.12,-.15],[.16,-.10],[.145,-.04],[.10,.03],[.055,.11],[.018,.18],[0,.21]];
     mesh=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),24),new THREE.MeshStandardMaterial({color:'#603728',roughness:.42}));
     const [x,y]=item.points[0];mesh.position.copy(s.point(x/p.w,y/p.h,.17*size));
     mesh.quaternion.copy(s.orientation);
    }else if(parts.length){
     mesh=new THREE.Group();
     const [x,y]=item.points[0];mesh.position.copy(s.point(x/p.w,y/p.h,.035*size));
     mesh.quaternion.copy(s.orientation);
     parts.forEach((part,i)=>{
      const shape=new THREE.Shape(part.points.map(([x,y])=>new THREE.Vector2(x/100,-y/100)));
      const piece=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false}),material(part.color));piece.position.z=i*.002;mesh.add(piece);
     });
    }else{
     const [x,y]=item.points[0];mesh=new THREE.Mesh(item.tool==='mint'?new THREE.CylinderGeometry(.11,.11,.055,20):new THREE.SphereGeometry(.12,14,10),item.tool==='mint'?new THREE.MeshStandardMaterial({map:mintTexture(item.color),roughness:.8}):new THREE.MeshStandardMaterial({map:gumdropTexture(item.color),roughness:.38}));mesh.position.copy(s.point(x/p.w,y/p.h,.08*size));
     if(item.tool==='mint')mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),s.normal);else mesh.scale.setScalar(1);
    }
    if(item.tool!=='icing')mesh.scale.multiplyScalar(size);
    // Test against the house, but do not let an older candy's depth hide new art.
    // Ascending order paints newer decorations last while walls still occlude them.
    mesh.traverse(part=>{if(part.isMesh){part.renderOrder=item.layer||design[p.id].indexOf(item)+1;part.material.depthWrite=false;}});
    mesh.userData.panel=p.id;
    mesh.userData.roof=!!s.roof;
    mesh.userData.revealRank=revealRank.get(item) ?? 0;
    mesh.visible=!s.roof||!lifted;decorations.add(mesh);
   }
  }invalidate();
 }
 // Freeze the last reveal frame with the same lens, pose and weather.
 function capture(ctx, x, y, width, height) {
  release();
  // Include the last framing input even if its scheduled render has not run yet.
  if (show?.framing) drawShow(performance.now());
  if (renderer.getContext().isContextLost()) throw new Error('3D view unavailable');
  const lens = camera.clone();
  lens.aspect = width / height;
  lens.updateProjectionMatrix();
  const size = renderer.getSize(new THREE.Vector2());
  const ratio = renderer.getPixelRatio();
  try {
   renderer.setSize(width / ratio, height / ratio, false);
   paint(lens);
   ctx.drawImage(renderer.domElement, x, y, width, height);
  } finally {
   renderer.setSize(size.x, size.y, false);
   paint(camera);
  }
 }

 // Render the three previews with the live renderer and a separate lens.
 // Restore the selected landscape and avoid changing the editor camera.
 function drawSceneryPreviews(previews) {
  const lens = new THREE.PerspectiveCamera(48, 2, .05, 100);
  lens.position.set(7, 3.4, 8);
  lens.lookAt(-4, 1, -6);
  const size = renderer.getSize(new THREE.Vector2());
  const ratio = renderer.getPixelRatio();
  const showHouse = house.visible;
  const showSnow = weather.snow.visible;
  house.visible = false;
  weather.snow.visible = false;
  try {
   for (const {id, canvas} of previews) {
    const context = canvas.getContext('2d');
    if (!context) continue;
    scenery.select(id);
    scenery.frame(lens);
    renderer.setSize(canvas.width / ratio, canvas.height / ratio, false);
    renderer.render(scene, lens);
    context.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);
    canvas.hidden = false;
   }
  } finally {
   renderer.setSize(size.x, size.y, false);
   scenery.select(setting);
   house.visible = showHouse;
   weather.snow.visible = showSnow;
   invalidate();
  }
 }

 function setRoofLifted(value) {
  lifted = value;
  roof.visible = !lifted;
  for (const mesh of decorations.children) {
   if (mesh.userData.roof) mesh.visible = !lifted;
  }
 }

 // The normal points out of a piece. Looking back along it makes the left
 // and right edges line up with the editor, including on the back wall.
 function facePanel(id) {
  const panel = specs[id];
  mode = 'outside';
  setRoofLifted(panel.floor);
  yaw = panel.floor ? 0 : Math.atan2(panel.normal.x, panel.normal.z);
  pitch = panel.floor ? 1.54 : panel.roof ? Math.asin(panel.normal.y) : .16;
  radius = 9.7;
  status();
 }

 function home() {
  mode = 'outside';
  setRoofLifted(false);
  yaw = windmill ? (setting === 'dutch' ? -.35 : .35) : .65;
  pitch = .27;
  radius = 9.7;
  status();
 }
 // The modal owns the controls while these transforms are active. Snapshot
 // each root once. Children such as glass and candy details follow their root.
 let show = null;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 // Reuse one buffer for overlapping landings. Anchor each little cloud
 // to the real eave or base of the selected model, outside the moving mesh.
 const sugarCount = 32;
 const sugarGeometry = new THREE.BufferGeometry();
 let grains, tint;
 const sugar = new THREE.Points(sugarGeometry, new THREE.PointsMaterial({
  map:puff(true), size:.32, transparent:true, depthWrite:false, vertexColors:true
 }));
 sugar.visible = sugar.frustumCulled = false;
 scene.add(sugar);
 function drawSugar(elapsed) {
  let count = 0;
  for (const {id, anchors} of show.clouds) {
   const t = sugarProgress(id, elapsed);
   if (t <= 0 || t >= 1) continue;
   for (let i = 0; i < sugarCount; i++) {
    const base = anchors[i % anchors.length];
    const angle = i * 2.4;
    const spread = .06 + t * (.22 + .07 * (i % 5));
    grains.setXYZ(count, base.x + spread*Math.cos(angle),
     base.y + t*(.55 + .12*(i%4) - .36*t), base.z + spread*Math.sin(angle));
    tint.setXYZW(count++, 1, .97, .9, .8*(1-t));
   }
  }
  sugar.visible = count > 0;
  sugarGeometry.setDrawRange(0, count);
  if (count) grains.needsUpdate = tint.needsUpdate = true;
 }
 function beginShow(done) {
  release();
  const capacity = activePanels.length * sugarCount;
  if (grains?.count !== capacity) {
   sugarGeometry.dispose();
   grains = new THREE.BufferAttribute(new Float32Array(capacity * 3), 3);
   tint = new THREE.BufferAttribute(new Float32Array(capacity * 4), 4);
   sugarGeometry.setAttribute('position', grains);
   sugarGeometry.setAttribute('color', tint);
  }
  const roots = [...shell.children, ...roof.children, ...decorations.children,
   ...house.children.filter(child => ![shell, roof, decorations].includes(child))];
  const floorId = activePanels.find(panel => panel.role === 'floor')?.id ?? activePanels[0].id;
  const decorationRoots=[...decorations.children].sort((a,b)=>(a.userData.revealRank||0)-(b.userData.revealRank||0));
  show = {
   clouds: activePanels.map(({id}) => ({
    id, anchors: [.08,.35,.65,.92].map(u => specs[id].point(u, 1, .07))
   })),
   pieces: roots.map(mesh => ({
    mesh, id: mesh.userData.panel ?? floorId, origin: mesh.position.clone()
   })),
   decorations: decorationRoots.map((mesh, index) =>
    decorationFlight(mesh, 1700 + 2000 * index / decorationRoots.length)),
   elapsed: 0, previous: null, done, lifted
  };
  setRoofLifted(false);
  invalidate();
 }

 function drawShow(now) {
  if (show.previous !== null) show.elapsed += now - show.previous;
  show.previous = now;
  if (motion.matches) show.elapsed = revealDuration;
  const t = Math.min(revealDuration, show.elapsed);
  const travel = progress(t, revealDuration);
  const shifts = {};
  for (const {mesh, id, origin} of show.pieces) {
   shifts[id] ??= vec(offset(id, t));
   mesh.position.copy(origin).add(shifts[id]);
  }
  for (const flight of show.decorations) flight.draw(t);
  drawSugar(t);
  // Frame the exploded house first, then ease toward the finished cottage.
  const framed = show.framing;
  const distance = framed ? framed.radius : (15.8 - 6.25*travel) * (setting === 'dutch' ? 1.13 : 1) * Math.max(1, 1.24 / camera.aspect);
  const focus = 3.1 - 1.32*travel + headroom;
  const tilt = framed ? framed.pitch : .46 - .19*travel;
  const angle = framed ? framed.yaw : (windmill ? (setting === 'dutch' ? -.35 : .35) : .65);
  camera.position.set(Math.sin(angle)*distance*Math.cos(tilt),
   focus + distance*Math.sin(tilt), Math.cos(angle)*distance*Math.cos(tilt));
  camera.lookAt(0, focus, 0);
  paint(camera, now);
  if (t < revealDuration) invalidate();
  else if (show.done) {
   show.framing = {yaw: windmill ? (setting === 'dutch' ? -.35 : .35) : .65, pitch: .27, radius: distance};
   show.done();
   show.done = null;
  }
 }

 function skipShow() {
  if (!show) return;
  show.elapsed = revealDuration;
  invalidate();
 }
 function endShow() {
  release();
  if (!show) return;
  for (const {mesh, origin} of show.pieces) mesh.position.copy(origin);
  for (const flight of show.decorations) flight.restore();
  sugar.visible = false;
  setRoofLifted(show.lifted);
  show = null;
  invalidate();
 }
 motion.addEventListener('change', () => { if (motion.matches) skipShow(); status(); });

 function action(name){
  if (name === 'windmill-blades') { windmillPaused = !windmillPaused; status(); return; }
  if (show) {
   const framed = show.framing;
   if (!framed) return;
   if (name === 'turn-left') framed.yaw -= .18;
   else if (name === 'turn-right') framed.yaw += .18;
   else if (name === 'forward' || name === 'backward') framed.pitch = THREE.MathUtils.clamp(framed.pitch + (name === 'forward' ? .12 : -.12), .12, 1.2);
   else if (name === 'zoom-in' || name === 'zoom-out') framed.radius = THREE.MathUtils.clamp(framed.radius + (name === 'zoom-in' ? -.7 : .7), 5.3, 24);
   invalidate();
   return;
  }
  if(name==='outside'){mode='outside';}else if(name==='inside'){mode='inside';position={x:1.25,z:1.35};insideYaw=.5;insidePitch=0;}else if(name==='roof'){setRoofLifted(!lifted);}
  else if(name==='zoom-in')radius=Math.max(5.3,radius-.7);else if(name==='zoom-out')radius=Math.min(16,radius+.7);
  else if(name==='turn-left'){if(mode==='inside')insideYaw+=.18;else yaw-=.18;}else if(name==='turn-right'){if(mode==='inside')insideYaw-=.18;else yaw+=.18;}
  else if (name === 'forward' || name === 'backward') {
   if (mode === 'inside') {
    const next = moveInside(position, insideYaw, name === 'forward' ? .3 : -.3);
    const step = next === position ? 'Path blocked. Try turning.' : 'Stepped ' + name;
    position = next;
    status(step);
    return;
   }
   pitch = THREE.MathUtils.clamp(pitch + (name === 'forward' ? .12 : -.12), .12, 1.2);
  }
  status();
 }
 // Raycasting also visits invisible meshes. Follow the closest visible
 // surface back to its panel, stopping at furniture instead of picking through it.
 const picker = new THREE.Raycaster();
 function pick(e) {
  if (!onPanel || show || mode !== 'outside') return;
  const rect = renderer.domElement.getBoundingClientRect();
  const x = 2 * (e.clientX - rect.left) / rect.width - 1;
  const y = 1 - 2 * (e.clientY - rect.top) / rect.height;
  if (Math.abs(x) > 1 || Math.abs(y) > 1) return;
  picker.setFromCamera({x,y}, camera);
  for (const {object} of picker.intersectObject(house, true)) {
   let node = object, id;
   while (node && node.visible) {
    id ??= node.userData.panel;
    node = node.parent;
   }
   if (node) continue;
   if (id) onPanel(id);
   return;
  }
 }
 let drag = null;
 const release = () => { drag = null; };
 host.addEventListener('pointerdown', e => {
  if ((show && !show.framing) || e.button !== 0 || !e.isPrimary || drag) return;
  host.focus({preventScroll:true});
  drag = {id:e.pointerId, x:e.clientX, y:e.clientY, moved:false};
  host.setPointerCapture(e.pointerId);
 });
 host.addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx,dy) <= 6) return;
  drag.moved = true;
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (show?.framing) {
   show.framing.yaw -= dx*.008;
   show.framing.pitch = THREE.MathUtils.clamp(show.framing.pitch+dy*.005,.12,1.2);
  } else if (mode === 'outside') {
   yaw -= dx*.008;
   pitch = THREE.MathUtils.clamp(pitch+dy*.005,.12,1.2);
  } else {
   insideYaw -= dx*.006;
   insidePitch = THREE.MathUtils.clamp(insidePitch-dy*.005,-.7,.7);
  }
  invalidate();
 });
 host.addEventListener('pointerup', e => {
  if (e.pointerId !== drag?.id) return;
  const tap = !drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y) <= 6;
  release();
  if (tap) pick(e);
 });
 for (const event of ['pointercancel','lostpointercapture']) {
  host.addEventListener(event, e => { if (e.pointerId === drag?.id) release(); });
 }
 host.addEventListener('blur',release);
 window.addEventListener('blur',release);
 host.addEventListener('keydown',e=>{if(show&&!show.framing)return;const map={ArrowLeft:'turn-left',ArrowRight:'turn-right',ArrowUp:'forward',ArrowDown:'backward','+':'zoom-in','=':'zoom-in','-':'zoom-out'};if(map[e.key]){e.preventDefault();action(map[e.key]);}});
 function visibilityChanged() {
  release();
  lastFrame = null;
  if (show) show.previous = null;
  if (document.hidden || !inView) {
   cancelAnimationFrame(frame);
   frame = 0;
   clearTimeout(ambient);
   ambient = 0;
  } else invalidate();
 }
 new ResizeObserver(invalidate).observe(host);
 new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  visibilityChanged();
 }).observe(host);
 document.addEventListener('visibilitychange', visibilityChanged);
 status();
 return {beginShow,skipShow,endShow,setNight,setRoom,setScenery,setSnow,home,setModel,update,action,facePanel,capture,drawSceneryPreviews};
}
