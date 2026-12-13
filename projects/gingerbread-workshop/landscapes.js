import * as THREE from './vendor/three.module.js';

// Alternate sets share the house's origin. Build each once on first use,
// then switch visibility without rebuilding the maker's decorations.
export function landscape(kind) {
  const root = new THREE.Group();
  const batches = new Map();
  const ball = new THREE.SphereGeometry(1, 16, 10);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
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

  if (beach) {
    // A shallow sandbar, a breaking wave and a turquoise sea.
    place(cylinder, '#1fa9b5', 0,-.76,0, 56,1,56);
    place(cylinder, '#61d3c7', 0,-.32,0, 8,.2,8);
    place(cylinder, '#e7fff6', 0,-.29,0, 6.8,.2,6.8);
    place(cylinder, '#f7ce84', 0,-.27,0, 6.5,.5,6.5);
    for (let i = 0; i < 200; i++) {
      const r = 7 + i%25, a = i*2.4;
      place(ball, '#bcf5ed', r*Math.cos(a),-.25,r*Math.sin(a), .18+i%6*.09,.022,.047);
    }
    const leaf = new THREE.BufferGeometry();
    const vertices = [];
    for (let i = 0; i <= 10; i++) {
      const t = i/10, w = .26*Math.sin(t*Math.PI);
      const y = 1.7*t - 2*t*t;
      vertices.push(t*1.7,y-w*.5,-w, t*1.7,y,0, t*1.7,y-w*.5,w);
    }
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
    // Chocolate chips and little sugar shells along the shore.
    for (let i=0; i<80; i++) {
      const r = 3.3 + (i*.63)%3;
      place(ball, ['#e88461','#fffaed','#a85b38'][i%3], r*Math.cos(i*4),0,r*Math.sin(i*4),.09,.045,.064,i);
    }
  } else {
    place(cylinder, '#88be62', 0,-.52,0, 55,1,55);
    for (let i=0;i<21;i++) {
      const a = i*2.4;
      place(ball, i%2 ? '#6fae63' : '#a5cc65', 22*Math.cos(a),-1,22*Math.sin(a),8,3+i%5,8);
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
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial(), entries.length);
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
