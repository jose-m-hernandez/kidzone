import {test} from 'node:test';import assert from 'node:assert/strict';
import {createDesign,addDecoration} from '../model.js';
import {readCreations,writeCreations} from '../saves.js';
test('saved artwork retains panel, size, color, and layer order',()=>{
 let raw=null;const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
 const design=createDesign();addDecoration(design,'front',{tool:'poop',size:2,color:'#ce5262',points:[[200,190]]});addDecoration(design,'back',{tool:'candy-cane-flipped',size:.5,color:'#fff3d5',points:[[200,190]]});
 const entries=[{id:'one',name:'My house',design},{id:'two',name:'Peppermint Cottage',updatedAt:'2026-12-13T20:00:00.000Z',design}];writeCreations(storage,entries);assert.deepEqual(readCreations(storage),entries);design.front.length=0;assert.equal(readCreations(storage)[0].design.front.length,1);
});
test('damaged or unsafe saved data is rejected without writing over it',()=>{
 for(const raw of ['broken',JSON.stringify({version:42,creations:[]}),JSON.stringify({version:1,creations:[{id:'one',name:'House',design:{}}]})]){
  let writes=0;assert.throws(()=>readCreations({getItem:()=>raw,setItem:()=>writes++}));assert.equal(writes,0);
 }
});
test('a full or blocked browser store reports failure',()=>{
 assert.throws(()=>writeCreations({setItem(){throw new Error('full');}},[]),/full/);
});
