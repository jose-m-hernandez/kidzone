import {decodeHouse} from '../house-file.js';
import {encodeHouse} from '../house-file.js';
import {kitPanels} from '../model.js';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {models,panelLayout,panels,contains,createDesign,addDecoration,undo,moveInside,validRoom,defaultRoom} from '../model.js';
test('gingerbread gables reject the empty corners while keeping roof peak',()=>{assert.equal(contains(panels[0],0,0),false);assert.equal(contains(panels[0],200,0),true);assert.equal(contains(panels[0],0,120),true);});
test('decoration stays on its selected panel and undo leaves other pieces alone',()=>{const d=createDesign(),item={tool:'gumdrop',color:'#fff3d5',points:[[100,200]]};assert.ok(addDecoration(d,'front',item));item.points[0][0]=900;assert.equal(d.front[0].points[0][0],100);addDecoration(d,'back',{tool:'icing',color:'#fff3d5',points:[[100,200],[120,210]]});undo(d,'front');assert.equal(d.front.length,0);assert.equal(d.back.length,1);assert.equal(addDecoration(d,'front',{points:[[0,0]]}),false);});
test('inside steps stay within walls and cannot enter the bed or bedside table',()=>{assert.deepEqual(moveInside({x:1.6,z:1.6},0,-.3),{x:1.6,z:1.6});assert.deepEqual(moveInside({x:0,z:1.5},0,.3),{x:0,z:1.5});assert.deepEqual(moveInside({x:-1.3,z:.1},0,.3),{x:-1.3,z:.1});assert.deepEqual(moveInside({x:1.25,z:1.35},0,.3),{x:1.25,z:1.05});});

test('new decorations get a later layer across panels and undo exposes older work',()=>{
 const d=createDesign(),stamp={tool:'gumdrop',size:2,color:'#ce5262',points:[[200,190]]};
 addDecoration(d,'front',stamp);addDecoration(d,'back',stamp);addDecoration(d,'front',{...stamp,tool:'star',size:.5});
 assert.ok(d.front[0].layer<d.back[0].layer);assert.ok(d.back[0].layer<d.front[1].layer);
 undo(d,'front');assert.equal(d.front.length,1);assert.equal(d.front[0].tool,'gumdrop');
});

test('every drawing surface matches the physical dimensions of its kit', () => {
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8);
  for (const {id, wall, rise} of models) {
    for (const panel of panels) {
      const {height, project, unproject} = panelLayout(panel, id);
      if (panel.gable) {
        close(project(120), rise * 100);
        close(height - project(120), wall * 100);
        // A circle crossing the eave must keep the same vertical diameter.
        for (const offset of [-25, 0, 25]) {
          const y = unproject(100 * rise + offset);
          const physical = y < 120 ? rise * (1 - y/120) + wall : wall * (380-y)/260;
          close(physical, wall - offset/100);
        }
      } else if (panel.id.startsWith('roof')) {
        close(height, 110 * Math.hypot(2, rise));
      } else close(height, panel.id === 'floor' ? 400 : wall * 100);
      for (const y of [0, 30, 120, 160, panel.h]) close(unproject(project(y)), y);
    }
  }
});
test('room palettes require exactly quilt and rug hex colors',()=>{
 assert.ok(validRoom(defaultRoom));assert.ok(validRoom({quilt:'#ce5262',rug:'#65a596'}));
 assert.equal(validRoom(null),false);assert.equal(validRoom({quilt:'red',rug:'#65a596'}),false);assert.equal(validRoom({quilt:'#123456',rug:'#65a596',extra:true}),false);
});

test('built-in doors keep their proportions and fit every gable, including the A-frame', () => {
  for (const {id} of models) {
    for (const panel of panels.filter(piece => piece.gable)) {
      const paper = panelLayout(panel, id);
      const {x, y, width, height, trim} = paper.door;
      assert.equal(width, 80);
      assert.equal(height, 134);
      assert.equal(y + height, paper.height);
      assert.equal(x + width / 2, paper.width / 2);
      for (const outerX of [x - trim / 2, x + width + trim / 2]) {
        assert.ok(contains(panel, outerX, paper.unproject(y - trim / 2)));
      }
    }
  }
  const cabin = panelLayout(panels[0], 'aframe-7');
  assert.ok(cabin.door.y < cabin.project(120), 'the door crosses the low eave');
});

test('the shallow cabin side windows shrink uniformly and stay on the wall', () => {
  const wall = panels.find(panel => panel.id === 'left');
  const cottage = panelLayout(wall, 'cottage-7').window;
  const cabin = panelLayout(wall, 'aframe-7');
  const {x, y, width, height, trim} = cabin.window;
  assert.ok(Math.abs(width / height - cottage.width / cottage.height) < 1e-8);
  assert.ok(y >= trim / 2 && y + height + trim / 2 <= cabin.height);
  assert.equal(x + width / 2, cabin.width / 2);
});

test('the windmill has one blade piece that older saves may lack', () => {
  const pieces = kitPanels('windmill-7');
  const blade = pieces.at(-1);
  assert.equal(blade.id, 'blade');
  assert.ok(contains(blade, 5, 2) && contains(blade, 47, 223));
  assert.ok(!contains(blade, 5, 220) && !contains(blade, 95, 2));
  const design = createDesign(pieces);
  delete design.blade;
  assert.deepEqual(decodeHouse(encodeHouse(design, 'windmill-7'), true).design.blade, []);
  assert.equal(kitPanels('cottage-7').some(panel => panel.id === 'blade'), false);
});
