import {test} from 'node:test';
import assert from 'node:assert/strict';
import './snack-logic.js';
const R=globalThis.SnackRules;
test('Midnight Snack requires all four clues and a living-room peek before Tippie can be inspected',()=>{
 const s=R.fresh();s.phase='explore';s.room='kitchen';
 assert.equal(R.collect(s,'tippie'),false);assert.equal(R.collect(s,'max'),true);assert.equal(R.collect(s,'max'),false);
 for(const id of ['arlo','fork'])R.collect(s,id);
 assert.equal(R.ready(s),false);s.room='living';s.tippieGone=true;
 assert.equal(R.collect(s,'tippie'),false);s.peeked=true;assert.equal(R.collect(s,'tippie'),true);assert.equal(R.ready(s),true);
 assert.equal(R.solved(s.cards),false);
 for(let i=0;i<4;i++)R.move(s.cards,s.cards.indexOf(R.order[i]),i);
 assert.equal(R.solved(s.cards),true);assert.equal(R.ready(R.fresh()),false);assert.deepEqual(R.fresh().jokes,[]);
});
test('Midnight Snack has reversible room routes and rejects duplicate or invalid picture solutions',()=>{
 for(const [room,exits]of Object.entries(R.routes))for(const next of exits)assert.ok(R.routes[next].includes(room));
 assert.equal(R.solved(['fork','max','arlo','arlo']),false);assert.equal(R.solved(['fork','max','arlo']),false);
});
