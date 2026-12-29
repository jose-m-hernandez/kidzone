(() => {
 'use strict';
 const $=s=>document.querySelector(s), R=SnackRules, S=SnackStory, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tw=createTreeTypewriter({reduced});
 let state=R.fresh(), started=false, x=105, target=105, pendingRoom=null, time=0, last=0, raf=0, suspended=false;
 let sequence=null, transition=0, captionTime=0, beepTime=0, musicTime=0, musicNote=0, musicMode='silent', kitchenMusic=0, glow=0, reaction=0, acorn=0, whineTime=0, discoveryTime=0, peekTail=0, endingLaugh=0, endTime=0, endRequested=false, snugglePurr=false, photoTiltTime=.55, pictureStartX=105, photoFixedAt=136, gag=null;
 let exitGesture=null, flight=null, detailClue=null, detailNew=false, queue=[], returnFocus=null, confirmAction=null, drag=null, keyDrag=null, replay=0, replayTime=0, replayCue=0;
 const durations=[7.8,4.4,5.8,6.8], rooms={bedroom:'The bedroom',bathroom:'The bathroom',kitchen:'The kitchen',living:'The living room'};
 const audio={
  on:true,ctx:null,nodes:new Set(),musicNodes:new Map(),media:new Map(),limits:new Map(),
  unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume().catch(()=>{});}catch{$('#announcement').textContent='Sound is unavailable. Visible captions describe the sound cues.';}},
  tone(freq,duration=.15,delay=0,volume=.025,end=freq){
   if(!this.on||!this.ctx||this.ctx.state!=='running'||suspended||document.hidden)return;
   const c=this.ctx,o=c.createOscillator(),g=c.createGain(),start=c.currentTime+delay;
   o.type='triangle';o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),start+duration);
   g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(volume,start+.015);g.gain.exponentialRampToValueAtTime(.0001,start+duration);
   o.connect(g);g.connect(c.destination);this.nodes.add(o);o.onended=()=>{this.nodes.delete(o);o.disconnect();g.disconnect();};o.start(start);o.stop(start+duration+.02);
  },
  musicTone(freq,duration,volume,wave='sine'){
   if(!this.on||!this.ctx||this.ctx.state!=='running'||suspended||document.hidden)return;
   const c=this.ctx,o=c.createOscillator(),g=c.createGain(),now=c.currentTime,attack=Math.min(.12,duration*.18);
   o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(volume,now+attack);g.gain.linearRampToValueAtTime(volume*.65,now+duration*.65);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
   o.connect(g);g.connect(c.destination);this.nodes.add(o);this.musicNodes.set(o,g);o.onended=()=>{this.nodes.delete(o);this.musicNodes.delete(o);o.disconnect();g.disconnect();};o.start();o.stop(now+duration+.03);
  },
  stopMusic(){for(const [o,g]of this.musicNodes){try{const now=this.ctx.currentTime;g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(.0001,now,.02);o.stop(now+.08);}catch{}}this.musicNodes.clear();},
  noise(duration=.12,volume=.02,cutoff=1000){
   if(!this.on||!this.ctx||this.ctx.state!=='running'||suspended||document.hidden)return;
   const c=this.ctx,buffer=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),data=buffer.getChannelData(0);let seed=73;
   for(let i=0;i<data.length;i++){seed=(seed*1664525+1013904223)>>>0;data[i]=(seed/2147483648-1)*Math.sin(Math.PI*i/data.length);}
   const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=cutoff;gain.gain.value=volume;
   source.connect(filter);filter.connect(gain);gain.connect(c.destination);this.nodes.add(source);source.onended=()=>{this.nodes.delete(source);source.disconnect();filter.disconnect();gain.disconnect();};source.start();
  },
  tick(dt){for(const [kind,left]of this.limits){const remaining=left-dt,m=this.media.get(kind);if(remaining<=0){m?.pause();if(m)m.currentTime=0;this.limits.delete(kind);}else{this.limits.set(kind,remaining);if(m)m.volume=.45*Math.min(1,remaining/.12);}}},
  cue(kind){
   if(kind==='beep'){this.tone(1760,.12);this.tone(1760,.12,.23);}
   if(kind==='clatter')this.play('plate');
   if(kind==='step'){this.noise(.08,.035,400);this.tone(140,.08,0,.02,80);}
   if(kind==='lick')this.noise(.08,.025,650);
   if(kind==='rustle')this.noise(.17,.025,1300);
   if(kind==='lid'){this.noise(.1,.03,2500);this.tone(530,.07,0,.012,370);}
   if(kind==='clink'){this.tone(1800,.08,0,.014,900);this.tone(2300,.05,.035,.007,1200);}
  },
  play(kind,limit=null){
   if(!this.on||suspended||document.hidden)return;
   const files={max:'max-meow.mp3',arlo:'arlo-purr.mp3',laugh:'jose-laugh.mp3',tippie:'tippie-whimper.wav',bark:'tippie-bark.wav',plate:'plate-smash.mp3'};
   if(!this.media.has(kind))this.media.set(kind,new Audio('./assets/'+files[kind]));
   this.limits.delete(kind);if(limit!=null)this.limits.set(kind,limit);
   const m=this.media.get(kind);m.pause();m.currentTime=0;m.volume=.45;m.play().catch(()=>{});return m;
  },
  stop(keepPlate=false,keepMusic=false){this.limits.clear();for(const n of this.nodes){if(keepMusic&&this.musicNodes.has(n))continue;try{n.stop();}catch{}this.nodes.delete(n);}if(!keepMusic){this.musicNodes.clear();musicMode='silent';$('#snack-game').dataset.music='silent';}for(const [kind,m] of this.media){if(keepPlate&&kind==='plate')continue;m.pause();m.currentTime=0;}},
 };
 const calmNotes=[329.63,392,440,392,329.63,293.66,261.63,293.66,329.63,392,523.25,493.88,440,392,329.63,293.66];
 const circusNotes=[523.25,659.25,783.99,659.25,523.25,392,440,392,349.23,440,523.25,440,392,493.88,587.33,493.88];
 function updateMusic(dt){
  const confirming=$('#confirm').open,inspecting=modal();
  if(!confirming&&kitchenMusic>0)kitchenMusic=Math.max(0,kitchenMusic-dt);
  const audible=started&&audio.on&&audio.ctx?.state==='running'&&!confirming;
  const desired=!audible?'silent':!inspecting&&(['replay','end'].includes(state.phase)||state.room==='kitchen'&&kitchenMusic>0)?'circus':'calm';
  $('#snack-game').dataset.music=desired;
  if(desired!==musicMode){audio.stopMusic();musicMode=desired;musicNote=0;musicTime=0;}
  if(desired==='silent')return;musicTime-=dt;if(musicTime>0)return;
  const i=musicNote++,circus=desired==='circus';musicTime+=circus?.185:.62;
  if(circus){
   audio.musicTone(circusNotes[i%circusNotes.length],.16,.016,'triangle');
   const bass=[130.81,130.81,87.31,98][Math.floor(i/4)%4];if(i%4===0)audio.musicTone(bass,.24,.009,'triangle');if(i%4===2)audio.musicTone(bass*1.5,.15,.006,'triangle');
  }else{
   const note=calmNotes[i%calmNotes.length];audio.musicTone(note,1.15,.008);audio.musicTone(note*2,.85,.0014);
   if(i%4===0){const bass=[130.81,110,87.31,98][Math.floor(i/4)%4];audio.musicTone(bass,2.2,.0045);audio.musicTone(bass*1.5,1.8,.0025);}
  }
 }
 const replaySounds=[
  [[.17,'lick'],[.34,'clink'],[.41,'laugh',.55],[.76,'step'],[.84,'step'],[.92,'step']],
  [[.27,'step'],[.42,'rustle'],[.68,'clatter'],[.72,'max',.55]],
  [[.3,'rustle'],[.46,'lick'],[.58,'lid'],[.74,'arlo',.65]],
  [[.13,'step'],[.34,'lick'],[.49,'lick'],[.65,'step'],[.72,'step'],[.78,'step'],[.84,'bark',.3]]
 ];
 const modal=()=>!!document.querySelector('dialog[open]');
 function say(who,text){$('#speech').hidden=false;$('#speech').dataset.who=who;$('#speech').scrollTop=0;$('#speaker').textContent=who;tw.write($('#line'),text);$('#announcement').textContent=who+': '+text;}
 function clearSpeech(){tw.clear();$('#line').textContent='';$('#line').removeAttribute('aria-label');$('#speaker').textContent='';$('#speech').dataset.who='';$('#speech').hidden=true;}
 function announce(text){$('#status').textContent=text;}
 function showSequence(lines,done,kind='dialogue'){
  clearSpeech();$('#observation').hidden=true;sequence={lines,index:0,done,kind};state.phase=kind==='joke'?'joke':'dialogue';target=x;pendingRoom=null;
  render();say(...lines[0]);announce('Click the dialogue to reveal or continue.');$('#speech').focus();startLoop();
 }
 function advance(){
  if(!started||modal()||suspended)return;
  if(!$('#observation').hidden){$('#observation').hidden=true;return;}
  if(!sequence||!['dialogue','joke'].includes(state.phase))return;
  if(tw.active){tw.finish();return;}
  if(sequence.index<sequence.lines.length-1){sequence.index++;if(sequence.lines===S.ending&&sequence.index===2)reaction=1.5;if(sequence.lines===S.discovery&&sequence.index===2){clearSpeech();state.phase='discoveryglance';transition=0;render();announce('Desiree glances back toward Jose with one eyebrow raised.');if(reduced.matches)finishDiscoveryGlance();return;}say(...sequence.lines[sequence.index]);return;}
  const finished=sequence;sequence=null;clearSpeech();
  if(finished.kind==='joke'){audio.play('laugh');reaction=1.5;}
  finished.done();startLoop();
 }
 function startSnuggle(){
  clearSpeech();state.phase='snuggle';transition=0;endRequested=false;snugglePurr=false;endingLaugh=1.1;audio.play('laugh',1.1);render();announce('The pets snuggle around Desiree and Jose. Click once when you’re ready for The End.');
  if(reduced.matches)finishSnuggle();else startLoop();
 }
 function finishSnuggle(){
  if(!snugglePurr){snugglePurr=true;audio.play('arlo',.45);}state.phase='endingready';render();
  if(endRequested)showEnd();else document.querySelector('[data-id="show-end"]')?.focus();
 }
 function requestEnd(){if(state.phase==='snuggle')endRequested=true;else if(state.phase==='endingready')showEnd();}
 function showEnd(){audio.stop();endingLaugh=0;state.phase='end';endTime=0;clearSpeech();render();startLoop();}
 const extraGags={groom:{duration:3.8,line:'grooming',status:'Max checks his reflection in the refrigerator door, then licks his gravy-covered paw.'},guard:{duration:1.7,line:'lawyer',status:'Arlo settles on the cushion hiding Tippie’s turkey crumb.'},paw:{duration:1.3,line:'paw',status:'Tippie offers Desiree one very innocent paw.'}};
 function startExtraGag(id){gag=id;target=x;pendingRoom=null;transition=0;state.phase='petgag';clearSpeech();render();announce(extraGags[id].status);if(reduced.matches)finishExtraGag();else startLoop();}
 function finishExtraGag(){const id=gag;gag=null;if(id==='guard')state.guardCushion=true;if(id==='paw')state.pawOffered=true;showAside(extraGags[id].line);}
 function showAside(id){showSequence([['Desiree',S.asides[id]]],()=>{explore();maybeJoke();});}
 function startFridgeGag(){state.buffetSeen=true;state.phase='fridgegag';transition=0;target=x;pendingRoom=null;clearSpeech();render();announce('Max tries the closed refrigerator handle.');if(reduced.matches)finishFridgeGag();else startLoop();}
 function finishFridgeGag(){showAside('buffet');}
 function startCrumbGag(){state.phase='crumbgag';transition=0;target=x;clearSpeech();render();announce('Tippie nudges a cushion over a turkey crumb, with her tail still wagging.');if(reduced.matches)finishCrumbGag();else startLoop();}
 function finishCrumbGag(){state.crumbHidden=true;showAside('cushion');}
 function startPictureFix(){state.phase='picturefix';transition=0;pictureStartX=x;target=136;pendingRoom=null;clearSpeech();render();announce('Desiree walks over to straighten Max’s portrait.');if(reduced.matches)finishPictureFix();else startLoop();}
 function finishPictureFix(){x=target=photoFixedAt=136;state.photoStraight=true;photoTiltTime=0;showAside('maxPhoto');}
 function explore(){state.phase='explore';render();startLoop();}
 function maybeJoke(){
  if(modal()||state.phase!=='explore'||!queue.length)return;
  const id=queue.shift();if(state.jokes.includes(id))return maybeJoke();
  state.jokes.push(id);showSequence(S.jokes[id],()=>{explore();maybeJoke();},'joke');
 }
 function queueJoke(id){if(!state.jokes.includes(id)&&!queue.includes(id))queue.push(id);}
 function begin(){
  if(started)return;started=true;audio.unlock();audio.cue('beep');caption('BEEP BEEP — from the kitchen',.6);
  state.phase='sleeping';render();announce('Desiree is asleep in bed. Click her or the scene to wake her.');
 }
 function wake(){
  if(state.phase!=='sleeping')return;
  state.phase='waking';transition=0;render();announce('Desiree is sitting up sleepily.');
  if(reduced.matches)finishWake();else startLoop();
 }
 function finishWake(){
  showSequence(S.intro,()=>{state.phase='getup';render();announce('Click the bed or scene to get Desiree out of bed.');});
 }
 function caption(text,duration){$('#caption').textContent=text;captionTime=duration;}
 function getUp(){
  if(state.phase!=='getup')return;state.phase='gettingup';transition=0;render();startLoop();
 }
 function finishGetUp(){
  state.hasLeftBed=true;clearSpeech();state.phase='crashreaction';transition=0;x=target=105;
  audio.cue('clatter');caption('CRASH! — from the kitchen',1.6);render();
  announce('A plate crashes. Desiree startles and turns toward the kitchen.');
  if(reduced.matches)finishCrashReaction();else startLoop();
 }
 function finishCrashReaction(){showSequence(S.clatter,explore);}
 function startRun(){state.phase='run';transition=0;audio.play('tippie');whineTime=1.1;caption('Tippie gives a little whine.',1.1);render();announce('Tippie whines and runs into the living room. Follow when you are ready.');startLoop();}
 function startTippieDeparture(){state.phase='tippieglance';transition=0;render();announce('Tippie freezes, tilts her head guiltily, and glances toward the living room.');if(reduced.matches)startRun();else startLoop();}
 function finishDiscoveryArrival(){showSequence(S.discovery,startTippieDeparture);}
 function finishDiscoveryGlance(){state.phase='dialogue';render();say(...sequence.lines[sequence.index]);$('#speech').focus();}
 function enter(room){
  if(!R.routes[state.room].includes(room))return;
  audio.stop(false,true);kitchenMusic=0;if(state.room==='living'){state.photoStraight=false;photoTiltTime=.55;}pendingRoom=null;if(room==='kitchen')state.guardCushion=false;state.room=room;x=target=room==='bedroom'?78:room==='living'?35:105;clearSpeech();$('#observation').hidden=true;
  if(room==='kitchen'&&!state.discovered){state.discovered=true;kitchenMusic=4;state.phase='discoveryarrival';transition=0;discoveryTime=0;target=x;render();announce('Desiree stops in the doorway, eyes wide at the open refrigerator and three suspects.');if(reduced.matches)finishDiscoveryArrival();else startLoop();}
  else if(room==='living'&&state.tippieGone&&!state.crumbHidden)startCrumbGag();
  else {explore();maybeJoke();}
 }
 function exitSide(from,to){return from==='bedroom'&&to==='bathroom'?'up':['bedroom','bathroom','kitchen','living'].indexOf(to)<['bedroom','bathroom','kitchen','living'].indexOf(from)?'left':'right';}
 function move(room,instant=false){
  if(state.phase!=='explore'||!R.routes[state.room].includes(room))return;
  if(instant||reduced.matches){enter(room);return;}
  pendingRoom=room;const side=exitSide(state.room,room);target=state.room==='bedroom'?75:side==='left'?20:435;startLoop();
 }
 function hotspot(label,id,box,extra=''){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',label);b.dataset.id=id;b.className=extra;
  if(box)b.style.cssText='left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[3]+'%;';
  $('#targets').append(b);return b;
 }
 function render(){
  $('#snack-game').dataset.phase=state.phase;$('#snack-game').dataset.room=state.room;$('#snack-game').dataset.peeked=String(state.peeked);$('#snack-game').dataset.inBed=String(state.room==='bedroom'&&state.phase!=='end'&&(!state.hasLeftBed||sequence?.lines===S.ending||['snuggle','endingready'].includes(state.phase)));
  $('#snack-game').dataset.ending=String(sequence?.lines===S.ending||['snuggle','endingready'].includes(state.phase));
  $('#status').classList.toggle('sr-only',['replay','snuggle','endingready'].includes(state.phase));
  $('#room').textContent=state.phase==='end'?'The End':state.phase==='replay'?'The midnight snack':rooms[state.room];
  $('#targets').replaceChildren();$('#count').textContent=state.found.length-((state.phase==='clueflight'||detailNew)?1:0);
  $('#bag').disabled=!['explore','end'].includes(state.phase);$('#hint').disabled=state.phase!=='explore';
  $('#bag').classList.toggle('ready',R.ready(state)&&state.phase==='explore');$('#the-end').hidden=state.phase!=='end';
  $('#tools').hidden=['replay','end','snuggle','endingready'].includes(state.phase)||sequence?.lines===S.ending||state.room==='bedroom'&&!state.hasLeftBed;$('#end-actions').hidden=state.phase!=='end';$('#episodes').hidden=state.phase==='end';
  if(state.phase==='sleeping')hotspot('Wake Desiree','wake',[37,34,22,46]);
  if(['snuggle','endingready'].includes(state.phase))hotspot('Show The End','show-end',[0,0,100,100],'finale-continue');
  if(state.phase==='getup')hotspot('Get out of bed','bed',[37,34,22,46]);
  if(state.phase==='explore'){
   if(state.room==='kitchen'){
    hotspot(state.fridgeOpen?'Close the refrigerator':'Open the refrigerator','fridge',[7,18,19,47]);
    hotspot('Inspect Jose’s fork','fork',[33,35,13,9]);hotspot('Inspect the gravy paw print','max',[53,35,18,10]);
    hotspot('Look at Max','max-pet',[54,69,12,24]);hotspot('Inspect Arlo’s lid','arlo',[73,69,14,24]);hotspot('Look at the empty dish','dish',[51,87,16,10]);
   }
   if(state.room==='living'){
    hotspot('Look at the couch','couch',[44,35,51,45]);
    hotspot('Look at the family portrait','family-photo',[33.5,12,18,23]);hotspot(state.photoStraight?'Look at Max’s portrait':'Straighten Max’s portrait','max-photo',[26.3,33.5,7.4,14]);
    hotspot('Look at Arlo’s portrait','arlo-photo',[33.5,34.5,5.9,12]);hotspot('Look at Tippie’s portrait','tippie-photo',[39.7,34.5,5.9,12]);hotspot(state.guardCushion?'Talk to Arlo guarding the cushion':'Look at the loose cushion',state.guardCushion?'arlo-guard':'cushion',[55,79,10,18]);
    if(state.tippieGone)hotspot(state.peeked?'Inspect Tippie’s gravy nose':'Ask Tippie to peek out','tippie',[62,79,15,18]);
    hotspot('Look through the window','window',[6,12,20,39]);
   }
   if(state.room==='bedroom'){hotspot('Talk to Jose','jose',[62,34,18,28]);hotspot('Look under Jose’s pillow','pillow',[62,38,10,14]);}
   for(const room of R.routes[state.room]){
    const side=exitSide(state.room,room),box=state.room==='bedroom'?[room==='bathroom'?8:15,32,room==='bathroom'?7:8,20]:state.room==='kitchen'&&side==='left'?[0,room==='bedroom'?51:76,7,24]:null;
    const b=hotspot('Walk to '+room,'room:'+room,box,'exit '+side);b.dataset.destination=room[0].toUpperCase()+room.slice(1);b.title=b.dataset.destination;
   }
   announce(state.found.length+' of 4 clues. '+(R.ready(state)?'Open Clues to arrange the event pictures.':'Left-click to explore; right-click to observe.'));
  }
  if(state.phase==='end')announce('The End. Episode 3 coming soon. Choose Episode to play another mystery, or Start over to play again.');
  draw();
 }
 function draw(){
  const s=sequence?.lines[sequence.index]?.[0]||'';
  $('#snack-game').dataset.petGag=gag||'';$('#snack-game').dataset.guardCushion=String(state.guardCushion);$('#snack-game').dataset.pawOffered=String(state.pawOffered);$('#snack-game').dataset.pillowSeen=String(state.pillowSeen);
  $('#snack-game').dataset.snackSearch=String(state.phase==='end'&&(reduced.matches||endTime>=2.6&&endTime<6.8));
  $('#snack-game').dataset.photoStraight=String(state.photoStraight);$('#snack-game').dataset.crumbHidden=String(state.crumbHidden);$('#snack-game').dataset.buffetSeen=String(state.buffetSeen);
  const straighten=state.phase==='picturefix'?Math.max(0,Math.min(1,(transition-.65)/.2)):0,fixingPicture=state.phase==='picturefix'&&transition>=.65;
  const photoAngle=state.photoStraight?0:state.phase==='picturefix'?.18*(1-straighten):reduced.matches?.18:.18*Math.min(1,photoTiltTime/.55);
  const ending=sequence?.lines===S.ending||['snuggle','endingready'].includes(state.phase);
  const spin=state.phase==='end'?(reduced.matches?1:Math.max(0,Math.min(1,(endTime-.6)/1.6))):0,angle=(1-spin)*Math.PI*4,radius=(1-spin)*(1-spin)*90;
  $('#episode-three').hidden=state.phase!=='end'||(!reduced.matches&&endTime<.6);
  $('#episode-three').style.opacity=String(Math.min(1,spin*4));$('#episode-three').style.transform=`translate(${Math.cos(angle)*radius}px,${Math.sin(angle)*radius}px) rotate(${(1-spin)*720}deg) scale(${.2+.8*(1-(1-spin)**3)})`;
  $('#snack-game').dataset.episodeThreeReady=String(state.phase==='end'&&spin>=1);
  const inCartoon=state.phase==='replay',fraction=replayTime/durations[replay];
  $('#cartoon-line').hidden=!(inCartoon&&replay===0&&fraction>=.44&&fraction<.65);
  $('#snack-game').dataset.cartoonAct=inCartoon?String(replay):'';
  $('#snack-game').dataset.cartoonMoment=inCartoon&&replay===3?(fraction>=.79?'tippie-runs':fraction>=.65?'tippie-hears-footsteps':'tippie-eats'):'';
  const reacting=state.phase==='crashreaction',crashLine=sequence?.lines===S.clatter,hearingCrash=reacting||crashLine;
  const discovery=state.room==='kitchen'&&(state.phase==='discoveryarrival'||state.phase==='discoveryglance'||sequence?.lines===S.discovery);
  const lookingBack=discovery&&(state.phase==='discoveryglance'||sequence?.index===2);
  $('#snack-game').dataset.discoveryReaction=discovery?(state.phase==='discoveryarrival'?'surprised':lookingBack?'glancing-back':'suspicious'):'';
  const turned=hearingCrash&&(!reacting||transition>=.35||reduced.matches);
  $('#snack-game').dataset.crashReaction=hearingCrash?(turned?'turned-to-kitchen':'startled'):'';
  SnackArt($('#scene'),state,{time,x,awake:started&&state.phase!=='sleeping',reduced:reduced.matches,walking:Math.abs(target-x)>.5,facing:fixingPicture?'back':turned||lookingBack?'left':target>x+.5?'right':target<x-.5?'left':'front',expression:hearingCrash||state.phase==='discoveryarrival'?'startled':discovery?'suspicious':'neutral',startleLift:reacting&&!turned&&!reduced.matches?Math.sin(transition/.35*Math.PI)*2:0,
   progress:state.phase==='waking'?Math.min(1,transition/1.1):state.phase==='gettingup'?Math.min(1,transition/1.8):state.phase==='run'?Math.min(1,transition/1.1):state.phase==='peeking'?Math.max(0,Math.min(1,(transition-.45)/1.35)):Math.min(1,replayTime/durations[replay]),
   extraGag:gag,gagProgress:gag?Math.min(1,transition/extraGags[gag].duration):0,
   fridgeGag:state.phase==='fridgegag',fridgeProgress:Math.min(1,transition/3),crumbGag:state.phase==='crumbgag',crumbProgress:state.phase==='crumbgag'?Math.min(1,transition/2.2):state.crumbHidden?1:0,photoAngle,fixingPicture,
   discoveryPets:discovery,discoveryTime,tippieReaction:discovery||state.phase==='tippieglance',tippieLookRight:lookingBack||state.phase==='tippieglance',
   running:state.phase==='run',peeking:state.phase==='peeking',peekTail,speaker:s,talking:tw.isActive($('#line')),reaction:reaction>0,
   laughing:endingLaugh>0||reaction>0,ending,noticePets:sequence?.lines===S.ending&&sequence.index===2,snuggleProgress:state.phase==='snuggle'?Math.min(1,transition/2.2):state.phase==='endingready'?1:0,endTime,acorn:acorn>0,event:state.phase==='replay'?replay:undefined,playback:state.phase==='replay',end:state.phase==='end'});
  $('#scene').setAttribute('aria-label',state.phase==='replay'?S.clues[R.order[replay]].title:state.phase==='end'?'The End. Desiree, Jose, Max, Arlo, and Tippie wave.':rooms[state.room]+'. '+(state.room==='living'&&state.tippieGone?(state.peeked?'Tippie peeks out with gravy on her nose.':'Tippie hides under the blue-green couch with her tail wagging.'):''));
 }
 function observe(id){
  if(state.phase!=='explore')return;target=x;pendingRoom=null;clearSpeech();
  $('#observation').hidden=false;$('#observation').textContent=S.observations[id]||S.observations[state.room];$('#announcement').textContent=$('#observation').textContent;
 }
 function act(id){
  if(id==='show-end'){requestEnd();return;}
  if(id==='wake'){wake();return;}
  if(id==='bed'){getUp();return;}
  if(state.phase!=='explore')return;
  $('#observation').hidden=true;
  if(id.startsWith('room:')){move(id.slice(5));return;}
  if(id==='fridge'){
   state.fridgeOpen=!state.fridgeOpen;beepTime=0;
   audio.stop(false,true);if(!state.fridgeOpen){queueJoke('fridge');if(!state.buffetSeen){startFridgeGag();return;}}render();maybeJoke();return;
  }
  if(id==='family-photo'){showAside('familyPhoto');return;}
  if(id==='max-photo'){if(state.photoStraight)showAside('maxPhotoStraight');else startPictureFix();return;}
  if(id==='arlo-photo'){showAside('arloPhoto');return;}
  if(id==='tippie-photo'){showAside('tippiePhoto');return;}
  if(id==='cushion'){startExtraGag('guard');return;}
  if(id==='arlo-guard'){audio.play('arlo',.65);showAside('lawyer');return;}
  if(id==='pillow'){state.pillowSeen=true;showSequence([['Jose','I’d like to speak to my pillow.']],explore);return;}
  if(id==='tippie'&&!state.peeked){state.phase='peeking';transition=0;peekTail=Math.sin(time*12)*.6;audio.play('bark');render();announce('Tippie freezes, then slowly peeks out from under the couch.');startLoop();return;}
  if(R.order.includes(id)){inspect(id);return;}
  if(id==='max-pet'){audio.play('max',.6);startExtraGag('groom');return;}
  if(id==='window'){acorn=3.6;observe('window');startLoop();return;}
  if(id==='jose'){showSequence([['Jose','I’ll save my next dad joke for later. Go solve your mystery!']],explore);return;}
  observe(id);
 }
 function openDialog(id){
  returnFocus=document.activeElement;audio.stop(false,true);kitchenMusic=0;cancelDrag();$(id).showModal();last=0;
 }
 function inspect(id){
  const fresh=R.collect(state,id);detailClue=id;detailNew=fresh;clearSpeech();
  const c=S.clues[id];$('#detail-title').textContent=id==='tippie'?'Tippie’s gravy nose':id==='arlo'?'Arlo’s suspicious accessory':id==='max'?'A very telling paw print':'The abandoned fork';
  $('#detail-art').setAttribute('aria-label',c.caption);SnackArt($('#detail-art'),state,{clue:id,reduced:true});
  $('#detail-caption').textContent=c.caption;
  $('#new-clue-icon').hidden=!fresh;$('#new-clue-text').textContent=fresh?'New clue: '+c.title:'You have already collected this clue.';
  render();openDialog('#detail');$('#detail').tabIndex=-1;$('#detail').focus();
  if(id==='arlo')audio.play('arlo');if(id==='max')audio.play('max');if(id==='tippie')audio.play('tippie');
 }
 function clueComment(id){showSequence([['Desiree',S.clues[id].speech]],()=>{if(id==='tippie'&&!state.pawOffered){startExtraGag('paw');return;}explore();if(returnFocus?.isConnected)returnFocus.focus();maybeJoke();});}
 function finishClueFlight(){
  const id=flight.id;flight=null;$('#clue-flight').hidden=true;glow=1.6;render();clueComment(id);
 }
 function drawClueFlight(){
  if(!flight)return;const p=Math.min(1,transition/.9),ease=1-Math.pow(1-p,3),b=$('#bag .snack-magnifier').getBoundingClientRect();
  const px=flight.x+(b.x+b.width/2-flight.x)*ease,py=flight.y+(b.y+b.height/2-flight.y)*ease-Math.sin(p*Math.PI)*55;
  $('#clue-flight').style.transform=`translate(${px}px,${py}px) translate(-50%,-50%) scale(${1-.8*ease}) rotate(${Math.sin(p*Math.PI)*-9}deg)`;
 }
 function closeDetail(){
  const id=detailClue,fresh=detailNew,source=$('#detail-art').getBoundingClientRect();tw.clear();$('#detail').close();audio.stop(false,true);
  if(fresh&&['arlo','tippie'].includes(id))queueJoke(id);
  detailNew=false;detailClue=null;
  if(!fresh){clueComment(id);return;}
  flight={id,x:source.x+source.width/2,y:source.y+source.height/2};transition=0;state.phase='clueflight';render();
  SnackArt($('#clue-flight-art'),state,{clue:id,reduced:true});$('#clue-flight').hidden=reduced.matches;drawClueFlight();
  announce('The new clue is going into your Clues bag.');
  if(reduced.matches)finishClueFlight();else startLoop();
 }
 function detailAdvance(){closeDetail();}
 function bag(){
  if(!['explore','end'].includes(state.phase))return;
  clearSpeech();$('#feedback').textContent='';renderCards();openDialog('#inventory');
 }
 function renderCards(focusId){
  cancelDrag();$('#cards').replaceChildren();const ready=R.ready(state),solved=ready&&R.solved(state.cards);
  $('#inventory-title').textContent=ready?'Arrange Event Pictures':'Your clues';
  $('#bag-instructions').textContent=ready?'Drag each picture into a numbered space. Keyboard: Space to pick up, arrows to move, Space to drop.':'Find all four clues before arranging the pictures.';
  $('#board-status').textContent=solved?'The pictures are in order. Ready to play!':ready?'Four clues. What happened first?':state.found.length+' of 4 clues collected.';
  $('#play').disabled=$('#picture-hint').disabled=!ready;$('#play').classList.toggle('solved',solved);
  for(let i=0;i<4;i++){
   const slot=document.createElement('div');slot.className='event-slot';slot.dataset.slot=i;
   const pos=document.createElement('span');pos.className='slot-number';pos.textContent=i+1;pos.setAttribute('aria-label','Event position '+(i+1));slot.append(pos);$('#cards').append(slot);
   const id=state.cards[i];if(!id){const empty=document.createElement('p');empty.className='missing-clue';empty.textContent='Clue not found yet';slot.append(empty);continue;}
   const card=document.createElement('section');card.className='card';card.dataset.card=id;card.tabIndex=ready?0:-1;card.setAttribute('aria-label',S.clues[id].title+', position '+(i+1)+' of 4');
   const cv=document.createElement('canvas');cv.width=240;cv.height=140;cv.setAttribute('role','img');cv.setAttribute('aria-label',S.clues[id].title);
   const h=document.createElement('h3');h.textContent=S.clues[id].title;card.append(cv,h);slot.append(card);
   SnackArt(cv,{...state,fridgeOpen:true},{event:R.order.indexOf(id),progress:({fork:.82,max:.48,arlo:.61,tippie:.46})[id],reduced:true});
  }
  if(focusId)document.querySelector('[data-card="'+focusId+'"]')?.focus();
 }
 function slotAt(x,y){
  return [...$('#cards').children].findIndex(slot=>{const r=slot.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top-14&&y<=r.bottom;});
 }
 function previewDrag(to){
  const order=[...state.cards];if(to>=0)R.move(order,order.indexOf(drag.id),to);
  const slots=[...$('#cards').children];
  for(const slot of slots){slot.classList.toggle('drop-target',Number(slot.dataset.slot)===to);const card=slot.querySelector('.card');if(!card||card===drag.el)continue;
   const from=slot.getBoundingClientRect(),dest=slots[order.indexOf(card.dataset.card)].getBoundingClientRect();card.style.transform=`translate(${dest.x-from.x}px,${dest.y-from.y}px)`;
  }
 }
 function reorder(id,to){
  const from=state.cards.indexOf(id);if(to<0||to>=state.cards.length||from===to)return;
  R.move(state.cards,from,to);renderCards(id);if(keyDrag)document.querySelector('[data-card="'+id+'"]')?.classList.add('chosen');
  $('#feedback').textContent=S.clues[id].title+' moved to position '+(to+1)+'.';
 }
 function cancelDrag(){
  if(!drag)return;const old=drag;drag=null;for(const card of document.querySelectorAll('#cards .card'))card.style.transform='';for(const slot of document.querySelectorAll('#cards .drop-target'))slot.classList.remove('drop-target');old.el.classList.remove('dragging');if(old.el.hasPointerCapture?.(old.pointer))old.el.releasePointerCapture(old.pointer);
 }
 function closeBag(){
  if(keyDrag){state.cards=keyDrag.order;keyDrag=null;}
  cancelDrag();$('#inventory').close();render();$('#bag').focus();maybeJoke();startLoop();
 }
 function playReplay(){
  if(!R.ready(state))return;
  if(!R.solved(state.cards)){$('#feedback').textContent='Try another order. You can keep rearranging.';return;}
  cancelDrag();$('#inventory').close();queue=[];keyDrag=null;audio.stop();clearSpeech();$('#caption').textContent='';captionTime=0;state.phase='replay';replay=replayTime=0;replayCue=0;render();announce('The cartoon plays automatically.');startLoop();
 }
 function hint(){
  if(state.phase!=='explore')return;
  const active=$('#targets .hinted');if(active){active.classList.remove('hinted');return;}
  if(R.ready(state)){bag();pictureHint();return;}
  let id=state.room==='kitchen'?['fork','max','arlo'].find(c=>!state.found.includes(c)):state.room==='living'&&!state.found.includes('tippie')?'tippie':null;
  if(!id){const needed=state.found.filter(c=>c!=='tippie').length<3?'kitchen':'living';id='room:'+(state.room==='bedroom'?'kitchen':state.room==='bathroom'?'kitchen':needed==='kitchen'?'kitchen':'living');}
  const b=document.querySelector('[data-id="'+id+'"]');b?.classList.add('hinted');b?.focus();announce('Highlighted area: '+(b?.getAttribute('aria-label')||'Follow the room exit.'));
 }
 function pictureHint(){
  $('#cards .hinted')?.classList.remove('hinted');
  const id=R.order.find((v,i)=>state.cards[i]!==v);
  if(!id){$('#feedback').textContent='Every picture is in the right place. Play the scene!';return;}
  document.querySelector('[data-card="'+id+'"]')?.classList.add('hinted');$('#feedback').textContent=S.clues[id].title+' belongs in position '+(R.order.indexOf(id)+1)+'.';
 }
 function ask(action){
  if(state.phase==='end'&&action==='episodes'){location.href='./index.html';return;}
  confirmAction=action;audio.stop();tw.pause();cancelDrag();
  $('#confirm-title').textContent=action==='restart'?'Start this episode again?':'Return to episode selection?';
  $('#confirm-message').textContent=action==='restart'?'Your clues will return to their hiding places.':'This mystery will start over when you play it again.';
  $('#confirm-yes').textContent=action==='restart'?'Start again':'Return to episodes';$('#confirm').showModal();$('#cancel').focus();document.body.classList.add('paused');
 }
 function dismissConfirm(){if($('#confirm').open)$('#confirm').close();confirmAction=null;document.body.classList.remove('paused');tw.resume();last=0;startLoop();}
 function restart(){
  audio.stop();tw.clear();sequence=null;queue=[];exitGesture=null;flight=null;$('#clue-flight').hidden=true;detailNew=false;detailClue=null;cancelDrag();keyDrag=null;
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  state=R.fresh();started=false;audio.on=true;$('#sound').textContent='Sound: on';$('#sound').setAttribute('aria-pressed','true');x=target=105;pendingRoom=null;time=transition=captionTime=beepTime=musicTime=glow=reaction=acorn=whineTime=discoveryTime=peekTail=endingLaugh=endTime=0;musicNote=0;musicMode='silent';kitchenMusic=0;endRequested=snugglePurr=false;photoTiltTime=.55;pictureStartX=105;photoFixedAt=136;gag=null;
  $('#caption').textContent='';$('#observation').hidden=true;$('#the-end').hidden=true;clearSpeech();render();begin();resume();startLoop();
 }
 function frame(now){
  raf=0;if(suspended||document.hidden)return;
  const dt=last?Math.min((now-last)/1000,.05):0;last=now;
  updateMusic(dt);
  if(!modal()){
   audio.tick(dt);
   if(started){time+=dt;photoTiltTime=Math.min(.55,photoTiltTime+dt);endingLaugh=Math.max(0,endingLaugh-dt);if(state.phase==='end')endTime+=dt;reaction=Math.max(0,reaction-dt);acorn=Math.max(0,acorn-dt);glow=Math.max(0,glow-dt);$('#bag').classList.toggle('new-clue',glow>0);}
   if(whineTime>0){whineTime=Math.max(0,whineTime-dt);const m=audio.media.get('tippie');if(m){m.volume=.45*Math.min(1,whineTime/.2);if(!whineTime){m.pause();m.currentTime=0;}}}
   if(captionTime>0){captionTime-=dt;if(captionTime<=0)$('#caption').textContent='';}
   if(started&&state.fridgeOpen&&state.phase!=='replay'&&state.phase!=='end'){
    beepTime+=dt;if(beepTime>=3.5){beepTime=0;audio.cue('beep');caption('BEEP BEEP — from the kitchen',.55);}
   }
   if(state.phase==='petgag'){transition+=dt;if(transition>=extraGags[gag].duration)finishExtraGag();}
   if(state.phase==='fridgegag'){transition+=dt;if(transition>=3)finishFridgeGag();}
   if(state.phase==='crumbgag'){const previous=transition;transition+=dt;if(previous<.55&&transition>=.55)audio.cue('rustle');if(transition>=2.2)finishCrumbGag();}
   if(state.phase==='picturefix'){transition+=dt;const u=Math.min(1,transition/.65),smooth=u*u*(3-2*u);x=pictureStartX+(136-pictureStartX)*smooth;if(transition>=.85)finishPictureFix();}
   if(state.phase==='snuggle'){transition+=dt;if(!snugglePurr&&transition>=1.6){snugglePurr=true;audio.play('arlo',.45);}if(transition>=2.2||reduced.matches)finishSnuggle();}
   if(state.phase==='clueflight'){transition+=dt;drawClueFlight();if(transition>=.9||reduced.matches)finishClueFlight();}
   if(state.phase==='tippieglance'){transition+=dt;if(transition>=.75)startRun();}
   if(state.phase==='discoveryarrival'||sequence?.lines===S.discovery)discoveryTime+=dt;
   if(state.phase==='discoveryarrival'){transition+=dt;if(transition>=1.65)finishDiscoveryArrival();}
   if(state.phase==='discoveryglance'){transition+=dt;if(transition>=.65)finishDiscoveryGlance();}
   if(state.phase==='waking'){transition+=dt;if(transition>=1.1)finishWake();}
   if(state.phase==='crashreaction'){transition+=dt;if(transition>=.95)finishCrashReaction();}
   if(state.phase==='gettingup'){transition+=dt;if(transition>=1.8||reduced.matches)finishGetUp();}
   if(state.phase==='run'){transition+=dt;if(transition>=1.1||reduced.matches){state.tippieGone=true;explore();announce('Tippie ran into the living room. You can follow her through the right-hand exit.');}}
   if(state.phase==='peeking'){transition+=dt;if(transition>=1.8||reduced.matches){state.peeked=true;explore();announce('Tippie’s head peeks out. Click her face to inspect the gravy.');}}
   if(state.phase==='explore'&&Math.abs(target-x)>.5){
    x+=Math.sign(target-x)*Math.min(Math.abs(target-x),dt*180);
    if(Math.abs(target-x)<=.5&&pendingRoom)enter(pendingRoom);
   }else if(state.phase==='explore'&&pendingRoom)enter(pendingRoom);
   if(state.photoStraight&&state.room==='living'&&state.phase==='explore'&&Math.abs(x-photoFixedAt)>30){state.photoStraight=false;photoTiltTime=0;}
   if(state.phase==='replay'){
    replayTime+=dt;
    while(replayCue<replaySounds[replay].length&&replayTime/durations[replay]>=replaySounds[replay][replayCue][0]){
     const [at,kind,limit]=replaySounds[replay][replayCue++];if(['laugh','max','arlo','bark'].includes(kind))audio.play(kind,limit);else audio.cue(kind);
     if(kind==='clatter')caption('CRASH!',1.5);if(replay===3&&at===.65)caption('TAP… TAP…',1.15);
    }
    if(replayTime>=durations[replay]){
     audio.stop(replay===1,true);if(replay<3){replay++;replayTime=0;replayCue=0;render();}
     else{state.room='bedroom';x=target=105;$('#caption').textContent='';showSequence(S.ending,startSnuggle,'ending');}
    }
   }
   draw();
  }
  raf=requestAnimationFrame(frame);
 }
 function startLoop(){if(!raf&&!suspended&&!document.hidden){last=0;raf=requestAnimationFrame(frame);}}
 function pause(){
  suspended=true;cancelAnimationFrame(raf);raf=0;last=0;audio.stop();tw.pause();cancelDrag();
  if(keyDrag){state.cards=keyDrag.order;keyDrag=null;if($('#inventory').open)renderCards();}
  document.body.classList.add('paused');
 }
 function resume(){if(document.hidden)return;suspended=false;last=0;if(!$('#confirm').open){document.body.classList.remove('paused');tw.resume();}if(audio.on&&started)audio.unlock();startLoop();}
 window.addEventListener('blur',pause);window.addEventListener('focus',resume);window.addEventListener('pagehide',pause);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 reduced.addEventListener('change',()=>{if(reduced.matches)tw.finish();draw();});
 function exitCarryover(e){return e.detail>0&&exitGesture&&exitGesture.room!==state.room&&e.timeStamp-exitGesture.time<500&&Math.hypot(e.clientX-exitGesture.x,e.clientY-exitGesture.y)<8;}
 $('#speech').onclick=e=>{if(!exitCarryover(e))advance();};
 // Some browsers defer audio until the first gesture; no extra start screen is needed.
 const unlockOnGesture=()=>{if(document.hidden)return;if(suspended)resume();if(started&&audio.on&&audio.ctx?.state!=='running')audio.unlock();};
 document.addEventListener('pointerdown',unlockOnGesture,{capture:true});
 document.addEventListener('keydown',unlockOnGesture,{capture:true});
 $('#speech').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();advance();}};
 $('#stage').addEventListener('click',e=>{
  if(e.target.closest('button,#speech')||exitCarryover(e))return;
  if(!started){begin();return;}
  if(state.phase==='sleeping'){wake();return;}
  if(state.phase==='getup'){getUp();return;}
  if(['snuggle','endingready'].includes(state.phase)){requestEnd();return;}
  if(sequence){advance();return;}
  if(state.phase!=='explore')return;
  if(!$('#observation').hidden){$('#observation').hidden=true;return;}
  const b=$('#stage').getBoundingClientRect();pendingRoom=null;target=Math.max(25,Math.min(430,(e.clientX-b.left)/b.width*480));
  if(reduced.matches){x=target;draw();}startLoop();
 });
 $('#targets').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||exitCarryover(e))return;
  if(b.classList.contains('exit')&&e.detail>0){
   // Keep the whole double-click in the room where the exit was chosen.
   exitGesture={room:state.room,time:e.timeStamp,x:e.clientX,y:e.clientY};
  }
  act(b.dataset.id);
 });
 $('#targets').addEventListener('dblclick',e=>{const b=e.target.closest('.exit');if(b&&exitGesture?.room===state.room){e.preventDefault();move(b.dataset.id.slice(5),true);}});
 $('#stage').addEventListener('contextmenu',e=>{e.preventDefault();observe(e.target.closest('[data-id]')?.dataset.id||state.room);});
 $('#stage').addEventListener('keydown',e=>{if(e.shiftKey&&e.key==='F10'){e.preventDefault();observe(e.target.closest('[data-id]')?.dataset.id||state.room);}});
 $('#detail').addEventListener('click',e=>{if(!e.target.closest('button'))detailAdvance();});
 $('#detail').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.target.closest('button')){e.preventDefault();detailAdvance();}});
 $('#detail').addEventListener('cancel',e=>{e.preventDefault();closeDetail();});
 $('#inventory').addEventListener('cancel',e=>{e.preventDefault();closeBag();});
 $('#confirm').addEventListener('cancel',e=>{e.preventDefault();dismissConfirm();});
 $('#bag').onclick=bag;$('#close-bag').onclick=closeBag;$('#play').onclick=playReplay;
 $('#hint').onclick=hint;$('#picture-hint').onclick=pictureHint;
 $('#sound').onclick=()=>{audio.on=!audio.on;if(audio.on)audio.unlock();else audio.stop();$('#sound').textContent='Sound: '+(audio.on?'on':'off');$('#sound').setAttribute('aria-pressed',String(audio.on));};
 $('#again').onclick=()=>ask('restart');$('#restart').onclick=()=>ask('restart');$('#episodes').onclick=()=>ask('episodes');
 for(const b of document.querySelectorAll('.menu-link'))b.onclick=()=>ask('episodes');
 $('#cancel').onclick=dismissConfirm;
 $('#confirm-yes').onclick=()=>{const action=confirmAction;dismissConfirm();if(action==='episodes'){audio.stop();location.href='./index.html';}else restart();};
 $('#cards').addEventListener('pointerdown',e=>{
  const el=e.target.closest('.card');if(!el||!R.ready(state)||e.button!==0)return;
  e.preventDefault();keyDrag=null;$('#cards .chosen')?.classList.remove('chosen');el.focus();drag={id:el.dataset.card,el,pointer:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.classList.add('dragging');
 });
 $('#cards').addEventListener('pointermove',e=>{if(drag&&drag.pointer===e.pointerId){e.preventDefault();drag.el.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px) rotate(-3deg)';previewDrag(slotAt(e.clientX,e.clientY));}});
 $('#cards').addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;const id=drag.id,to=slotAt(e.clientX,e.clientY);
  cancelDrag();reorder(id,to);
 });
 for(const name of ['pointercancel','lostpointercapture'])$('#cards').addEventListener(name,cancelDrag);
 $('#cards').addEventListener('keydown',e=>{
  const el=e.target.closest('.card');if(!el||!R.ready(state))return;
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(keyDrag){keyDrag=null;el.classList.remove('chosen');$('#feedback').textContent='Picture dropped.';}else{keyDrag={id:el.dataset.card,order:[...state.cards]};el.classList.add('chosen');$('#feedback').textContent='Picked up. Use arrows, then Space to drop.';}}
  else if(keyDrag&&e.key.startsWith('Arrow')){e.preventDefault();reorder(keyDrag.id,state.cards.indexOf(keyDrag.id)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));}
  else if(keyDrag&&e.key==='Escape'){e.preventDefault();e.stopPropagation();const id=keyDrag.id;state.cards=keyDrag.order;keyDrag=null;renderCards(id);$('#feedback').textContent='Move cancelled.';}
 });
 for(const id of ['#new-clue-icon','#clue-flight-icon'])$(id).append($('#bag .snack-magnifier').cloneNode(true));
 render();begin();startLoop();
})();
