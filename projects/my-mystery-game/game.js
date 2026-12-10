(() => {
 'use strict';
 const $=s=>document.querySelector(s), S=window.TreeStory,R=window.TreeRules,A=window.TreeArt;
 let tailTime=0,jokeReactionTime=0,speechTime=0,wakeProgress=0,heardClink=false,comfortTime=0,pendingBed=false,maxPlayTime=0,tippieRun=0,gait=0,entryProgress=0,actorDepth=0,pendingExit=null,climb=0,awaitingStart=true,state=R.fresh(),hinted=null,selected=null,steps=0,lastJoke=-1,seed=104729,actorX=150,targetX=150,lastFrame=0,raf=0,returnFocus=null,pendingJoke=null,jokeScene=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const typewriter=window.createTreeTypewriter({reduced});
 function type(el,text){typewriter.write(el,text);if(needsSpeechAnimation())startFrame()}
 const roomNames={bedroom:'The master bedroom',bathroom:'The bathroom',kitchen:'The open kitchen',living:'The living room'};
 const audio={recording:$('#maxmeow'),purr:$('#arlopurr'),laugh:$('#joselaugh'),whimper:$('#tippiewhimper'),ctx:null,on:true,timer:null,beat:0,nodes:new Set(),
  async toggle(){this.on=!this.on;try{if(this.on){this.ctx??=new (window.AudioContext||window.webkitAudioContext)();await this.ctx.resume();this.start()}else{this.stop();await this.ctx?.suspend()}}catch{this.on=false;this.stop();$('#status').textContent='Sound is unavailable here. All sound cues are also described in text.'}$('#sound').textContent=`Sound: ${this.on?'on':'off'}`;$('#sound').setAttribute('aria-pressed',String(this.on));},
  tone(freq,duration=.2,delay=0,volume=.025,end=freq,type='sine'){if(!this.on||!this.ctx||document.hidden||this.ctx.state!=='running')return;const o=this.ctx.createOscillator(),gain=this.ctx.createGain(),t=this.ctx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+duration);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(gain);gain.connect(this.ctx.destination);this.nodes.add(o);o.onended=()=>{this.nodes.delete(o);o.disconnect();gain.disconnect()};o.start(t);o.stop(t+duration+.02)},
  cue(kind){if(kind==='flush'){this.flush()}else if(kind==='clink'){this.tone(1568,.3,0,.035);this.tone(2093,.25,.17,.02)}else if(kind==='max')this.playRecording(this.recording,.55);else if(kind==='arlo')this.playRecording(this.purr,.65);else if(kind==='tippie')this.playRecording(this.whimper,.65);else if(kind==='laugh')this.playRecording(this.laugh,.5);else this.tone(1047,.3,0,.025,1568)},
  playRecording(recording,volume){if(!this.on||document.hidden)return;recording.pause();recording.currentTime=0;recording.volume=volume;recording.play().catch(error=>{if(error.name!=='AbortError')$('#status').textContent='That sound could not play. The dialogue is still shown on screen.'})},
  flush(){
   if(!this.on||!this.ctx||document.hidden||this.ctx.state!=='running')return;
   const ctx=this.ctx,duration=2.4,timing=duration/5.2,buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);let seed=3819,brown=0;
   for(let i=0;i<data.length;i++){const t=i/ctx.sampleRate,v=t/timing;seed=(seed*16807)%2147483647;const white=seed/2147483647*2-1;brown=(brown+white*.05)/1.025;const swirl=.62+.24*Math.sin(v*(19-2*v))+.14*Math.sin(v*37);const drain=v>1.4&&v<3.8?Math.pow(Math.max(0,Math.sin(v*17+Math.sin(v*5))),2):0;data[i]=white*.5*swirl+brown*1.8+Math.sin(t*(95-7*t)*Math.PI*2)*drain*.18}
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime;source.buffer=buffer;filter.type='lowpass';filter.Q.setValueAtTime(.6,now);filter.Q.linearRampToValueAtTime(3,now+2.4*timing);filter.Q.linearRampToValueAtTime(.5,now+4*timing);filter.frequency.setValueAtTime(2200,now);filter.frequency.exponentialRampToValueAtTime(450,now+2.5*timing);filter.frequency.exponentialRampToValueAtTime(160,now+3.5*timing);filter.frequency.exponentialRampToValueAtTime(1300,now+4.1*timing);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.32,now+.18*timing);gain.gain.linearRampToValueAtTime(.4,now+1*timing);gain.gain.linearRampToValueAtTime(.27,now+2.6*timing);gain.gain.linearRampToValueAtTime(.1,now+3.6*timing);gain.gain.linearRampToValueAtTime(.05,now+4.2*timing);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);this.nodes.add(source);source.onended=()=>{this.nodes.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};source.start();source.stop(now+duration);
   this.tone(190,.09,0,.035,90,'triangle');for(let i=0;i<7;i++)this.tone(100-i*6,.16*timing,(2.4+i*.13)*timing,.018,40+i*3,'sine');
  },
  start(){if(awaitingStart)return;if(!state.bathroomVisited&&state.room==='bedroom'&&this.on&&this.ctx?.state==='running')openingClinks.start();if(this.timer||document.hidden||!this.on)return;const notes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23];this.timer=setInterval(()=>{this.tone(notes[this.beat++%notes.length],.6,0,.009)},850)},
  stop(){openingClinks.stop();for(const recording of [this.recording,this.purr,this.laugh,this.whimper]){recording.pause();recording.currentTime=0}clearInterval(this.timer);this.timer=null;for(const node of this.nodes){try{node.stop()}catch{ /* Already ended. */ }}this.nodes.clear()}
 };
 const openingClinks=window.createOpeningClinks({media:$('#openingclink'),canPlay:()=>!awaitingStart&&!state.bathroomVisited&&state.room==='bedroom'&&['opening','gettingup','gettingin','explore'].includes(state.phase)&&audio.on&&!document.hidden&&audio.ctx?.state==='running',caption:visible=>{$('#soundcaption').hidden=!visible;if(visible&&!state.hasLeftBed&&!heardClink){heardClink=true;wakeProgress=reduced.matches?1:0;if(needsWakeAnimation())startFrame();else draw()}},onError:()=>{openingAudioStarted=false;$('#status').textContent='The opening clinks could not play. Check Sound or click the scene to try again.'}});
 function rng(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
 function say(who,text){$('#speaker').textContent=who;$('#speaker').hidden=!who;type($('#line'),text);$('#dialogue-announcement').textContent=who?`${who}: ${text}`:text;$('.conversation').dataset.character=who?who.toLowerCase():'description';$('.conversation').scrollTop=0;positionDialogue();if(needsSpeechAnimation())startFrame()}
 function startJoke(n,automatic=false){
  if(state.phase!=='explore')return;
  if(automatic&&state.jokedRooms.includes(state.room))return;
  const available=R.availableJokes(state,S.jokes.length);
  if(!available.length){if(!automatic)say('Jose','I’ll save my next dad joke for later. Go solve your mystery!');return}
  if(!available.includes(n))n=available[0];
  if(document.querySelector('dialog[open]')){pendingJoke={index:n,automatic};return}
  if(!R.rememberJoke(state,state.room,n,automatic))return;
  lastJoke=n;pendingJoke=null;
  jokeScene={index:0,lines:[['Jose','Hey, Desiree!'],['Jose',S.jokes[n].setup],['Desiree',S.jokes[n].reply],['Jose',S.jokes[n].punchline]],saved:{who:$('#speaker').textContent,text:$('#line').getAttribute('aria-label')||$('#line').textContent,observation:$('#observation').textContent,showObservation:!$('#observation').hidden}};
  cancelAnimationFrame(raf);raf=0;lastFrame=0;targetX=actorX;typewriter.clear();type($('#joke'),'');$('#joke').hidden=true;state.phase='joke';render();$('#actions button')?.focus();
 }
 function nextJoke(){
  if(!jokeScene)return;
  if(jokeScene.index<3){jokeScene.index++;if(jokeScene.index===3){jokeReactionTime=0;audio.cue('laugh')};render();$('#actions button')?.focus();return}
  const saved=jokeScene.saved;jokeScene=null;state.phase='explore';render();say(saved.who,saved.text);$('#observation').textContent=saved.observation;$('#observation').hidden=!saved.showObservation;$('#actions button')?.focus();
 }
 function joke(){if(state.room==='bedroom'||state.phase!=='explore'||state.jokedRooms.includes(state.room)||!R.availableJokes(state,S.jokes.length).length)return;steps++;if(steps<2)return;if(steps===2||rng()<.38){let n=Math.floor(rng()*S.jokes.length);if(n===lastJoke)n=(n+1)%S.jokes.length;startJoke(n,true)}}
 function button(label,action,parent,extra={}){const b=document.createElement('button');b.textContent=label;b.dataset.action=action;Object.assign(b,extra);parent.append(b);return b}
 const objects={
  bedroom:[['Inspect Tippie’s face','nose',61,52,26,16],['Talk to Jose','jose',67,34,17,20]],
  bathroom:[['Flush the toilet','toilet',7,44,17,30],['Look at Tippie','tippie',36,71,13,20],['Pick up the ornament','escape',61,80,15,10],['Pick up Max','paws',49,65,18,15],['Follow the glitter','trail',34,88,40,10]],
  kitchen:[['Follow the glitter','trail',16,83,62,13]],
  living:[['Pick up the tree gown','gown',46,76,32,16],['Look at the tree','tree',58,47,28,25]]
 };
 function observe(id){
  if(state.phase!=='explore')return;
  if(id==='escape')R.noticeOrnament(state);
  if(id==='bed'&&!state.ornamentSeen){say('',S.observations.bedEmpty);return}
  if(id==='nose'||id==='gown'){inspect(id);return}
  if(id.startsWith('room:')){const room=id.slice(5);say('',`That doorway leads to the ${roomNames[room].toLowerCase()}. Left-click to go there.`);return}
  say('',S.observations[id]||S.observations[state.room]);if(id==='escape')startTippieRun();
 }
 function backgroundItem(event){
  const bounds=$('.scene').getBoundingClientRect(),x=(event.clientX-bounds.left)/bounds.width*480,y=(event.clientY-bounds.top)/bounds.height*280;
  if(state.room==='bedroom'){if(x>170&&x<414&&y<232)return 'bed';if(x<140&&y<190)return 'doorway'}
  if(state.room==='bathroom'){if(x>30&&x<105&&y>120&&y<210)return 'toilet';if(x>155&&x<275&&y>135&&y<190)return 'sink';if(x>150&&x<285&&y<135)return 'mirror'}
  if(state.room==='kitchen'){if(x>35&&x<125&&y<190)return 'fridge';if(x>145&&y<185)return 'counter'}
  if(state.room==='living'&&x>258&&y<190)return 'cabinet';
  return state.room;
 }
 function continueScene(){
  if(state.phase==='opening'){action('begin');return}
  if(typewriter.active){typewriter.finish();return}
  if(['bathroomreaction','bathroomafter'].includes(state.phase))finishBathroomReaction();else if(state.phase==='opening')action('begin');else if(state.phase==='joke')nextJoke();else if(state.phase==='replay')action('next');else if(state.phase==='ending')action('restart');
 }
 function startBathroomReaction(){
  stopWalk();state.bathroomReactionDone=true;R.noticeOrnament(state);state.phase='bathroomreaction';say('Desiree',S.entranceYell);render();
 }
 function finishBathroomReaction(){if(state.phase==='bathroomafter'){state.bathroomAfter++;if(state.bathroomAfter===1){say('Max',`“${S.petSpeech.max}”`);audio.cue('max')}else if(state.bathroomAfter===2){state.bathroomLaughDone=true;audio.cue('laugh');say('Jose','Ha ha ha!')}else{state.phase='explore';render();return}render();return}state.phase='explore';$('#observation').textContent='Tippie cocks her head, then runs toward the bedroom.';$('#observation').hidden=false;startTippieRun()}
 function laughingNow(){return !audio.laugh.paused&&!audio.laugh.ended||state.phase==='joke'&&jokeScene?.index===3}
 function speakingNow(){
  if($('#detail').open){if(typewriter.isActive($('#detailspeech')))return 'Desiree';if(typewriter.isActive($('#petline')))return $('#petline').dataset.character==='max'?'Max':'Tippie';return ''}
  return typewriter.isActive($('#line'))&&!$('#speaker').hidden?$('#speaker').textContent:'';
 }
 function needsTailAnimation(){return !awaitingStart&&state.tippieArrived&&state.room==='bedroom'&&!reduced.matches&&!document.querySelector('dialog[open]')}
 function needsSpeechAnimation(){return !awaitingStart&&!reduced.matches&&(!!speakingNow()||laughingNow()||needsTailAnimation()||state.phase==='joke'&&jokeScene?.index===3&&jokeReactionTime<1.4)}
 function needsWakeAnimation(){return !awaitingStart&&state.phase==='opening'&&!state.hasLeftBed&&heardClink&&wakeProgress<1&&!reduced.matches}
 function needsComfortAnimation(){return !awaitingStart&&state.phase==='opening'&&state.restingBed&&!reduced.matches&&!document.querySelector('dialog[open]')}
 function needsMaxAnimation(){return !awaitingStart&&state.room==='bathroom'&&!state.found.includes('escape')&&['explore','bathroomreaction','bathroomafter'].includes(state.phase)&&!reduced.matches&&!document.querySelector('dialog[open]')}
 function startTippieRun(){
  if(!state.ornamentSeen||state.tippieArrived||state.phase!=='explore'||document.querySelector('dialog[open]'))return false;
  stopWalk();tippieRun=0;state.phase='tippierun';$('#game').dataset.moving='true';render();
  if(reduced.matches)finishTippieRun();else startFrame();return true;
 }
 function finishTippieRun(){
  state.tippieArrived=true;state.phase='explore';$('#game').dataset.moving='false';lastFrame=0;render();
  if($('#observation').hidden){$('#observation').textContent='Tippie runs into the bedroom and hops into bed with Jose.';$('#observation').hidden=false;}
  if(state.bathroomReactionDone&&!state.bathroomLaughDone){state.phase='bathroomafter';state.bathroomAfter=0;say('Desiree',S.afterTippie);render();}
  if(pendingJoke!==null)startJoke(pendingJoke.index,pendingJoke.automatic);
 }
 function renderArlo(){
  $('#pet-hotspots').replaceChildren();let box=null;
  if(state.phase==='replay')box=state.replay===3?[74,64,13,24]:[76,68,14,25];
  else if(['explore','joke'].includes(state.phase))box=state.room==='bathroom'?[74,66,13,23]:state.room==='living'?[83,74,10,21]:null;
  if(!box)return;
  const b=button('Pet Arlo','arlo',$('#pet-hotspots'));b.className='hotspot';b.style.cssText=`left:${box[0]}%;top:${box[1]}%;width:${box[2]}%;height:${box[3]}%;`;
 }
 function positionDialogue(){
  const box=$('.conversation'),who=$('#speaker').hidden?'':$('#speaker').textContent;
  let x=22,y=9,width=56,anchor='description';
  if(who){
   let headX,headY;
   if(who==='Desiree'){headX=(state.phase==='opening'?234:actorX+20)/480*100;headY=state.phase==='opening'?32:(108-60*actorDepth)/280*100}
   else if(who==='Jose'){headX=73;headY=37;if(state.room!=='bedroom'){headX=4;headY=54;anchor='offscreen'}}
   else if(who==='Max'){headX=56;headY=73}
   else if(who==='Arlo'){headX=state.room==='living'?87:79;headY=73}
   else if(who==='Tippie'){headX=state.room==='bedroom'?74:41;headY=state.room==='bedroom'?62:76}
   if(headX!=null){width=40;x=headX<30?headX+5:headX-width/2;y=Math.max(26,Math.min(52,headY-18));if(anchor==='offscreen'){x=3;y=12}x=Math.max(2,Math.min(98-width,x));if(anchor!=='offscreen')anchor=who.toLowerCase()}
  }
  box.style.left=`${x}%`;box.style.top=`${y}%`;box.style.width=`${width}%`;box.dataset.anchor=anchor;
  box.style.maxHeight='44%';
  if(!$('#observation').hidden||!$('#joke').hidden){
   const scene=$('.scene').getBoundingClientRect(),narration=$('.scene-narration').getBoundingClientRect(),speech=box.getBoundingClientRect();
   if(speech.left<narration.right&&speech.right>narration.left&&speech.top<narration.bottom+8&&speech.bottom>narration.top){
    const top=narration.bottom-scene.top+8;box.style.top=`${top}px`;box.style.maxHeight=`${Math.max(20,scene.height-top-8)}px`;
   }
  }

 }
 function draw(){positionDialogue();const speaker=speakingNow(),laughing=laughingNow(),mouthOpen=(speaker||laughing)?(reduced.matches?1:Math.floor(speechTime*8)%3):0;const dadJokeReaction=state.phase==='joke'&&jokeScene?.index===3&&!typewriter.isActive($('#line'));const face={speaker,mouthOpen,laughing,dadJokeReaction,reactionTime:reduced.matches?.7:jokeReactionTime,reactionShift:dadJokeReaction&&!reduced.matches?Math.sin(jokeReactionTime*12)*Math.max(0,1-jokeReactionTime/1.2)*3.2:0};$('#game').dataset.reaction=dadJokeReaction?'smiling-eye-roll':'';A($('#scene'),state.phase==='opening'?'opening':state.phase==='replay'?`event${state.replay}`:state.phase==='ending'?'bedroom':state.room,{...face,tailWag:needsTailAnimation()&&tailTime%7>4&&tailTime%7<5.2?Math.sin((tailTime%7-4)*18)*Math.sin((tailTime%7-4)/1.2*Math.PI):0,x:actorX,maxPlay:maxPlayTime,expression:['bathroomreaction','tippierun'].includes(state.phase)?'exasperated':'neutral',wake:!state.hasLeftBed?wakeProgress:null,comfort:state.phase==='opening'&&state.restingBed,comfortTime,reclined:state.restingBed,stride:!reduced.matches&&(state.phase==='enteringbedroom'||state.phase==='explore'&&(Math.abs(targetX-actorX)>.5||pendingExit))?Math.sin(gait):0,depth:actorDepth,tippieVisible:state.tippieArrived,tippieArrived:state.tippieArrived,tippieRun:state.phase==='tippierun'?tippieRun:null,climb:state.phase==='gettingup'?climb:state.phase==='gettingin'?1-climb:null,picked:state.found.includes('escape')});if($('#detail').open)A($('#detailart'),$('#detail').dataset.clue,face)}
 function render(){$('#scene').classList.remove('inspectable');$('#game').dataset.phase=state.phase;draw();if(needsTailAnimation())startFrame();if(state.bathroomVisited||state.room!=='bedroom'||!['opening','gettingup','gettingin','explore'].includes(state.phase))openingClinks.stop();else if(audio.ctx?.state==='running')audio.start();$('#room').textContent=state.phase==='replay'?`What really happened · ${state.replay+1} / 4`:roomNames[state.room];$('#count').textContent=`${state.found.length} / 4 pictures`;$('#badge').textContent=state.found.length;$('#hotspots').replaceChildren();$('#actions').replaceChildren();renderArlo();$('#hint').disabled=state.phase!=='explore';$('#bag').disabled=!['explore','ending'].includes(state.phase);
 if(state.room==='bedroom'&&['opening','explore'].includes(state.phase)){const bed=button(state.phase==='opening'?'Get out of bed':'Get into bed','bed',$('#hotspots'));bed.className='hotspot bed-target';bed.style.cssText='left:37%;top:34%;width:22%;height:46%;z-index:3'}
 if(state.phase==='gettingin'){$('#status').textContent='Desiree is climbing into bed and pulling up the covers…';return}
 if(state.phase==='bathroomafter'){button('Continue','bathroom-next',$('#actions'));$('#status').textContent='Click to reveal or continue the conversation with Max.';return}
 if(state.phase==='bathroomreaction'){button('Continue','bathroom-next',$('#actions'));$('#status').textContent='Desiree looks exasperated as she spots Max playing with her ornament. Click the scene to reveal or continue.';if(needsMaxAnimation())startFrame();return}
 if(state.phase==='tippierun'){$('#status').textContent='Tippie is running from the bathroom into the bedroom…';return}
 if(state.phase==='enteringbedroom'){$('#status').textContent='Desiree is coming through the bedroom doorway…';return}
 if(state.phase==='gettingup'){$('#status').textContent='Desiree is getting out of bed…';return}
 if(state.phase==='joke'){const [who,text]=jokeScene.lines[jokeScene.index];say(who,text);button(jokeScene.index===3?'Back to exploring':'Continue joke','joke-next',$('#actions'));$('#status').textContent='Exploring is paused. Left-click the scene to reveal or continue Jose’s joke.';return}
 if(state.phase==='opening'){say('',state.hasLeftBed?'Desiree is back under the covers, lying on her side with her back toward Jose. He gently rubs her back. Click the bed to get up again.':S.opening);$('#status').textContent='Left-click the scene to get out of bed.';if(needsComfortAnimation()||needsWakeAnimation()||needsSpeechAnimation())startFrame();return}
 if(state.phase==='replay'){button(state.replay===3?'See the ending':'Next moment','next',$('#actions'));say('',S.replay[state.replay]);$('#status').textContent='Left-click the scene to reveal the line, then click again for the next moment.';return}
 if(state.phase==='ending'){button('Play again','restart',$('#actions'));say('Desiree',S.ending);$('#joke').hidden=false;$('#joke').dataset.character='description';type($('#joke'),S.joseEnding);$('#status').textContent='Chapter complete. Your treasured ornament is back, and the mystery is solved.';return}
 for(const [label,id,x,y,w,h] of objects[state.room]){if(id==='nose'&&!state.tippieArrived||id==='tippie'&&state.tippieArrived)continue;const b=button(label,id,$('#hotspots'));b.className='hotspot';b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%;`;if(id===hinted)b.classList.add('hinted')}
 for(const destination of R.routes[state.room]){const exit=button(`Walk to ${destination==='living'?'living room':destination}`,`room:${destination}`,$('#actions'));exit.setAttribute('aria-label',exit.textContent);exit.title='';exit.textContent='';exit.className='room-exit';exit.dataset.side=state.room==='bedroom'&&destination==='bathroom'?'up':['bedroom','bathroom','kitchen','living'].indexOf(destination)<['bedroom','bathroom','kitchen','living'].indexOf(state.room)?'left':'right';}
 if(R.ready(state))button('Arrange event pictures','arrange',$('#actions'));
 $('#status').textContent=R.ready(state)?'All four pictures found! Open Clues to put the events in order.':'Left-click to walk, pick up, or talk. Right-click to look closely. Click a doorway to change rooms.';if(needsMaxAnimation())startFrame();
 }
 function openDialog(id){if(state.phase==='explore')stopWalk();returnFocus=document.activeElement;$(id).showModal()}
 function closeDialog(id){$(id).close();if(returnFocus?.isConnected)returnFocus.focus()}
 function inspect(id){$('#detail').dataset.clue=id;if(id==='nose'&&!state.tippieArrived)return;if(id==='escape')R.noticeOrnament(state);const isNew=R.collect(state,id);$('#detailtitle').textContent=id==='escape'?'The special ornament':id==='paws'?'Max’s paws':id==='gown'?'The tree gown':'Tippie’s face and nose';$('#detailart').setAttribute('aria-label',$('#detailtitle').textContent);A($('#detailart'),id);type($('#detailtext'),S.clues[id].caption);$('#detailspeech').hidden=!S.clues[id].speech;type($('#detailspeech'),S.clues[id].speech?`Desiree: ${S.clues[id].speech}`:'');const pet=id==='nose'?'tippie':null;$('#petline').hidden=!pet;$('#petline').dataset.character=pet||'narrator';type($('#petline'),pet?`${pet==='max'?'Max':'Tippie'}: “${S.petSpeech[pet]}”`:'');$('#newpicture').textContent=isNew?`A new event picture appears in Clues: ${S.clues[id].title}.`:'You have already collected this picture.';audio.cue(id==='paws'?'max':id==='nose'?'tippie':id==='escape'?'clink':'clue');if(id==='nose')audio.cue('laugh');hinted=null;render();openDialog('#detail');joke();if(needsSpeechAnimation())startFrame()}
 function stopWalk(){pendingBed=false;$('#game').dataset.moving='false';cancelAnimationFrame(raf);raf=0;lastFrame=0;pendingExit=null;targetX=actorX}
 function enterRoom(room){
  const forward=['bedroom','bathroom','kitchen','living'].indexOf(room)>['bedroom','bathroom','kitchen','living'].indexOf(state.room);
  stopWalk();audio.whimper.pause();audio.whimper.currentTime=0;audio.purr.pause();audio.purr.currentTime=0;state.room=room;
  if(room==='bathroom')state.bathroomVisited=true;
  const firstBathroom=room==='bathroom'&&!state.bathroomReactionDone;
  if(room==='bedroom'){type($('#joke'),'');$('#joke').hidden=true}
  actorDepth=0;actorX=targetX=forward?35:410;
  if(room==='bedroom'){actorX=targetX=reduced.matches?105:75;actorDepth=reduced.matches?0:1;if(!reduced.matches){entryProgress=0;state.phase='enteringbedroom';$('#game').dataset.moving='true'}}
  if(firstBathroom){actorDepth=0;actorX=targetX=35;startBathroomReaction();return}
  hinted=null;say('',room==='bedroom'&&!state.tippieArrived?S.rooms.bedroomEmpty:S.rooms[room]);render();if(state.phase==='enteringbedroom')startFrame();else joke();$('#actions button')?.focus();
 }
 function moveRoom(room){if(state.phase!=='explore'||!R.routes[state.room].includes(room))return;
  $('#game').dataset.moving='true';actorDepth=0;pendingExit=room;targetX=state.room==='bedroom'&&room==='bathroom'?75:['bedroom','bathroom','kitchen','living'].indexOf(room)>['bedroom','bathroom','kitchen','living'].indexOf(state.room)?435:20;
  if(reduced.matches){actorX=targetX;enterRoom(room)}else{startFrame();$('#status').textContent='Desiree is walking to the doorway. Click the floor to change direction.'}
 }
 function finishClimb(){state.restingBed=false;state.hasLeftBed=true;$('#game').dataset.moving='false';climb=1;actorDepth=0;state.phase='explore';actorX=targetX=105;say('','Desiree gets out of bed. The sound is coming through the open doorway.');render()}
 function startGettingIn(){state.restingBed=true;stopWalk();climb=0;actorDepth=0;actorX=targetX=105;state.phase='gettingin';$('#game').dataset.moving='true';typewriter.finish();render();if(reduced.matches)finishGettingIn();else startFrame()}
 function finishGettingIn(){state.restingBed=true;climb=1;state.phase='opening';$('#game').dataset.moving='false';lastFrame=0;render()}
 function useBed(){
  if(state.room!=='bedroom')return;
  if(state.phase==='opening'){action('begin');return}
  if(state.phase!=='explore')return;
  pendingExit=null;pendingBed=true;targetX=105;$('#game').dataset.moving='true';
  if(reduced.matches||Math.abs(actorX-105)<1)startGettingIn();else startFrame();
 }
 function bag(){selected=null;hinted=null;renderBag();openDialog('#inventory')}
 function renderBag(){const ready=R.ready(state);$('#bagintro').textContent=ready?'Put the pictures in the order the events happened. Choose a picture, then another to swap them, or use the left and right buttons.':'Pictures appear as you uncover clues. Find all four before arranging them.';$('#cards').replaceChildren();state.cards.forEach((id,i)=>{const card=document.createElement('section');card.className='card'+(id===hinted?' hinted':'')+(id===selected?' selected':'');card.dataset.card=id;const p=document.createElement('span');p.className='position';p.textContent=ready?`POSITION ${i+1}`:'FOUND PICTURE';card.append(p);const cv=document.createElement('canvas');cv.width=160;cv.height=94;cv.setAttribute('role','img');cv.setAttribute('aria-label',S.clues[id].title);card.append(cv);A(cv,`event${R.order.indexOf(id)}`);const h=document.createElement('h3');h.textContent=S.clues[id].title;card.append(h);const b=button(ready?'Select picture':'Collected',`select:${id}`,card,{disabled:!ready});b.setAttribute('aria-label',`Select ${S.clues[id].title}`);b.setAttribute('aria-pressed',String(selected===id));if(ready){const moves=document.createElement('div');moves.className='moves';button('←',`left:${id}`,moves,{disabled:i===0}).setAttribute('aria-label',`Move ${S.clues[id].title} left`);button('→',`right:${id}`,moves,{disabled:i===3}).setAttribute('aria-label',`Move ${S.clues[id].title} right`);card.append(moves)}$('#cards').append(card)});$('#check').disabled=!ready;$('#puzzlehint').disabled=!ready;if(!state.cards.length)$('#cards').textContent='No clues collected yet. The ornament in the bathroom is a good place to start.'}
 function pictureHint(){$('#puzzlefeedback').dataset.character='description';hinted=R.hint(state.cards);renderBag();type($('#puzzlefeedback'),hinted?`Highlighted: ${S.clues[hinted].title}. It belongs in position ${R.order.indexOf(hinted)+1}. Move it there yourself.`:'Every picture is in the right place. Play the scene!')}
 function explorationHint(){if(R.ready(state)){bag();pictureHint();return}let id=state.room==='bathroom'&&!state.found.includes('escape')?'escape':state.room==='bathroom'&&!state.found.includes('paws')?'paws':state.room==='living'&&!state.found.includes('gown')?'gown':state.room==='bedroom'&&state.tippieArrived&&!state.found.includes('nose')?'nose':null;if(id){hinted=id;render();const b=$(`[data-action="${id}"]`);b?.focus();$('#status').textContent=`Highlighted area: ${b.textContent}.`}else{const needed=!state.found.includes('escape')||!state.found.includes('paws')?'bathroom':!state.found.includes('gown')?'living':'bedroom';const path=state.room==='bedroom'?'bathroom':state.room==='kitchen'?(needed==='living'?'living':'bathroom'):state.room==='bathroom'?(needed==='bedroom'?'bedroom':'kitchen'):'kitchen';const b=$(`[data-action="room:${path}"]`);b?.classList.add('hinted');b?.focus();$('#status').textContent=`A clue is still waiting in the ${roomNames[needed].toLowerCase()}. The highlighted route leads that way.`}}
 function action(action){if(action==='bed'){useBed();return}if(action==='bathroom-next'){if(typewriter.active)typewriter.finish();else finishBathroomReaction();return}if(action==='tippie'&&state.phase==='explore'){observe('tippie');return}if(action==='arlo'&&state.phase!=='explore'){audio.cue('arlo');$('#dialogue-announcement').textContent='Arlo: Prrrr…';return}if(action==='joke-next')return nextJoke();if(['joke','gettingup','gettingin','enteringbedroom','tippierun','bathroomreaction','bathroomafter'].includes(state.phase)&&action!=='restart')return;if(action==='restart')return openDialog('#confirm');if(action==='begin'){if(!state.hasLeftBed&&wakeProgress<1)state.restingBed=true;$('#game').dataset.moving='true';state.phase='gettingup';state.room='bedroom';climb=state.restingBed&&!state.hasLeftBed?.35*wakeProgress:0;typewriter.finish();render();if(reduced.matches)finishClimb();else startFrame();return}if(action==='next'){if(state.replay<3){state.replay++;audio.cue(state.replay===1?'tippie':'clink')}else{state.phase='ending';audio.cue('laugh')}render();$('#actions button')?.focus();return}if(action.startsWith('room:'))return moveRoom(action.slice(5));if(action==='arrange')return bag();if(action==='trail'){say('',state.room==='bathroom'?'A trail of gold glitter leads through the kitchen.':'The glitter continues toward the living room.');hinted=null;document.querySelectorAll('.hinted').forEach(el=>el.classList.remove('hinted'));joke();return}if(action==='arlo'){say('Arlo',`“${S.arlo}”`);$('#observation').textContent=S.arloObservation;$('#observation').hidden=false;audio.cue('arlo');joke();return}if(action==='jose'){startJoke((lastJoke+1)%S.jokes.length);return}if(action==='toilet'){audio.cue('flush');say('','The toilet flushes with a swirling rush of water.');return}if(action==='tree'){say('','The tree was on the cabinet, out of Tippie’s reach. But the gown hung down where she could grab it.');joke();return}if(S.clues[action])return inspect(action);if(/^(select|left|right):/.test(action)){const [kind,id]=action.split(':');const i=state.cards.indexOf(id);if(kind==='select'){if(selected&&selected!==id){const j=state.cards.indexOf(selected);[state.cards[i],state.cards[j]]=[state.cards[j],state.cards[i]];selected=null;hinted=null}else selected=selected===id?null:id}else{R.move(state.cards,i,i+(kind==='left'?-1:1));selected=null;hinted=null}renderBag();const b=$(`[data-action="${kind}:${id}"]`);b?.focus();$('#puzzlefeedback').dataset.character='description';type($('#puzzlefeedback'),'Pictures rearranged. You can keep changing them.')}}
 document.addEventListener('keydown',event=>{if(event.key==='Tab')document.body.classList.add('keyboard-navigation')});
 document.addEventListener('pointerdown',()=>document.body.classList.remove('keyboard-navigation'));
 document.addEventListener('click',()=>{if(!$('#observation').hidden){$('#observation').hidden=true;positionDialogue()}},{capture:true});
 const dialogueLayout=new ResizeObserver(()=>positionDialogue());for(const element of [$('.scene'),$('.scene-narration'),$('.conversation')])dialogueLayout.observe(element);
 document.addEventListener('click',event=>{const b=event.target.closest('button');if(!b){const card=event.target.closest('.card');if(card&&R.ready(state))action(`select:${card.dataset.card}`);return;}if(b.dataset.close){closeDialog(`#${b.dataset.close}`);return}if(b.dataset.action)action(b.dataset.action)});
 $('#reveal').onclick=()=>typewriter.finish();
 let openingAudioStarted=false;
 async function unlockOpeningAudio(event){
  if(awaitingStart)return;
  if(openingAudioStarted||!audio.on||event.target.closest?.('#sound'))return;
  openingAudioStarted=true;
  try{audio.ctx??=new (window.AudioContext||window.webkitAudioContext)();await audio.ctx.resume();if(audio.on&&!document.hidden){audio.start()}}catch{$('#status').textContent='Audio could not start. You can still play with the text cues.'}
 }
 document.addEventListener('pointerdown',unlockOpeningAudio,{capture:true});
 document.addEventListener('keydown',event=>{if(['Enter',' ','Tab'].includes(event.key))unlockOpeningAudio(event)},{capture:true});
 function beginChapter(){if(!awaitingStart)return;awaitingStart=false;$('#startscreen').hidden=true;$('#game').hidden=false;render();unlockOpeningAudio({target:$('#startgame')});$('.conversation').focus()}
 $('#startscreen').addEventListener('click',beginChapter);
 $('#startgame').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();beginChapter()}});
 A($('#titleart'),'title');
 $('#sound').onclick=()=>audio.toggle();$('#restart').onclick=()=>action('restart');$('#bag').onclick=bag;$('#hint').onclick=explorationHint;$('#puzzlehint').onclick=pictureHint;
 $('#check').onclick=()=>{if(!R.ready(state))return;if(!R.solved(state.cards)){$('#puzzlefeedback').dataset.character='desiree';type($('#puzzlefeedback'),S.wrong);return}closeDialog('#inventory');state.phase='replay';state.replay=0;$('#joke').hidden=true;render();$('#actions button')?.focus()};
 $('#resetyes').onclick=()=>{tailTime=0;wakeProgress=0;heardClink=false;stopWalk();climb=0;pendingJoke=null;jokeScene=null;typewriter.clear();document.querySelectorAll('dialog[open]').forEach(d=>d.close());audio.stop();state=R.fresh();hinted=null;selected=null;steps=0;lastJoke=-1;seed=104729;actorX=targetX=150;$('#joke').hidden=true;$('#puzzlefeedback').textContent='';audio.on=true;$('#sound').textContent='Sound: on';$('#sound').setAttribute('aria-pressed','true');openingAudioStarted=false;unlockOpeningAudio({target:$('#resetyes')});render();$('#actions button')?.focus()};
 $('.scene').addEventListener('click',event=>{
  if(event.target.closest('button'))return;
  if(state.phase!=='explore'||event.target.closest('.conversation')){continueScene();return}
  pendingBed=false;pendingExit=null;actorDepth=0;const bounds=$('.scene').getBoundingClientRect();targetX=Math.max(25,Math.min(430,(event.clientX-bounds.left)/bounds.width*480));
  $('#game').dataset.moving='true';if(reduced.matches){actorX=targetX;$('#game').dataset.moving='false';draw()}else startFrame();
 });
 $('.scene').addEventListener('pointermove',event=>{
  const inspectable=state.phase==='explore'&&!event.target.closest('button,.conversation')&&backgroundItem(event)!==state.room;
  $('#scene').classList.toggle('inspectable',inspectable);
 });
 $('.scene').addEventListener('pointerleave',()=>$('#scene').classList.remove('inspectable'));
 $('.scene').addEventListener('contextmenu',event=>{
  event.preventDefault();if(state.phase!=='explore')return;
  const target=event.target.closest('[data-action]');observe(target?.dataset.action||backgroundItem(event));
 });
 $('.scene').addEventListener('keydown',event=>{if(event.key==='F10'&&event.shiftKey){event.preventDefault();const target=event.target.closest('[data-action]');observe(target?.dataset.action||state.room)}});
 $('#detail').addEventListener('click',event=>{if(event.target.closest('button'))return;if(typewriter.active)typewriter.finish();else closeDialog('#detail')});
 function frame(t){raf=0;if(document.hidden||!['opening','explore','gettingup','gettingin','enteringbedroom','tippierun','bathroomreaction','joke','ending','replay','bathroomafter'].includes(state.phase))return;const dt=lastFrame?Math.min((t-lastFrame)/1000,.05):0;lastFrame=t;
  speechTime+=dt;if(needsTailAnimation())tailTime+=dt;if(state.phase==='joke'&&jokeScene?.index===3&&!typewriter.isActive($('#line')))jokeReactionTime=Math.min(1.4,jokeReactionTime+dt);
  if(['joke','ending','replay','bathroomafter'].includes(state.phase)){if(needsMaxAnimation())maxPlayTime+=dt;draw();if(needsSpeechAnimation()||needsMaxAnimation()){raf=requestAnimationFrame(frame)}else lastFrame=0;return}
  if(state.phase==='opening'){if(needsWakeAnimation())wakeProgress=Math.min(1,wakeProgress+dt/.8);comfortTime+=dt;draw();if(needsComfortAnimation()||needsWakeAnimation()||needsSpeechAnimation())raf=requestAnimationFrame(frame);else lastFrame=0;return}
  if(needsMaxAnimation())maxPlayTime+=dt;
  if(state.phase==='bathroomreaction'){draw();if(needsMaxAnimation()||needsSpeechAnimation())raf=requestAnimationFrame(frame);else lastFrame=0;return}
  if(state.phase==='tippierun'){tippieRun=Math.min(1,tippieRun+dt/1.05);draw();if(tippieRun===1)finishTippieRun();else raf=requestAnimationFrame(frame);return}
  if(state.phase==='enteringbedroom'){
   gait+=dt*11;entryProgress=Math.min(1,entryProgress+dt/.6);actorDepth=1-entryProgress;actorX=targetX=75+30*entryProgress;draw();
   if(entryProgress===1){state.phase='explore';lastFrame=0;$('#game').dataset.moving='false';render()}else raf=requestAnimationFrame(frame);return;
  }
  if(state.phase==='gettingin'){climb=Math.min(1,climb+dt/1.8);draw();if(climb===1)finishGettingIn();else raf=requestAnimationFrame(frame);return}
  if(state.phase==='gettingup'){climb=Math.min(1,climb+dt/1.8);draw();if(climb===1){lastFrame=0;finishClimb()}else raf=requestAnimationFrame(frame);return}
  const d=targetX-actorX,travel=Math.min(Math.abs(d),dt*180);gait+=travel*.16;actorX+=Math.sign(d)*travel;draw();
  if(Math.abs(targetX-actorX)>.5)raf=requestAnimationFrame(frame);else{
   if(pendingExit==='bathroom'&&state.room==='bedroom'&&actorDepth<1){gait+=dt*11;actorDepth=Math.min(1,actorDepth+dt/.45);draw();raf=requestAnimationFrame(frame);return}
   lastFrame=0;$('#game').dataset.moving='false';if(pendingExit)enterRoom(pendingExit);else if(pendingBed)startGettingIn();else if(needsMaxAnimation()||needsSpeechAnimation()){lastFrame=t;raf=requestAnimationFrame(frame)}
  }
 }
 function startFrame(){if(!raf&&!document.hidden){lastFrame=0;raf=requestAnimationFrame(frame)}}
 function pause(){typewriter.pause();cancelAnimationFrame(raf);raf=0;lastFrame=0;targetX=actorX;pendingExit=null;pendingBed=false;if(!['gettingup','gettingin','enteringbedroom','tippierun'].includes(state.phase))$('#game').dataset.moving='false';audio.stop();audio.ctx?.suspend().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{typewriter.resume();if(['gettingup','gettingin','enteringbedroom','tippierun'].includes(state.phase)||needsMaxAnimation()||needsComfortAnimation()||needsWakeAnimation()||needsSpeechAnimation())startFrame();if(audio.on){audio.ctx?.resume().then(()=>audio.start()).catch(()=>{})}}});
 window.addEventListener('blur',pause);window.addEventListener('focus',()=>{typewriter.resume();if(['gettingup','gettingin','enteringbedroom','tippierun'].includes(state.phase)||needsMaxAnimation()||needsComfortAnimation()||needsWakeAnimation()||needsSpeechAnimation())startFrame();if(audio.on&&!document.hidden)audio.ctx?.resume().then(()=>audio.start()).catch(()=>{})});window.addEventListener('pagehide',pause);
 for(const event of ['playing','ended','pause'])audio.laugh.addEventListener(event,()=>{draw();if(needsSpeechAnimation())startFrame()});
 reduced.addEventListener('change',()=>{if(reduced.matches){typewriter.finish();if(heardClink&&!state.hasLeftBed){wakeProgress=1;draw()}}});
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{if(d.id==='detail'){audio.whimper.pause();audio.whimper.currentTime=0}hinted=null;render();if(returnFocus?.isConnected)returnFocus.focus();if(startTippieRun())return;if(pendingJoke!==null&&state.phase==='explore'&&!document.querySelector('dialog[open]'))startJoke(pendingJoke.index,pendingJoke.automatic)}));
 render();
})();
