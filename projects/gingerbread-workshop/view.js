import {furnish} from './furniture.js';
import {createWeather, puff} from './weather.js';
import {sugarProgress, offset, progress, revealDuration, decorationFlight, decorationRevealOrder} from './assembly.js';
import {windowLayer} from './windows.js';
import {createScenery} from './scenery.js';
import {candyParts} from './candy.js';
import * as THREE from './vendor/three.module.js';
import {panelLayout,panels,models,moveInside,decorationScale,validRoom} from './model.js';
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

 function bakePanel(id, outline, canvas) {
  const ctx = canvas.getContext('2d');
  const warmth = ctx.createRadialGradient(235, 200, 10, 256, 256, 360);
  warmth.addColorStop(0, id === 'floor' ? '#dfb783' : '#d89651');
  warmth.addColorStop(1, '#9b5025');
  ctx.fillStyle = warmth;
  ctx.fillRect(0, 0, 512, 512);
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(crumbCanvas,0,0);
  ctx.restore();
  // Trace the real outline so the toasted rim follows the sloped gables.
  ctx.beginPath();
  for (const [x, y] of outline) ctx.lineTo(x*512, y*512);
  ctx.closePath();
  ctx.strokeStyle = '#71300e55';
  ctx.lineJoin = 'round';
  for (const width of [28, 14, 6]) {
   ctx.lineWidth = width;
   ctx.stroke();
  }
   if(id==='front'||id==='back'){ctx.fillStyle='#77472f';ctx.fillRect(205,512-180,102,180);ctx.strokeStyle='#fff1d3';ctx.lineWidth=9;ctx.strokeRect(205,512-180,102,185);ctx.fillStyle='#edbd59';ctx.beginPath();ctx.arc(282,433,7,0,7);ctx.fill();}
   if(id==='left'||id==='right'){ctx.fillStyle='#a8c7ba';ctx.fillRect(180,120,152,170);ctx.strokeStyle='#fff1d3';ctx.lineWidth=12;ctx.strokeRect(180,120,152,170);ctx.beginPath();ctx.moveTo(256,120);ctx.lineTo(256,290);ctx.moveTo(180,205);ctx.lineTo(332,205);ctx.stroke();}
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
 function setModel(profile) {
 const {wall, rise} = models.find(model => model.id === profile);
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
 specs={
 front:{tl:[-2,peak,2],u:[4,0,0],v:[0,-peak,0],g:true},
 back:{tl:[2,peak,-2],u:[-4,0,0],v:[0,-peak,0],g:true},
 left:{tl:[-2,wall,-2],u:[0,0,4],v:[0,-wall,0]},
 right:{tl:[2,wall,2],u:[0,0,-4],v:[0,-wall,0]},
 'roof-left':{tl:[0,peak,-2.2],u:[0,0,4.4],v:[-2.2,-rise*1.1,0],roof:true},
 'roof-right':{tl:[0,peak,2.2],u:[0,0,-4.4],v:[2.2,-rise*1.1,0],roof:true},
 floor:{tl:[-2,.015,-2],u:[4,0,0],v:[0,0,4]}
 };
 for(const [id,s] of Object.entries(specs)){
  s.normal=vec(s.v).cross(vec(s.u)).normalize();s.point=(x,y,offset=0)=>vec(s.tl).addScaledVector(vec(s.u),x).addScaledVector(vec(s.v),y).addScaledVector(s.normal,offset);
  // Keep the door and every decoration attached as the eaves move.
  // The triangle and rectangle have separate vertical scales.
  if (s.g) {
   const panel = panels.find(p => p.id === id);
   const paper = panelLayout(panel, profile);
   s.point = (x, y, offset = 0) => {
    const height = peak - paper.project(y * panel.h) / 100;
    return vec(s.tl).addScaledVector(vec(s.u), x).setY(height).addScaledVector(s.normal, offset);
   };
  }
  const outline=s.g?[[0,1],[1,1],[1,120/380],[.5,0],[0,120/380]]:[[0,1],[1,1],[1,0],[0,0]];
  const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,1-y)));const geometry=new THREE.ShapeGeometry(shape);
  // Three.js triangulation can cross the eave. Split explicitly there.
  if (s.g) {
   const vertices = outline.map(([x,y]) => [x,1-y,0]);
   geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(),3));
   geometry.setAttribute('uv', new THREE.Float32BufferAttribute(outline.flat(),2));
   geometry.setIndex([0,1,2,0,2,4,4,2,3]);
  }
  const pos=geometry.attributes.position;const uv=geometry.attributes.uv;
  for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i);const p=s.point(x,1-y);pos.setXYZ(i,p.x,p.y,p.z);uv.setXY(i,x,y);}geometry.computeVertexNormals();
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;bakePanel(id, outline, canvas);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:texture,bumpMap:cookieBump,bumpScale:.018,side:THREE.DoubleSide,roughness:1}));(s.roof?roof:shell).add(m);
  m.userData.panel = id;
  if (!s.roof && id !== 'floor') {
   s.windows = windowLayer(m, panels.find(panel => panel.id === id), profile);
   s.windows.light(night);
  }
  if (id === 'roof-right') weather.mount(m, peak, rise);
  if (s.roof) {
   // The two sloping ends and the eave lift with this half of the roof.
   for (const x of [0, 1]) pipe(roof, id, s.point(x, 0), s.point(x, 1));
   pipe(roof, id, s.point(0, 1), s.point(1, 1));
  }
 }
 // Icing along the eaves and ridge makes the undecorated kit feel welcoming.
 pipe(roof, 'roof-right', vec([0,peak,-2.2]), vec([0,peak,2.2]));
 for (const x of [-2,2]) for (const z of [-2,2]) {
  const seam = new THREE.Mesh(cornerIcing(x, z, wall, rise), cream);
  seam.userData.panel = z > 0 ? 'front' : 'back';
  shell.add(seam);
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
  const moving = !motion.matches && (!show || show.elapsed < revealDuration) && (weather.snow.visible || chimneyVisible);
  if (moving) {
   if (lastFrame !== null) weatherTime += (now - lastFrame) / 1000;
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
  report({mode, lifted, text});
  invalidate();
 }
 function update(design,panels){
  for(const old of [...decorations.children]){decorations.remove(old);old.traverse(child=>{if(child.geometry!==dome){child.geometry?.dispose();child.material?.dispose();}});}
  const revealRank=new Map(decorationRevealOrder(design,panels).map((entry,index)=>[entry.item,index]));
  for(const p of panels){
   const s = specs[p.id];
   s.windows?.update(design[p.id]);
   for(const item of design[p.id]){
    // Decoration visibility follows its panel when the roof is lifted.
    let mesh;const size=decorationScale(item);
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
     mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vec(s.u).normalize(),vec(s.v).normalize().negate(),s.normal));
    }else if(candyParts(item.tool,item.color).length){
     mesh=new THREE.Group();
     const [x,y]=item.points[0];mesh.position.copy(s.point(x/p.w,y/p.h,.035*size));
     mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vec(s.u).normalize(),vec(s.v).normalize().negate(),s.normal));
     candyParts(item.tool,item.color).forEach((part,i)=>{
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
  setRoofLifted(id === 'floor');
  yaw = id === 'floor' ? 0 : Math.atan2(panel.normal.x, panel.normal.z);
  pitch = id === 'floor' ? 1.54 : panel.roof ? Math.asin(panel.normal.y) : .16;
  radius = 9.7;
  status();
 }

 function home() {
  mode = 'outside';
  setRoofLifted(false);
  yaw = .65;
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
 const grains = new THREE.BufferAttribute(new Float32Array(panels.length*sugarCount*3), 3);
 const tint = new THREE.BufferAttribute(new Float32Array(panels.length*sugarCount*4), 4);
 sugarGeometry.setAttribute('position', grains);
 sugarGeometry.setAttribute('color', tint);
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
  const roots = [...shell.children, ...roof.children, ...decorations.children,
   ...house.children.filter(child => ![shell, roof, decorations].includes(child))];
  const decorationRoots=[...decorations.children].sort((a,b)=>(a.userData.revealRank||0)-(b.userData.revealRank||0));
  show = {
   clouds: panels.map(({id}) => ({
    id, anchors: [.08,.35,.65,.92].map(u => specs[id].point(u, 1, .07))
   })),
   pieces: roots.map(mesh => ({
    mesh, id: mesh.userData.panel ?? 'floor', origin: mesh.position.clone()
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
  const distance = framed ? framed.radius : (15.8 - 6.25*travel) * Math.max(1, 1.24 / camera.aspect);
  const focus = 3.1 - 1.32*travel + headroom;
  const tilt = framed ? framed.pitch : .46 - .19*travel;
  const angle = framed ? framed.yaw : .65;
  camera.position.set(Math.sin(angle)*distance*Math.cos(tilt),
   focus + distance*Math.sin(tilt), Math.cos(angle)*distance*Math.cos(tilt));
  camera.lookAt(0, focus, 0);
  paint(camera, now);
  if (t < revealDuration) invalidate();
  else if (show.done) {
   show.framing = {yaw: .65, pitch: .27, radius: distance};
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
 motion.addEventListener('change', () => { if (motion.matches) skipShow(); invalidate(); });

 function action(name){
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
 return {beginShow,skipShow,endShow,setNight,setRoom,setScenery,setSnow,home,setModel,update,action,facePanel,capture};
}
