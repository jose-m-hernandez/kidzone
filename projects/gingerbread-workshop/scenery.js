import {landscape, groundMaterial, landscapeMap} from './landscapes.js';
import * as THREE from './vendor/three.module.js';

// A fixed landscape keeps the same trees in the preview and the postcard.
// All scenery lives outside the editable kit, including the painted shadows.
export function createScenery(scene) {
  const winter = new THREE.Group();
  scene.add(winter);
  scene.fog = new THREE.Fog('#e3eff5', 14, 49);

  const sky = document.createElement('canvas');
  // WebGL textures keep their original dimensions. Scale the drawing
  // coordinates when changing lenses so the moon stays round.
  sky.width = 1536;
  sky.height = 768;
  const skyMap = new THREE.CanvasTexture(sky);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyMap;
  const sets = new Map();
  let current = 'woods';
  let night = false;
  function select(id) {
    if (id !== 'woods' && !sets.has(id)) {
      const set = landscape(id);
      sets.set(id, set);
      scene.add(set.root);
    }
    current = id;
    winter.visible = current === 'woods';
    for (const [key, set] of sets) set.root.visible = key === current;
    light(night);
  }
  let skyAspect;
  function light(value) {
    night = value;
    skyAspect = null;
    scene.fog.color.set(night ? '#344978' : current === 'beach' ? '#c9f4fa' : '#e3eff5');
  }

  function paintSky(aspect) {
    if (aspect === skyAspect) return;
    skyAspect = aspect;
    const width = sky.height * aspect;
    const ctx = sky.getContext('2d');
    ctx.setTransform(sky.width / width, 0, 0, 1, 0, 0);
    ctx.shadowBlur = 0;
    const wash = ctx.createLinearGradient(0, 0, 0, sky.height);
    const blue = {woods: '#579dd2', beach: '#26b4db', meadow: '#89bbed', dutch: '#82bde0'};
    wash.addColorStop(0, night ? '#101936' : blue[current]);
    wash.addColorStop(.48, night ? '#574f88' : '#c0e4f3');
    wash.addColorStop(.8, night ? '#e9a99b' : '#fff1db');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, sky.height);
    if (night) {
      ctx.fillStyle = '#fff5ce';
      for (let i = 1; i <= 180; i++) {
        const x = width * ((i * .618034) % 1);
        const y = sky.height * .5 * ((i * .13721) % 1);
        const r = i % 5 === 0 ? 3 : 1.5;
        ctx.fillRect(x-r, y-1, r*2, 2);
        ctx.fillRect(x-1, y-r, 2, r*2);
      }
      ctx.shadowColor = '#ffeda4';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(width*.18, 45, 29, 0, Math.PI*2);
      ctx.fill();
    }
    skyMap.needsUpdate = true;
  }

  // A flat patch under the house blends into waves of windblown snow.
  function height(x, z) {
    const distance = Math.hypot(x, z);
    const amount = THREE.MathUtils.smoothstep(distance, 3, 12);
    return -.025 + amount * (.48 + .35*Math.sin(x*.73 + z*.32) + .3*Math.cos(z*.82));
  }
  const ground = new THREE.PlaneGeometry(104, 104, 160, 160);
  ground.rotateX(-Math.PI / 2);
  const vertices = ground.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setY(i, height(vertices.getX(i), vertices.getZ(i)));
  }
  ground.computeVertexNormals();
  const snow = new THREE.MeshStandardMaterial({map: landscapeMap('frost'), roughness: 1});
  winter.add(new THREE.Mesh(ground, groundMaterial('woods', 104)));

  // Blur a footprint once instead of rendering a shadow map for every stamp.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const brush = canvas.getContext('2d');
  brush.fillStyle = '#334974';
  brush.filter = 'blur(14px)';
  brush.fillRect(41, 41, 174, 174);
  const shade = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas), transparent: true,
    opacity: .64, depthWrite: false, toneMapped: false
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 7.1), shade);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-.12, -.012, -.18);
  scene.add(shadow);

  // Batch repeated shapes so a forest costs just a few draw calls.
  const pose = new THREE.Object3D();
  const batches = [];
  function batch(geometry, material, count) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.count = 0;
    mesh.frustumCulled = false;
    winter.add(mesh);
    batches.push(mesh);
    return (x, y, z, width, size, depth, color) => {
      pose.position.set(x, y, z);
      pose.scale.set(width, size, depth);
      pose.updateMatrix();
      if (color) mesh.setColorAt(mesh.count, color);
      mesh.setMatrixAt(mesh.count++, pose.matrix);
    };
  }
  const dome = new THREE.SphereGeometry(1, 24, 14);
  // Follow the same height function as the terrain. Leave a crescent of
  // cookie showing on each step where the wind has blown the snow away.
  const stone = batch(dome, new THREE.MeshStandardMaterial({color: '#985839'}), 14);
  const dusting = batch(dome, snow, 14);
  for (let i = 0; i < 14; i++) {
    const z = 2.27 + i * .54;
    const x = .12 * Math.sin(i * 2.8) + .72 * Math.sin(i * .47) * Math.min(1, i / 4);
    const y = height(x, z);
    const width = .46 + .05 * Math.cos(i * 4);
    stone(x, y, z, width, .095, .225);
    dusting(x - .065, y + .068, z + .025, width * .85, .061, .19);
  }

  const hill = batch(dome, snow, 22);
  for (let i = 0; i < 22; i++) {
    const angle = i * Math.PI / 11;
    hill(31*Math.sin(angle), -2, 31*Math.cos(angle), 9, 6 + 3*Math.sin(i*4), 10);
  }

  const trees = [];
  for (const [radius, count] of [[6.6, 11], [12, 23], [21, 45]]) {
    for (let i = 0; i < count; i++) {
      const angle = (i + .4 + .16*Math.cos(i*8)) * 2*Math.PI/count;
      const r = radius + Math.sin(i*7.1);
      const x = r*Math.sin(angle), z = r*Math.cos(angle);
      // Keep the walk to the front door clear from every camera angle.
      if (z > 2 && z < 10 && Math.abs(x) < 2) continue;
      const size = (radius < 10 ? 2.5 : 4) * (1 + .38*Math.cos(i*5.3));
      trees.push({x, z, y: height(x,z), size, tint: new THREE.Color(i%2 ? '#bce4e2' : '#fffedb')});
    }
  }
  const staticCount = batches.length;
  // A wavy hem breaks up the straight bands of frosting. Move both
  // copies of each rim vertex so the bottom of the cone stays closed.
  const cone = new THREE.ConeGeometry(1, 1, 36);
  const rim = cone.attributes.position;
  for (let i=0; i<rim.count; i++) {
    const x = rim.getX(i), z = rim.getZ(i);
    if (rim.getY(i) > 0 || Math.hypot(x,z) < .5) continue;
    const angle = Math.atan2(z,x);
    rim.setY(i, -.5 + .025*Math.cos(9*angle) + .012*Math.sin(5*angle));
  }
  cone.computeVertexNormals();
  const pine = batch(cone, new THREE.MeshStandardMaterial({map: landscapeMap('pine')}), trees.length*3);
  const cap = batch(cone, snow, trees.length*3);
  const drift = batch(dome, snow, trees.length);
  const treeShade = batch(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI/2), shade, trees.length);
  // Hills stay put. Only tree visibility depends on the camera.
  const moving = batches.slice(staticCount);
  let lastAngle;


  // Leave the sightline clear even when zoomed out behind the near trees.
  function frame(camera) {
    paintSky(camera.aspect);
    if (!winter.visible) return sets.get(current).frame(camera);
    const {x: cx, z: cz} = camera.position;
    const angle = Math.atan2(cx, cz);
    if (angle === lastAngle) return;
    lastAngle = angle;
    const distance = Math.hypot(cx, cz);
    for (const mesh of moving) mesh.count = 0;
    for (const {x, y, z, size, tint} of trees) {
      const toward = x*cx + z*cz;
      const across = Math.abs(x*cz - z*cx);
      if (toward > 0 && across < (3.1 + size*.25)*distance) continue;
      treeShade(x, y+.018, z, size*.9, 1, size*.9);
      drift(x, y-.08, z, size*.34, size*.14, size*.34);
      for (let tier = 0; tier < 3; tier++) {
        const base = y + size*(.08 + tier*.21);
        const width = size*(.28 - tier*.052);
        pine(x, base + size*.24, z, width, size*.48, width, tint);
        cap(x, base + size*.35, z, width*.78, size*.36, width*.78);
      }
    }
    for (const mesh of moving) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  return {frame, light, select};
}
