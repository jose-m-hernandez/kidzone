import {test,expect} from '@playwright/test';
const root='/projects/my-mystery-game/';
async function finishDialogue(page){
 for(let i=0;i<35&&['dialogue','joke','discoveryglance','petgag'].includes(await page.locator('#snack-game').getAttribute('data-phase'));i++){
  if(await page.locator('#snack-game').getAttribute('data-phase')==='discoveryglance'||await page.locator('#snack-game').getAttribute('data-phase')==='petgag')await phase(page,'dialogue');
  await page.locator('#speech').press('Enter');await page.waitForTimeout(30);
 }
}
async function phase(page,name){await expect(page.locator('#snack-game')).toHaveAttribute('data-phase',name);}
async function inspect(page,id){
 const before=Number(await page.locator('#count').textContent());await page.locator('[data-id="'+id+'"]').click();
 await expect(page.locator('#detail')).toBeVisible();await expect(page.locator('#detail').getByRole('button',{name:'Choose Episode',exact:true})).toHaveCount(0);
 if(id==='max'){await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');const tones=await page.evaluate(()=>window.musicStarts);await expect.poll(()=>page.evaluate(()=>window.musicStarts)).toBeGreaterThan(tones);await expect(page.locator('#detail-caption')).toHaveText('Gravy on Max’s paw. A matching smear leads to the counter’s edge.');await page.screenshot({path:'/private/tmp/snack-max-clue-'+(await page.viewportSize()).width+'.png',fullPage:true});}
 if(id==='arlo'){await expect(page.locator('#detail-caption')).toHaveText('A plastic lid caught on Arlo’s collar. An unusual choice of jewelry.');await page.screenshot({path:'/private/tmp/snack-arlo-clue-'+(await page.viewportSize()).width+'.png',fullPage:true});}
 if(id==='fork'){await expect(page.locator('#detail-caption')).toHaveText('A gravy-covered fork beside the open refrigerator. Someone started this midnight feast.');await page.screenshot({path:'/private/tmp/snack-fork-clue-'+(await page.viewportSize()).width+'.png',fullPage:true});}
 const fresh=await page.locator('#new-clue-text').textContent();if(fresh.startsWith('New clue:'))await expect(page.locator('#new-clue-icon svg')).toBeVisible();
 await expect(page.locator('#detail-line')).toHaveCount(0);await expect(page.locator('#speech')).toBeHidden();
 if(id==='max')await page.locator('#detail-art').click();else await page.locator('#detail').press('Escape');
 if(fresh.startsWith('New clue:')&&await page.evaluate(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)){await phase(page,'clueflight');await expect(page.locator('#clue-flight')).toBeVisible();await expect(page.locator('#speech')).toBeHidden();await expect(page.locator('#count')).toHaveText(String(before));}
 await phase(page,'dialogue');await expect(page.locator('#clue-flight')).toBeHidden();await expect(page.locator('#count')).toHaveText(String(before+(fresh.startsWith('New clue:')?1:0)));await expect(page.locator('#speaker')).toHaveText('Desiree');await expect(page.locator('#detail')).not.toBeVisible();await finishDialogue(page);
}
for(const narrow of [false,true]){
 test('Midnight Snack complete '+(narrow?'phone reduced motion':'desktop animated')+' investigation',async({page,baseURL})=>{
  test.setTimeout(120000);
  await page.setViewportSize(narrow?{width:390,height:844}:{width:1280,height:900});
  await page.emulateMedia({reducedMotion:narrow?'reduce':'no-preference'});
  await page.addInitScript(()=>{window.plateStarts=0;window.departureWhines=0;window.musicStarts=0;const oscillatorStart=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){if(['calm','circus'].includes(document.querySelector('#snack-game')?.dataset.music))window.musicStarts++;return oscillatorStart.apply(this,args);};const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){if(this.src.includes('tippie-whimper.wav')){window.departureWhines++;window.departureWhine=this;}if(this.src.includes('arlo-purr.mp3'))window.cartoonPurr=this;if(this.src.includes('plate-smash.mp3')){this.addEventListener('playing',()=>window.plateStarts++,{once:true});window.plateSound=this;}return original.apply(this,args);};});
  const errors=[],remote=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(new URL(baseURL).origin)&&!r.url().startsWith('data:'))remote.push(r.url());});
  await page.goto(root);await expect(page.getByRole('heading',{name:'Choose a Mystery'})).toBeVisible();
  await page.getByRole('link',{name:/Episode 2/}).click();await expect(page.getByRole('button',{name:'Click to begin',exact:true})).toHaveCount(0);await phase(page,'sleeping');
  await page.waitForTimeout(350);await phase(page,'sleeping');await expect(page.locator('#line')).toHaveText('');
  await page.getByRole('button',{name:'Wake Desiree',exact:true}).click();
  if(!narrow){await phase(page,'waking');await expect(page.locator('#line')).toHaveText('');}
  await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','What is that beeping?');
  await expect(page.locator('#line')).toHaveText('What is that beeping?');
  await expect(page.locator('#speech')).toBeVisible();await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');
  expect(await page.locator('#speech').evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('none');
  const caption=await page.locator('#caption').boundingBox(),speech=await page.locator('#speech').boundingBox();
  expect(caption.y).toBeGreaterThan(speech.y+speech.height);
  // Jose turns toward Desiree and visibly articulates his unskipped reply.
  for(let i=0;i<12&&(await page.locator('#line').getAttribute('aria-label'))!=='I was hoping that was part of my dream.';i++){
   if(await page.locator('#snack-game').getAttribute('data-phase')==='discoveryglance'||await page.locator('#snack-game').getAttribute('data-phase')==='petgag')await phase(page,'dialogue');
  await page.locator('#speech').press('Enter');await page.waitForTimeout(30);
  }
  await expect(page.locator('#speaker')).toHaveText('Jose');
  await expect(page.locator('#line')).toHaveAttribute('aria-label','I was hoping that was part of my dream.');
  if(!narrow){
   const head=()=>page.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(311,96,85,61).data).join(','));
   const first=await head();await page.waitForTimeout(150);expect(await head()).not.toBe(first);
  }
  // A lost-focus pause must not survive a deliberate restart and suppress the first line.
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  // Restart returns to sleep, without adding a start button or waking her automatically.
  await page.locator('#sound').click();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
  await page.getByRole('button',{name:'Start over',exact:true}).click();await page.locator('#confirm-yes').click();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
  await phase(page,'sleeping');await expect(page.locator('#speech')).toBeHidden();const opening=await page.locator('#scene').boundingBox();await page.mouse.click(opening.x+opening.width*.4,opening.y+opening.height*.15);await phase(page,'dialogue');await expect(page.locator('#speech')).toBeVisible();await expect(page.locator('#line')).toHaveText('What is that beeping?');await finishDialogue(page);await phase(page,'getup');
  await page.locator('[data-id="bed"]').click();
  if(!narrow){await phase(page,'crashreaction');await expect(page.locator('#speech')).toBeHidden();await expect(page.locator('#snack-game')).toHaveAttribute('data-crash-reaction','turned-to-kitchen');await expect(page.locator('#speech')).toBeHidden();}
  await phase(page,'dialogue');await expect(page.locator('#snack-game')).toHaveAttribute('data-crash-reaction','turned-to-kitchen');
  await expect(page.locator('#line')).toHaveAttribute('aria-label','Oh no… what are those fur-children up to now?');
  await page.waitForFunction(()=>window.plateStarts===1);
  await page.locator('#sound').click();expect(await page.evaluate(()=>window.plateSound.paused)).toBe(true);await expect(page.locator('#snack-game')).toHaveAttribute('data-music','silent');const mutedStarts=await page.evaluate(()=>window.musicStarts);await page.waitForTimeout(150);expect(await page.evaluate(()=>window.musicStarts)).toBe(mutedStarts);await page.locator('#sound').click();
  await finishDialogue(page);await phase(page,'explore');
  const bedroomScene=await page.locator('#scene').boundingBox();await expect(page.locator('#targets .exit')).toHaveCount(2);
  for(const [destination,cursor]of [['bathroom','n-resize'],['kitchen','e-resize']]){
   const exit=page.getByRole('button',{name:'Walk to '+destination,exact:true}),box=await exit.boundingBox();
   expect(box.x).toBeGreaterThan(bedroomScene.x);expect(box.x+box.width).toBeLessThan(bedroomScene.x+bedroomScene.width*.3);await expect(exit).toHaveCSS('cursor',cursor);
   expect(await exit.evaluate(e=>getComputedStyle(e,'::after').color)).not.toBe('rgba(0, 0, 0, 0)');
  }
  await page.screenshot({path:'/private/tmp/snack-bedroom-doorway-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
  for(const room of narrow?['bathroom','kitchen']:['kitchen']){
   await page.getByRole('button',{name:'Walk to '+room,exact:true}).click();
   if(room==='bathroom')await expect(page.locator('#snack-game')).toHaveAttribute('data-room','bathroom');
   else {if(!narrow){await phase(page,'discoveryarrival');await expect(page.locator('#speech')).toBeHidden();await expect(page.locator('#snack-game')).toHaveAttribute('data-discovery-reaction','surprised');}await phase(page,'dialogue');}
  }
  await expect(page.locator('#line')).toHaveAttribute('aria-label','I went to bed with leftover turkey. Now I have three very full suspects.');
  await expect(page.locator('#snack-game')).toHaveAttribute('data-music','circus');await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');await phase(page,'dialogue');
  await expect(page.locator('#snack-game')).toHaveAttribute('data-discovery-reaction','suspicious');
  await page.waitForFunction(()=>document.querySelector('#line').textContent===document.querySelector('#line').getAttribute('aria-label'));await page.locator('#speech').press('Enter');
  await expect(page.locator('#line')).toHaveAttribute('aria-label','Before we jump to conclusions… is the pie okay?');
  await page.waitForFunction(()=>document.querySelector('#line').textContent===document.querySelector('#line').getAttribute('aria-label'));await page.locator('#speech').press('Enter');
  if(!narrow){await phase(page,'discoveryglance');await expect(page.locator('#speech')).toBeHidden();}
  await phase(page,'dialogue');await expect(page.locator('#snack-game')).toHaveAttribute('data-discovery-reaction','glancing-back');
  await expect(page.locator('#line')).toHaveAttribute('aria-label','Interesting first question, Jose.');
  await finishDialogue(page);if(!narrow){await phase(page,'tippieglance');await expect(page.locator('#speech')).toBeHidden();expect(await page.evaluate(()=>window.departureWhines)).toBe(0);}
  await phase(page,'explore');
  await expect(page.locator('[data-id="tippie"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Walk to bedroom',exact:true}).dblclick();await expect(page.locator('#snack-game')).toHaveAttribute('data-room','bedroom');
  await page.locator('[data-id="pillow"]').click();await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','I’d like to speak to my pillow.');await expect(page.locator('#snack-game')).toHaveAttribute('data-pillow-seen','true');await finishDialogue(page);
  await expect(page.getByRole('button',{name:'Walk to bathroom',exact:true})).toBeVisible();await page.getByRole('button',{name:'Walk to kitchen',exact:true}).dblclick();await expect(page.locator('#snack-game')).toHaveAttribute('data-room','kitchen');await phase(page,'explore');await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');
  expect(await page.evaluate(()=>window.departureWhines)).toBe(1);await page.waitForFunction(()=>window.departureWhine.paused);
  await page.getByRole('button',{name:'Close the refrigerator',exact:true}).click();
  await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','The buffet is closed, sir.');await finishDialogue(page);await expect(page.locator('#snack-game')).toHaveAttribute('data-buffet-seen','true');
  await expect(page.locator('[data-id="max"]')).toHaveCSS('cursor',/inspect-cursor\.png/);await expect(page.getByRole('button',{name:'Walk to living',exact:true})).toHaveCSS('cursor','e-resize');
  await page.locator('[data-id="max"]').focus();await page.locator('[data-id="max"]').press('Shift+F10');
  await expect(page.locator('#observation')).toContainText('green collar');await page.locator('#observation').click();
  await page.locator('[data-id="max-pet"]').click();await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','Destroying evidence and grooming. Very efficient.');await finishDialogue(page);
  await inspect(page,'max');await inspect(page,'fork');await expect(page.locator('#count')).toHaveText('2');
  // A modal and returning from the menu confirmation preserve collected clues.
  await page.locator('#bag').click();await expect(page.locator('#play')).toBeDisabled();await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');const boardTones=await page.evaluate(()=>window.musicStarts);await expect.poll(()=>page.evaluate(()=>window.musicStarts)).toBeGreaterThan(boardTones);
  await expect(page.locator('#inventory').getByRole('button',{name:'Choose Episode',exact:true})).toHaveCount(0);await page.locator('#close-bag').click();
  await page.locator('#episodes').click();await page.locator('#cancel').click();await expect(page.locator('#count')).toHaveText('2');
  await page.getByRole('button',{name:'Walk to living',exact:true}).click();await expect(page.locator('#snack-game')).toHaveAttribute('data-room','living');
  await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','Tippie, that cushion is not an alibi.');await finishDialogue(page);await expect(page.locator('#snack-game')).toHaveAttribute('data-crumb-hidden','true');
  await page.locator('[data-id="cushion"]').click();await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','Oh, good. The evidence has a lawyer.');await finishDialogue(page);await expect(page.locator('#snack-game')).toHaveAttribute('data-guard-cushion','true');
  await page.locator('[data-id="arlo-guard"]').click();await phase(page,'dialogue');await finishDialogue(page);await expect(page.locator('#count')).toHaveText('2');
  for(const id of ['family-photo','arlo-photo','tippie-photo']){await page.locator('[data-id="'+id+'"]').click();await phase(page,'dialogue');await finishDialogue(page);}
  await page.locator('[data-id="max-photo"]').click();await phase(page,'dialogue');await expect(page.locator('#snack-game')).toHaveAttribute('data-photo-straight','true');await finishDialogue(page);
  const floor=await page.locator('#scene').boundingBox();await page.mouse.click(floor.x+floor.width*.85,floor.y+floor.height*.94);await expect(page.locator('#snack-game')).toHaveAttribute('data-photo-straight','false');await expect(page.locator('#count')).toHaveText('2');
  await page.screenshot({path:'/private/tmp/snack-'+(narrow?'phone':'desktop')+'-couch.png',fullPage:true});
  await page.locator('[data-id="tippie"]').click();if(!narrow){await phase(page,'peeking');await expect(page.locator('#detail')).not.toBeVisible();await expect(page.locator('#count')).toHaveText('2');await expect(page.locator('#bag')).toBeDisabled();}await phase(page,'explore');
  await page.screenshot({path:'/private/tmp/snack-'+(narrow?'phone':'desktop')+'-peek.png',fullPage:true});
  await expect(page.locator('#snack-game')).toHaveAttribute('data-peeked','true');
  await expect(page.locator('#count')).toHaveText('2');await page.locator('[data-id="tippie"]').click();
  await expect(page.locator('#detail-caption')).toContainText('Gravy on Tippie');
  await page.screenshot({path:'/private/tmp/snack-'+(narrow?'phone':'desktop')+'-closeup.png',fullPage:true});
  await page.locator('#detail').press('Escape');await phase(page,'dialogue');await expect(page.locator('#line')).toHaveAttribute('aria-label','Tippie, I see you’ve been helping with the dishes.');await finishDialogue(page);
  await expect(page.locator('#snack-game')).toHaveAttribute('data-paw-offered','true');
  await expect(page.locator('#snack-game')).toHaveAttribute('data-peeked','true');await expect(page.getByRole('button',{name:'Inspect Tippie’s gravy nose',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Walk to kitchen',exact:true}).click();await expect(page.locator('#snack-game')).toHaveAttribute('data-room','kitchen');
  await inspect(page,'arlo');await expect(page.locator('#count')).toHaveText('4');
  // Reinspection cannot duplicate a clue or repeat the joke.
  await inspect(page,'arlo');await phase(page,'explore');await expect(page.locator('#count')).toHaveText('4');
  await page.locator('#bag').focus();await page.locator('#bag').press('Enter');await expect(page.locator('.slot-number')).toHaveText(['1','2','3','4']);await expect(page.locator('#play')).not.toHaveClass(/solved/);await page.locator('#play').click();
  await expect(page.locator('#feedback')).toContainText('keep rearranging');
  await page.locator('#picture-hint').click();await expect(page.locator('#feedback')).toContainText('position 1');
  // Dropping outside a numbered space cancels cleanly and keeps the board order.
  const beforeDrop=await page.locator('.card').evaluateAll(es=>es.map(e=>e.dataset.card));
  const trial=await page.locator('.card').first().boundingBox(),heading=await page.locator('#inventory-title').boundingBox();
  await page.mouse.move(trial.x+trial.width/2,trial.y+trial.height/2);await page.mouse.down();await page.mouse.move(heading.x+heading.width/2,heading.y+heading.height/2,{steps:5});await page.mouse.up();
  expect(await page.locator('.card').evaluateAll(es=>es.map(e=>e.dataset.card))).toEqual(beforeDrop);await expect(page.locator('.card.dragging')).toHaveCount(0);
  // Mouse drag and keyboard ordering both affect the actual card order.
  const card=page.locator('[data-card="fork"]'),dest=page.locator('.event-slot[data-slot="0"]');await card.hover();
  const a=await card.boundingBox(),b=await dest.boundingBox();
  await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});await expect(page.locator('.event-slot.drop-target')).toHaveCount(1);await page.mouse.up();
  await expect(page.locator('.card').first()).toHaveAttribute('data-card','fork');
  const ids=['fork','max','arlo','tippie'];
  for(let i=0;i<4;i++){
   const all=await page.locator('.card').evaluateAll(es=>es.map(e=>e.dataset.card));const from=all.indexOf(ids[i]);
   await page.locator('[data-card="'+ids[i]+'"]').focus();await page.keyboard.press('Space');
   for(let j=from;j>i;j--)await page.keyboard.press('ArrowLeft');await page.keyboard.press('Space');
  }
  await expect(page.locator('#play')).toHaveClass(/solved/);await expect(page.locator('#board-status')).toHaveText('The pictures are in order. Ready to play!');
  await page.screenshot({path:'/private/tmp/snack-detective-board-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
  await page.locator('#play').click();await phase(page,'replay');await expect(page.locator('#snack-game')).toHaveAttribute('data-music','circus');
  if(!narrow){
   const frame=()=>page.locator('#scene').evaluate(c=>{const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let hash=2166136261;for(let i=0;i<bytes.length;i+=16)hash=Math.imul(hash^bytes[i],16777619);return hash>>>0;});
   await page.waitForTimeout(500);await page.evaluate(()=>window.dispatchEvent(new Event('blur')));const paused=await frame();await expect(page.locator('#snack-game')).toHaveAttribute('data-music','silent');const pausedTones=await page.evaluate(()=>window.musicStarts);await page.waitForTimeout(500);expect(await frame()).toBe(paused);expect(await page.evaluate(()=>window.musicStarts)).toBe(pausedTones);
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await expect.poll(frame,{timeout:2000}).not.toBe(paused);
  }
  await expect(page.locator('#speech')).toBeHidden();await expect(page.locator('#cartoon-line')).toBeVisible();await expect(page.locator('#cartoon-line')).toContainText('Food coma…');
  await page.screenshot({path:'/private/tmp/snack-cartoon-jose-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
  await expect(page.locator('#cartoon-line')).toBeHidden();await expect(page.locator('#snack-game')).toHaveAttribute('data-cartoon-moment','tippie-runs',{timeout:30000});
  await expect(page.locator('#speech')).toBeHidden();await page.screenshot({path:'/private/tmp/snack-cartoon-tippie-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
  await phase(page,'dialogue');await expect(page.locator('#snack-game')).toHaveAttribute('data-music','calm');await expect(page.locator('#cartoon-line')).toBeHidden();expect(await page.evaluate(()=>window.cartoonPurr?.paused)).toBe(true);
  await page.waitForFunction(()=>window.plateStarts===2);
  const endingLines=['Mystery solved. One midnight snack, three furry accomplices… and one very suspicious boyfriend.','In my defense, I was going to quit cold turkey.','Tomorrow, we’re putting a lock on the leftovers.'];
  for(const [i,text]of endingLines.entries()){
   await expect(page.locator('#line')).toHaveText(text);await page.waitForTimeout(220);await expect(page.locator('#line')).toHaveAttribute('aria-label',text);
   if(i===0)await page.screenshot({path:'/private/tmp/snack-ending-conversation-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
   await expect(page.locator('#the-end')).toBeHidden();await page.locator('#speech').click();
  }
  if(!narrow)await phase(page,'snuggle');await phase(page,'endingready');await expect(page.locator('#speech')).toBeHidden();await expect(page.locator('#the-end')).toBeHidden();
  await page.waitForTimeout(250);await phase(page,'endingready');await page.screenshot({path:'/private/tmp/snack-ending-snuggle-'+(narrow?'phone':'desktop')+'.png',fullPage:true});
  await page.getByRole('button',{name:'Show The End',exact:true}).click();await phase(page,'end');await expect(page.locator('#snack-game')).toHaveAttribute('data-music','circus');await expect(page.locator('#the-end')).toBeVisible();
  await expect(page.locator('#episode-three')).toHaveText('Episode 3 coming soon');await expect(page.locator('#snack-game')).toHaveAttribute('data-episode-three-ready','true');
  await expect(page.locator('#snack-game')).toHaveAttribute('data-snack-search','true');
  await page.screenshot({path:'/private/tmp/snack-ending-finale-'+(narrow?'phone':'desktop')+'.png',fullPage:true});expect(errors).toEqual([]);expect(remote).toEqual([]);
  await page.getByRole('button',{name:'Choose Episode',exact:true}).click();await expect(page.getByRole('heading',{name:'Choose a Mystery'})).toBeVisible();
  // The other episode starts through the same menu and can return safely.
  await page.getByRole('button',{name:/Episode 1/}).click();await expect(page.locator('#game')).toBeVisible();await expect(page.locator('#detail [data-episode-menu]')).toHaveCount(0);await expect(page.locator('#inventory [data-episode-menu]')).toHaveCount(0);
  await page.locator('.toolbar [data-episode-menu]').click();await page.locator('[data-stay]').click();await expect(page.locator('#game')).toBeVisible();
  await page.locator('.toolbar [data-episode-menu]').click();await page.locator('[data-return]').click();await expect(page.getByRole('heading',{name:'Choose a Mystery'})).toBeVisible();
 });
}
