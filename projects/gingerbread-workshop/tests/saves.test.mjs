import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createDesign,addDecoration} from '../model.js';
import {readLibrary,readCreations,writeCreations,duplicateHouseName} from '../saves.js';
test('saved artwork retains panel, size, color, and layer order',()=>{
 let raw=null;const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
 const design=createDesign();addDecoration(design,'front',{tool:'poop',size:2,color:'#ce5262',points:[[200,190]]});addDecoration(design,'back',{tool:'candy-cane-flipped',size:.5,color:'#fff3d5',points:[[200,190]]});
 const entries=[{id:'one',name:'My house',design},{id:'two',name:'Peppermint Cottage',updatedAt:'2026-12-13T20:00:00.000Z',design}];writeCreations(storage,entries);assert.deepEqual(readCreations(storage),entries);design.front.length=0;assert.equal(readCreations(storage)[0].design.front.length,1);
});
test('damaged or unsafe saved data is rejected without writing over it',()=>{
 for(const raw of ['broken',JSON.stringify({version:42,creations:[]}),JSON.stringify({version:1,creations:[{id:'one',name:'House',design:{}}]})]){
  let writes=0;assert.throws(()=>readCreations({getItem:()=>raw,setItem:()=>writes++}));assert.throws(()=>writeCreations({getItem:()=>raw,setItem:()=>writes++},[]));assert.equal(writes,0);
 }
});
test('a full or blocked browser store reports failure',()=>{
 assert.throws(()=>writeCreations({getItem:()=>null,setItem(){throw new Error('full');}},[]),/full/);
});
test('the legacy v1 browser library reads with its ids, names, order and layers',async()=>{
 const raw=await readFile(new URL('./fixtures/legacy-library-v1.json',import.meta.url),'utf8');
 const source=JSON.parse(raw).creations;const read=readCreations({getItem:()=>raw});
 assert.deepEqual(read.map(c=>c.id),source.map(c=>c.id));
 assert.deepEqual(read.map(c=>c.name),source.map(c=>c.name));
 assert.deepEqual(read.map(c=>Object.values(c.design).flat().map(d=>d.layer)),[[1,undefined],[1,2,3,4,undefined,1],[5,2,2,2,5,5],[undefined,undefined,undefined,undefined],[1]]);
 assert.deepEqual(read,source);
});

test('the active house is stored with the library and can be cleared', () => {
 let raw = null;
 const storage = {getItem: () => raw, setItem: (_, value) => { raw = value; }};
 const entry = {id: 'one', name: 'House', design: createDesign()};
 writeCreations(storage, [entry], entry.id);
 assert.deepEqual(readLibrary(storage), {version: 1, creations: [entry], activeId: 'one'});
 writeCreations(storage, [entry], null);
 assert.deepEqual(readLibrary(storage), {version: 1, creations: [entry], activeId: null});
});

test('the browser library preserves scenery and day/night lighting for each house', () => {
 let raw = null;
 const storage = {getItem: () => raw, setItem: (_, value) => { raw = value; }};
 const beach = {id: 'beach', name: 'Beach house', design: createDesign(), scenery: 'beach', night: true, snow: false};
 const woods = {id: 'woods', name: 'Older house', design: createDesign()};
 writeCreations(storage, [beach, woods], beach.id);
 assert.deepEqual(readCreations(storage), [beach, woods]);
 const saved = raw;
 assert.throws(() => writeCreations(storage, [{...beach, scenery: 'unknown'}]));
 assert.throws(() => writeCreations(storage, [{...beach, night: 'true'}]));
 assert.throws(() => writeCreations(storage, [{...beach, snow: 'false'}]));
 assert.equal(raw, saved);
});

test('duplicate house names skip names already in use regardless of case', () => {
 const first = duplicateHouseName([], () => 0);
 const second = duplicateHouseName([first.toUpperCase()], () => 0);
 assert.ok(first);
 assert.ok(second);
 assert.notEqual(first, second);
});
