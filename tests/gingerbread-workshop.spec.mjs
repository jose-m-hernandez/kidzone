import {test,expect} from '@playwright/test';
for(const mobile of [false,true])test(`gingerbread decorating and exploring ${mobile?'phone':'desktop'}`,async({browser})=>{
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1280,height:900}});const page=await context.newPage();const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');await expect(page.locator('#scene canvas')).toBeVisible();
 const editor=page.locator('#editor');await editor.scrollIntoViewIfNeeded();const box=await editor.boundingBox();const x=box.x+box.width*.4,y=box.y+box.height*.6;
 await page.getByRole('button',{name:'● Gumdrop',exact:true}).click();if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await expect(page.locator('#status')).toContainText('1 decorations here');await expect(editor.locator('[data-sparkles="gumdrop"]')).toHaveCount(1);
 await page.getByLabel('Your gingerbread piece').selectOption('back');await expect(page.locator('#status')).toContainText('0 decorations here');await editor.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');await expect(page.locator('#status')).toContainText('1 decorations here');await page.getByRole('button',{name:'↶ Undo',exact:true}).click();await expect(page.locator('#status')).toContainText('0 decorations here · 1 on your house');
 await page.getByLabel('Your gingerbread piece').selectOption('front');await page.getByRole('button',{name:'〰 Icing',exact:true}).click();await editor.scrollIntoViewIfNeeded();const b=await editor.boundingBox();await page.mouse.move(b.x+b.width*.3,b.y+b.height*.65);await page.mouse.down();await page.mouse.move(b.x+b.width*.65,b.y+b.height*.7,{steps:12});await page.mouse.up();await expect(page.locator('#status')).toContainText('2 decorations here');
 await page.getByRole('button',{name:'Lift roof',exact:true}).click();await expect(page.locator('#view-status')).toContainText('roof lifted');await page.getByRole('button',{name:'Step inside',exact:true}).click();await expect(page.locator('#view-status')).toContainText('bed, bedside table, and lamp');const before=await page.locator('#view-status').textContent();await page.getByRole('button',{name:'Step forward',exact:true}).click();expect(await page.locator('#view-status').textContent()).not.toEqual(before);await page.locator('#scene').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowUp');await page.getByRole('button',{name:'Outside',exact:true}).click();await page.getByRole('button',{name:'Zoom in',exact:true}).click();
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(page.locator('#status')).toContainText('0 on your house');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);expect(external).toEqual([]);await page.screenshot({path:`test-results/gingerbread-${mobile?'phone':'desktop'}.png`,fullPage:true});await context.close();
});

for(const touch of [false,true])test(`icing draws while dragging and resumes over panel edges ${touch?'touch':'mouse'}`,async({browser})=>{
 const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:900},hasTouch:touch,isMobile:touch});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/projects/gingerbread-workshop/');
 await expect(page.locator('#scene canvas')).toBeVisible();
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
 expect((await editor.locator('polyline').getAttribute('points')).split(' ').length).toBeGreaterThan(1);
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
 const candies=[['lollipop','Lollipop'],['candy-corn','Candy corn'],['candy-cane','Candy cane'],['chocolate','Chocolate Kiss'],['chocolate-bar','Chocolate bar'],['star','Sugar star'],['frosting-window','Frosting window']];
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
 await page.getByLabel('Your gingerbread piece').selectOption('roof-right');await editor.focus();await page.keyboard.press('Space');
 await page.getByRole('button',{name:'Lift roof',exact:true}).click();await page.getByRole('button',{name:'Put roof back',exact:true}).click();
 await page.getByLabel('Your gingerbread piece').selectOption('front');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`test-results/gingerbread-candy-${touch?'phone':'desktop'}.png`,fullPage:true});
 await page.getByRole('button',{name:'Clear this piece',exact:true}).click();await expect(editor.locator('[data-candy]')).toHaveCount(0);
 expect(errors).toEqual([]);await context.close();
});
