import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sugarProgress, offset, revealDuration, decorationRevealOrder} from '../assembly.js';
import {panels,createDesign,models} from '../model.js';

test('all seven pieces land exactly and adjacent flights overlap', () => {
  const order = ['floor', 'back', 'left', 'right', 'front', 'roof-left', 'roof-right'];
  assert.deepEqual(new Set(order), new Set(panels.map(p => p.id)));
  let lastLanding = 0;
  for (const id of order) {
    let start, landing;
    const initial = offset(id, 0)[1];
    for (let t = 0; t <= revealDuration; t += 10) {
      const y = offset(id, t)[1];
      if (y < initial) start ??= t;
      if (!y) landing ??= t;
    }
    if (lastLanding) assert.ok(start < lastLanding && landing > lastLanding);
    assert.ok(landing < revealDuration);
    assert.ok(offset(id, revealDuration).every(value => value === 0));
    assert.equal(sugarProgress(id, landing-1), 0);
    assert.equal(sugarProgress(id, landing+250), .5);
    assert.equal(sugarProgress(id, revealDuration), 1);
    lastLanding = landing;
  }
});

test('decorations reveal by layer and stable legacy order', () => {
 const design=createDesign();
 const late={tool:'gumdrop',color:'#fff3d5',points:[[10,10]],layer:3};
 const first={tool:'star',color:'#fff3d5',points:[[20,20]],layer:1};
 const middle={tool:'icing',color:'#fff3d5',points:[[30,30],[40,40]],layer:2};
 const legacy={tool:'gumdrop',color:'#fff3d5',points:[[50,50]]};
 design.front=[late,first];design.back=[middle,legacy];
 const order=decorationRevealOrder(design,panels);
 assert.deepEqual(order.map(entry=>entry.item),[first,middle,late,legacy]);
});

import {decorationFlight} from '../assembly.js';
import {Mesh, LineCurve3, Vector3, MeshStandardMaterial} from '../vendor/three.module.js';
import {piping, cornerIcing, panelFrame} from '../view.js';

test('stamps and single dots grow around their anchor', () => {
  const mesh = new Mesh();
  mesh.scale.setScalar(1.5);
  const flight = decorationFlight(mesh, 200);
  flight.draw(0);
  assert.equal(mesh.visible, false);
  flight.draw(330);
  assert.equal(mesh.scale.x, .75);
  flight.restore();
  assert.equal(mesh.scale.x, 1.5);
});

test('piping travels from the saved start to the end and restores on exit or skip', () => {
  const path = new LineCurve3(new Vector3(3,1,0), new Vector3(-1,1,0));
  const mesh = piping(path, 40, .07, new MeshStandardMaterial());
  const [first, tip] = mesh.children;
  const flight = decorationFlight(mesh, 3600);
  const full = mesh.geometry.index.count;
  for (const finish of [flight.restore, () => flight.draw(revealDuration)]) {
    flight.draw(0);
    assert.equal(mesh.visible, false);
    flight.draw(4025);
    assert.equal(mesh.geometry.drawRange.count, full/2);
    assert.equal(first.position.x, 3);
    assert.equal(tip.position.x, 1);
    assert.equal(mesh.material.opacity, 1);
    finish();
    assert.equal(mesh.visible, true);
    assert.equal(mesh.geometry.drawRange.count, full);
    assert.equal(tip.position.x, -1);
  }
});

test('corner icing meets the underside of every roof without breaking through', () => {
  for (const {id, wall, rise} of models) {
    for (const x of [-2,2]) for (const z of [-2,2]) {
      const positions = cornerIcing(x, z, wall, rise).attributes.position;
      let topVertices = 0;
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        if (y === 0) continue;
        const roof = wall + rise - Math.abs(positions.getX(i)) * rise/2;
        assert.ok(y < roof && roof-y < .003, id);
        topVertices++;
      }
      assert.ok(topVertices > 12);
    }
  }
});

test('raised stamps use the panel pose on legacy and authored surfaces', () => {
  const custom = {id: 'shop-wall', role: 'wall', w: 200, h: 260,
    pose: {origin: [1, 2.6, 0], across: [0, 0, -2], down: [0, -2.6, 0]}};
  for (const panel of [...panels, custom]) {
    const {orientation, normal, point} = panelFrame(panel, 'cottage-7');
    assert.ok(orientation.toArray().every(Number.isFinite));
    assert.ok(new Vector3(0, 0, 1).applyQuaternion(orientation).distanceTo(normal) < 1e-9);
    assert.ok(point(.5, .5, .04).clone().sub(point(.5, .5)).distanceTo(normal.clone().multiplyScalar(.04)) < 1e-9);
  }
});
