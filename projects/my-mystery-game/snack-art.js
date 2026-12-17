/* Original Episode 2 props and staging, using the existing cast renderer. */
window.SnackArt = function(canvas, state, opts={}) {
 const t=opts.time||0, still=opts.reduced, p=opts.progress||0;
 const common={x:opts.x??105,petTime:t,reducedMotion:still,speaker:opts.speaker||'',mouthOpen:opts.talking&&!still?Math.floor(t*8)%3:0,
  sleepyDesiree:state.room==='bedroom'&&!state.hasLeftBed,asleepDesiree:!opts.awake||state.phase==='waking'&&p<.45,
  expression:opts.expression||'neutral',startleLift:opts.startleLift||0,
  dadJokeReaction:!!opts.reaction,reactionTime:.6,arloGuilty:!opts.discoveryPets,tongueOut:!opts.tippieReaction,tippieEager:!opts.tippieReaction,
  tippieHeadTilt:opts.tippieReaction?-.24*(still?1:Math.min(1,(opts.discoveryTime||0)/.55)):0,tippieLookRight:!!opts.tippieLookRight,tippieGravyNose:!!opts.tippieReaction,
  facing:opts.facing||'front',stride:opts.walking&&!still?Math.sin(t*12):0,
  fridgeUpper:opts.event!=null?true:state.fridgeOpen,fridgeLower:opts.event!=null?true:state.fridgeOpen,laughing:opts.laughing};
 if(opts.end){TreeArt(canvas,'curtain',{...common,entrance:1,waving:true,wavePhase:still?0:Math.sin(t*5)});return;}
 if(!opts.clue&&opts.event==null&&state.room==='bedroom'){
  TreeArt(canvas, state.hasLeftBed||state.phase==='gettingup'?'bedroom':'opening',{...common,reclinedJose:true,joseTurn:state.phase==='sleeping'?0:state.phase==='waking'?Math.max(0,Math.min(1,(p-.2)/.7)):1,asleepJose:state.phase==='sleeping'||state.phase==='waking'&&p<.45,sleepWakeProgress:!state.hasLeftBed&&state.phase!=='gettingup'?(state.phase==='sleeping'?0:state.phase==='waking'?p:1):undefined,climb:state.phase==='gettingup'?p:null,wake:opts.awake?1:0,reclined:!state.hasLeftBed&&!opts.awake});
  return;
 }
 TreeArt(canvas,'snack',{...common,drawScene(h){
  const {g,r,line,poly,floor,cat,dog,human,walkingDesiree,walkingTippie,windowAt,familyPortrait,petPortraits,refrigerator,squirrelAtWindow}=h;
  const oval=(x,y,rx,ry,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};
  function dish(x,y,food=false,s=1){g.save();g.translate(x,y);g.scale(s,s);oval(0,0,31,10,'#607d83');oval(0,-3,29,9,'#f4e5cb');oval(0,-3,23,5,'#bea985');if(food)for(let i=0;i<7;i++){oval(-15+i*5,-4+i%2,7,3,'#b77b49');line(-17+i*5,-5,-13+i*5,-4,'#e5be81');}g.restore();}
  function lid(x,y,scale=1){g.save();g.translate(x,y);g.scale(scale,scale);g.globalAlpha=.8;oval(0,0,22,10,'#c2e5e6');g.globalAlpha=1;g.strokeStyle='#86b7c0';g.lineWidth=2;g.beginPath();g.ellipse(0,0,22,10,0,0,Math.PI*2);g.stroke();r(-3,-4,6,3,'#eaf9f5');g.restore();}
  function fork(x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);line(0,0,22,3,'#e9e6d1');line(0,2,22,5,'#9eaaa4');for(let i=0;i<4;i++)line(20+i*.8,3,28+i*.8,-3+i,'#d5e3dd');g.restore();}
  function gravy(x,y,s=1){oval(x,y,3*s,2*s,'#94633b');}
  function paw(x,y){oval(x,y,4,3,'#997047');for(let i=0;i<3;i++)oval(x-4+i*4,y-5,1.5,2,'#997047');}
  function collaredCat(x,y,arlo=false,s=1,hasLid=true,discovery=false){
   const elapsed=opts.discoveryTime||0,tuck=still?1:Math.max(0,Math.min(1,(elapsed-.3)/.85));
   if(discovery&&!arlo){
    // Draw the raised paw behind the torso so it really disappears as Max tucks it away.
    g.save();g.translate(x,y);g.scale(s,s);const handX=34-22*tuck,handY=13+21*tuck;
    poly([[20,25],[24,25],[handX+4,handY],[handX+6,handY+5],[handX,handY+6],[20,30]],'#303c48');
    oval(handX+3,handY+2,5,4,'#414d5c');gravy(handX+4,handY+1,1.25);g.restore();
   }
   cat(x,y,arlo,s);r(x+4*s,y+19*s,18*s,2*s,arlo?'#6095cd':'#54976b');
   if(discovery){
    g.save();g.translate(x,y);g.scale(s,s);
    for(const eye of [5,17]){r(eye,9,4,2,'#d2bd76');r(eye+(arlo?0:1),9,1,2,'#17212b');}
    if(!arlo){r(19,33,7,9,'#171e28');line(19,30,21,35,'#303c48');}
    g.restore();
   }
   if(arlo&&hasLid){
    g.save();g.translate(x+15*s,y+20*s);
    if(discovery)g.rotate(still?-.12:Math.sin(elapsed*12)*.32*Math.max(0,1-elapsed/1.65));
    line(0,0,0,8*s,'#86b7c0');lid(0,8*s,.7*s);r(s,5*s,9*s,7*s,'#293540');g.restore();
   }else if(!discovery||arlo)gravy(x+21*s,y+38*s,.7*s);
  }
  function gravyDog(x,y,s=1){dog(x,y,s,0,still?0:Math.sin(t*12)*.5);gravy(x+17*s,y+19*s,.65*s);}
  function kitchen(){floor('parquet');refrigerator();windowAt(340,30,90,78);r(150,113,300,10,'#e9d7b4');r(154,123,290,65,'#9d8062');for(let x=160;x<440;x+=70){r(x,129,62,53,'#b19a79');r(x+48,150,5,4,'#e9dbb6');}
   if(state.fridgeOpen){g.save();g.globalAlpha=.12;poly([[37,180],[122,180],[208,279],[0,279]],'#ffeaa7');g.restore();}
   fork(177,108);paw(267,108);g.strokeStyle='#997047';g.lineWidth=3;g.beginPath();g.moveTo(270,111);g.quadraticCurveTo(300,110,322,118);g.stroke();
  }
  if(opts.clue){
   r(0,0,480,280,'#e8f0df');floor('carpet');
   if(opts.clue==='tippie'){
    r(0,0,480,59,'#629895');r(0,54,480,13,'#416e70');r(35,65,14,86,'#876746');r(430,65,14,86,'#876746');
    oval(184,254,29,12,'#e8dfca');oval(292,254,29,12,'#e8dfca');
    g.save();g.translate(240,161);g.rotate(-.12);g.scale(1.15,1.15);
    poly([[-47,46],[46,46],[56,83],[-55,83]],'#ede5cf');
    oval(-76,6,22,57,'#e6dcc7');oval(76,6,22,57,'#e6dcc7');
    oval(-78,-5,11,17,'#9a7754');oval(-72,25,8,12,'#aa8058');oval(78,-13,12,18,'#aa8058');oval(81,23,7,11,'#9a7754');
    oval(0,-2,78,74,'#f6eedc');oval(-8,-20,64,48,'#fff7e6');
    for(const eye of [-30,30]){
     oval(eye,-11,20,25,'#e6dcc7');oval(eye,-13,18,23,'#fffdf3');
     oval(eye+2,-9,13,18,'#70503b');oval(eye+2,-8,9,14,'#302c2c');
     oval(eye-3,-17,5,6,'#fffdf3');oval(eye+7,-4,2.5,3,'#fffdf3');
     g.strokeStyle='#b7a78a';g.lineWidth=2;g.beginPath();g.moveTo(eye-14,-40);g.quadraticCurveTo(eye,-48,eye+14,-40);g.stroke();
    }
    oval(-15,33,29,22,'#fff7e8');oval(16,33,29,22,'#fff7e8');
    oval(1,24,16,11,'#53463f');oval(-3,20,6,2.5,'#8a7b6c');
    oval(11,23,10,6,'#94633b');oval(14,21,4,2,'#b58a55');
    line(1,34,1,44,'#bd927f');g.strokeStyle='#bd927f';g.lineWidth=2;g.beginPath();g.moveTo(-21,43);g.quadraticCurveTo(0,57,22,43);g.stroke();
    poly([[-10,49],[10,49],[10,67],[6,78],[0,82],[-7,77],[-11,67]],'#df8d9e');
    line(0,55,0,74,'#b9657c');oval(-5,57,3,6,'#f4b0bc');g.restore();
   }
   if(opts.clue==='arlo'){
    // A broad, fluffy chest and tapered muzzle keep Arlo distinct from little Max.
    poly([[135,280],[137,224],[153,184],[179,156],[302,156],[332,186],[350,227],[350,280]],'#141c24');
    oval(241,199,99,67,'#1b252e');
    poly([[163,65],[168,12],[203,39],[263,37],[291,33],[327,46],[306,76]],'#141b23');
    poly([[172,47],[173,23],[193,43]],'#6d555c');
    poly([[283,42],[315,47],[297,62]],'#725960');line(288,44,308,49,'#a17e80');
    oval(241,100,78,64,'#18212a');oval(234,78,63,41,'#26313b');
    poly([[167,101],[150,113],[163,119],[145,132],[164,136],[155,149],[178,150],[185,164],[212,161],[239,174],[266,163],[295,166],[304,151],[325,147],[314,136],[332,128],[315,118],[322,107],[308,101]],'#18212a');
    g.fillStyle='#222d36';g.beginPath();g.moveTo(181,102);g.bezierCurveTo(174,124,191,146,219,151);g.quadraticCurveTo(240,167,261,151);g.bezierCurveTo(292,147,309,125,299,104);g.quadraticCurveTo(240,123,181,102);g.fill();
    for(const ex of [209,273]){
     g.fillStyle='#111a22';g.beginPath();g.moveTo(ex-22,91);g.bezierCurveTo(ex-9,74,ex+12,76,ex+22,91);g.bezierCurveTo(ex+8,105,ex-9,104,ex-22,91);g.fill();
     g.fillStyle='#babe83';g.beginPath();g.moveTo(ex-19,91);g.quadraticCurveTo(ex,76,ex+19,91);g.quadraticCurveTo(ex,107,ex-19,91);g.fill();g.save();g.clip();
     oval(ex-7,92,6,10,'#8c9a63');oval(ex-8,92,2.5,9,'#101b22');oval(ex-10,86,2,2.5,'#f6f0d1');g.restore();
     g.strokeStyle='#36434d';g.lineWidth=3;g.beginPath();g.moveTo(ex-21,90);g.quadraticCurveTo(ex-3,79,ex+20,90);g.stroke();
    }
    line(191,70,222,65,'#65717b');line(259,65,291,72,'#53616d');
    oval(226,128,18,12,'#303c46');oval(255,128,18,12,'#303c46');
    poly([[234,118],[247,118],[241,125]],'#b48b91');line(241,125,241,136,'#a2828a');line(241,136,233,140,'#8f767e');line(241,136,250,139,'#8f767e');
    for(const side of [-1,1]){
     for(let i=0;i<10;i++){const fx=241+side*(62+i%3*3),fy=108+i*4.5;line(fx,fy,fx+side*(13+Math.sin(i*2)*4),fy+8,i%2?'#35414b':'#28343f');}
     for(let i=0;i<8;i++){const fx=241+side*(65+i%3*5),fy=191+i*10;line(fx,fy,fx+side*9,fy+15,i%2?'#2e3b46':'#26333e');}
     line(241+side*27,126,241+side*84,119,'#8e999e');line(241+side*29,133,241+side*88,138,'#8e999e');line(241+side*26,139,241+side*76,152,'#65747e');
    }
    g.strokeStyle='#6095cd';g.lineWidth=10;g.beginPath();g.moveTo(176,176);g.quadraticCurveTo(242,196,308,176);g.stroke();
    g.strokeStyle='#9bbfe1';g.lineWidth=2;g.beginPath();g.moveTo(181,175);g.quadraticCurveTo(242,192,302,175);g.stroke();
    g.strokeStyle='#c7d4d4';g.lineWidth=2;g.beginPath();g.ellipse(247,185,5,6,0,0,Math.PI*2);g.stroke();
    // The lid catches at its rim and hangs at an angle, with translucent plastic over the fur.
    g.save();g.translate(247,190);g.rotate(.24);line(0,0,0,18,'#b0c6c8');
    g.save();g.globalAlpha=.5;oval(0,47,64,29,'#c2e5e6');g.restore();
    g.strokeStyle='#91c1c9';g.lineWidth=3;g.beginPath();g.ellipse(0,47,64,29,0,0,Math.PI*2);g.stroke();
    g.strokeStyle='#d7efee';g.lineWidth=1.5;g.beginPath();g.ellipse(0,47,59,25,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(0,47,12,6,0,0,Math.PI*2);g.stroke();
    g.strokeStyle='#e5f5f0';g.lineWidth=3;g.beginPath();g.ellipse(-3,44,48,18,0,Math.PI*1.12,Math.PI*1.52);g.stroke();g.restore();
   }
   if(opts.clue==='max'){
    r(20,154,440,65,'#dfc39a');r(20,210,440,10,'#bda17e');r(450,155,10,85,'#a58969');
    g.save();g.translate(325,176);g.scale(2,2);paw(0,0);g.restore();
    g.strokeStyle='#997047';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(331,178);g.bezierCurveTo(369,178,407,190,450,196);g.stroke();line(353,178,438,192,'#b58a55');
    // Max's head peeks over his raised paw; his green collar stays visible behind it.
    poly([[147,83],[133,18],[178,45],[219,42],[260,17],[253,87]],'#141b23');
    poly([[145,57],[141,31],[167,49]],'#805f65');poly([[231,48],[252,30],[248,59]],'#805f65');
    oval(198,103,68,58,'#171e28');oval(194,87,57,40,'#252f3a');
    poly([[139,100],[128,110],[138,116],[130,126],[151,138],[169,151],[203,160],[238,148],[260,125],[266,111],[252,104]],'#171e28');
    for(const eye of [172,219]){
     oval(eye,94,18,22,'#111820');oval(eye,93,15,19,'#d7d596');oval(eye+1,94,9,16,'#16212a');
     oval(eye-4,86,4,5,'#fff8df');oval(eye+6,100,2,2.5,'#fff8df');
     g.strokeStyle='#65717b';g.lineWidth=2;g.beginPath();g.moveTo(eye-13,67);g.quadraticCurveTo(eye,61,eye+12,67);g.stroke();
    }
    oval(184,128,17,13,'#2b3540');oval(213,128,17,13,'#2b3540');poly([[191,119],[205,119],[198,128]],'#bc8991');
    line(198,128,198,135,'#9a7a82');line(198,135,189,139,'#9a7a82');line(198,135,207,139,'#9a7a82');
    for(const side of [-1,1]){line(198+side*26,128,198+side*69,121,'#8e999e');line(198+side*26,134,198+side*72,139,'#8e999e');}
    poly([[164,153],[231,153],[238,169],[157,169]],'#54976b');line(169,157,226,157,'#8ab58d');
    // The foreground foreleg reaches the bottom of the frame, with rounded furry toes.
    poly([[178,280],[267,280],[255,224],[179,224]],'#222c37');oval(211,223,64,44,'#252f3a');
    for(const [tx,ty,rx,ry]of [[163,197,17,25],[195,180,20,28],[231,181,20,28],[260,199,18,25]]){
     oval(tx,ty,rx+1,ry+1,'#151e28');oval(tx,ty,rx,ry,'#303b47');oval(tx-3,ty-8,rx*.55,ry*.5,'#3b4652');
    }
    for(const [tx,ty]of [[179,191],[215,185],[247,199]])line(tx,ty,tx+2,ty+12,'#18222c');
    g.fillStyle='#94633b';g.beginPath();g.moveTo(182,217);g.bezierCurveTo(187,205,207,207,217,200);g.bezierCurveTo(230,194,248,206,248,217);g.bezierCurveTo(257,237,235,241,223,235);g.bezierCurveTo(209,243,178,235,182,217);g.fill();
    oval(195,176,8,5,'#94633b');oval(233,181,6,4,'#94633b');oval(206,216,13,4,'#b58a55');
    for(const [fx,fy]of [[179,246],[186,259],[194,270],[250,247],[256,263],[240,272]])line(fx,fy,fx-3,fy+6,'#46515c');
   }
   if(opts.clue==='fork'){
    r(0,0,480,280,'#738681');r(326,15,139,143,'#bdc8bc');r(337,25,116,119,'#efe4bf');
    const glow=g.createRadialGradient(393,83,8,393,83,143);glow.addColorStop(0,'#fff6cc99');glow.addColorStop(1,'#fff6cc00');g.fillStyle=glow;g.fillRect(235,0,245,220);
    r(342,61,106,4,'#b1bda9');r(342,101,106,4,'#b1bda9');r(350,40,22,20,'#a9c5b6');r(385,35,19,25,'#d1bc8c');r(416,48,24,12,'#c59470');
    poly([[329,25],[287,43],[287,153],[329,137]],'#d2dbcc');poly([[321,37],[296,49],[296,140],[321,129]],'#b6c4b9');line(293,49,293,143,'#e9e8d5');
    const stone=g.createLinearGradient(0,127,0,280);stone.addColorStop(0,'#eadcc1');stone.addColorStop(1,'#c8b08d');
    g.fillStyle=stone;g.beginPath();g.moveTo(0,126);g.lineTo(480,143);g.lineTo(480,280);g.lineTo(0,280);g.fill();
    g.save();g.globalAlpha=.16;poly([[337,135],[452,138],[480,248],[272,232]],'#fff2c5');g.restore();
    for(let i=0;i<22;i++){const sx=(i*79)%460,sy=151+(i*37)%113;line(sx,sy,sx+9+i%5,sy+1,'#c6b595');}
    r(0,269,480,11,'#a99477');
    // A small gravy smear and a few loose turkey crumbs sit beside the fork.
    g.fillStyle='#a07147';g.beginPath();g.moveTo(135,232);g.bezierCurveTo(152,223,181,227,204,235);g.bezierCurveTo(183,240,149,238,135,232);g.fill();line(146,231,187,234,'#bb9467');
    for(const [cx,cy,size]of [[322,236,5],[347,220,4],[310,251,3],[369,244,5],[340,252,2]]){
     poly([[cx-size,cy],[cx-2,cy-size],[cx+size,cy-2],[cx+size-1,cy+3],[cx,cy+size]],'#c2966a');line(cx-2,cy-2,cx+size-1,cy,'#f0d7b5');
    }
    g.save();g.translate(230,191);g.rotate(-.22);
    function forkSilhouette(fill){
     g.fillStyle=fill;g.beginPath();g.moveTo(-151,-9);g.bezierCurveTo(-159,-9,-160,8,-151,10);g.bezierCurveTo(-117,13,-50,5,21,6);
     g.bezierCurveTo(38,7,43,27,57,30);g.lineTo(77,30);g.lineTo(77,-30);g.lineTo(57,-30);g.bezierCurveTo(42,-27,37,-7,21,-6);g.bezierCurveTo(-50,-5,-117,-13,-151,-9);g.closePath();g.fill();
     for(const ty of [-24,-8,8,24]){g.beginPath();g.moveTo(68,ty-5);g.lineTo(130,ty-4);g.quadraticCurveTo(147,ty-3,151,ty);g.quadraticCurveTo(148,ty+3,130,ty+4);g.lineTo(68,ty+5);g.closePath();g.fill();}
    }
    g.save();g.translate(3,6);g.globalAlpha=.2;forkSilhouette('#565a51');g.restore();
    const steel=g.createLinearGradient(0,-31,0,31);for(const [stop,color]of [[0,'#eff5f4'],[.25,'#9fafb0'],[.5,'#f7fbf7'],[.72,'#a1b1b0'],[1,'#667e82']])steel.addColorStop(stop,color);forkSilhouette(steel);
    g.strokeStyle='#f7fbf2';g.lineWidth=1.4;g.beginPath();g.moveTo(-147,-6);g.bezierCurveTo(-105,-8,-43,-2,22,-3);g.stroke();
    for(const ty of [-24,-8,8,24])line(82,ty-3,137,ty-2,'#f6fcf6');
    // Brown gravy bridges the gaps and clings to the metal edges of the prongs.
    oval(115,-16,14,5,'#94633b');oval(121,0,11,4.5,'#94633b');oval(130,16,8,4.5,'#94633b');oval(65,19,7,4,'#94633b');
    line(108,-17,119,-16,'#bf9864');line(117,-1,123,0,'#bf9864');g.restore();
   }
   return;
  }
  if(opts.event!=null){
   kitchen();
   const n=opts.event;
   if(n===0){const put=Math.min(1,p/.3),leave=Math.max(0,(p-.55)/.45);dish(100+152*put,110,true);lid(288,111);human(130-210*leave,66,'jose',1.6,still?0:Math.sin(p*20),'side');fork(177,108);}
   if(n===1){const drop=Math.max(0,Math.min(1,(p-.35)/.4));collaredCat(246,72,false,1.2);g.strokeStyle='#293540';g.lineWidth=6;g.beginPath();g.moveTo(270,107);g.lineTo(282+14*Math.min(1,p/.35),108);g.stroke();g.save();g.translate(286+25*p,111+139*drop*drop);g.rotate(drop*.4);dish(0,0,true);g.restore();lid(318+12*drop,110+133*drop);}
   if(n===2){dish(295,250,true);const approach=Math.min(1,p*3),catchLid=Math.max(0,Math.min(1,(p-.45)/.35));collaredCat(370-62*approach,207,true,1.2,p>=.8);if(p<.8)lid(345-19*catchLid,251-10*catchLid,.84);if(p>.25&&p<.65){g.strokeStyle='#293540';g.lineWidth=5;g.beginPath();g.moveTo(315,236);g.lineTo(295,246);g.stroke();}}
   if(n===3){dish(295,250,p<.7);const approach=Math.min(1,p*2);walkingTippie(125+102*approach,210,still?0:Math.sin(p*25),'right');gravy(125+102*approach+56,225,.9);collaredCat(370,208,true);}
   return;
  }
  if(state.room==='kitchen'){
   kitchen();dish(280,256);collaredCat(274,201,false,1,true,opts.discoveryPets);collaredCat(362,202,true,1.12,true,opts.discoveryPets);
   if(!state.tippieGone){if(opts.tippieReaction)dog(190,212,1.05,0,0);else{walkingTippie(180+(opts.running?p*340:0),213,opts.running&&!still?Math.sin(p*30):0,'right');gravy(236+p*340,228,.7);}}
  }else if(state.room==='living'){
   floor('carpet');windowAt(35,37,90,100);familyPortrait();g.save();g.translate(-30,-15);petPortraits();g.restore();
   if(opts.acorn){squirrelAtWindow(.5);oval(77,109,6,7,'#ba8b4e');oval(77,103,7,3,'#695438');}
   r(219,104,231,85,'#56888a');r(212,169,244,49,'#487577');r(223,174,108,26,'#75aaa5');r(336,174,108,26,'#81b5ad');r(210,142,17,65,'#659997');r(442,142,17,65,'#659997');r(229,216,9,27,'#76593d');r(433,216,9,27,'#76593d');r(239,219,193,22,'#3e4c48');
   if(state.tippieGone){
    const turn=state.peeked?1:opts.peeking?p:0,retreat=Math.min(1,turn/.32);
    if(retreat<1){
     g.save();if(retreat>0){g.beginPath();g.rect(299,239,80,40);g.clip();}g.translate(0,-18*retreat);
     oval(329,242,21,14,'#f2ead7');r(315,248,9,14,'#e8dfca');r(334,248,9,14,'#e8dfca');
     g.save();g.translate(340,235);g.rotate(still?-.3:opts.peeking?opts.peekTail||0:Math.sin(t*12)*.6);poly([[0,2],[15,-9],[17,-7],[7,5]],'#f5ecda');g.restore();g.restore();
    }
    if(turn>.24){
     const reveal=Math.min(1,(turn-.24)/.76),ease=reveal*reveal*(3-2*reveal),headY=199+31*ease;
     // The couch edge conceals her body; only her head and front paws slide into view.
     g.save();g.beginPath();g.rect(304,231,62,49);g.clip();
     oval(320,headY+29,6,4,'#e8dfca');oval(340,headY+29,6,4,'#e8dfca');
     g.save();g.translate(315,headY);g.scale(1.05,1.05);g.beginPath();g.rect(-1,-2,33,30);g.clip();dog(0,0,1,0,0);gravy(17,19,.8);g.restore();g.restore();
    }
   }
  }else{
   floor('lino');windowAt(33,35,65,85);r(167,37,119,95,'#cfbe9d');r(173,43,107,83,'#a1bdc0');r(152,140,150,12,'#e7dbbd');r(161,152,130,42,'#b7b9a0');oval(222,143,30,5,'#80a6ac');r(218,123,5,19,'#d9e1d0');r(218,122,17,4,'#d9e1d0');r(40,131,50,55,'#e8eadc');oval(65,184,30,12,'#ecebdb');r(49,185,33,31,'#c9d5c8');r(375,37,62,154,'#a78c6b');r(381,43,50,148,'#687d77');
  }
  walkingDesiree(opts.x??105,108,opts.walking&&!still?Math.sin(t*12):0,opts.expression||'neutral');
 }});
};
