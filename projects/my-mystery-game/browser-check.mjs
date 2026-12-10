import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const browser=await chromium.launch();
const url=new URL('./index.html',import.meta.url).href;
try{
 for(const narrow of process.argv.includes('--opening-only')?[]:[false,true]){
 const context=await browser.newContext({viewport:narrow?{width:390,height:844}:{width:1280,height:1000},reducedMotion:narrow?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[],remote=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
 let jokesSeen=0;
 async function finishJoke(){
  await page.waitForFunction(()=>document.querySelector('#game').dataset.moving!=='true');
  await page.waitForTimeout(15);
  if(await page.getByRole('button',{name:'Continue',exact:true}).isVisible()){await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#game').dataset.moving!=='true')}

  if(!(await page.getByRole('button',{name:'Continue joke',exact:true}).isVisible()))return;
  jokesSeen++;
  assert.equal(await page.locator('#line').getAttribute('aria-label'),'Hey, Desiree!');
  assert.equal(await page.locator('#bag').isDisabled(),true);
  assert.equal(await page.locator('#hint').isDisabled(),true);
  assert.equal(await page.locator('#hotspots button').count(),0);
  assert.equal(await page.locator('#actions button').count(),1);
  for(const speaker of ['Jose','Desiree','Jose']){
   await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await page.locator('.conversation').click();
   assert.equal(await page.locator('#speaker').textContent(),speaker);
  }
  await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await page.locator('.conversation').click();
  assert.equal(await page.locator('#bag').isDisabled(),false);
  assert.ok(await page.locator('#hotspots button').count()>0);
 }
 await page.goto(url);assert.equal(await page.locator('#startscreen').isVisible(),true);assert.equal(await page.locator('#game').isVisible(),false);await page.getByRole('button',{name:'Click to start',exact:true}).click();assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Sound: on',exact:true}).click();assert.equal(await page.locator('#soundcaption').isVisible(),false);assert.ok((await page.locator('#soundcaption').innerText()).includes('CLINK CLINK'));
 assert.equal(await page.locator('#speaker').isVisible(),false,'Opening description has no character name');
 const fullLine=await page.locator('#line').getAttribute('aria-label');
 if(narrow)assert.equal(await page.locator('#line').innerText(),fullLine);
 else{assert.ok((await page.locator('#line').innerText()).length<fullLine.length);await page.waitForTimeout(120);assert.ok((await page.locator('#line').innerText()).length>1);await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await finishJoke();assert.equal(await page.locator('#line').innerText(),fullLine)}
 const overlay=await page.locator('.conversation').boundingBox(),scene=await page.locator('.scene').boundingBox();
 assert.ok(overlay.y>=scene.y && overlay.y+overlay.height<=scene.y+scene.height,'Dialogue must be inside the scene');
 const desireeColor=await page.locator('#line').evaluate(el=>getComputedStyle(el).color);
 await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await page.locator('.conversation').click();await finishJoke();assert.equal(await page.locator('#room').innerText(),'The master bedroom');await page.waitForTimeout(250);assert.equal(await page.locator('#room').innerText(),'The master bedroom','Getting up must not enter another room');assert.equal(await page.getByRole('button',{name:'Walk to bathroom',exact:true}).getAttribute('data-side'),'up');await page.getByRole('button',{name:'Walk to bathroom',exact:true}).click();if(!narrow)assert.equal(await page.locator('#room').innerText(),'The master bedroom','Exit click must walk before changing rooms');await finishJoke();assert.equal(await page.locator('#room').innerText(),'The bathroom');assert.equal(await page.locator('#soundcaption').isVisible(),false);
 const unhinted=page.getByRole('button',{name:'Pick up the ornament',exact:true});await unhinted.hover();assert.equal(await unhinted.evaluate(e=>getComputedStyle(e).outlineStyle),'none');assert.equal(await unhinted.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 await page.getByRole('button',{name:'Ask for a hint',exact:true}).click();await finishJoke();assert.equal(await page.locator('.hotspot.hinted').count(),1);assert.equal(await page.locator('.hotspot.hinted').evaluate(e=>getComputedStyle(e).outlineStyle),'dashed');
 await page.getByRole('button',{name:'Pick up Max',exact:true}).focus();await page.keyboard.press('Shift+F10');assert.ok((await page.locator('#line').getAttribute('aria-label')).includes('smaller, wilder'));
 const floorBounds=await page.locator('#scene').boundingBox();await page.mouse.click(floorBounds.x+floorBounds.width*.22,floorBounds.y+floorBounds.height*.95);await page.waitForTimeout(narrow?20:600);
 await page.mouse.click(floorBounds.x+floorBounds.width*.16,floorBounds.y+floorBounds.height*.54,{button:'right'});assert.ok((await page.locator('#line').getAttribute('aria-label')).includes('sink'));
 await page.getByRole('button',{name:'Follow the glitter',exact:true}).click();await finishJoke();assert.equal(await page.locator('.room-exit.hinted').count(),0,'Following glitter must not highlight exits');
 await page.getByRole('button',{name:'Pick up the ornament',exact:true}).click({button:'right'});assert.equal(await page.locator('#count').innerText(),'0 / 4 pictures');assert.ok((await page.locator('#line').getAttribute('aria-label')).includes('St. Nicholas'));assert.equal(await page.locator('#detail').isVisible(),false);await finishJoke();assert.equal(await page.locator('#speaker').isVisible(),false,'Right-click descriptions have no speaker');
  await page.evaluate(()=>{window.meowPlays=0;window.purrPlays=0;window.laughPlays=0;window.whimperPlays=0;document.querySelector('#tippiewhimper').addEventListener('playing',()=>window.whimperPlays++);document.querySelector('#arlopurr').addEventListener('playing',()=>window.purrPlays++);document.querySelector('#joselaugh').addEventListener('playing',()=>window.laughPlays++);document.querySelector('#maxmeow').addEventListener('playing',()=>window.meowPlays++)});
 await page.getByRole('button',{name:'Sound: off',exact:true}).click();
 await page.getByRole('button',{name:'Pick up the ornament',exact:true}).click();await finishJoke();assert.equal(await page.locator('#count').innerText(),'1 / 4 pictures');await page.getByRole('button',{name:'Back to exploring',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Clues',exact:false}).first().click();await finishJoke();assert.equal(await page.locator('#check').isDisabled(),true);await page.getByRole('button',{name:'Keep exploring',exact:true}).click();await finishJoke();
 const paws=page.getByRole('button',{name:'Pick up Max',exact:true});await paws.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#petline').getAttribute('aria-label'),'Max: “Mrrr—MEOW!”');await page.waitForFunction(()=>window.meowPlays>0);await page.getByRole('button',{name:'Close inspection',exact:true}).focus();await page.getByRole('button',{name:'Back to exploring',exact:true}).click();await finishJoke();assert.ok(jokesSeen>0,'An automatic joke should have played during clue hunting');await page.waitForFunction(()=>window.laughPlays>0);
 const beforeRevisit=jokesSeen;
 await page.getByRole('button',{name:'Walk to bedroom',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await finishJoke();
 assert.equal(jokesSeen,beforeRevisit,'Returning to the bathroom must not trigger another joke');
 await page.getByRole('button',{name:'Pet Arlo',exact:true}).click();await finishJoke();assert.equal(await page.locator('#line').getAttribute('aria-label'),'“Prrrr…”');assert.equal(await page.locator('#speaker').isVisible(),true);assert.ok((await page.locator('#observation').innerText()).includes('Not a speck'));assert.notEqual(await page.locator('#line').evaluate(el=>getComputedStyle(el).color),desireeColor,'Arlo and Desiree have different dialogue colours');await page.waitForFunction(()=>window.purrPlays>0);await page.getByRole('button',{name:'Sound: on',exact:true}).click();assert.equal(await page.locator('#arlopurr').evaluate(el=>el.paused),true);assert.equal(await page.locator('#joselaugh').evaluate(el=>el.paused),true);
 assert.equal(await page.getByRole('button',{name:'Walk to kitchen',exact:true}).getAttribute('data-side'),'right');assert.equal(await page.getByRole('button',{name:'Walk to bedroom',exact:true}).getAttribute('data-side'),'left');
 await page.getByRole('button',{name:'Walk to kitchen',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Walk to living room',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Pet Arlo',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Pick up the tree gown',exact:true}).click({button:'right'});await finishJoke();await page.getByRole('button',{name:'Back to exploring',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Walk to kitchen',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Walk to bedroom',exact:true}).click();await finishJoke();
 assert.equal(await page.locator('#joke').isVisible(),false,'Bedroom entry clears automatic joke');
 // Returning from the bathroom places Desiree at the doorway, not at the side.
 const entryPixel=await page.locator('#scene').evaluate(canvas=>Array.from(canvas.getContext('2d').getImageData(120,170,1,1).data));
 assert.deepEqual(entryPixel,[71,123,159,255],'Desiree must stand just inside the open bedroom doorway');
 // Desiree has left bed: her pillow/headboard area must be empty on return.
 const bedroomPixel=await page.locator('#scene').evaluate(canvas=>Array.from(canvas.getContext('2d').getImageData(225,90,1,1).data));
 assert.deepEqual(bedroomPixel,[159,139,112,255], 'Desiree must not also be drawn in bed after getting up');
 await page.getByRole('button',{name:'Sound: off',exact:true}).click();await page.getByRole('button',{name:'Inspect Tippie’s face',exact:true}).click({button:'right'});await finishJoke();assert.equal(await page.locator('#petline').getAttribute('aria-label'),'Tippie: “Whiiiine…”');await page.waitForFunction(()=>window.whimperPlays>0);await page.getByRole('button',{name:'Back to exploring',exact:true}).click();await finishJoke();assert.equal(await page.locator('#count').innerText(),'4 / 4 pictures');assert.equal(await page.locator('#tippiewhimper').evaluate(el=>el.paused),true);await page.getByRole('button',{name:'Sound: on',exact:true}).click();
 assert.equal(await page.locator('#joke').isVisible(),false,'Inspecting Tippie must not trigger an automatic bedroom joke');
 const laughsBeforeTalk=await page.evaluate(()=>window.laughPlays);await page.getByRole('button',{name:'Sound: off',exact:true}).click();
 await page.getByRole('button',{name:'Talk to Jose',exact:true}).click();await finishJoke();assert.ok(jokesSeen>0);assert.equal(await page.locator('#joke').isVisible(),false);await page.waitForFunction(before=>window.laughPlays>before,laughsBeforeTalk);await page.getByRole('button',{name:'Sound: on',exact:true}).click();
 await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await finishJoke();if(!narrow)await page.screenshot({path:fileURLToPath(new URL('./versions/first-playable-bedroom.png',import.meta.url)),fullPage:true});
 await page.getByRole('button',{name:'Arrange event pictures',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Play the scene',exact:true}).click();await finishJoke();assert.equal(await page.locator('#puzzlefeedback').getAttribute('aria-label'),"hmm... I don't think that is right.");
 await page.getByRole('button',{name:'? Picture hint',exact:true}).click();await finishJoke();assert.ok((await page.locator('#puzzlefeedback').getAttribute('aria-label')).includes('position 1'));
 await page.getByRole('button',{name:'Select Max bats the ornament',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Select Max escapes with the ornament',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Select The ornament lands on Tippie',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Select Max escapes with the ornament',exact:true}).click();await finishJoke();
 await page.getByRole('button',{name:'Play the scene',exact:true}).click();await finishJoke();for(let i=0;i<3;i++){await page.getByRole('button',{name:'Pet Arlo',exact:true}).click();const frame=await page.locator('#room').innerText();assert.ok(frame.includes(String(i+1)));await page.getByRole('button',{name:'Next moment',exact:true}).click();await finishJoke();}await page.getByRole('button',{name:'See the ending',exact:true}).click();await finishJoke();assert.ok((await page.locator('#line').getAttribute('aria-label')).includes('cat-astrophe'));assert.ok((await page.locator('#joke').getAttribute('aria-label')).includes('loves'));
 await page.getByRole('button',{name:'Play again',exact:true}).click();await finishJoke();await page.getByRole('button',{name:'Start again',exact:true}).click();await finishJoke();assert.equal(await page.locator('#count').innerText(),'0 / 4 pictures');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Sound: on',exact:true}).click();
 await page.getByRole('button',{name:'Sound: off',exact:true}).click();await finishJoke();await page.waitForFunction(()=>document.querySelector('#sound').textContent==='Sound: on');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.getByRole('button',{name:'Sound: on',exact:true}).click();await finishJoke();
 await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await page.locator('.conversation').click();await finishJoke();await page.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await finishJoke();await page.locator('#reveal').focus();await page.locator('#reveal').press('Enter');await finishJoke();if(!narrow)await page.screenshot({path:fileURLToPath(new URL('./versions/first-playable-bathroom.png',import.meta.url)),fullPage:true});else await page.screenshot({path:fileURLToPath(new URL('./versions/first-playable-narrow.png',import.meta.url)),fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log(`${narrow?'Phone width / reduced motion':'Desktop'}: complete playthrough, clue gate, hints, wrong order, replay, reset, keyboard inspection, audio toggle, no console errors, no network — passed`);await context.close();
 }
 const intro=await browser.newPage({reducedMotion:'no-preference'});await intro.goto(url);await intro.getByRole('button',{name:'Click to start',exact:true}).click();await intro.locator('.conversation').click();await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');
 await intro.evaluate(()=>{window.introLaughs=0;document.querySelector('#joselaugh').addEventListener('playing',()=>window.introLaughs++)});
 await intro.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await intro.waitForFunction(()=>document.querySelector('#room').textContent==='The bathroom');
 assert.equal(await intro.locator('#speaker').textContent(),'Desiree');assert.ok((await intro.locator('#line').getAttribute('aria-label')).includes('You little rat'));assert.equal(await intro.locator('#detail').isVisible(),false);assert.equal(await intro.locator('#count').innerText(),'0 / 4 pictures');
 const mouthFrame=()=>intro.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(49,142,16,10).data).join(','));const mouthStart=await mouthFrame();await intro.waitForTimeout(140);assert.notEqual(await mouthFrame(),mouthStart,'Desiree moves her mouth while yelling');
 const catFrame=()=>intro.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(276,214,60,35).data).join(','));const first=await catFrame();await intro.waitForTimeout(200);assert.notEqual(await catFrame(),first,'Max must visibly bat the ornament');
 assert.equal(await intro.evaluate(()=>window.introLaughs),0);await intro.locator('#reveal').focus();await intro.locator('#reveal').press('Enter');await intro.getByRole('button',{name:'Continue',exact:true}).click();assert.equal(await intro.locator('#game').getAttribute('data-moving'),'true');await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');await intro.waitForFunction(()=>window.introLaughs===1);assert.equal(await intro.locator('#speakerportrait').isVisible(),true);assert.equal(await intro.locator('#speakerportrait').getAttribute('aria-label'),'Jose is laughing in the bedroom');const laughFrame=()=>intro.locator('#speakerportrait').evaluate(c=>c.toDataURL());const laughStart=await laughFrame();await intro.waitForTimeout(140);assert.notEqual(await laughFrame(),laughStart,'Jose visibly laughs after the bathroom reaction');await intro.screenshot({path:'/private/tmp/mystery-laugh.png'});const afterReaction=await catFrame();await intro.waitForTimeout(200);assert.notEqual(await catFrame(),afterReaction,'Max must keep playing during normal exploration');
 await intro.getByRole('button',{name:'Pick up the ornament',exact:true}).click();assert.equal(await intro.locator('#detail').isVisible(),true);assert.equal(await intro.locator('#detailspeech').isVisible(),false);await intro.getByRole('button',{name:'Back to exploring',exact:true}).click();
 await intro.getByRole('button',{name:'Walk to bedroom',exact:true}).click();await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');assert.equal(await intro.getByRole('button',{name:'Inspect Tippie’s face',exact:true}).count(),1);await intro.getByRole('button',{name:'Get into bed',exact:true}).click();await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');assert.deepEqual(await intro.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(340,180,1,1).data)),[246,238,220,255],'Tippie stays on the bed while Desiree rests');assert.ok((await intro.locator('#line').getAttribute('aria-label')).includes('back toward Jose'));await intro.getByRole('button',{name:'Get out of bed',exact:true}).click();await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');
 await intro.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await intro.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');assert.equal(await intro.getByRole('button',{name:'Continue',exact:true}).count(),0);await intro.close();console.log('Animated Max, entrance yell → Tippie run → Jose laugh, click-only close-up, and no repeat entrance — passed');
 for(const motion of ['no-preference','reduce']){
 const bedPage=await browser.newPage({reducedMotion:motion});await bedPage.goto(url);await bedPage.getByRole('button',{name:'Click to start',exact:true}).click();
 for(let repeat=0;repeat<2;repeat++){
  await bedPage.getByRole('button',{name:'Get out of bed',exact:true}).filter({hasNot:bedPage.locator('svg')}).first().click();await bedPage.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');
  assert.equal(await bedPage.locator('#room').innerText(),'The master bedroom');await bedPage.getByRole('button',{name:'Get into bed',exact:true}).click();await bedPage.waitForFunction(()=>document.querySelector('#game').dataset.moving==='false');
  assert.ok((await bedPage.locator('#line').getAttribute('aria-label')).includes('back under the covers'));assert.deepEqual(await bedPage.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(333,80,1,1).data)),[81,72,66,255],'Jose must be lying down too');if(motion==='no-preference'){const arm=()=>bedPage.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(250,145,82,20).data).join(','));const before=await arm();await bedPage.waitForTimeout(400);assert.notEqual(await arm(),before,'Jose gently rubs Desiree’s back');}assert.deepEqual(await bedPage.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(225,90,1,1).data)),[159,139,112,255],'Desiree must lie down rather than remain upright');assert.equal(await bedPage.locator('#count').innerText(),'0 / 4 pictures');
 }
 await bedPage.close();
 }console.log('Clicking the bed repeatedly gets Desiree in and out, including reduced motion — passed');
 const wake=await browser.newPage({reducedMotion:'no-preference'});await wake.goto(url);await wake.getByRole('button',{name:'Sound: on',exact:true}).click();await wake.getByRole('button',{name:'Click to start',exact:true}).click();
 const wakeHead=()=>wake.locator('#scene').evaluate(c=>Array.from(c.getContext('2d').getImageData(225,90,1,1).data));assert.deepEqual(await wakeHead(),[159,139,112,255]);await wake.getByRole('button',{name:'Sound: off',exact:true}).click();await wake.waitForFunction(()=>!document.querySelector('#soundcaption').hidden);await wake.waitForTimeout(1000);assert.notDeepEqual(await wakeHead(),[159,139,112,255]);await wake.close();console.log('Desiree starts lying down and sits up when actual clinks play — passed');
 const opening=await browser.newPage();
 await opening.goto(url);
 await opening.evaluate(()=>{window.clinkPlays=0;document.querySelector('#openingclink').addEventListener('playing',()=>window.clinkPlays++)});
 assert.equal(await opening.locator('#sound').getAttribute('aria-pressed'),'true');
 await opening.getByRole('button',{name:'Click to start',exact:true}).focus();await opening.keyboard.press('Enter');
 await opening.waitForFunction(()=>window.clinkPlays===1);
 assert.equal(await opening.locator('#soundcaption').isVisible(),true);
 await opening.waitForFunction(()=>document.querySelector('#openingclink').ended);
 assert.equal(await opening.locator('#soundcaption').isVisible(),false);
 await opening.waitForFunction(()=>window.clinkPlays===2);
 assert.equal(await opening.locator('#soundcaption').isVisible(),true);
 await opening.getByRole('button',{name:'Get out of bed',exact:true}).click();
 await opening.waitForFunction(()=>document.querySelector('#game').dataset.moving!=='true');await opening.getByRole('button',{name:'Walk to bathroom',exact:true}).click();await opening.waitForFunction(()=>document.querySelector('#room').textContent==='The bathroom');
 assert.equal(await opening.locator('#openingclink').evaluate(el=>el.paused),true);
 assert.equal(await opening.locator('#soundcaption').isVisible(),false);
 const clinksAtBathroom=await opening.evaluate(()=>window.clinkPlays);
 await opening.waitForTimeout(3100);
 assert.equal(await opening.evaluate(()=>window.clinkPlays),clinksAtBathroom,'Bathroom entry cancels all future clinks');
 console.log('Opening clink pairs repeat with synchronized captions and stop at bathroom entry — passed');
 await opening.close();
}finally{await browser.close()}
