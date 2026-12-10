import { test } from 'node:test';
import assert from 'node:assert/strict';
import './logic.js';
const R=globalThis.TreeRules;
test('all clues are required, repeat visits cannot duplicate pictures, reset clears the chapter',()=>{
 const s=R.fresh();s.room='bathroom'; assert.equal(R.collect(s,'paws'),false);s.phase='explore';
 for(const id of ['escape','gown','paws']){assert.equal(R.collect(s,id),true);assert.equal(R.ready(s),false)}
 assert.equal(R.collect(s,'paws'),false);assert.equal(s.cards.length,3);R.collect(s,'nose');assert.equal(R.ready(s),true);assert.equal(R.ready(R.fresh()),false);
});
test('every authored clue room is reachable and can be revisited',()=>{
 const visited=new Set(['bedroom']),queue=['bedroom'];while(queue.length){for(const next of R.routes[queue.shift()])if(!visited.has(next)){visited.add(next);queue.push(next)}}
 assert.deepEqual([...visited].sort(),['bathroom','bedroom','kitchen','living']);for(const [room,exits]of Object.entries(R.routes))for(const next of exits)assert.ok(R.routes[next].includes(room));
});
test('hints and moving cards can repair discovery order without moving cards automatically',()=>{
 const cards=['escape','paws','gown','nose'];const before=[...cards];assert.equal(R.hint(cards),'paws');assert.deepEqual(cards,before);
 for(let i=0;i<4;i++)R.move(cards,cards.indexOf(R.order[i]),i);
 assert.equal(R.solved(cards),true);assert.equal(R.hint(cards),null);assert.equal(R.solved(['paws','nose','gown','gown']),false);assert.equal(R.solved(R.order.slice(0,3)),false);
});

test('returning to a room cannot repeat an automatic joke; jokes stay fresh until reset',()=>{
 const s=R.fresh();s.phase='explore';
 assert.equal(R.rememberJoke(s,'bathroom',0,true),true);
 s.room='kitchen';s.room='bathroom';
 assert.equal(R.rememberJoke(s,'bathroom',1,true),false);
 assert.equal(R.rememberJoke(s,'kitchen',0,true),false);
 assert.deepEqual(R.availableJokes(s,3),[1,2]);
 assert.equal(R.rememberJoke(s,'bedroom',1,false),true);
 assert.equal(R.rememberJoke(s,'living',2,true),true);
 assert.deepEqual(R.availableJokes(s,3),[]);
 assert.deepEqual(R.availableJokes(R.fresh(),3),[0,1,2]);
});

test('Tippie stays out of the bedroom until the ornament is seen, and reset clears her arrival',()=>{
 const s=R.fresh();s.phase='explore';assert.equal(s.ornamentSeen,false);assert.equal(R.collect(s,'nose'),false);
 assert.equal(R.noticeOrnament(s),false);s.room='bathroom';assert.equal(R.noticeOrnament(s),true);
 assert.equal(s.ornamentSeen,true);assert.equal(s.found.includes('escape'),false,'Looking does not pick up the ornament');
 s.room='bedroom';assert.equal(R.collect(s,'nose'),true);assert.equal(R.fresh().ornamentSeen,false);
});
