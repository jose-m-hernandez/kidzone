import * as THREE from './vendor/three.module.js';

function seededSamples(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Paint an eight-unit tile once per setting. Whole turns of the sine
// waves meet at opposite edges, so the terrain has no visible grid.
export function groundMaterial(kind, span) {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  const snow = kind === 'woods', sand = kind === 'beach';
  const base = snow ? [190,215,239] : sand ? [247,201,125] : [128,185,87];
  // Repeatable grain keeps the ground still when the camera changes.
  const sample = seededSamples(721);
  const turn = 2*Math.PI/size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x*turn, v = y*turn;
      const drift = Math.sin(2*u + v + Math.sin(3*v)) + Math.cos(3*v - u);
      const ripple = Math.sin(16*v + 3*Math.sin(2*u + v) + Math.sin(5*u));
      const grain = (sample() - .5) * (sand ? 44 : 26);
      const light = drift * (snow ? 7 : 9) + ripple * (sand ? 7 : 2) + grain;
      const i = 4*(y*size + x);
      pixels.data[i] = base[0] + light;
      pixels.data[i+1] = base[1] + light;
      pixels.data[i+2] = base[2] + light*(snow ? .45 : 1);
      pixels.data[i+3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  // Small glints of sugar, grains of toasted sand or tufts of grass.
  const colors = snow ? ['#ffffffdf','#81a5ce80'] : sand
    ? ['#fff2becc','#ad653d85'] : ['#cbe96b99','#397d4199'];
  for (let i = 0; i < (snow ? 1350 : 2900); i++) {
    const x = sample()*size, y = sample()*size;
    ctx.fillStyle = colors[i%2];
    if (snow || sand) {
      const r = .5 + sample()*(snow ? 1.6 : 1);
      ctx.beginPath();
      ctx.ellipse(x,y,r*1.3,r,sample()*Math.PI,0,Math.PI*2);
      ctx.fill();
    } else {
      const h = 3 + sample()*7;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x-3,y-h*.7);
      ctx.lineTo(x+1,y-2);
      ctx.lineTo(x+4,y-h);
      ctx.lineTo(x+3,y);
      ctx.fill();
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.setScalar(span/8);
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({map, roughness: 1});
}

// Paint detail into a shared map instead of adding a mesh per needle,
// vein or blade. The light and dark bands still read from across the yard.
export function landscapeMap(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const wash = ctx.createLinearGradient(0, 0, 0, 256);
  const [top, bottom] = {
    pine: ['#599579','#154942'],
    frost: ['#f6fcff','#92b6d9'],
    hill: ['#fffed2','#549570'],
    bark: ['#ffedc3','#d29673'],
    leaf: ['#fafdb2','#89bf89']
  }[kind];
  wash.addColorStop(0, top);
  wash.addColorStop(1, bottom);
  ctx.fillStyle = wash;
  ctx.fillRect(0,0,512,256);
  ctx.lineCap = 'round';
  function line(x,y,dx,dy,width,color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+dx,y+dy);
    ctx.stroke();
  }
  if (kind === 'pine') {
    // The lowest strip of each tier peeks out from under the snow.
    for (let row=0; row<9; row++) {
      for (let col=-1; col<=24; col++) {
        const x = (col + (row%2)*.5)*512/24;
        const y = row*30 + 4*Math.sin(col*Math.PI/2);
        for (const side of [-1,1]) {
          line(x,y,side*11,27,9,'#082e3955');
          line(x,y,side*9,21,5,'#88bc8277');
        }
      }
    }
  } else if (kind === 'leaf') {
    for (let x=-32; x<512; x+=32) {
      for (const side of [-1,1]) line(x,128,52,side*128,9,'#28673f77');
    }
    line(0,128,512,0,12,'#fff9a9');
  } else if (kind === 'bark') {
    for (let y=0; y<256; y+=20) {
      line(0,y,512,0,5,'#682d20aa');
      line(0,y+4,512,0,2,'#fff2bd');
    }
  } else {
    // Curved bands follow the round shoulders of the hills.
    for (let row=0; row<8; row++) {
      ctx.beginPath();
      for (let x=0; x<=512; x+=4) {
        const angle = x*Math.PI/256;
        ctx.lineTo(x, row*25 + 8*Math.sin(3*angle+row) + 4*Math.sin(7*angle));
      }
      ctx.lineWidth = 13;
      ctx.strokeStyle = row%2 ? '#ffffff38' : '#33568120';
      ctx.stroke();
    }
    // Avoid aligned rows of grass that converge at a sphere's poles.
    const random = seededSamples(319);
    for (let i=0; i<2200; i++) {
      const x = random()*512, y = random()*256;
      if (kind === 'hill') {
        line(x,y,random()*6-3,-2-random()*4,1.6,i%2 ? '#38612f55' : '#ffffa177');
      } else {
        ctx.fillStyle = i%2 ? '#ffffffcc' : '#638bb655';
        ctx.fillRect(x,y,2,2);
      }
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

// Alternate sets share the house's origin. Build each once on first use,
// then switch visibility without rebuilding the maker's decorations.
export function landscape(kind) {
  const root = new THREE.Group();
  const batches = new Map();
  const mound = new THREE.SphereGeometry(1, 32, 16);
  const ball = new THREE.SphereGeometry(1, 16, 10);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
  const box = new THREE.BoxGeometry(1,1,1);
  const pose = new THREE.Object3D();
  function place(shape, color, x, y, z, w, h, d, yaw = 0, tilt = 0) {
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.set(0, yaw, tilt, 'YXZ');
    pose.updateMatrix();
    if (!batches.has(shape)) batches.set(shape, []);
    batches.get(shape).push([pose.matrix.clone(), new THREE.Color(color)]);
  }

  const beach = kind === 'beach';
  // Give the island its own surface so the sea and props stay smooth.
  const radius = beach ? 6.5 : 55;
  const depth = beach ? .5 : 1;
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,24),
    groundMaterial(kind, radius*2));
  ground.position.y = -.02 - depth/2;
  root.add(ground);
  const props = [];
  // The foreground stays low. Hide taller props on the camera side of
  // the clearing when they would block the house during a turn.
  function prop(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    props.push(group);
    root.add(group);
    return group;
  }
  const colors = new Map();
  function part(group, shape, color, x, y, z, w, h, d, yaw = 0, tilt = 0) {
    if (!colors.has(color)) colors.set(color, new THREE.MeshStandardMaterial({color}));
    const mesh = new THREE.Mesh(shape, colors.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.set(0, yaw, tilt, 'YXZ');
    group.add(mesh);
  }

  if (kind === 'dutch') {
    // A continuous ribbon follows the valley instead of overlapping straight
    // tiles. Keep its banks clear of the house and anchor the bridge bend.
    const canalX=z=>-4.4+.85*Math.sin((z-2.7)*.32)
      -5.5*THREE.MathUtils.smoothstep(Math.abs(z),5,14)*(.55+.45*Math.sin(z*.38));
    function ribbon(left,right,y,color) {
      const points=[],indices=[];
      for(let i=0;i<=240;i++) {
        const z=-48+i*.4,x=canalX(z);
        points.push(x+left,y,z,x+right,y,z);
        if(i<240) {const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geometry.setIndex(indices);geometry.computeVertexNormals();
      part(root,geometry,color,0,0,0,1,1,1);
    }
    ribbon(-.9,.9,.029,'#63b9c8');
    ribbon(-1.15,-.9,.045,'#ddc2a0');
    ribbon(.9,1.15,.045,'#ddc2a0');
    for (let i=0;i<140;i++) {
      const z=-40+i*.57;
      place(ball,'#c6edf0',canalX(z)-.65+(i*.37)%1.3,.034,z,.15,.012,.026);
    }
    // A small arched wooden footbridge crosses the canal beside the house.
    const bridgeZ=2.7;
    const arch=x=>.16+.34*Math.sin((x+5.7)/2.6*Math.PI);
    for (let i=0;i<13;i++) {
      const x=-5.6+i*.2;
      place(box,'#b87d51',x,arch(x),bridgeZ,.19,.1,1.35);
    }
    for (const z of [bridgeZ-.66,bridgeZ+.66]) {
      for (const x of [-5.6,-5,-4.4,-3.8,-3.2]) place(cylinder,'#f7e7ca',x,arch(x)+.32,z,.035,.68,.035);
      const points=Array.from({length:21},(_,i)=>{const x=-5.6+i*.12;return new THREE.Vector3(x,arch(x)+.64,z);});
      const rail=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.035,6,false);
      part(root,rail,'#f7e7ca',0,0,0,1,1,1);
    }
    // Rows of red, pink, yellow and purple cupped tulips, with pointed petals.
    const tulips=['#e95265','#ffd45a','#ed88ae','#a879ca'];
    function tulip(x,z,color,i) {
      const h=.38+(i%3)*.045;
      place(cylinder,'#398052',x,h/2,z,.024,h,.024);
      place(ball,'#4d9957',x-.075,h*.45,z,.04,.18,.055,0,-.42);
      place(ball,'#4d9957',x+.075,h*.55,z,.04,.18,.055,0,.42);
      place(ball,color,x,h+.06,z,.11,.12,.11);
      for(let petal=0;petal<3;petal++) {
        const a=petal*Math.PI*2/3;
        place(ball,color,x+.065*Math.cos(a),h+.13,z+.065*Math.sin(a),.055,.12,.055);
      }
    }
    for (let row=0;row<6;row++) for(let col=0;col<13;col++) {
      const z=-4.8+col*.62;
      tulip(3.1+row*.45,z,tulips[row%4],col);
      tulip(-6.1-row*.45,z,tulips[(row+1)%4],col);
    }
    // Rounded foothills flank the winding valley, leaving the water visible.
    for(let i=0;i<8;i++) {
      const z=-10-i*3.2;
      for(const side of [-1,1]) place(mound, i%2?'#9bc273':'#b9d68a',
        canalX(z)+side*6.5,-.4,z,4.8,1.8+i*.12,4.5);
    }
    // Distant mountain silhouettes and cream-colored summits frame the fields.
    const mountain=new THREE.ConeGeometry(1,1,7);
    for(let i=0;i<14;i++) {
      const a=i*Math.PI*2/14, r=29+(i%3)*2;
      const x=r*Math.sin(a),z=r*Math.cos(a),h=7+(i%4)*1.7;
      place(mountain,['#779b91','#8aa99c','#77949b'][i%3],x,h/2-.4,z,6,h,5,i*.7);
      place(mountain,'#ecedcf',x,h*.88-.4,z,1.44,h*.24,1.2,i*.7);
    }
    // Low stepping biscuits lead from the door toward the bridge approach.
    for(let i=0;i<8;i++) place(ball,'#e1bd87',-.35-i*.37,0,2.7,.23,.045,.18);
  } else if (beach) {
    // A shallow sandbar, a breaking wave and a turquoise sea.
    place(cylinder, '#1fa9b5', 0,-.76,0, 56,1,56);
    place(cylinder, '#61d3c7', 0,-.32,0, 8,.2,8);
    place(cylinder, '#e7fff6', 0,-.29,0, 6.8,.2,6.8);
    for (let i = 0; i < 200; i++) {
      const r = 7 + i%25, a = i*2.4;
      place(ball, '#bcf5ed', r*Math.cos(a),-.25,r*Math.sin(a), .18+i%6*.09,.022,.047);
    }
    const leaf = new THREE.BufferGeometry();
    const vertices = [], uv = [];
    for (let i = 0; i <= 10; i++) {
      const t = i/10, w = .26*Math.sin(t*Math.PI);
      const y = 1.7*t - 2*t*t;
      uv.push(t,0, t,.5, t,1);
      vertices.push(t*1.7,y-w*.5,-w, t*1.7,y,0, t*1.7,y-w*.5,w);
    }
    leaf.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
    leaf.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
    const faces = [];
    for (let i = 0; i < 30; i+=3) for (const j of [i,i+1]) faces.push(j,j+1,j+3,j+1,j+4,j+3);
    leaf.setIndex(faces);
    leaf.computeVertexNormals();
    for (const [x,z,h] of [[-4,1,3.35],[4,-3,3.7],[-3,-4.6,2.8],[3.3,4.2,3.1]]) {
      const tree = prop(x,z);
      const lean = Math.sign(x)*.16;
      part(tree,cylinder,'#ae6338',0,h/2,0,.14,h*1.06,.14,0,lean);
      const top = -h*Math.tan(lean)/2;
      for (let j=0; j<8; j++) {
        const color = j%2 ? '#40984a' : '#16795b';
        part(tree,leaf,color,top,h,0,1,1,1,j*Math.PI/4,j%2 ? .23 : -.12);
        colors.get(color).side = THREE.DoubleSide;
      }
      for (const dx of [-.14,.14]) part(tree,ball,'#86452c',top+dx,h-.09,.12,.17,.2,.17);
    }
    const wedge = new THREE.CylinderGeometry(.01,1,1,4,1,true,0,Math.PI/5);
    for (const [x,z] of [[-3.15,3.3],[2.2,-4.5]]) {
      const parasol = prop(x,z);
      part(parasol,cylinder,'#fff5dd',0,1,0,.045,2,.045);
      for (let j=0;j<10;j++) {
        const color = j%2 ? '#fff5dd' : '#e33c52';
        part(parasol,wedge,color,0,1.8,0,1.12,.56,1.12,j*Math.PI/5);
        colors.get(color).side = THREE.DoubleSide;
      }
      part(parasol,ball,'#f44758',0,2.1,0,.09,.09,.09);
    }
    const veins = landscapeMap('leaf');
    for (const color of ['#40984a','#16795b']) colors.get(color).map = veins;
    colors.get('#ae6338').map = landscapeMap('bark');
    // Chocolate chips and little sugar shells along the shore.
    for (let i=0; i<80; i++) {
      const r = 3.3 + (i*.63)%3;
      place(ball, ['#e88461','#fffaed','#a85b38'][i%3], r*Math.cos(i*4),0,r*Math.sin(i*4),.09,.045,.064,i);
    }
  } else {
    for (let i=0;i<21;i++) {
      const a = i*2.4;
      place(mound, i%2 ? '#a5d27d' : '#cfe57a', 22*Math.cos(a),-1,22*Math.sin(a),8,3+i%5,8);
    }
    const candy = ['#ee617f','#ffa644','#62b8c5','#b384dc'];
    const swirl = new THREE.TorusGeometry(.34,.075,8,30);
    for (let i=0;i<12;i++) {
      const a = i*Math.PI/6+.23, r = 6+i%3;
      const pop = prop(r*Math.sin(a),r*Math.cos(a));
      const h = 2.3 + .73*Math.sin(i*8);
      part(pop,cylinder,'#fff5dc',0,h/2,0,.064,h,.064);
      part(pop,ball,candy[i%4],0,h,0,.59,.59,.23,a);
      for (const side of [-1,1]) {
        part(pop,swirl,'#fff9e8',side*.18*Math.sin(a),h,side*.18*Math.cos(a),1,1,1,a);
      }
    }
    for (let i=0; i<135; i++) {
      const r = 3.25 + (i*.71)%10, a = i*2.4;
      const x = Math.sin(a)*r, z = Math.cos(a)*r;
      if (z>0 && Math.abs(x)<.8) continue;
      const h = .15 + .11*Math.cos(i);
      place(cylinder,'#427844',x,h/2,z,.025,h,.025);
      for (let j=0;j<5;j++) {
        const b = j*2*Math.PI/5;
        place(ball,i%3 ? '#fff5db' : '#ff80a1',x+.112*Math.cos(b),h,z+.112*Math.sin(b),.09,.062,.09);
      }
      place(ball,'#ffb627',x,h+.04,z,.084,.07,.084);
    }
    for (let i=0;i<9;i++) place(ball,candy[i%4],.32*Math.sin(i),0,2.38+i*.59,.4,.083,.24);
  }

  for (const [geometry, entries] of batches) {
    const material = new THREE.MeshStandardMaterial();
    if (geometry === mound) material.map = landscapeMap('hill');
    const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
    entries.forEach(([matrix,color], i) => {
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color);
    });
    root.add(mesh);
  }
  function frame(camera) {
    const {x,z} = camera.position;
    for (const item of props) {
      const p = item.position;
      item.visible = p.x*x + p.z*z < 0 || Math.abs(p.x*z-p.z*x) > 3.5*Math.hypot(x,z);
    }
  }
  return {root, frame};
}
