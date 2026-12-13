import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sugarProgress, offset, revealDuration, decorationRevealOrder} from '../assembly.js';
import {panels,createDesign} from '../model.js';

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
import {Mesh} from '../vendor/three.module.js';

test('stamps grow and strokes fade without losing artwork at capture or cancellation', () => {
  for (const icing of [false, true]) {
    const mesh = new Mesh();
    mesh.userData.icing = icing;
    mesh.scale.setScalar(1.5);
    const flight = decorationFlight(mesh, 200);
    flight.draw(0);
    assert.equal(mesh.visible, false);
    flight.draw(330);
    assert.equal(mesh.scale.x, icing ? 1.5 : .75);
    assert.equal(mesh.material.opacity, icing ? .5 : 1);
    const complete = () => {
      assert.equal(mesh.visible, true);
      assert.equal(mesh.scale.x, 1.5);
      assert.equal(mesh.material.opacity, 1);
      assert.equal(mesh.material.transparent, false);
    };
    flight.restore();
    complete();
    flight.draw(210);
    flight.draw(revealDuration);
    complete();
  }
});
