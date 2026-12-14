import {test,expect} from '@playwright/test';

// The same save controls now live in My houses instead of below the table.
async function openHouseControls(page) {
 if (!await page.locator('#saved-houses').isVisible()) await page.locator('#my-houses').click();
}
const pieceTile = (page, id) => page.locator(`#panel [data-piece="${id}"]`);
test.setTimeout(120000);
for(const mobile of [false,true])test(`gingerbread decorating and exploring ${mobile?'phone':'desktop'}`,async({browser})=>{
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1280,height:900}});const page=await context.newPage();const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();await expect(page.locator('#welcome')).not.toBeVisible();await expect(page.locator('#first-action')).toHaveText('Put a gumdrop over the door.');await expect(page.locator('[data-tool="gumdrop"]')).toHaveAttribute('aria-pressed','true');
 const editor=page.locator('#editor');await editor.scrollIntoViewIfNeeded();const box=await editor.boundingBox();const x=box.x+box.width*.4,y=box.y+box.height*.6;
 await page.getByRole('button',{name:'● Gumdrop',exact:true}).click();await editor.scrollIntoViewIfNeeded();const gumBox=await editor.boundingBox();const gx=gumBox.x+gumBox.width*.4,gy=gumBox.y+gumBox.height*.6;if(mobile)await page.touchscreen.tap(gx,gy);else await page.mouse.click(gx,gy);await expect(page.locator('#status')).toContainText('1 decoration here');await expect(editor.locator('[data-sparkles="gumdrop"]')).toHaveCount(1);await expect(page.locator('#first-action')).toBeHidden();
 await pieceTile(page, 'back').click();await expect(page.locator('#status')).toContainText('0 decorations here');await editor.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');await expect(page.locator('#status')).toContainText('1 decoration here');await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(page.locator('#status')).toContainText('0 decorations here · 1 on your house');
 await pieceTile(page, 'front').click();await page.getByRole('button',{name:'〰 Icing',exact:true}).click();await editor.scrollIntoViewIfNeeded();const b=await editor.boundingBox();await page.mouse.move(b.x+b.width*.3,b.y+b.height*.65);await page.mouse.down();await page.mouse.move(b.x+b.width*.65,b.y+b.height*.7,{steps:12});await page.mouse.up();await expect(page.locator('#status')).toContainText('2 decorations here');
 if (mobile) await page.locator('#explore').click();
 await page.getByRole('button',{name:'Lift roof',exact:true}).click();await expect(page.locator('#view-status')).toContainText('roof lifted');await page.getByRole('button',{name:'Step inside',exact:true}).click();await expect(page.locator('#view-status')).toContainText('bed, bedside table, and lamp');await page.getByRole('button',{name:'Step forward',exact:true}).click();await expect(page.locator('#view-status')).toContainText('Stepped forward');await page.locator('#scene').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowUp');await page.getByRole('button',{name:'Outside',exact:true}).click();await page.getByRole('button',{name:'Zoom in',exact:true}).click();
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(page.locator('#status')).toContainText('0 on your house');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);expect(external).toEqual([]);await page.screenshot({path:`test-results/gingerbread-${mobile?'phone':'desktop'}.png`,fullPage:true});await context.close();
});

for(const touch of [false,true])test(`icing draws while dragging and resumes over panel edges ${touch?'touch':'mouse'}`,async({browser})=>{
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:900},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');
 await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:'〰 Icing',exact:true}).click();
 const editor=page.locator('#editor');await editor.scrollIntoViewIfNeeded();
 const points=await editor.evaluate(el=>[[-10,200],[80,200],[140,230],[410,200],[350,220],[320,260]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};}));
 const cdp=touch?await context.newCDPSession(page):null;
 async function move(i,type='move'){
  const p=points[i];
  if(touch)await cdp.send('Input.dispatchTouchEvent',{type:type==='start'?'touchStart':type==='end'?'touchEnd':'touchMove',touchPoints:type==='end'?[]:[{...p,id:1}]});
  else{await page.mouse.move(p.x,p.y);if(type==='start')await page.mouse.down();if(type==='end')await page.mouse.up();}
 }
 const before=touch?null:await page.locator('#scene canvas').screenshot();
 await move(0,'start');await move(1);await move(2);
 await expect(editor.locator('polyline')).toHaveCount(1);
 await expect.poll(async()=>(await editor.locator('polyline').getAttribute('points')).split(' ').length).toBeGreaterThan(1);
 if(!touch){const during=await page.locator('#scene canvas').screenshot();expect(during.equals(before)).toBe(false);}
 await move(3);await move(4);await move(5);await move(5,'end');
 await expect(editor.locator('polyline')).toHaveCount(2);
 await expect(page.locator('#status')).toContainText('2 decorations here');
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(editor.locator('polyline')).toHaveCount(1);
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(editor.locator('polyline')).toHaveCount(0);
 expect(errors).toEqual([]);await context.close();
});

for(const touch of [false,true])test(`extra candy stamps match the house ${touch?'phone':'desktop'}`,async({browser})=>{
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:1000},hasTouch:touch,isMobile:touch});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 const editor=page.locator('#editor');
 const candies=[['lollipop','Lollipop'],['candy-corn','Candy corn'],['candy-cane','Candy cane'],['snowflake','Sugar snowflake'],['poop','Poop emoji'],['gingerbread-person','Gingerbread man'],['chocolate','Chocolate Kiss'],['chocolate-bar','Chocolate bar'],['star','Sugar star'],['frosting-window','Frosting window'],['arched-window','Arched frosting window']];
 for(let i=0;i<candies.length;i++){
  const [id,label]=candies[i];await page.getByRole('button',{name:new RegExp(label+'$')}).click();await editor.scrollIntoViewIfNeeded();
  const pt=await editor.evaluate((el,i)=>{const p=new DOMPoint(55+(i%4)*95,165+Math.floor(i/4)*75).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};},i);
  if(touch)await page.touchscreen.tap(pt.x,pt.y);else await page.mouse.click(pt.x,pt.y);
  await expect(editor.locator(`[data-candy="${id}"]`)).toHaveCount(1);
 }
 await page.getByRole('button',{name:/Sugar star$/}).click();
 await editor.focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Space');
 await expect(editor.locator('[data-candy="star"]')).toHaveCount(2);
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(editor.locator('[data-candy="star"]')).toHaveCount(1);
 await pieceTile(page, 'roof-right').click();await editor.focus();await page.keyboard.press('Space');
 if (touch) await page.locator('#explore').click();
 await page.getByRole('button',{name:'Lift roof',exact:true}).click();await page.getByRole('button',{name:'Put roof back',exact:true}).click();
 await pieceTile(page, 'front').click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`test-results/gingerbread-candy-${touch?'phone':'desktop'}.png`,fullPage:true});
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(editor.locator('[data-candy]')).toHaveCount(0);
 expect(errors).toEqual([]);await context.close();
});

const stampSizeGroups=[
 [['gumdrop',/Gumdrop$/],['mint',/Peppermint$/],['lollipop',/Lollipop$/],['candy-corn',/Candy corn$/],['candy-cane',/Candy cane$/],['snowflake',/Sugar snowflake$/]],
 [['poop',/Poop emoji$/],['gingerbread-person',/Gingerbread man$/],['chocolate',/Chocolate Kiss$/],['chocolate-bar',/Chocolate bar$/],['star',/Sugar star$/],['frosting-window',/^⊞ Frosting window$/],['arched-window',/Arched frosting window$/]]
];
async function checkStampSizes(browser,touch,group,label){
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:1000},hasTouch:touch,isMobile:touch});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 for(const [id,pattern]of group){
  await page.getByRole('button',{name:pattern}).click();const slider=page.getByLabel('Decoration size');
  await slider.focus();await page.keyboard.press('Home');await expect(page.locator('#decoration-size-value')).toHaveText('50%');
  const editor=page.locator('#editor');await editor.focus();await page.keyboard.press('Space');
  const stamps=editor.locator(`[data-candy="${id}"]`);const small=(await stamps.first().boundingBox()).width;
  if(touch){await slider.scrollIntoViewIfNeeded();const b=await slider.boundingBox();await page.touchscreen.tap(b.x+b.width-4,b.y+b.height/2);}else{await slider.focus();await page.keyboard.press('End');}
  await expect(page.locator('#decoration-size-value')).toHaveText('200%');await editor.scrollIntoViewIfNeeded();
  const pt=await editor.evaluate(el=>{const p=new DOMPoint(280,180).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};});
  if(touch)await page.touchscreen.tap(pt.x,pt.y);else await page.mouse.click(pt.x,pt.y);
  await expect(stamps).toHaveCount(2);expect((await stamps.last().boundingBox()).width/small).toBeCloseTo(4,1);
  expect((await stamps.first().boundingBox()).width).toBeCloseTo(small,1);
  await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(stamps).toHaveCount(1);
  await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(stamps).toHaveCount(0);
 }
 expect(errors).toEqual([]);await context.close();
}
for(const touch of [false,true])for(let i=0;i<stampSizeGroups.length;i++)test(`decoration stamp sizes stay independent ${i+1} ${touch?'phone':'desktop'}`,async({browser})=>checkStampSizes(browser,touch,stampSizeGroups[i],i));

test('icing size stays independent',async({page})=>{
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:'〰 Icing',exact:true}).click();
 const slider=page.getByLabel('Decoration size'),editor=page.locator('#editor');
 await slider.focus();await page.keyboard.press('Home');await editor.focus();await page.keyboard.press('Space');
 await slider.focus();await page.keyboard.press('End');await editor.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');
 const lines=editor.locator('polyline');await expect(lines).toHaveCount(2);
 expect(Number(await lines.last().getAttribute('stroke-width'))/Number(await lines.first().getAttribute('stroke-width'))).toBe(4);
 await expect(page.locator('#decoration-sizing')).toBeVisible();
});

// WebGL output after an undo can differ from the first paint by one colour level
// on a few edge pixels (rounding, not motion). Compare the pictures with a small
// tolerance so the test still fails on a real change (a missing or wrong stamp).
async function countChangedPixels(page, first, second) {
 return page.evaluate(async ([a, b]) => {
  const load = async base64 => {
   const img = new Image();
   img.src = 'data:image/png;base64,' + base64;
   await img.decode();
   const canvas = new OffscreenCanvas(img.width, img.height);
   const context = canvas.getContext('2d');
   context.drawImage(img, 0, 0);
   return context.getImageData(0, 0, img.width, img.height);
  };
  const p = await load(a), q = await load(b);
  let changed = 0;
  for (let i = 0; i < p.data.length; i += 4) {
   const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2]));
   if (d > 2) changed++;
  }
  return changed;
 }, [first.toString('base64'), second.toString('base64')]);
}

test('new small decorations paint above older thick candy and undo restores it',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:'❄ Snow',exact:true}).click();
 await page.getByRole('button',{name:/Gumdrop$/}).click();await page.getByRole('button',{name:'Berry',exact:true}).click();
 const slider=page.getByLabel('Decoration size'),editor=page.locator('#editor');
 await slider.focus();await page.keyboard.press('End');await page.locator('#editor').focus();await page.keyboard.press('Space');
 const before=await page.locator('#scene canvas').screenshot();
 await page.getByRole('button',{name:/Sugar star$/}).click();await slider.focus();await page.keyboard.press('Home');await editor.focus();await page.keyboard.press('Space');
 await expect(editor.locator('[data-candy]').last()).toHaveAttribute('data-candy','star');
 const after=await page.locator('#scene canvas').screenshot();expect(await countChangedPixels(page,before,after)).toBeGreaterThan(10);
 await page.screenshot({path:'test-results/gingerbread-layers.png',fullPage:true});
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
 expect(await countChangedPixels(page,before,await page.locator('#scene canvas').screenshot())).toBeLessThan(50);
 expect(errors).toEqual([]);
});

for(const touch of [false,true])test(`saved houses survive reload and keep previous versions ${touch?'phone':'desktop'}`,async({browser})=>{
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:1000},isMobile:touch,hasTouch:touch});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:/Gumdrop$/}).click();const slider=page.getByLabel('Decoration size');await slider.focus();await page.keyboard.press('End');await page.locator('#editor').focus();await page.keyboard.press('Space');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');await pieceTile(page, 'back').click();await page.getByRole('button',{name:/Arched frosting window$/}).click();await slider.focus();await page.keyboard.press('Home');await page.locator('#editor').focus();await page.keyboard.press('Space');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await openHouseControls(page);
 const originalName = await page.locator('#house-list [aria-current=true] strong').textContent();
 await page.getByRole('button', {name: 'Duplicate', exact: true}).click();
 const duplicateName = await page.locator('#house-list [aria-current=true] strong').textContent();
 expect(duplicateName).not.toBe(originalName);
 await expect(page.locator('#house-list .house-row').last()).toContainText(originalName);
 await page.locator('#close-houses').click();
 await expect(page.getByRole('textbox', {name: 'House name'})).toHaveValue(duplicateName);
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await page.reload();await expect(page.locator('#scene canvas')).toBeVisible();await expect(page.locator('#house-list .house-row')).toHaveCount(2);
 await pieceTile(page, 'back').click();await expect(page.locator('#editor [data-candy="arched-window"]')).toHaveCount(0);
 await openHouseControls(page);await page.locator('#house-list .house-row').last().click();
 await expect(page.locator('#saved-houses')).toBeHidden();
 await expect(page.locator('#house-list [aria-current=true]')).toContainText('Editing now');
 await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveAttribute('transform',/scale\(2\)/);
 await pieceTile(page, 'back').click();await expect(page.locator('#editor [data-candy="arched-window"]')).toHaveAttribute('transform',/scale\(0.5\)/);
 await openHouseControls(page);
 await page.getByRole('button', {name: 'Delete current house', exact: true}).click();
 await page.getByRole('button', {name: 'Delete house', exact: true}).click();
 await expect(page.locator('#welcome')).toBeVisible();
 await expect(page.locator('#back-to-house')).toBeHidden();
 await page.locator('#browse-saves').click();
 await expect(page.locator('#house-list .house-row')).toHaveCount(1);
 await page.locator('#house-list .house-row').click();
 await expect(page.locator('#welcome')).toBeHidden();
 await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(1);
 await expect(page.locator('#editor [data-candy="arched-window"]')).toHaveCount(0);
 await page.screenshot({path:`test-results/gingerbread-saves-${touch?'phone':'desktop'}.png`,fullPage:true});
 await page.reload();await expect(page.locator('#house-list .house-row')).toHaveCount(1);expect(errors).toEqual([]);await context.close();
});

test('blocked browser storage leaves decorating available',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();await expect(page.locator('#save-creation')).toBeDisabled();
 await expect(page.locator('#save-status')).toContainText('Could not read saved houses');await page.locator('#editor').focus();await page.keyboard.press('Space');await expect(page.locator('#status')).toContainText('1 decoration here');
});

for(const touch of [false,true])test(`gingerbread men keep their chosen palette colors ${touch?'phone':'desktop'}`,async({browser})=>{
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:1000},hasTouch:touch,isMobile:touch});const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:/Gingerbread man$/}).click();
 const palette=[['Vanilla','#fff3d5'],['Berry','#ce5262'],['Mint','#65a596'],['Honey','#edbd59'],['Cocoa','#684333']];
 for(let i=0;i<palette.length;i++){
  const [name,color]=palette[i];await page.getByRole('button',{name,exact:true}).click();const editor=page.locator('#editor');await editor.scrollIntoViewIfNeeded();
  const pt=await editor.evaluate((el,i)=>{const p=new DOMPoint(60+i*70,200).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};},i);
  if(touch)await page.touchscreen.tap(pt.x,pt.y);else await page.mouse.click(pt.x,pt.y);
  const body=editor.locator('[data-candy="gingerbread-person"]').nth(i).locator('polygon').first();await expect(body).toHaveAttribute('fill',color);
 }
 const bodies=page.locator('[data-candy="gingerbread-person"] > polygon:first-child');for(let i=0;i<palette.length;i++)await expect(bodies.nth(i)).toHaveAttribute('fill',palette[i][1]);
 await page.screenshot({path:`test-results/gingerbread-colors-${touch?'phone':'desktop'}.png`,fullPage:true});expect(errors).toEqual([]);await context.close();
});

test('saving from two tabs preserves both creations',async({context})=>{
 const first=await context.newPage(),second=await context.newPage();
 // Saving works before the 3D view loads, and both headless pages stay visible,
 // so the first tab's WebGL can delay the second's past five seconds under load.
 // The filled saved-house list shows the save controls are ready.
 for(const page of [first,second]){await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#save-creation')).toBeAttached();}
 await first.locator('#editor').press('Space');
 await expect(first.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await second.locator('#editor').press('Space');
 for (const page of [first, second]) await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await first.reload();await expect(first.locator('#house-list .house-row')).toHaveCount(2);
 await openHouseControls(first);await first.getByRole('button',{name:'Delete current house',exact:true}).click();await first.getByRole('button',{name:'Delete house',exact:true}).click();
 await second.reload();await expect(second.locator('#house-list .house-row')).toHaveCount(1);
});

test('remove mode targets one overlapping stamp and can undo a whole stroke removal', async ({page}) => {
 await page.goto('/projects/gingerbread-workshop/');
 const editor = page.locator('#editor');
 await editor.press('Space');
 await page.locator('[data-tool="star"]').click();
 await editor.press('Space');
 await page.getByRole('button', {name: 'Remove one'}).click();
 await expect(page.locator('#edit-help')).toContainText('Tap to remove');
 const top = editor.locator('[data-candy="star"]');
 await top.click();
 await expect(top).toHaveCount(0);
 await expect(editor.locator('[data-candy="gumdrop"]')).toHaveCount(1);
 await page.locator('#undo').click();
 await expect(top).toHaveCount(1);
 await editor.press('Escape');
 await expect(page.locator('#edit-help')).toContainText('Drag for icing');
 await page.locator('[data-tool="icing"]').click();
 await editor.press('ArrowRight');
 await editor.press('Space');
 const icing = editor.locator('[data-decoration-index] polyline');
 await expect(icing).toHaveCount(1);
 await page.getByRole('button', {name: 'Remove one'}).click();
 await editor.press('Enter');
 await expect(icing).toHaveCount(0);
 await page.locator('#undo').click();
 await expect(icing).toHaveCount(1);
});

test('a cleared piece comes back on undo',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:'❄ Snow',exact:true}).click();
 await page.getByRole('button',{name:/Gumdrop$/}).click();await page.locator('#editor').focus();await page.keyboard.press('Space');await expect(page.locator('#status')).toContainText('1 decoration here');
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(page.locator('#status')).toContainText('0 decorations here');
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(page.locator('#status')).toContainText('1 decoration here');await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(1);
 expect(errors).toEqual([]);
});

test('save feedback, mirroring and stamp options keep their layout positions', async ({page}) => {
 await page.goto('/projects/gingerbread-workshop/');
 const rect = selector => page.locator(selector).evaluate(el => {
   const {x, y, height} = el.getBoundingClientRect();
   return {x: x + scrollX, y: y + scrollY, height};
 });
 const title = await rect('h1');
 await page.locator('#editor').press('Space');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 expect(await rect('h1')).toEqual(title);
 const editorTop = (await rect('#editor')).y;
 await pieceTile(page, 'left').click();
 await expect(page.locator('#paired')).toBeVisible();
 expect((await rect('#editor')).y).toBe(editorTop);
 const suppliesHeight = (await rect('.supplies')).height;
 await page.locator('[data-tool="candy-cane"]').click();
 await expect(page.locator('#flip-cane')).toBeEnabled();
 expect((await rect('.supplies')).height).toBe(suppliesHeight);
 await page.locator('[data-tool="star"]').click();
 await expect(page.locator('#flip-cane')).toBeDisabled();
 await page.getByRole('slider', {name: 'Rotate decoration'}).fill('30');
 const ghost = await page.locator('#stamp-preview polygon').first().getAttribute('points');
 await page.locator('#editor').press('Space');
 await expect(page.locator('#editor [data-candy="star"] polygon').last()).toHaveAttribute('points', ghost);
});

test('rotating a candy cane previews the next stamp without changing a placed cane', async ({page}) => {
 await page.goto('/projects/gingerbread-workshop/');
 await page.getByRole('button', {name: '⌁ Candy cane', exact: true}).click();
 const editor = page.locator('#editor');
 const rotate = page.getByRole('slider', {name: 'Rotate decoration'});
 await expect(page.locator('[data-tool="candy-cane-flipped"]')).toHaveCount(0);
 const ghost = page.locator('#stamp-preview polygon').first();
 await editor.press('ArrowRight');
 const upright = await ghost.getAttribute('points');
 await rotate.fill('30');
 const turned = await ghost.getAttribute('points');
 expect(turned).not.toBe(upright);
 await editor.press('Space');
 const stamp = editor.locator('[data-candy="candy-cane"] polygon').first();
 await expect(stamp).toHaveAttribute('points', turned);
 await page.getByRole('button', {name: /Flip candy cane/}).click();
 await expect(ghost).not.toHaveAttribute('points', turned);
 await expect(stamp).toHaveAttribute('points', turned);
 const flipped = await ghost.getAttribute('points');
 await editor.press('Space');
 await expect(editor.locator('[data-candy="candy-cane-flipped"] polygon').first()).toHaveAttribute('points', flipped);
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await page.reload();
 await expect(stamp).toHaveAttribute('points', turned);
});

test('a full library can make room without discarding the new house', async ({page}) => {
 const key = 'kidzone.gingerbread-workshop.creations.v1';
 await page.addInitScript(key => {
   const design = Object.fromEntries(['front', 'back', 'left', 'right', 'roof-left', 'roof-right', 'floor'].map(panel => [panel, []]));
   const creations = Array.from({length: 20}, (_, i) => ({id: `old-${i}`, name: 'Old house', design}));
   localStorage.setItem(key, JSON.stringify({version: 1, creations}));
 }, key);
 await page.goto('/projects/gingerbread-workshop/');
 await page.locator('#editor').press('Space');
 await expect(page.locator('#manual-save-status')).toContainText('20 saved houses');
 await openHouseControls(page);
 await page.getByRole('button', {name: /Delete .*Earlier copy · old-0$/}).click();
 await page.locator('#cancel-delete').click();
 await expect(page.locator('#house-list .house-row')).toHaveCount(20);
 await page.getByRole('button', {name: /Delete .*Earlier copy · old-0$/}).click();
 await page.locator('#confirm-delete').click();
 await expect(page.locator('#house-list [aria-current=true]')).toContainText('Editing now');
 await expect(page.locator('#house-list .house-row')).toHaveCount(20);
 const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
 expect(saved.creations.some(entry => entry.id === 'old-0')).toBe(false);
 expect(saved.creations.find(entry => entry.id === saved.activeId).design.front).toHaveLength(1);
});

test('an incompatible library remains recoverable after an edit', async ({page}) => {
 const key = 'kidzone.gingerbread-workshop.creations.v1';
 const raw = JSON.stringify({version: 42, creations: [{id: 'keep me'}]});
 await page.addInitScript(({key, raw}) => localStorage.setItem(key, raw), {key, raw});
 await page.goto('/projects/gingerbread-workshop/');
 await expect(page.locator('#manual-save-status')).toContainText('Could not read saved houses');
 await page.locator('#editor').press('Space');
 await expect(page.locator('#status')).toContainText('1 decoration here');
 await openHouseControls(page);
 await expect(page.locator('#save-status')).toContainText('Existing data is intact');
 expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(raw);
});

test('redo restores stamps and clears, and a new edit replaces redo',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await page.getByRole('button',{name:'❄ Snow',exact:true}).click();
 await page.getByRole('button',{name:/Gumdrop$/}).click();await page.locator('#editor').focus();await page.keyboard.press('Space');
 await expect(page.locator('#redo')).toBeDisabled();
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(0);await expect(page.locator('#redo')).toBeEnabled();
 await page.getByRole('button',{name:'↷ Redo',exact:true}).click();await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(1);
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(0);
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(1);
 await page.getByRole('button',{name:'↷ Redo',exact:true}).click();await expect(page.locator('#editor [data-candy="gumdrop"]')).toHaveCount(0);
 await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await page.getByRole('button',{name:/Sugar star$/}).click();await page.locator('#editor').focus();await page.keyboard.press('Space');await expect(page.locator('#redo')).toBeDisabled();
 expect(errors).toEqual([]);
});

test('changing pieces reveals the floor and restores the roof without fighting manual controls', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  await expect(page.locator('#scene canvas')).toBeVisible();
  const view = page.locator('#view-status');
  await expect(page.getByRole('button', {name: 'Tilt up'})).toBeVisible();
  await page.getByRole('button', {name: 'Step inside'}).click();
  await expect(page.getByRole('button', {name: 'Step forward'})).toBeVisible();
  await pieceTile(page, 'floor').press('Enter');
  await expect(pieceTile(page, 'floor')).toHaveAttribute('aria-pressed', 'true');
  await expect(view).toHaveText('Outside · roof lifted');
  await pieceTile(page, 'roof-left').click();
  await expect(view).toHaveText('Outside · roof on');
  await page.getByRole('button', {name: 'Lift roof'}).click();
  await page.locator('#editor').press('Space');
  await expect(view).toHaveText('Outside · roof lifted');
});

test('a keyboard stamp preview stays out of the house until placement', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  await page.getByRole('button', {name: /Sugar star$/}).click();
  const editor = page.locator('#editor');
  const ghost = editor.locator('#stamp-preview polygon');
  await editor.press('ArrowRight');
  await expect(ghost).toBeVisible();
  await expect(page.locator('#undo')).toBeDisabled();
  await expect(editor.locator('[data-candy]')).toHaveCount(0);
  await editor.press('Space');
  await expect(ghost).toHaveCount(0);
  await expect(editor.locator('[data-candy="star"]')).toHaveCount(1);
});

test('fixed artwork disables color but keeps size and remembers the last swatch', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  const palette = page.getByRole('group', {name: 'Decoration color'});
  const berry = palette.getByRole('button', {name: 'Berry'});
  await berry.click();
  await page.getByRole('button', {name: /Sugar star$/}).click();
  await expect(palette.locator('button:disabled')).toHaveCount(5);
  await expect(palette.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.getByLabel('Decoration size')).toBeEnabled();
  await page.getByRole('button', {name: /Gumdrop$/}).click();
  await expect(palette.locator('button:enabled')).toHaveCount(5);
  await expect(berry).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#editor').press('Space');
  await expect(page.locator('[data-candy="gumdrop"] > circle').first()).toHaveAttribute('fill', '#ce5262');
});

test('a roof replacement needs confirmation and can be undone on the destination', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  const editor = page.locator('#editor');
  const mirror = page.getByRole('button', {name: 'Mirror to other roof'});
  await expect(mirror).toBeHidden();
  await pieceTile(page, 'roof-right').click();
  await expect(mirror).toBeDisabled();
  await page.getByRole('button', {name: /Sugar star$/}).click();
  await editor.press('Space');
  await pieceTile(page, 'roof-left').click();
  await page.getByRole('button', {name: '⌁ Candy cane', exact: true}).click();
  await editor.press('Space');
  await mirror.click();
  await page.getByRole('button', {name: 'Cancel'}).click();
  await expect(pieceTile(page, 'roof-left')).toHaveAttribute('aria-pressed', 'true');
  await mirror.click();
  await page.getByRole('button', {name: 'Replace decorations'}).click();
  await expect(pieceTile(page, 'roof-right')).toHaveAttribute('aria-pressed', 'true');
  await expect(editor.locator('[data-candy]')).toHaveAttribute('data-candy', 'candy-cane-flipped');
  await page.locator('#undo').click();
  await expect(editor.locator('[data-candy]')).toHaveAttribute('data-candy', 'star');
});

test('postcard download leaves the lifted roof and working house untouched', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  await expect(page.locator('#scene canvas')).toBeVisible();
  await page.locator('#editor').press('Space');
  await page.locator('#roof').click();
  await page.locator('#reveal').click();
  // The 4.7-second reveal can finish and hide Skip before a slow click lands.
  await page.locator('#skip').evaluate(button => button.click());
  await page.locator('#snapshot').click();
  await page.locator('#greeting').fill('Snow day');
  await expect(page.locator('#picture-preview canvas')).toHaveAttribute('width', '1600');
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#download-picture').click()]);
  expect(file.suggestedFilename()).toMatch(/^[A-Za-z]+(-[A-Za-z]+)+\.png$/);
  await page.locator('#finish-show').click();
  await expect(page.locator('#view-status')).toContainText('roof lifted');
  await expect(page.locator('#status')).toContainText('1 decoration here');
});

test('a portable house opens only after confirmation', async ({page}) => {
  await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');
  await page.locator('#editor').press('Space');
  await page.locator('#my-houses').click();
  await expect(page.locator('#download-file')).toBeHidden();
  await page.getByText('House files and storage', {exact: true}).click();
  const result = page.waitForEvent('download');
  await page.locator('#download-file').click();
  const path = await (await result).path();
  await page.locator('#close-houses').click();
  await page.locator('#editor').press('Space');
  await page.locator('#house-file').setInputFiles(path);
  await page.locator('#cancel-open').click();
  await expect(page.locator('#status')).toContainText('2 decorations here');
  await page.locator('#house-file').setInputFiles(path);
  await page.locator('#confirm-open').click();
  await expect(page.locator('#status')).toContainText('1 decoration here');
});

test('Starry Cabin links walls and roof independently and keeps existing art', async ({page}) => {
  await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.getByRole('button', {name:'Starry Cabin', exact:true}).click();
  await pieceTile(page, 'left').click();
  await expect(page.locator('#paired')).toBeChecked();
  await page.locator('#editor').press('Space');
  await pieceTile(page, 'right').click();
  await expect(page.locator('#status')).toContainText('1 decoration here · 2 on your house');
  await page.locator('#paired').uncheck();
  await pieceTile(page, 'roof-left').click();
  await expect(page.locator('#paired')).toBeChecked();
  await page.locator('#editor').press('Space');
  await pieceTile(page, 'right').click();
  await expect(page.locator('#paired')).not.toBeChecked();
  await page.locator('#new-house').click();
  await page.locator('#back-to-house').click();
  await expect(page.locator('#status')).toContainText('4 on your house');
});

test('night lighting stays active while exploring a decorated house', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.locator('#starter').check();
  await page.locator('[data-kit="lodge-7"]').click();
  const night = page.locator('#night');
  await night.click();
  await page.locator('#inside').click();
  await expect(page.locator('#view-status')).toContainText('Inside');
  await expect(night).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#outside').click();
  await night.click();
  await expect(night).toHaveAttribute('aria-pressed', 'false');
});

for (const reduced of [true, false]) test(`assembly restores the lifted roof with reduced motion ${reduced}`, async ({page}) => {
  await page.emulateMedia({reducedMotion: reduced ? 'reduce' : 'no-preference'});
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.locator('#starter').check();
  await page.locator('[data-kit="aframe-7"]').click();
  await page.locator('#editor').press('Space');
  await page.locator('#roof').click();
  const before = await page.locator('#status').textContent();
  await page.locator('#reveal').click();
  if (!reduced) await page.locator('#skip').evaluate(button => button.click());
  await expect(page.locator('#postcard')).toBeHidden();
  await page.locator('#snapshot').click();
  await expect(page.locator('#show-title')).toHaveText('Your postcard');
  await expect(page.locator('#zip')).toBeVisible();
  await page.locator('#finish-show').click();
  await expect(page.locator('#house canvas')).toBeVisible();
  await expect(page.locator('#roof')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#status')).toHaveText(before);
});

test('snow and the roof switch independently through a reveal', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.locator('[data-kit="aframe-7"]').click();
  const snow = page.locator('#snow');
  await expect(snow).toHaveAttribute('aria-pressed', 'true');
  await snow.click();
  await page.locator('#roof').click();
  await page.locator('#reveal').click();
  await expect(page.locator('#postcard')).toBeHidden();
  await page.locator('#snapshot').click();
  await expect(page.locator('#show-title')).toHaveText('Your postcard');
  await expect(page.locator('#zip')).toBeVisible();
  await page.locator('#finish-show').click();
  await expect(snow).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#roof')).toHaveAttribute('aria-pressed', 'true');
  await snow.click();
  await expect(snow).toHaveAttribute('aria-pressed', 'true');
});

test('quilt and rug palettes survive a browser save', async ({page}) => {
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 await expect(page.getByLabel('Quilt')).toBeHidden();
 await page.locator('#inside').click();
 await page.getByLabel('Quilt').selectOption('#ce5262');
 await page.getByLabel('Rug').selectOption('#65a596');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await openHouseControls(page);
 await page.getByRole('button',{name:'Duplicate',exact:true}).click();await page.locator('#close-houses').click();
 await page.getByLabel('Quilt').selectOption('#739b91');
 await page.getByLabel('Rug').selectOption('#fff7e3');
 await openHouseControls(page);await page.locator('#house-list .house-row').last().click();
 await page.locator('#roof').click();
 await expect(page.getByLabel('Quilt')).toBeVisible();
 await expect(page.getByLabel('Quilt')).toHaveValue('#ce5262');
 await expect(page.getByLabel('Rug')).toHaveValue('#65a596');
 expect(errors).toEqual([]);
});

test('the finished house waits for a camera click', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/projects/gingerbread-workshop/');
  const name = page.getByRole('textbox', {name: 'House name'});
  await expect(name).not.toHaveValue('');
  expect(await page.evaluate(() => localStorage.getItem('kidzone.gingerbread-workshop.creations.v1'))).toBeNull();
  await name.fill('The Snowdrop House');
  await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
  await page.reload();
  await expect(name).toHaveValue('The Snowdrop House');
  await openHouseControls(page);
  await expect(page.locator('#house-list [aria-current=true]')).toContainText('The Snowdrop House');
  await page.locator('#close-houses').click();
  await page.locator('#reveal').click();
  const title = page.locator('#show-title');
  await expect(title).toHaveText('Your gingerbread house', {timeout: 10000});
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#postcard')).toBeHidden();
  const artwork = await page.locator('#status').textContent();
  const stored = await page.evaluate(() => localStorage.getItem('kidzone.gingerbread-workshop.creations.v1'));
  const image = page.locator('#stage canvas');
  const original = (await image.screenshot()).toString('base64');
  await expect(page.locator('[data-photo-action="turn-right"]')).toBeHidden();
  await page.getByText('Camera controls', {exact: true}).click();
  await page.locator('[data-photo-action="turn-right"]').click();
  await page.locator('[data-photo-action="zoom-in"]').click();
  await expect.poll(async () => (await image.screenshot()).toString('base64')).not.toBe(original);
  const positioned = (await image.screenshot()).toString('base64');
  // The finished weather stays still while composing the picture.
  await expect.poll(async () => (await image.screenshot()).toString('base64')).toBe(positioned);
  await page.locator('#scene').press('ArrowLeft');
  await page.locator('#scene').press('+');
  await page.getByRole('button', {name: 'Take a picture'}).click();
  await expect(title).toHaveText('Your postcard');
  await expect(page.locator('#photo-framing')).toBeHidden();
  await expect(page.locator('#greeting')).toHaveValue('The Snowdrop House');
  await page.locator('#greeting').fill('Sweet wishes!');
  const firstCard = await page.locator('#picture-preview canvas').evaluate(canvas => canvas.toDataURL());
  await page.locator('#retake').click();
  await expect(page.locator('#snapshot')).toBeVisible();
  await expect(page.locator('#skip')).toBeHidden();
  await page.locator('#snapshot').click();
  await expect(page.locator('#greeting')).toHaveValue('Sweet wishes!');
  expect(await page.locator('#picture-preview canvas').evaluate(canvas => canvas.toDataURL()) === firstCard).toBe(true);
  await page.locator('#retake').click();
  await page.locator('[data-photo-action="turn-right"]').click();
  await page.locator('#snapshot').click();
  await expect(page.locator('#greeting')).toHaveValue('Sweet wishes!');
  expect(await page.locator('#picture-preview canvas').evaluate(canvas => canvas.toDataURL())).not.toBe(firstCard);
  await page.locator('#finish-show').click();
  await expect(page.locator('#status')).toHaveText(artwork);
  await expect(name).toHaveValue('The Snowdrop House');
  expect(await page.evaluate(() => localStorage.getItem('kidzone.gingerbread-workshop.creations.v1'))).toBe(stored);
});

test('native sharing offers only the current PNG and keeps manual download available', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      canShare: {value: ({files}) => files?.length === 1 && files[0].type === 'image/png'},
      share: {value: async payload => {
        window.sharedPostcard = {keys: Object.keys(payload), name: payload.files[0].name};
        throw new DOMException('Share canceled', 'AbortError');
      }}
    });
  });
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#reveal').click();
  await page.locator('#snapshot').click();
  await page.locator('#greeting').fill('Sweet wishes');
  const share = page.getByRole('button', {name: 'Share picture'});
  await share.click();
  expect(await page.evaluate(() => window.sharedPostcard)).toEqual({
    keys: ['files'], name: expect.stringMatching(/^[A-Za-z]+(-[A-Za-z]+)+\.png$/)
  });
  await expect(share).toBeEnabled();
  await expect(page.locator('#greeting')).toHaveValue('Sweet wishes');
  await expect(page.locator('#download-picture')).toBeEnabled();
  await expect(page.locator('#export-status')).toBeEmpty();
});

test('changing scenes preserves the snow choice and finished house', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/projects/gingerbread-workshop/');
  const scenery = page.getByRole('group', {name: 'Scenery'});
  const sceneButton = setting => scenery.locator(`button[data-scenery="${setting}"]`);
  await expect(scenery.locator('canvas:visible')).toHaveCount(4);
  const previews = await scenery.locator('canvas').evaluateAll(
    canvases => canvases.map(canvas => canvas.toDataURL())
  );
  expect(new Set(previews).size).toBe(4);
  const snow = page.locator('#snow');
  await page.locator('#editor').press('Space');
  await snow.click();
  for (const setting of ['dutch', 'meadow', 'beach']) {
    await sceneButton(setting).click();
    await expect(sceneButton(setting)).toHaveAttribute('aria-pressed', 'true');
    await expect(snow).toBeHidden();
  }
  await page.locator('#reveal').click();
  await expect(page.locator('#snapshot')).toBeVisible();
  await expect(page.locator('#postcard')).toBeHidden();
  await page.locator('#snapshot').click();
  await expect(page.locator('#picture-preview canvas')).toBeVisible();
  await page.locator('#finish-show').click();
  await expect(sceneButton('beach')).toHaveAttribute('aria-pressed', 'true');
  await sceneButton('woods').click();
  await expect(snow).toBeVisible();
  await expect(snow).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#status')).toContainText('1 decoration here');
  await sceneButton('beach').click();
  await page.locator('#night').click();
  await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
  await page.reload();
  await expect(sceneButton('beach')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#night')).toHaveAttribute('aria-pressed', 'true');
  await sceneButton('woods').click();
  await expect(page.locator('#snow')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#status')).toContainText('1 decoration here');
});

test('turning the house and tapping a wall are separate gestures', async ({page}) => {
  await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');
  const scene = page.locator('#scene canvas');
  await scene.scrollIntoViewIfNeeded();
  const {x,y,width,height} = await scene.boundingBox();
  await page.mouse.move(x+width/2,y+height/2);
  await page.mouse.down();
  await page.mouse.move(x+width/2-115,y+height/2,{steps:5});
  await page.mouse.up();
  await expect(pieceTile(page, 'front')).toHaveAttribute('aria-pressed', 'true');
  await scene.click();
  await expect(pieceTile(page, 'right')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#status')).toContainText('0 on your house');
});


test('legacy house rows stay distinct and closing the library returns to the chooser', async ({page}) => {
 const design=Object.fromEntries(['front','back','left','right','roof-left','roof-right','floor'].map(id=>[id,[]]));
 const library={version:1,creations:[{id:'legacy-older-one',name:'Original',design},{id:'legacy-older-two',name:'Other original',design}]};
 await page.addInitScript(value=>localStorage.setItem('kidzone.gingerbread-workshop.creations.v1',JSON.stringify(value)),library);
 await page.goto('/projects/gingerbread-workshop/');
 const before=await page.evaluate(()=>localStorage.getItem('kidzone.gingerbread-workshop.creations.v1'));
 await page.locator('#new-house').click();
 await page.locator('#starter').check();
 await page.locator('#browse-saves').click();
 const rows=page.locator('#house-list .house-row');
 await expect(rows).toHaveCount(2);
 await expect(rows.first()).toContainText('Date not recorded');
 expect(await rows.first().textContent()).not.toBe(await rows.last().textContent());
 await page.locator('#close-houses').press('Escape');
 await expect(page.locator('#welcome')).toBeVisible();
 await expect(page.locator('#starter')).toBeChecked();
 await page.locator('#browse-saves').click();
 await rows.first().click();
 await expect(page.locator('#welcome')).toBeHidden();
 await expect(page.locator('#saved-houses')).toBeHidden();
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await page.locator('#editor').press('Space');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await page.locator('#undo').click();
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 const after = JSON.parse(await page.evaluate(() => localStorage.getItem('kidzone.gingerbread-workshop.creations.v1')));
 expect(after.activeId).toBe('legacy-older-one');
 expect(after.creations[0]).toMatchObject(JSON.parse(before).creations[0]);
 expect(after.creations[1]).toEqual(JSON.parse(before).creations[1]);
});

test('a house code brings the house back and previews every decorated piece', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#editor').press('Space');
  await pieceTile(page, 'back').click();
  await page.locator('#editor').press('Space');
  await openHouseControls(page);
  await page.getByRole('button', {name: 'Copy house code'}).click();
  await page.getByRole('button', {name: 'Copy', exact: true}).click();
  await expect(page.locator('#code-status')).toHaveText('Copied.');
  const code = await page.evaluate(() => navigator.clipboard.readText());
  expect(code).toBe(await page.locator('#code-text').inputValue());
  await page.locator('#close-code').click();
  await page.getByRole('button', {name: 'Paste house code'}).click();
  await page.locator('#code-text').fill('not a house');
  await page.locator('#code-action').click();
  await expect(page.locator('#code-status')).toContainText('unchanged');
  await page.locator('#code-text').fill(code);
  await page.locator('#code-action').click();
  await expect(page.locator('#open-preview figure')).toHaveCount(2);
  await page.locator('#confirm-open').click();
  await expect(page.locator('#open-dialog')).toBeHidden();
  await openHouseControls(page);
  await expect(page.locator('#house-list .house-row')).toHaveCount(2);
});

test('inside an artifact without saving, the postcard is a picture to hold', async ({page}) => {
  await page.addInitScript(() => { window.claude = {use: async () => null}; });
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#editor').press('Space');
  await expect(page.locator('footer a')).toHaveAttribute('href', /^https:/);
  await page.getByRole('button', {name: 'See it come together'}).click();
  await page.locator('#skip').click();
  await page.locator('#snapshot').click();
  await expect(page.locator('#picture-preview img')).toHaveAttribute('src', /^data:image\/png/);
  await expect(page.locator('#download-picture')).toBeHidden();
  await expect(page.locator('#zip')).toBeHidden();
  await expect(page.locator('#file-backup-hint')).toHaveAttribute('hidden', '');
});

test('inside an artifact, a described house is previewed, kept and reloaded', async ({page}) => {
  await page.addInitScript(() => {
    const reply = {name: 'Dragon Tower', wall: 3, rise: 1.5, scenery: 'meadow', night: true,
      paint: {walls: '#4a3050'}, parts: [{shape: 'cylinder', at: [-2.6, 0, 1], size: [1, 4, 1], color: '#333355'}], decorations: [
      {piece: 'front', tool: 'gumdrop', color: '#ce5262', x: 200, y: 100},
      {piece: 'roof-left', tool: 'icing', color: '#fff3d5', points: [[10, 10], [400, 200]]}
    ]};
    window.claude = {use: async name => name === 'sample' ? {json: async () => reply} : null};
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/projects/gingerbread-workshop/');
  await expect(page.locator('#welcome')).toBeVisible();
  await page.locator('#idea-text').fill('a tower for a dragon');
  await page.getByRole('button', {name: 'Build it'}).click();
  await expect(page.locator('#open-dialog')).toBeHidden();
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#house-name')).toHaveValue('Dragon Tower');
  await page.reload();
  await expect(page.locator('#house-name')).toHaveValue('Dragon Tower');
  await openHouseControls(page);
  await expect(page.locator('#house-list .house-row svg')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the website offers no house description', async ({page}) => {
  await page.goto('/projects/gingerbread-workshop/');
  await expect(page.locator('#welcome')).toBeHidden();
  await page.getByRole('button', {name: /New house/}).click();
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#idea')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Maple Lodge'})).toHaveText('');
});

for (const phone of [false, true]) test(`Sugar Windmill saves and reveals ${phone ? 'phone' : 'desktop'}`, async ({browser}) => {
 const context = await browser.newContext({viewport:phone ? {width:390,height:844} : {width:1280,height:900},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});
 const page = await context.newPage(), errors = [];
 page.on('pageerror', error => errors.push(error.message));
 page.on('console', message => {if (message.type() === 'error') errors.push(message.text());});
 await page.goto('/projects/gingerbread-workshop/');
 await page.locator('#new-house').click();
 await page.getByRole('button', {name:'Sugar Windmill',exact:true}).click();
 const editor = page.locator('#editor');
 await editor.scrollIntoViewIfNeeded();
 const box = await editor.boundingBox();
 if (phone) await page.touchscreen.tap(box.x+box.width*.4,box.y+box.height*.65);
 else {await editor.focus();await page.keyboard.press('Space');}
 await expect(page.locator('#status')).toContainText('1 decoration here');
 await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
 await page.reload();
 const library = await page.evaluate(() => JSON.parse(localStorage.getItem('kidzone.gingerbread-workshop.creations.v1')));
 expect(library.creations[0].kit).toBe('windmill-7');
 expect(library.creations[0].scenery).toBe('dutch');
 await expect(page.locator('[data-scenery="dutch"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#status')).toContainText('1 decoration here');
 await page.locator('#reveal').click();
 await expect(page.locator('#stage canvas')).toBeVisible();
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 expect(errors).toEqual([]);
 await context.close();
});

for (const phone of [false,true]) test(`Dutch windmill blades turn and pause ${phone ? 'phone' : 'desktop'}`, async ({browser}) => {
 const context = await browser.newContext({viewport:phone ? {width:390,height:844} : {width:1280,height:900},isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'});
 const page = await context.newPage(), errors=[];
 page.on('pageerror', error=>errors.push(error.message));
 await page.goto('/projects/gingerbread-workshop/');
 await page.locator('#new-house').click();
 await page.getByRole('button',{name:'Sugar Windmill',exact:true}).click();
 await page.locator('[data-scenery="beach"]').click();
 if (phone) await page.locator('#explore').click();
 await page.getByRole('button',{name:'Lift roof',exact:true}).click();
 const scene=page.locator('#scene canvas');
 await scene.scrollIntoViewIfNeeded();
 await expect(page.locator('#view-status')).toContainText('blades turning');
 const spinning=await scene.screenshot();
 await expect.poll(async()=>!(await scene.screenshot()).equals(spinning)).toBe(true);
 await page.getByRole('button',{name:'Pause blades',exact:true}).click();
 await expect(page.locator('#view-status')).toContainText('blades still');
 const paused=await scene.screenshot();
 await page.waitForTimeout(450);
 expect((await scene.screenshot()).equals(paused)).toBe(true);
 await page.getByRole('button',{name:'Turn blades',exact:true}).click();
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('#view-status')).toContainText('blades still');
 await expect(page.locator('#windmill-blades')).toBeDisabled();
 const reduced=await scene.screenshot();
 await page.waitForTimeout(450);
 expect((await scene.screenshot()).equals(reduced)).toBe(true);
 expect(errors).toEqual([]);
 await context.close();
});

test('candy on the windmill blade shows on the turning house and survives a reload', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {if (message.type() === 'error') errors.push(message.text());});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.getByRole('button', {name: 'Sugar Windmill', exact: true}).click();
  await expect(page.locator('#panel button')).toHaveCount(8);
  await pieceTile(page, 'blade').click();
  const scene = page.locator('#scene canvas');
  await expect(page.locator('#view-status')).toContainText('Sugar Windmill');
  const bare = await scene.screenshot();
  await page.locator('#editor').press('Space');
  await expect(page.locator('#status')).toContainText('1 decoration here');
  await expect.poll(async () => !(await scene.screenshot()).equals(bare)).toBe(true);
  await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
  await page.reload();
  await pieceTile(page, 'blade').click();
  await expect(page.locator('#status')).toContainText('1 decoration here');
  await page.locator('#reveal').click();
  await expect(page.locator('#snapshot')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a windmill blade decoration survives a house code round trip', async ({page, context}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.getByRole('button', {name: 'Sugar Windmill', exact: true}).click();
  await pieceTile(page, 'blade').click();
  await page.locator('#editor').press('Space');
  await expect(page.locator('#status')).toContainText('1 decoration here');
  await openHouseControls(page);
  await page.getByRole('button', {name: 'Copy house code'}).click();
  await page.getByRole('button', {name: 'Copy', exact: true}).click();
  await expect(page.locator('#code-status')).toHaveText('Copied.');
  const code = await page.evaluate(() => navigator.clipboard.readText());
  await page.locator('#close-code').click();
  await page.locator('#close-houses').click();
  await pieceTile(page, 'blade').click();
  await page.getByRole('button', {name: 'Clear this piece', exact: true}).click();
  await expect(page.locator('#status')).toContainText('0 decorations here');
  await openHouseControls(page);
  await page.getByRole('button', {name: 'Paste house code'}).click();
  await page.locator('#code-text').fill(code);
  await page.locator('#code-action').click();
  await page.locator('#confirm-open').click();
  await expect(page.locator('#open-dialog')).toBeHidden();
  if (await page.locator('#saved-houses').isVisible()) await page.locator('#close-houses').click();
  await expect(page.locator('#view-status')).toContainText('Sugar Windmill');
  await pieceTile(page, 'blade').click();
  await expect(page.locator('#status')).toContainText('1 decoration here');
  await expect(page.locator('#editor [data-candy]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('inside an artifact, a described house keeps its parts and paint in storage after reload', async ({page}) => {
  await page.addInitScript(() => {
    const reply = {name: 'Dragon Tower', wall: 3, rise: 1.5, scenery: 'meadow', night: true,
      paint: {walls: '#4a3050'}, parts: [{shape: 'cylinder', at: [-2.6, 0, 1], size: [1, 4, 1], color: '#333355'}], decorations: [
      {piece: 'front', tool: 'gumdrop', color: '#ce5262', x: 200, y: 100}
    ]};
    window.claude = {use: async name => name === 'sample' ? {json: async () => reply} : null};
  });
  const key = 'kidzone.gingerbread-workshop.creations.v1';
  await page.goto('/projects/gingerbread-workshop/');
  await expect(page.locator('#welcome')).toBeVisible();
  await page.locator('#idea-text').fill('a tower for a dragon');
  await page.getByRole('button', {name: 'Build it'}).click();
  await expect(page.locator('#house-name')).toHaveValue('Dragon Tower');
  const storedStyle = () => page.evaluate(key => {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved.creations.find(entry => entry.id === saved.activeId)?.style;
  }, key);
  await expect.poll(storedStyle).toMatchObject({paint: {walls: '#4a3050'}, parts: [{shape: 'cylinder'}]});
  const before = await storedStyle();
  await page.reload();
  await expect(page.locator('#house-name')).toHaveValue('Dragon Tower');
  expect(await storedStyle()).toEqual(before);
});

test('the round tower takes paint on its wall and fan roof', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/projects/gingerbread-workshop/');
  await page.locator('#new-house').click();
  await page.getByRole('button', {name: 'Round Tower', exact: true}).click();
  await expect(page.locator('#inside')).toBeDisabled();
  await page.locator('#editor').press('Space');
  await expect(page.locator('#status')).toContainText('Tower wall · 1 decoration here');
  await pieceTile(page, 'tower-roof').click();
  await page.locator('#editor').press('Space');
  await expect(page.locator('#status')).toContainText('2 on your house');
  await expect(page.locator('#manual-save-status')).toHaveText('Saved in this browser');
  await page.reload();
  await expect(page.locator('#status')).toContainText('2 on your house');
  expect(errors).toEqual([]);
});
