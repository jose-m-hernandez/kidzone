import * as THREE from './vendor/three.module.js';

// Bake the candy patterns once per room. White areas take the full chosen
// tint, so changing a flavor only changes the material's color.
function sweet(color, draw, roughness = .7) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 256, 256);
  draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({color, map, roughness});
}

function wafer(ctx) {
  ctx.fillStyle = '#edb76f';
  ctx.fillRect(0,0,256,256);
  for (const slope of [-1,1]) {
    for (let x=-256; x<=512; x+=32) {
      for (const [dx, color] of [[0,'#a35b28'], [4,'#ffdb98']]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x+dx,0);
        ctx.lineTo(x+dx+slope*256,256);
        ctx.stroke();
      }
    }
  }
}

function candyQuilt(ctx) {
  // Pillowy squares of fondant joined by thin seams of vanilla icing.
  for (let y=0; y<256; y+=64) {
    for (let x=0; x<256; x+=64) {
      const light = ctx.createRadialGradient(x+24,y+20,4,x+32,y+32,40);
      light.addColorStop(0,'white');
      light.addColorStop(1,(x+y)%128 ? '#888181' : '#b8aca3');
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.roundRect(x+2,y+2,60,60,12);
      ctx.fill();
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(x+32,y+32,6,0,2*Math.PI);
      ctx.fill();
    }
  }
}

function taffy(ctx) {
  ctx.translate(128,128);
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#b15452';
  ctx.beginPath();
  for (let i=0; i<=400; i++) {
    const a = i*Math.PI/60, r = i*.265;
    ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  ctx.stroke();
  ctx.strokeStyle = '#b3683a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0,0,120,0,2*Math.PI);
  ctx.stroke();
}

export function furnish(house) {
  function place(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    house.add(mesh);
    return mesh;
  }
  function slab(w,h,d,material,x,y,z) {
    return place(new THREE.BoxGeometry(w,h,d),material,x,y,z);
  }
  const biscuit = sweet('#fff6da', wafer);
  const chocolate = sweet('#783e27', wafer, .42);
  const cream = sweet('#fff2cc', ctx => {
    for (let x=0; x<256; x+=32) {
      const ridge = ctx.createLinearGradient(x,0,x+32,0);
      ridge.addColorStop(0,'#dbb993');
      ridge.addColorStop(.45,'white');
      ridge.addColorStop(1,'#dbb993');
      ctx.fillStyle = ridge;
      ctx.fillRect(x,0,32,256);
    }
  });
  const candyStick = sweet('white', ctx => {
    ctx.strokeStyle = '#c62944';
    ctx.lineWidth = 23;
    for (let y=-64; y<320; y+=64) {
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.lineTo(256,y+64);
      ctx.stroke();
    }
  }, .35);
  const quilt = sweet('#739b91', candyQuilt, .48);
  const rug = sweet('#fff7e3', taffy, .38);
  place(new THREE.CylinderGeometry(1.15,1.15,.035,64),rug,.15,.033,-.8);

  // Keep the original collision footprints while stacking wafer sandwiches.
  slab(1.15,.34,1.9,chocolate,-.1,.3,.2);
  slab(1.16,.075,1.91,cream,-.1,.3,.2);
  slab(1.15,.22,1.85,cream,-.1,.57,.2);
  slab(1.18,.12,1.05,quilt,-.1,.72,.55);
  place(new THREE.SphereGeometry(1,32,16),cream,-.1,.755,-.4).scale.set(.43,.13,.22);
  slab(1.25,.85,.12,biscuit,-.1,.6,-.78);
  slab(.65,.12,.65,biscuit,-1.3,.72,-.5);
  slab(.66,.035,.66,chocolate,-1.3,.72,-.5);
  for (const x of [-1.55,-1.05]) {
    for (const z of [-.75,-.25]) {
      place(new THREE.CylinderGeometry(.05,.05,.68,16),candyStick,x,.34,z);
    }
  }
  place(new THREE.CylinderGeometry(.045,.045,.43,16),candyStick,-1.3,1,-.5);
  const sugar = sweet('#ffdd91',ctx => {
    for (let x=0; x<256; x+=16) {
      ctx.fillStyle = '#ec9c46';
      ctx.fillRect(x,0,8,256);
    }
    ctx.fillStyle = '#fff7da';
    ctx.fillRect(0,217,256,18);
  }, .36);
  sugar.emissiveMap = sugar.map;
  const shade = place(new THREE.CylinderGeometry(.1,.27,.35,32),sugar,-1.3,1.33,-.5);
  place(new THREE.SphereGeometry(.077,16,12),new THREE.MeshStandardMaterial({
    color:'#d42545', roughness:.25
  }),-1.3,1.54,-.5);
  return {quilt, rug, shade};
}
