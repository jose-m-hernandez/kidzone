import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const scope={window:{}};runInNewContext(readFileSync(new URL('./art.js',import.meta.url),'utf8'),scope);
test('Desiree keeps her in-bed size through every get-up pose and doorway depth; Jose is slightly taller',()=>{
 for(const [room,options]of [['opening',{}],... [0,.2,.5,.75,1].map(climb=>['bedroom',{climb}]),['bedroom',{depth:0}],['bedroom',{depth:1}]]){
  const scales=[];const context=new Proxy({scale:(x,y)=>{if(x===y)scales.push(x)}},{get:(target,key)=>key in target?target[key]:()=>{},set:(target,key,value)=>{target[key]=value;return true}});
  scope.window.TreeArt({width:480,height:280,getContext:()=>context},room,options);
  assert.ok(scales.includes(1.45),`${room} ${JSON.stringify(options)} must retain Desiree’s size`);
  assert.ok(scales.includes(1.56),'Jose must stay slightly taller');
 }
});
