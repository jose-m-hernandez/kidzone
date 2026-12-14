import {landscape, groundMaterial, landscapeMap} from './landscapes.js';
import * as THREE from './vendor/three.module.js';

// A fixed landscape keeps the same trees in the preview and the postcard.
// All scenery lives outside the editable kit, including the painted shadows.
// The sky is drawn by the graphics card: a gradient down to the haze, clouds
// that drift with the weather clock, the sun by day, and at night stars, a moon
// and a slow aurora. It fills the view behind everything else.
function createSky() {
  const uniforms = {
    rays: {value: new THREE.Matrix4()}, seconds: {value: 0}, night: {value: 0},
    zenith: {value: new THREE.Color()}, middle: {value: new THREE.Color()},
    haze: {value: new THREE.Color()}, cloud: {value: new THREE.Color()}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false, toneMapped: false, fog: false,
    vertexShader: `
      uniform mat4 rays;
      varying vec3 direction;
      void main() {
        direction = (rays * vec4(position.xy, 1.0, 1.0)).xyz;
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }`,
    fragmentShader: `
      uniform float seconds, night;
      uniform vec3 zenith, middle, haze, cloud;
      varying vec3 direction;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
          f.z);
      }
      float fbm(vec3 p) {
        float total = 0.0, weight = 0.5;
        for (int i = 0; i < 4; i++) { total += weight * noise(p); p = p * 2.03 + 11.7; weight *= 0.5; }
        return total;
      }
      void main() {
        vec3 ray = normalize(direction);
        // Only a low band of sky is in view, so the colors change quickly there.
        float up = max(ray.y, 0.0);
        // The compass direction as a point on a circle, so patterns join up.
        vec2 ring = normalize(ray.xz + vec2(0.0001));
        vec3 color = mix(haze, middle, smoothstep(0.0, 0.11, up));
        color = mix(color, zenith, smoothstep(0.09, 0.42, up));
        vec3 glow = normalize(vec3(-0.86, 0.085, -0.5));
        float toward = max(dot(ray, glow), 0.0);
        if (night > 0.5) {
          vec3 cell = floor(ray * 170.0);
          float star = step(0.985, hash(cell)) * smoothstep(0.04, 0.12, up);
          color += vec3(1.0, 0.95, 0.8) * star * (0.6 + 0.4 * sin(seconds * 2.0 + hash(cell + 3.0) * 40.0));
          float ribbon = fbm(vec3(ring * 3.0, seconds * 0.03));
          float height = 0.07 + 0.11 * ribbon;
          float curtain = smoothstep(0.0, 0.02, ray.y - height + 0.02) * exp(-max(ray.y - height, 0.0) * 16.0);
          curtain *= 0.45 + 0.55 * noise(vec3(ring * 38.0 + ribbon * 9.0, seconds * 0.25));
          color += mix(vec3(0.12, 0.85, 0.55), vec3(0.55, 0.3, 0.85), smoothstep(0.08, 0.24, ray.y)) * curtain * 0.5;
          float moon = smoothstep(0.99940, 0.99958, toward);
          color = mix(color, vec3(1.0, 0.96, 0.8), moon);
          color += vec3(0.55, 0.55, 0.45) * pow(toward, 260.0) * 0.6;
        } else {
          color += vec3(1.0, 0.82, 0.55) * (pow(toward, 14.0) * 0.28 + pow(toward, 500.0) * 0.8);
          color = mix(color, vec3(1.0, 0.97, 0.86), smoothstep(0.99930, 0.99955, toward));
        }
        vec3 drift = vec3(ring * 2.6, ray.y * 15.0) + vec3(seconds * 0.012, seconds * 0.004, 0.0);
        float puff = smoothstep(0.50, 0.80, fbm(drift)) * smoothstep(0.015, 0.09, up);
        float lit = smoothstep(0.35, 0.75, fbm(drift + vec3(0.0, 0.0, 0.35)));
        color = mix(color, mix(cloud * 0.86, cloud, lit), puff * (night > 0.5 ? 0.45 : 0.85));
        color = mix(haze, color, smoothstep(-0.005, 0.045, ray.y));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  const turn = new THREE.Matrix4();
  return {
    mesh,
    paint(air, night) {
      for (const name of ['zenith', 'middle', 'haze', 'cloud']) uniforms[name].value.set(air[name]);
      uniforms.night.value = night ? 1 : 0;
    },
    frame(camera, seconds) {
      camera.updateMatrixWorld();
      uniforms.rays.value.copy(camera.projectionMatrixInverse).premultiply(turn.extractRotation(camera.matrixWorld));
      uniforms.seconds.value = seconds;
    }
  };
}

export function createScenery(scene) {
  const winter = new THREE.Group();
  scene.add(winter);
  // Haze is the same color as the sky at the horizon, so far hills and trees
  // melt into it while the house stays crisp.
  const airs = {
    woods:  {zenith: '#2f6fc0', middle: '#7fb8e8', haze: '#dcebf5', cloud: '#ffffff'},
    beach:  {zenith: '#0f8fd0', middle: '#62cbe9', haze: '#d3f3f4', cloud: '#ffffff'},
    meadow: {zenith: '#4f86d8', middle: '#9cc6f2', haze: '#eaf0ee', cloud: '#fff7ee'},
    dutch:  {zenith: '#3f7cc4', middle: '#93c4e6', haze: '#dde9ee', cloud: '#ffffff'},
    night:  {zenith: '#070d26', middle: '#232f66', haze: '#48568c', cloud: '#6a74a8'}
  };
  scene.fog = new THREE.Fog(airs.woods.haze, 11, 47);
  const sky = createSky();
  scene.add(sky.mesh);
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
  function light(value) {
    night = value;
    const air = airs[night ? 'night' : current];
    scene.fog.color.set(air.haze);
    sky.paint(air, night);
    // The ground of whichever scene is showing catches the house's shadow.
    for (const root of [winter, ...[...sets.values()].map(set => set.root)]) {
      root.traverse(part => {
        if (!part.isMesh || part.material.transparent) return;
        // Trees throw shadows too; the ground and paths only catch them.
        if (part.isInstancedMesh) part.castShadow = true;
        else part.receiveShadow = true;
      });
    }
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
    // Cast shadows do most of the work now; this only settles the walls.
    opacity: .3, depthWrite: false, toneMapped: false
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
  function frame(camera, seconds = 0) {
    sky.frame(camera, seconds);
    const {x: hx, y: hy, z: hz} = camera.position;
    scene.fog.near = Math.max(11, Math.hypot(hx, hy - 1.5, hz) + 3);
    scene.fog.far = scene.fog.near + 36;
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
  light(false);
  return {frame, light, select};
}
