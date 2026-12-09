import * as THREE from './vendor/three.module.js';
import {moveInside} from './model.js';
export function createView(host,report){
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#e8ede6');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,1,.05,100);scene.add(new THREE.HemisphereLight(0xfff4d9,0x8e9d95,2.4));const sun=new THREE.DirectionalLight(0xffe5c5,3);sun.position.set(3,7,5);scene.add(sun);
 const house=new THREE.Group();scene.add(house);const decorations=new THREE.Group();house.add(decorations);const surfaces=new Map();const roof=new THREE.Group();house.add(roof);
 const mintTextures=new Map();
 function mintTexture(color){if(mintTextures.has(color))return mintTextures.get(color);const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff3d5';ctx.fillRect(0,0,64,64);ctx.fillStyle=color;for(let i=0;i<8;i+=2){ctx.beginPath();ctx.moveTo(32,32);ctx.arc(32,32,45,i*Math.PI/4,(i+1)*Math.PI/4);ctx.closePath();ctx.fill();}const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;mintTextures.set(color,texture);return texture;}
 const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.85});
 const cookie=material('#b77944'), cream=material('#fff3d5');
 function box(parent,w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof color==='string'?material(color):color);m.position.set(x,y,z);parent.add(m);return m;}
 const base=new THREE.Mesh(new THREE.CylinderGeometry(3.65,3.8,.18,64),material('#fff8e8'));base.position.y=-.12;scene.add(base);
 const ground=new THREE.Mesh(new THREE.CircleGeometry(30,64),material('#e8ede6'));ground.rotation.x=-Math.PI/2;ground.position.y=-.23;scene.add(ground);
 // Each panel has one shared coordinate system for flat drawing and 3D placement.
 const specs={
 front:{tl:[-2,3.8,2],u:[4,0,0],v:[0,-3.8,0],g:true},
 back:{tl:[2,3.8,-2],u:[-4,0,0],v:[0,-3.8,0],g:true},
 left:{tl:[-2,2.6,-2],u:[0,0,4],v:[0,-2.6,0]},
 right:{tl:[2,2.6,2],u:[0,0,-4],v:[0,-2.6,0]},
 'roof-left':{tl:[0,3.8,-2.2],u:[0,0,4.4],v:[-2.2,-1.32,0],roof:true},
 'roof-right':{tl:[0,3.8,2.2],u:[0,0,-4.4],v:[2.2,-1.32,0],roof:true},
 floor:{tl:[-2,.015,-2],u:[4,0,0],v:[0,0,4]}
 };
 const vec=a=>new THREE.Vector3(...a);
 for(const [id,s] of Object.entries(specs)){
  s.normal=vec(s.v).cross(vec(s.u)).normalize();s.point=(x,y,offset=0)=>vec(s.tl).addScaledVector(vec(s.u),x).addScaledVector(vec(s.v),y).addScaledVector(s.normal,offset);
  const outline=s.g?[[0,1],[1,1],[1,120/380],[.5,0],[0,120/380]]:[[0,1],[1,1],[1,0],[0,0]];
  const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,1-y)));const geometry=new THREE.ShapeGeometry(shape);const pos=geometry.attributes.position;const uv=geometry.attributes.uv;
  for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i);const p=s.point(x,1-y);pos.setXYZ(i,p.x,p.y,p.z);uv.setXY(i,x,y);}geometry.computeVertexNormals();
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:texture,side:THREE.DoubleSide,roughness:1}));(s.roof?roof:house).add(m);surfaces.set(id,{canvas,texture,s});
 }
 // Simple furniture is built from original geometric shapes, with generous space beside it.
 box(house,1.15,.34,1.9,'#784b3c',-.1,.3,.2);box(house,1.15,.22,1.85,'#fff1cf',-.1,.57,.2);box(house,1.18,.12,1.05,'#739b91',-.1,.72,.55);box(house,.8,.17,.4,'#fff7e3',-.1,.76,-.4);box(house,1.25,.85,.12,'#935e48',-.1,.6,-.78);
 box(house,.65,.12,.65,'#af744b',-1.3,.72,-.5);for(const x of [-1.55,-1.05])for(const z of [-.75,-.25])box(house,.07,.68,.07,'#935e48',x,.34,z);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.43,12),cream);stem.position.set(-1.3,1,-.5);house.add(stem);const shade=new THREE.Mesh(new THREE.ConeGeometry(.27,.35,24,1,true),material('#ffe2a1'));shade.position.set(-1.3,1.33,-.5);house.add(shade);const glow=new THREE.PointLight('#ffd68c',2,3);glow.position.set(-1.3,1.2,-.5);house.add(glow);
 // Icing along the eaves and ridge makes the undecorated kit feel welcoming.
 for(const x of [-2,2])box(house,.08,.07,4.1,cream,x,2.6,0);
 let mode='outside',lifted=false,yaw=.65,pitch=.48,radius=9.7,insideYaw=0,insidePitch=0,position={x:1.25,z:1.35},frame=0;
 function invalidate(){if(!document.hidden&&!frame)frame=requestAnimationFrame(draw);}
 function draw(){frame=0;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  if(mode==='outside'){camera.position.set(Math.sin(yaw)*radius*Math.cos(pitch),1.3+Math.sin(pitch)*radius,Math.cos(yaw)*radius*Math.cos(pitch));camera.lookAt(0,1.35,0);}else{camera.position.set(position.x,1.15,position.z);camera.lookAt(position.x-Math.sin(insideYaw)*Math.cos(insidePitch),1.15+Math.sin(insidePitch),position.z-Math.cos(insideYaw)*Math.cos(insidePitch));}renderer.render(scene,camera);
 }
 function status(){report({mode,lifted,text:mode==='outside'?`Outside · roof ${lifted?'lifted':'on'}`:`Inside · bed, bedside table, and lamp · position ${position.x.toFixed(1)}, ${position.z.toFixed(1)}`});invalidate();}
 function update(design,panels){
  for(const old of [...decorations.children]){decorations.remove(old);old.geometry.dispose();old.material.dispose();}
  for(const p of panels){const {canvas,texture,s}=surfaces.get(p.id),ctx=canvas.getContext('2d');ctx.fillStyle=p.id==='floor'?'#c29462':'#b77c49';ctx.fillRect(0,0,512,512);
   // Deterministic cookie speckles, generated without stored or remote assets.
   for(let i=0;i<180;i++){ctx.fillStyle=i%2?'#9a61352b':'#f4ca8d38';ctx.beginPath();ctx.arc((i*137+17)%512,(i*211+83)%512,1+i%3,0,7);ctx.fill();}
   if(p.id==='front'||p.id==='back'){ctx.fillStyle='#77472f';ctx.fillRect(205,512-180,102,180);ctx.strokeStyle='#fff1d3';ctx.lineWidth=9;ctx.strokeRect(205,512-180,102,185);ctx.fillStyle='#edbd59';ctx.beginPath();ctx.arc(282,433,7,0,7);ctx.fill();}
   if(p.id==='left'||p.id==='right'){ctx.fillStyle='#a8c7ba';ctx.fillRect(180,120,152,170);ctx.strokeStyle='#fff1d3';ctx.lineWidth=12;ctx.strokeRect(180,120,152,170);ctx.beginPath();ctx.moveTo(256,120);ctx.lineTo(256,290);ctx.moveTo(180,205);ctx.lineTo(332,205);ctx.stroke();}
   texture.needsUpdate=true;
   for(const item of design[p.id]){
    // Decoration visibility follows its panel when the roof is lifted.
    let mesh;
    if(item.tool==='icing'){
     const points=item.points.map(([x,y])=>s.point(x/p.w,y/p.h,.035));
     if(points.length===1){mesh=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),material(item.color));mesh.position.copy(points[0]);}
     else{const curve=new THREE.CatmullRomCurve3(points);mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.min(400,points.length*3),.035,6,false),material(item.color));}
    }else{
     const [x,y]=item.points[0];mesh=new THREE.Mesh(item.tool==='mint'?new THREE.CylinderGeometry(.11,.11,.055,20):new THREE.SphereGeometry(.12,14,10),item.tool==='mint'?new THREE.MeshStandardMaterial({map:mintTexture(item.color),roughness:.8}):material(item.color));mesh.position.copy(s.point(x/p.w,y/p.h,.08));
     if(item.tool==='mint')mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),s.normal);else mesh.scale.setScalar(1);
    }
    mesh.userData.roof=!!s.roof;mesh.visible=!s.roof||!lifted;decorations.add(mesh);
   }
  }invalidate();
 }
 function action(name){if(name==='outside'){mode='outside';}else if(name==='inside'){mode='inside';position={x:1.25,z:1.35};insideYaw=.5;insidePitch=0;}else if(name==='roof'){lifted=!lifted;roof.visible=!lifted;for(const d of decorations.children)if(d.userData.roof)d.visible=!lifted;}
  else if(name==='zoom-in')radius=Math.max(5.3,radius-.7);else if(name==='zoom-out')radius=Math.min(16,radius+.7);
  else if(name==='turn-left'){if(mode==='inside')insideYaw+=.18;else yaw-=.18;}else if(name==='turn-right'){if(mode==='inside')insideYaw-=.18;else yaw+=.18;}
  else if(name==='forward'||name==='backward'){if(mode==='inside')position=moveInside(position,insideYaw,name==='forward'?.3:-.3);else pitch=THREE.MathUtils.clamp(pitch+(name==='forward'?.12:-.12),.12,1.2);}status();}
 let drag=null;
 host.addEventListener('pointerdown',e=>{if(e.button!==0)return;host.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(mode==='outside'){yaw-=dx*.008;pitch=THREE.MathUtils.clamp(pitch+dy*.005,.12,1.2);}else{insideYaw-=dx*.006;insidePitch=THREE.MathUtils.clamp(insidePitch-dy*.005,-.7,.7);}invalidate();});
 const release=()=>{drag=null;};for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])host.addEventListener(event,release);window.addEventListener('blur',release);
 host.addEventListener('keydown',e=>{const map={ArrowLeft:'turn-left',ArrowRight:'turn-right',ArrowUp:'forward',ArrowDown:'backward','+':'zoom-in','=':'zoom-in','-':'zoom-out'};if(map[e.key]){e.preventDefault();action(map[e.key]);}});
 const observer=new ResizeObserver(invalidate);observer.observe(host);document.addEventListener('visibilitychange',()=>{release();if(document.hidden){cancelAnimationFrame(frame);frame=0;}else invalidate();});status();return {update,action};
}
