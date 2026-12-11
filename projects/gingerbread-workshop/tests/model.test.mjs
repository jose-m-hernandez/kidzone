import {test} from 'node:test';import assert from 'node:assert/strict';
import {panels,contains,createDesign,addDecoration,undo,moveInside} from '../model.js';
test('gingerbread gables reject the empty corners while keeping roof peak',()=>{assert.equal(contains(panels[0],0,0),false);assert.equal(contains(panels[0],200,0),true);assert.equal(contains(panels[0],0,120),true);});
test('decoration stays on its selected panel and undo leaves other pieces alone',()=>{const d=createDesign(),item={tool:'gumdrop',color:'#fff3d5',points:[[100,200]]};assert.ok(addDecoration(d,'front',item));item.points[0][0]=900;assert.equal(d.front[0].points[0][0],100);addDecoration(d,'back',{tool:'icing',color:'#fff3d5',points:[[100,200],[120,210]]});undo(d,'front');assert.equal(d.front.length,0);assert.equal(d.back.length,1);assert.equal(addDecoration(d,'front',{points:[[0,0]]}),false);});
test('inside steps stay within walls and cannot enter the bed or bedside table',()=>{assert.deepEqual(moveInside({x:1.6,z:1.6},0,-.3),{x:1.6,z:1.6});assert.deepEqual(moveInside({x:0,z:1.5},0,.3),{x:0,z:1.5});assert.deepEqual(moveInside({x:-1.3,z:.1},0,.3),{x:-1.3,z:.1});assert.deepEqual(moveInside({x:1.25,z:1.35},0,.3),{x:1.25,z:1.05});});

test('new decorations get a later layer across panels and undo exposes older work',()=>{
 const d=createDesign(),stamp={tool:'gumdrop',size:2,color:'#ce5262',points:[[200,190]]};
 addDecoration(d,'front',stamp);addDecoration(d,'back',stamp);addDecoration(d,'front',{...stamp,tool:'star',size:.5});
 assert.ok(d.front[0].layer<d.back[0].layer);assert.ok(d.back[0].layer<d.front[1].layer);
 undo(d,'front');assert.equal(d.front.length,1);assert.equal(d.front[0].tool,'gumdrop');
});
