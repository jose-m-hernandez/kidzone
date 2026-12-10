import {panels,contains} from './model.js';
import {extraCandies} from './candy.js';
export const SAVE_KEY='kidzone.gingerbread-workshop.creations.v1';
const tools=new Set(['icing','gumdrop','mint',...extraCandies.map(c=>c.id)]);
export function validateLibrary(value){
 if(value?.version!==1||!Array.isArray(value.creations)||value.creations.length>20)throw new Error('Unrecognized saved creations.');
 for(const entry of value.creations){
  if(typeof entry.id!=='string'||typeof entry.name!=='string'||entry.name.length>60||!entry.design)throw new Error('Invalid saved creation.');
  for(const panel of panels){
   const items=entry.design[panel.id];if(!Array.isArray(items))throw new Error('Invalid saved panel.');
   for(const item of items){
    if(!tools.has(item.tool)||!/^#[0-9a-f]{6}$/i.test(item.color)||!Array.isArray(item.points)||!item.points.length||
     !item.points.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)&&contains(panel,...pt))||
     (item.size!==undefined&&(!Number.isFinite(item.size)||item.size<.5||item.size>2))||
     (item.layer!==undefined&&(!Number.isSafeInteger(item.layer)||item.layer<1)))throw new Error('Invalid saved decoration.');
   }
  }
 }
 return value;
}
export function readCreations(storage){const raw=storage.getItem(SAVE_KEY);return raw?validateLibrary(JSON.parse(raw)).creations:[];}
export function writeCreations(storage,creations){const library=validateLibrary({version:1,creations});storage.setItem(SAVE_KEY,JSON.stringify(library));}
