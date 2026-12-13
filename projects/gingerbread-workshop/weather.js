import * as THREE from './vendor/three.module.js';

// Paint the two soft-edged textures locally. A single points mesh draws
// all snowflakes, while a few larger billboards form the plume.
export function puff(soft) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'white');
  gradient.addColorStop(.5, soft ? '#ffffff65' : '#ffffffe8');
  gradient.addColorStop(1, '#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

// A repeated layout avoids changing the weather on every edit. Flakes fall
// at different speeds and wrap above the scene instead of accumulating.
export function flakeAt(i, time, point) {
  const phase = i * 2.39996;
  const radius = 3.9 + (i * .754877 % 1) * 10;
  point.x = Math.sin(phase) * radius + .39 * Math.sin(time * .72 + phase);
  point.z = Math.cos(phase) * radius + .28 * Math.sin(time * .58 + i);
  point.y = 10 - ((i * 7.317 + time * (.47 + .22 * (1 + Math.cos(i)))) % 10);
}

export function createWeather(scene) {
  const count = 900;
  const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', positions);
  const snow = new THREE.Points(geometry, new THREE.PointsMaterial({
    map: puff(false), size: .105, transparent: true, opacity: .85,
    depthWrite: false, toneMapped: false
  }));
  snow.frustumCulled = false;
  scene.add(snow);
  const point = new THREE.Vector3();

  const chimney = new THREE.Group();
  const cookie = new THREE.MeshStandardMaterial({color: '#9b442b'});
  const icing = new THREE.MeshStandardMaterial({color: '#fff4d9'});
  const dark = new THREE.MeshStandardMaterial({color: '#40231d'});
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(.48, 1, .48), cookie);
  chimney.add(shaft);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(.62, .15, .62), cookie);
  chimney.add(cap);
  const opening = new THREE.Mesh(new THREE.BoxGeometry(.37, .04, .37), dark);
  opening.position.y = .08;
  chimney.add(opening);
  // Four strips of icing leave a dark opening for the smoke.
  const strip = new THREE.BoxGeometry(.61, .08, .12);
  for (let i = 0; i < 4; i++) {
    const rim = new THREE.Mesh(strip, icing);
    rim.rotation.y = i * Math.PI / 2;
    rim.position.set(.245 * Math.sin(rim.rotation.y), .105, .245 * Math.cos(rim.rotation.y));
    chimney.add(rim);
  }
  const smoke = new THREE.Group();
  chimney.add(smoke);
  const cloud = puff(true);
  for (let i = 0; i < 9; i++) {
    smoke.add(new THREE.Sprite(new THREE.SpriteMaterial({
      map: cloud, depthWrite: false, transparent: true, toneMapped: false
    })));
  }

  function mount(panel, peak, rise) {
    // The roof falls by rise / 2 for every unit away from the ridge.
    // Fit each lower corner to that plane, even on the steep A-frame.
    // A steeper roof already exposes more brick below the ridge.
    const clearance = .52 - Math.max(0, rise - 1.2) * .21;
    chimney.position.set(.68, peak + clearance, -1.22);
    const corners = shaft.geometry.attributes.position;
    for (let i = 0; i < corners.count; i++) {
      const x = chimney.position.x + corners.getX(i);
      const bottom = peak - x * rise / 2 - chimney.position.y;
      corners.setY(i, corners.getY(i) < 0 ? bottom : 0);
    }
    corners.needsUpdate = true;
    shaft.geometry.computeBoundingSphere();
    panel.add(chimney);
  }

  function draw(time, camera, smoking) {
    if (snow.visible) {
      for (let i = 0; i < count; i++) {
        flakeAt(i, time, point);
        // Never let a flake right in front of the lens fill the screen.
        if (point.distanceToSquared(camera.position) < 2.25) point.y = -10;
        positions.setXYZ(i, point.x, point.y, point.z);
      }
      positions.needsUpdate = true;
    }
    smoke.visible = smoking;
    if (!smoking) return;
    smoke.children.forEach((wisp, i) => {
      const age = (time / 3.8 + i / smoke.children.length) % 1;
      wisp.position.set(-age * (.56 + .16 * Math.sin(time * 1.6 + age * 5)),
        .1 + age * 1.5, -.14 * age);
      wisp.scale.setScalar(.27 + age * .8);
      wisp.material.opacity = .48 * Math.sin(Math.PI * age) * (1 - age);
    });
  }
  return {mount, draw, snow};
}
