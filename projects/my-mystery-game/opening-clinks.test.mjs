import {test} from 'node:test';
import assert from 'node:assert/strict';
import './opening-clinks.js';
test('clinks follow media events and a cancelled opening cannot replay stale work',()=>{
 class Media extends EventTarget{currentTime=0;plays=0;play(){this.plays++;this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}}
 const media=new Media(),timers=new Map(),captions=[];let allowed=true,id=0;
 const loop=globalThis.createOpeningClinks({media,canPlay:()=>allowed,caption:value=>captions.push(value),schedule:fn=>{timers.set(++id,fn);return id},unschedule:key=>timers.delete(key)});
 loop.start();loop.start();assert.equal(media.plays,1);assert.equal(captions.at(-1),true);
 media.dispatchEvent(new Event('ended'));assert.equal(captions.at(-1),false);assert.equal(timers.size,1);
 const stale=[...timers.values()][0];allowed=false;loop.stop();assert.equal(timers.size,0);stale();assert.equal(media.plays,1);assert.equal(captions.at(-1),false);
 allowed=true;loop.start();assert.equal(media.plays,2);loop.stop();assert.equal(media.currentTime,0);
});
