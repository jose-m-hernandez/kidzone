/* Original code-drawn pixel illustrations. No fetched assets. */
window.TreeArt = function(canvas, room, options={}) {
 const g=canvas.getContext('2d'), W=480,H=280;g.save();g.scale(canvas.width/W,canvas.height/H);g.imageSmoothingEnabled=false;if(options.cartoon&&options.replayProgress==null)g.filter='brightness(1.18) saturate(1.18)';
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(x,y,x2,y2,c)=>{g.strokeStyle=c;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
 function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 function glitter(x,y,n=15){for(let i=0;i<n;i++){const a=x+(i*19%48),b=y+(i*11%22);r(a,b,2,1,i%2?'#f6d581':'#ba9346');if(i%4===0)r(a+1,b-1,1,3,'#ffe9a2')}}
 function sparklyCloth(points){
  poly(points,'#f5f6ef');g.save();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
  for(let i=0;i<36;i++){const x=left+(i*19%(Math.max(1,w))),y=top+(i*13%(Math.max(1,h)));r(x,y,1,1,'#b7cbd7');if(i%4===0){line(x-2,y,x+2,y,'#cfdee7');line(x,y-2,x,y+2,'#cfdee7');r(x,y,1,1,'#ffffff')}}
  g.restore();g.strokeStyle='#bdcdd5';g.lineWidth=1;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke();
 }
 function profileHair(front=false,sway=0){
  const shadow='#71644f',base='#97866a',light='#baa787',shine='#d1bd99';
  if(front){
   // A broad, connected front section rests over the shoulder and pajama top.
   g.fillStyle=shadow;g.beginPath();g.moveTo(24,9);g.bezierCurveTo(30,17,24,25,23,30);g.bezierCurveTo(22,35,12,37,11,43);g.bezierCurveTo(10,49,17+sway*.35,51,14+sway*.35,58);g.bezierCurveTo(23+sway*.35,54,25,47,22,43);g.bezierCurveTo(20,39,28,36,28,29);g.bezierCurveTo(29,20,30,12,24,9);g.fill();
   g.fillStyle=base;g.beginPath();g.moveTo(25,14);g.bezierCurveTo(27,25,20,30,20,35);g.bezierCurveTo(17,38,12,41,14,46);g.bezierCurveTo(17,50,18+sway*.35,53,16+sway*.35,56);g.bezierCurveTo(22,51,22,47,19,43);g.bezierCurveTo(17,39,25,35,25,30);g.bezierCurveTo(27,23,28,18,25,14);g.fill();
   g.strokeStyle=light;g.lineWidth=1.2;g.beginPath();g.moveTo(25,18);g.bezierCurveTo(26,30,17,35,16,41);g.bezierCurveTo(14,47,22+sway*.35,49,17+sway*.35,55);g.stroke();
   g.fillStyle=base;g.beginPath();g.moveTo(4,12.5);g.bezierCurveTo(4,3,15,-5,24,0);g.bezierCurveTo(29,2,32,8,29,14);g.bezierCurveTo(26,11,21,5.5,16,5.5);g.bezierCurveTo(10,5.5,9,11.5,4,12.5);g.fill();
   g.beginPath();g.moveTo(16,5);g.bezierCurveTo(22,4,26,9,24,15);g.bezierCurveTo(22,12,20,10,16,9);g.bezierCurveTo(15,8,15,6,16,5);g.fill();
   g.strokeStyle=light;g.lineWidth=1.3;g.beginPath();g.moveTo(8,6.5);g.bezierCurveTo(14,-.5,22,1,28,8.5);g.stroke();return;
  }
  // One filled silhouette covers the scalp, nape, and long hair at every gait.
  g.fillStyle=shadow;g.beginPath();g.moveTo(13,5);g.bezierCurveTo(19,-4,32,-1,33,10);g.bezierCurveTo(35,21,30,27,34,35);g.bezierCurveTo(41+sway,44,36+sway,54,29+sway,60);g.bezierCurveTo(31+sway,54,27+sway,53,27+sway,50);g.bezierCurveTo(25+sway,56,19+sway,59,16+sway,56);g.bezierCurveTo(21+sway,51,16,46,17,39);g.bezierCurveTo(20,33,17,28,15,23);g.bezierCurveTo(13,17,12,11,13,5);g.fill();
  g.fillStyle=base;g.beginPath();g.moveTo(21,2);g.bezierCurveTo(32,7,26,20,29,29);g.bezierCurveTo(31,37,37+sway,41,33+sway,49);g.bezierCurveTo(30+sway,54,27+sway,57,23+sway,57);g.bezierCurveTo(30+sway,47,23,44,23,36);g.bezierCurveTo(23,27,19,24,19,16);g.bezierCurveTo(20,10,18,6,21,2);g.fill();
  for(const [x,offset,color,width]of [[25,0,light,1.5],[29,3,shine,.9],[21,-2,base,1.5]]){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,7+offset);g.bezierCurveTo(x+4,20,x-4,25,x+2,35);g.bezierCurveTo(x+10+sway,44,x+3+sway,50,x+sway,55+offset*.3);g.stroke()}
 }
 function floor(type){r(0,190,480,90,type==='carpet'?'#d7caac':type==='parquet'?'#a57851':'#b3bdb0');if(type==='carpet'){for(let y=191;y<280;y+=3)for(let x=0;x<480;x+=5)r(x+(y%4),y,1,1,(x+y)%3?'#e1d5bc':'#c4b79b')}else if(type==='parquet'){for(let y=190;y<280;y+=24)for(let x=0;x<480;x+=48){r(x,y,47,23,'#896448');for(let i=0;i<4;i++){r(x+i*12,y,11,23,i%2?'#a77b52':'#bc9062');line(x+i*12+3,y+2,x+i*12+3,y+20,'#926a46')}}}else{for(let y=190;y<280;y+=20)for(let x=0;x<480;x+=24){r(x,y,23,19,(x/24+y/20)%2?'#bec5b6':'#aab6aa');r(x+5,y+5,2,1,'#8d9c93');r(x+14,y+13,2,1,'#d8decd')}}}
 function familyPortrait(){
  g.save();g.translate(204,65);g.scale(.76,.76);g.translate(-204,-65);
  r(148,24,112,83,'#715039');r(151,27,106,77,'#d7b36b');r(155,31,98,69,'#f5e3b9');
  g.save();g.beginPath();g.rect(158,34,92,63);g.clip();r(158,34,92,63,'#97b5b0');r(158,76,92,21,'#b8c5a0');
  // Only the five existing family characters, posed together.
  const saved=options;options={};human(173,40,'desiree',.52);human(205,37,'jose',.56);
  cat(168,78,false,.43);dog(191,77,.45);cat(224,76,true,.47);options=saved;g.restore();
  r(155,97,98,3,'#b58b4e');g.restore();
 }
 function petPortraits(){
  for(const [x,pet]of [[174,'Max'],[204,'Arlo'],[234,'Tippie']]){
   g.save();g.translate(x,128);if(pet==='Max')g.rotate(options.decorationAngle??.18);
   r(-14,-17,28,34,'#715039');r(-12,-15,24,30,'#d7b36b');r(-10,-13,20,26,'#adc5be');
   g.save();g.beginPath();g.rect(-10,-13,20,26);g.clip();const saved=options;options={};
   if(pet==='Tippie')dog(-11,-7,.48);else cat(-7,-6,pet==='Arlo',.52);
   options=saved;g.restore();g.restore();
  }
 }
 function squirrelAtWindow(p){
  const t=p*6,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},creep=ease(t/1.4),pop=ease((t-1.4)/.4),duck=ease((t-4.4)/1.6),laugh=!options.squirrelAcorn&&t>=2.8&&t<3.6,y=155-15*creep-30*pop+50*duck+(laugh?Math.sin((t-2.8)*25)*1.3:0);
  g.save();g.beginPath();g.rect(49,40,77,96);g.clip();g.translate(104,y);g.scale(.65,.65);
  // A bushy curved tail, small rounded ears, fur shading, and dark alert eyes.
  g.fillStyle='#8c684b';g.beginPath();g.moveTo(-9,31);g.bezierCurveTo(-43,32,-44,1,-33,-14);g.bezierCurveTo(-25,-25,-14,-18,-18,-7);g.bezierCurveTo(-24,8,-17,18,-9,20);g.closePath();g.fill();
  g.strokeStyle='#b8956c';g.lineWidth=3;g.beginPath();g.moveTo(-17,27);g.bezierCurveTo(-35,19,-35,-1,-27,-13);g.stroke();
  for(let i=0;i<9;i++)line(-34+i*.8,1+i*2,-39+i,5+i*2,'#9f7d59');
  g.fillStyle='#a67c54';g.beginPath();g.ellipse(0,20,11,18,0,0,Math.PI*2);g.fill();
  g.fillStyle='#d2b58a';g.beginPath();g.ellipse(1,23,6,13,0,0,Math.PI*2);g.fill();
  for(const x of [-8,8]){g.fillStyle='#8f694c';g.beginPath();g.ellipse(x,-12,4,8,x*.025,0,Math.PI*2);g.fill();g.fillStyle='#c5a083';g.beginPath();g.ellipse(x,-13,2,4,0,0,Math.PI*2);g.fill()}
  g.fillStyle='#bc8351';g.beginPath();g.ellipse(0,-1,11,12,0,0,Math.PI*2);g.fill();
  poly([[-10,-5],[-5,-11],[0,-12],[5,-10],[9,-5],[6,-7],[0,-9],[-5,-7]],'#a47c56');
  for(const x of [-5,5]){g.fillStyle='#d6bc93';g.beginPath();g.ellipse(x,-3,3,4,0,0,Math.PI*2);g.fill();if(laugh){g.strokeStyle='#302d28';g.lineWidth=1.5;g.beginPath();g.moveTo(x-2,-2);g.quadraticCurveTo(x,-5,x+2,-2);g.stroke()}else{g.fillStyle='#302d28';g.beginPath();g.ellipse(x+(t>1.8&&t<2.8?Math.sin(t*3)*.7:0),-3,2.2,3,0,0,Math.PI*2);g.fill();r(x-1,-5,1,1,'#fff3dc');}line(x-2,-9,x+1,-10,'#76553e')}
  for(const x of [-3,3]){g.fillStyle='#ddc6a1';g.beginPath();g.ellipse(x,5,5,4,0,0,Math.PI*2);g.fill()}
  poly([[-2,2],[2,2],[0,5]],'#4d3e32');line(0,5,0,8,'#795c45');if(t>2.8){g.strokeStyle='#795c45';g.lineWidth=1.3;g.beginPath();g.moveTo(-4,8);g.quadraticCurveTo(0,laugh?13:11,4,8);g.stroke()}else line(-2,9,1,10,'#795c45');
  for(const side of [-1,1]){line(side*5,5,side*14,3,'#cbb793');line(side*5,7,side*14,8,'#cbb793');g.fillStyle='#b48a63';g.beginPath();g.ellipse(side*7,32,4,3,side*.25,0,Math.PI*2);g.fill();for(let i=0;i<2;i++)line(side*7-1+i*2,31,side*7-1+i*2,34,'#795c45')}
  if(options.squirrelAcorn){const lift=Math.min(1,Math.max(0,(t-1.7)/.5));poly([[7,28],[12,27],[16,28-16*lift],[11,26-16*lift]],'#b48a63');g.save();g.translate(14,25-16*lift);g.fillStyle='#b98a54';g.beginPath();g.ellipse(0,0,5,6,0,0,Math.PI*2);g.fill();g.fillStyle='#6e5138';g.beginPath();g.ellipse(0,-3,6,3,0,0,Math.PI*2);g.fill();line(0,-5,2,-8,'#6e5138');r(-2,-1,2,3,'#d7b077');g.restore()}
  g.restore();r(85.5,36,4,104,'#d6c8a7');r(45,88,85,4,'#d6c8a7');
 }
 function birdAtWindow(p){
  // Front-facing approach, squash against the glass, then a slow downward slide.
  const t=p*4.8,hit=t>=1.1,slide=Math.max(0,Math.min(1,(t-1.75)/2.8)),size=hit?1:.15+.85*Math.min(1,t/1.1)**1.8;
  g.save();g.beginPath();g.rect(215,41,65,62);g.clip();g.translate(263,57+slide**1.35*65);g.scale(size,size);
  if(hit){g.scale(1.12,.82);poly([[-5,1],[-22,-10],[-19,0],[-22,8],[-6,9]],'#4f7e98');poly([[5,1],[22,-10],[19,0],[22,8],[6,9]],'#4f7e98');}
  else{const flap=Math.sin(t*32)*9;poly([[-5,1],[-20,-4-flap],[-16,7],[-5,9]],'#4f7e98');poly([[5,1],[20,-4-flap],[16,7],[5,9]],'#4f7e98');}
  g.fillStyle='#729daf';g.beginPath();g.ellipse(0,6,8,11,0,0,Math.PI*2);g.fill();g.fillStyle='#d4e3dc';g.beginPath();g.ellipse(0,9,5,7,0,0,Math.PI*2);g.fill();
  g.fillStyle='#729daf';g.beginPath();g.ellipse(0,-4,hit?11:9,9,0,0,Math.PI*2);g.fill();
  for(const x of [-4,4]){g.fillStyle='#fff2da';g.beginPath();g.ellipse(x,-5,3,hit?4:3,0,0,Math.PI*2);g.fill();r(x-1,-5,2,2,'#263d4d')}
  poly([[-3,0],[0,4],[3,0]],'#dfb66b');line(-5,16,-9,19,'#c38c58');line(5,16,9,19,'#c38c58');
  if(hit&&t<1.65){for(const side of [-1,1]){line(side*13,-13,side*18,-17,'#fff4ca');line(side*16,-4,side*22,-5,'#fff4ca')}}
  g.restore();
 }
 function orchid(){
  g.save();g.translate(192,113);g.rotate(options.orchidSway||0);
  poly([[0,0],[-15,-6],[-12,-1],[-2,3]],'#456c53');poly([[1,1],[13,-9],[13,-4],[3,3]],'#527d5c');
  g.strokeStyle='#64805b';g.lineWidth=1.3;g.beginPath();g.moveTo(0,2);g.bezierCurveTo(-9,-13,-6,-30,5,-32);g.stroke();
  for(const [x,y]of [[4,-32],[-3,-26],[-5,-18]]){for(const [a,b,rx,ry]of [[-3,-1,3.5,2.5],[3,-1,3.5,2.5],[0,-4,2.4,3],[-2,2,2.6,2.4],[2,2,2.6,2.4]]){g.fillStyle='#fff8eb';g.beginPath();g.ellipse(x+a,y+b,rx,ry,0,0,Math.PI*2);g.fill()}g.fillStyle='#d9a0bc';g.beginPath();g.ellipse(x,y+1,1.6,2,0,0,Math.PI*2);g.fill();r(x,y-1,1,2,'#e8c56e')}
  g.restore();poly([[180,113],[203,113],[200,126],[183,126]],'#e6e1d4');r(179,112,25,3,'#fff4e0');line(185,116,187,123,'#fff4e0');
 }
 function refrigerator(){
  r(38,51,85,130,'#c3bfa8');
  for(const [open,y,h]of [[options.fridgeUpper,58,51],[options.fridgeLower,116,60]]){
   if(!open){r(43,y,75,h,y===58?'#ddd3ba':'#d4cbb4');r(105,y+17,3,25,'#677f7e');if(y===58){g.save();g.translate(70.5,76.5);r(0,0,20,14,'#fff1d2');poly([[3,6],[10,1],[17,6]],'#bc7064');r(5,6,10,6,'#8cae9b');r(9,8,3,4,'#fff1d2');g.restore();}continue}
   r(43,y,75,h,'#717e72');r(47,y+4,67,h-8,'#fff1c7');r(49,y+7,63,h-13,'#e9dfbd');
   r(77,y+2,13,3,'#fffbe4');r(48,y+28,65,3,'#a5b7ac');
   r(53,y+15,16,12,'#c3d8d1');r(75,y+12,11,15,'#e9f0dc');r(76,y+10,9,3,'#82a9b1');r(94,y+18,13,9,'#b68c67');
   if(y===116){r(53,y+39,23,12,'#aac3a1');r(83,y+36,21,15,'#d4c7a2');r(48,y+53,65,2,'#a5b7ac')}
   poly([[43,y],[20,y+7],[20,y+h-5],[43,y+h]],'#ddd9c4');line(24,y+11,24,y+h-9,'#f5ecd5');r(25,y+19,3,15,'#8b9b8d');
  }
 }
 function flushingWater(t){
  if(t==null)return;
  g.save();g.beginPath();g.ellipse(66,170,24,10,0,0,Math.PI*2);g.clip();
  g.fillStyle='#92bcc4';g.fillRect(40,158,52,25);
  const angle=options.reducedMotion?0:t*10;
  for(let arm=0;arm<2;arm++){
   g.strokeStyle=arm?'#d5eef0':'#609aa9';g.lineWidth=1.3;g.beginPath();
   for(let i=0;i<=80;i++){const p=i/80,a=angle+arm*Math.PI+p*Math.PI*3,radius=23*(1-p)+2,x=66+Math.cos(a)*radius,y=170+Math.sin(a)*radius*.37;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  }
  g.fillStyle='#6698a5';g.beginPath();g.ellipse(66,170,2,1.1,0,0,Math.PI*2);g.fill();g.restore();
 }
 function windowAt(x,y,w=75,h=100){r(x-5,y-5,w+10,h+10,'#b8a985');r(x,y,w,h,'#78929d');r(x+4,y+4,w-8,h-8,'#9fb1b1');poly([[x+5,y+h-5],[x+5,y+25],[x+w-6,y+6],[x+w-6,y+h-5]],'#aab8b4');r(x+w/2-2,y,4,h,'#d6c8a7');r(x,y+h/2, w,4,'#d6c8a7');r(x-12,y-7,8,h+18,'#4d6870');r(x+w+4,y-7,8,h+18,'#4d6870')}
 // Original pixel hairstyle: short tapered sides and a swept, wavy brown top.
 function joseHair(side=false){
  if(side){
   poly([[3,10],[5,3],[12,-2],[22,-3],[28,1],[30,7],[28,17],[26,23],[23,23],[23,13],[18,8],[12,9],[8,13]],'#493329');
   poly([[5,7],[12,2],[22,0],[26,3],[20,3],[13,5],[7,11]],'#79543a');
   poly([[10,3],[17,-1],[23,0],[17,2],[13,4]],'#a17a50');
   poly([[13,7],[20,4],[26,5],[23,7],[17,7],[9,12]],'#906747');
   r(25,12,3,7,'#634735');r(24,20,2,3,'#785841');r(21,20,3,6,'#d8a37e');
  }else{
   poly([[0,10],[1,3],[7,-1],[16,-4],[24,-2],[28,2],[29,9],[27,18],[25,21],[24,10],[19,7],[14,9],[8,13],[4,14],[3,21],[1,19]],'#493329');
   poly([[2,7],[8,2],[17,-1],[24,0],[25,3],[19,2],[12,5],[6,10]],'#79543a');
   poly([[7,4],[15,0],[21,0],[16,2],[10,5]],'#a17a50');
   poly([[5,12],[12,7],[20,4],[25,5],[20,6],[13,9],[7,14]],'#906747');
   r(1,13,2,7,'#634735');r(25,13,2,7,'#634735');r(3,17,2,4,'#d8a37e');r(22,17,2,4,'#d8a37e');r(3,18,1,2,'#bf8c70');r(23,18,1,2,'#bf8c70');
  }
 }
 function desireeHair(side=false,front=false){if(side){profileHair(front);return}
  const shadow='#71644f',base='#97866a',light='#baa787',shine='#d1bd99';
  if(!front){
   poly(side?[[10,0],[22,-2],[28,3],[30,15],[27,27],[32,39],[30,50],[24,57],[19,51],[12,54],[8,45],[12,32],[9,20]]:[[-2,13],[0,4],[9,-2],[21,-1],[28,4],[30,17],[28,28],[33,40],[29,52],[24,57],[17,50],[9,55],[2,56],[-4,48],[-5,40],[-1,29]],shadow);
   poly(side?[[14,1],[23,1],[27,9],[25,23],[28,35],[27,46],[23,53],[21,46],[22,35],[19,24]]:[[2,9],[10,1],[22,2],[26,10],[23,23],[27,36],[25,47],[21,53],[18,44],[17,28],[9,30],[6,45],[2,51],[-1,43],[3,28]],base);
   return;
  }
  poly(side?[[7,9],[10,2],[18,-1],[25,2],[28,7],[22,6],[16,4],[12,9]]:[[1,12],[1,5],[9,-1],[20,-1],[27,4],[28,12],[21,9],[15,4],[10,6],[5,12]],base);
  poly([[11,1],[16,0],[24,3],[27,8],[23,7],[18,4],[14,4]],light);
  if(side){
   poly([[22,8],[27,11],[25,23],[28,34],[27,43],[23,51],[25,40],[23,31],[21,24]],light);
   poly([[26,30],[29,37],[27,46],[24,53],[26,43]],shine);
  }else{
   poly([[2,12],[5,10],[6,20],[3,30],[0,37],[1,45],[5,51],[0,49],[-3,42],[-2,34],[2,25]],base);
   poly([[3,14],[4,20],[1,31],[-1,37],[0,44],[3,49],[1,48],[-2,43],[-2,36]],light);
   poly([[24,10],[28,13],[26,25],[29,34],[29,43],[25,52],[23,55],[25,44],[25,36],[22,26]],base);
   poly([[26,14],[27,19],[24,26],[28,35],[27,43],[24,50],[25,40],[24,34],[22,27]],light);
   poly([[27,36],[28,42],[25,49],[24,52],[25,44]],shine);
  }
 }
 function restingShoulder(x,y,color,scale=1){
  // A continuous neck and pajama shoulder tuck beneath the quilt, behind the head.
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.fillStyle=color;g.beginPath();g.moveTo(17,11);g.bezierCurveTo(28,5,43,12,47,28);g.lineTo(48,39);g.lineTo(9,39);g.quadraticCurveTo(7,22,17,11);g.fill();
  g.fillStyle='#d8a37e';g.beginPath();g.moveTo(15,4);g.quadraticCurveTo(23,4,29,15);g.lineTo(23,21);g.quadraticCurveTo(13,16,15,4);g.fill();
  g.strokeStyle='#bc8a70';g.lineWidth=1;g.beginPath();g.moveTo(19,13);g.quadraticCurveTo(22,17,26,17);g.stroke();
  g.strokeStyle=color==='#eee6d2'?'#c8c0ae':'#365f7d';g.beginPath();g.moveTo(14,18);g.quadraticCurveTo(19,24,28,18);g.stroke();g.restore();
 }
 function faceMotion(jose,side=false){
  const laughing=jose&&options.laughing,talking=options.speaker===(jose?'Jose':'Desiree');
  // Episode 2's wake-up uses relaxed eyelids and a small, soft speaking mouth.
  if(!jose&&options.sleepyDesiree||jose&&options.reclinedJose){
   const asleep=jose?options.asleepJose:options.asleepDesiree,open=!asleep&&(talking&&options.mouthOpen||laughing);
   if(side){r(7,14,5,3,'#d8a37e');line(7,16,10,16,'#827252');if(!asleep)r(8,16,1,1,jose?'#8b8e50':'#5b9db8');r(7,22,6,5,'#d8a37e');r(8,24,4,open?(laughing?3:jose?1+Math.min(2,Number(open)):2):1,'#995f51');}
   else{
    for(const eye of [7,18]){r(eye-1,15,6,4,'#d8a37e');if(!asleep)r(eye+1,17,2,1,jose?'#8b8e50':'#5b9db8');line(eye,16,eye+3,17,'#9f7862');}
    r(10,24,9,4,'#d8a37e');r(12,26,5,open?2:1,'#995f51');
   }
   return;
  }
  if(!laughing&&!talking)return;
  const open=options.mouthOpen||0;
  if(side){r(7,22,6,5,'#d8a37e');if(laughing){r(7,14,4,2,'#d8a37e');line(7,15,10,14,'#634735')}r(7,23,5,open?3:1,'#854c46');if(open)r(8,23,3,1,'#f3dfc0');}
  else{r(10,24,9,4,'#d8a37e');if(laughing){r(6,15,6,4,'#d8a37e');r(17,15,6,4,'#d8a37e');poly([[6,17],[8,15],[11,17]],'#634735');poly([[17,17],[19,15],[22,17]],'#634735');}r(11,25,7,open?2+open:1,'#854c46');if(open){r(12,25,5,1,'#f3dfc0');if(open===2)r(13,28,3,1,'#b76f63')}}
 }
 function human(x,y,who='desiree',scale=1,stride=0,pose='stand',expression='neutral'){g.save();g.translate(x,y);g.scale(scale,scale);const jose=who==='jose',headShift=!jose?options.reactionShift||0:0;if(pose!=='side'){g.save();g.translate(headShift,0)}if(!jose)desireeHair(pose==='side');if(pose==='side'){
 if(jose)poly([[11,2],[24,2],[28,9],[27,22],[23,27],[18,29],[12,26]],'#d8a37e');
 poly([[8,7],[19,7],[20,19],[18,26],[14,29],[9,28],[7,25],[7,22],[5,21],[4,19],[6,18],[7,15]],'#d8a37e');
 poly([[9,8],[17,8],[18,12],[8,12]],'#e5b48c');
 poly([[18,20],[18,25],[14,28],[10,27],[10,29],[15,31],[20,26],[21,22]],'#bd886e');
 if(jose)r(15,29,4,6,'#d8a37e');else r(12,29,6,5,'#d8a37e');
 r(7,14,4,2,'#eee1c4');r(7,14,2,2,jose?'#8b8e50':'#5b9db8');r(7,23,5,1,'#995f51');r(9,25,4,1,'#e5b48c');
 r(14,32,13,30,jose?'#eee6d2':'#477b9f');r(25,35,4,23,jose?'#dcd5c3':'#3b6587');r(10,33,6,27,jose?'#f5eedb':'#5488a8');if(jose&&options.joseWalking){for(let i=0;i<2;i++){const hip=16+i*5,swing=stride*(i?-7:7);poly([[hip-3,62],[hip+4,62],[hip+4+swing*.45,77],[hip+4+swing,89],[hip-3+swing,89],[hip-3+swing*.45,77]],i?'#34383f':'#22272e');r(hip-4+swing,89-Math.max(0,i?-stride:stride)*2,11,4,'#333a46');}}else{r(13,62,13,29,jose?'#22272e':'#828aa7');r(12,89,15,4,'#333a46');}
 if(!jose&&expression==='startled'){line(6,10,10,9,'#827252');r(7,13,5,4,'#f4ead5');r(8,14,2,3,'#5b9db8');g.fillStyle='#995f51';g.beginPath();g.ellipse(9,23,2,2,0,0,Math.PI*2);g.fill();}
 if(!jose&&expression==='suspicious'){r(5,9,8,5,'#d8a37e');line(6,10,11,9,'#827252');r(7,14,4,1,'#b9826b');}
 faceMotion(jose,true);if(jose)joseHair(true);else desireeHair(true,true);g.restore();return;
 }
 // Front view: tapered cheeks/jaw, a visible neck, and a shaped neckline.
 r(10,27,9,12,'#c58f72');
 poly(jose?[[7,5],[21,5],[24,10],[23,20],[20,26],[16,30],[12,30],[8,27],[5,21],[4,12]]:[[7,6],[21,6],[24,11],[23,21],[20,27],[15,30],[11,28],[6,24],[4,17],[4,11]],'#d8a37e');
 poly([[8,7],[20,7],[22,11],[7,11]],'#e5b48c');
 poly([[22,15],[23,20],[20,26],[16,29],[12,29],[16,27],[19,23],[20,18]],'#c18d71');
 if(!jose&&expression==='concerned'){poly([[6,12],[10,10],[12,10],[12,11],[7,14]],'#71634e');poly([[17,10],[19,10],[23,13],[22,14],[17,11]],'#71634e')}else if(!jose&&expression==='exasperated'){poly([[6,12],[10,10],[12,11],[7,13]],'#71634e');poly([[17,12],[22,14],[22,15],[17,13]],'#71634e')}else{r(6,13,5,1,jose?'#634735':'#827252');r(17,13,5,1,jose?'#634735':'#827252');}
 r(7,16,3,2,'#eee1c4');r(18,16,3,2,'#eee1c4');r(8,16,2,2,jose?'#8b8e50':'#5b9db8');r(18,16,2,2,jose?'#8b8e50':'#5b9db8');
 r(13,18,1,4,'#bf886a');r(13,22,3,1,'#bf886a');if(!jose&&expression==='concerned'){g.fillStyle='#854c46';g.beginPath();g.ellipse(14,25,2.5,3,0,0,Math.PI*2);g.fill()}else if(!jose&&expression==='exasperated'){r(11,24,7,4,'#854c46');r(12,24,5,1,'#f4d8bc');r(13,27,4,1,'#b76f63')}else{r(11,25,7,1,'#995f51');if(jose)r(12,25,5,1,'#f3dfc0');}r(12,28,4,1,'#e5b48c');
 if(!jose&&expression==='suspicious'){r(5,10,18,5,'#d8a37e');line(6,12,11,12,'#827252');line(17,10,22,9,'#827252');r(7,16,5,1,'#b9826b');r(17,16,5,1,'#b9826b');}
 if(!jose&&expression==='startled'){for(const ex of [7,18]){r(ex-1,14,6,5,'#f4ead5');r(ex+1,15,2,3,'#5b9db8');line(ex-1,11,ex+3,10,'#827252');}r(10,23,9,5,'#d8a37e');g.fillStyle='#995f51';g.beginPath();g.ellipse(14,25,2.5,2.5,0,0,Math.PI*2);g.fill();}
 faceMotion(jose);
 if(!jose&&options.dadJokeReaction){
  const t=options.reactionTime||0,omg=t<.45,rolling=t>=.35&&t<1.15;
  r(6,11,7,9,'#d8a37e');r(16,11,7,9,'#d8a37e');
  poly([[6,12],[11,13],[12,14],[6,13]],'#71634e');poly([[17,12],[20,10],[22,11],[22,12],[19,11]],'#71634e');
  r(7,14,5,5,'#f6ead7');r(17,14,5,5,'#f6ead7');
  const eyeY=omg&&!rolling?16:14,eyeX=rolling?Math.round(Math.sin((t-.35)*5)*1.2):0;
  r(8+eyeX,eyeY,2,2,'#5b9db8');r(18+eyeX,eyeY,2,2,'#5b9db8');r(8+eyeX,eyeY,1,1,'#365565');r(18+eyeX,eyeY,1,1,'#365565');
  r(10,24,10,5,'#d8a37e');
  g.strokeStyle='#995f51';g.lineWidth=1;g.beginPath();g.moveTo(10,26);g.quadraticCurveTo(14,28,20,24);g.stroke();r(7,14,5,1,'#b9826b');r(17,14,5,1,'#b9826b');
 }g.restore();
 r(3,32,22,30,jose?'#eee6d2':'#477b9f');
 poly([[10,29],[18,29],[18,35],[15,38],[11,36]],'#d8a37e');r(11,30,6,2,'#bf8c70');
 line(9,33,11,37,jose?'#c8c0ae':'#365f7d');line(11,37,15,39,jose?'#c8c0ae':'#365f7d');line(15,39,20,34,jose?'#c8c0ae':'#365f7d');
 r(0,34,4,21,jose?'#dcd5c3':'#3b6587');if(pose==='lift'){poly([[25,34],[29,34],[36,43],[32,46]],'#477b9f');r(32,43,5,5,'#d8a37e')}else if(pose==='wave'){g.save();g.translate(27,35);g.scale(.85,.85);g.rotate((options.wavePhase||0)*.24);poly([[-2,0],[3,-2],[14,-11],[18,-7],[7,5],[1,6]],jose?'#eee6d2':'#5488a8');poly([[13,-10],[16,-13],[16,-25],[21,-26],[22,-10],[18,-5]],'#d8a37e');r(16,-31,8,9,'#d8a37e');r(16,-36,2,7,'#d8a37e');r(19,-38,2,9,'#d8a37e');r(22,-35,2,8,'#d8a37e');r(14,-28,3,5,'#e5b48c');g.restore()}else{r(25,34,4,21,jose?'#dcd5c3':'#3b6587');r(25,55,4,6,'#d8a37e')}r(0,55,4,6,'#d8a37e');if(pose==='sit'){poly([[4,62],[13,62],[-9,74],[-18,73],[-18,65]],'#737f9c');poly([[16,62],[25,62],[1,77],[-9,76],[-9,68]],'#929bb5');r(-19,72,8,20,'#737f9c');r(-9,75,8,17,'#929bb5');r(-23,89,13,4,'#333a46');r(-12,90,13,4,'#333a46')}else if(!jose&&stride){
 const step=Math.round(stride*8);
 poly([[4,62],[13,62],[13+step*.5,76],[13+step,88],[4+step,88],[4+step*.5,77]],'#737f9c');
 poly([[16,62],[25,62],[25-step*.5,76],[25-step,88],[16-step,88],[16-step*.5,77]],'#929bb5');
 r(3+step,88-Math.round(Math.max(0,stride)*2),12,4,'#333a46');r(16-step,88-Math.round(Math.max(0,-stride)*2),12,4,'#333a46');
 }else{r(4,62,9,28,jose?'#22272e':'#828aa7');r(16,62,9,28,jose?'#22272e':'#828aa7');r(3,89,11,4,'#333a46');r(16,89,11,4,'#333a46');}g.save();g.translate(headShift,0);if(jose)joseHair();else desireeHair(false,true);g.restore();g.restore()}
 function walkingDesiree(x,y,stride=0,expression='neutral'){
  const facing=options.facing||'front';
  if(facing==='front'){human(x,y,'desiree',1.45,stride,'stand',expression);return}
  g.save();g.translate(x,y);g.scale(1.45,1.45);
  if(facing==='right'){g.translate(28,0);g.scale(-1,1)}
  const back=facing==='back',step=stride*8;
  for(let i=0;i<2;i++){const hip=back?7+i*12:16+i*5,swing=i?-step:step;
   poly([[hip-4,61],[hip+4,61],[hip+4+swing*.45,76],[hip+4+swing,88],[hip-4+swing,88],[hip-4+swing*.45,76]],i?'#929bb5':'#737f9c');
   r(hip-5+swing,88-Math.max(0,i?-stride:stride)*2,back?10:13,4,'#333a46');
  }
  r(back?3:11,32,back?22:16,30,'#477b9f');line(back?14:21,38,back?14:21,61,'#5488a8');
  for(let i=0;i<2;i++){g.save();g.translate(back?(i?26:2):20,35);g.rotate(stride*(i?-.3:.3));r(-2,0,4,21,i?'#5488a8':'#3b6587');r(-2,21,4,6,'#d8a37e');g.restore()}
  if(back){
   poly([[2,5],[9,-2],[21,-1],[28,5],[29,25],[33,42],[28,54],[20,51],[13,55],[4,51],[-3,45],[0,28]],'#71644f');
   poly([[6,5],[14,1],[23,4],[25,17],[23,29],[28,40],[25,50],[20,45],[18,31],[14,18],[8,31],[4,46],[1,42],[4,26]],'#97866a');
   for(const [a,b]of [[8,7],[17,4],[23,13]]){g.strokeStyle='#baa787';g.lineWidth=1.5;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a-4,23,a+8,34,a+1,49);g.stroke()}
  }else{
   // Keep the chin and a visible neck between the profile and pajama collar.
   g.fillStyle='#d8a37e';g.beginPath();g.moveTo(13,27);g.quadraticCurveTo(15,30,18,27);g.lineTo(17,32);g.quadraticCurveTo(16,34,19,36);g.quadraticCurveTo(15,37,12,34);g.quadraticCurveTo(14,32,13,27);g.fill();line(17,30,16,33,'#c18d71');line(12,34,18,36,'#365f7d');
   profileHair(false,stride*1.8);
   g.save();g.beginPath();g.rect(-6,-5,44,35);g.clip();human(0,0,'desiree',1,0,'side',expression);g.restore();
   profileHair(true,stride*1.8);
  }
  g.restore();
 }
 function cat(x,y,arlo=false,scale=1){const guilty=arlo&&options.arloGuilty,legStride=arlo?(options.arloStride||0):(options.fridgeStride||0);g.save();g.translate(x,y);g.scale(scale,scale);if(guilty){g.translate(0,2);g.scale(1,.95)}if(options.fridgeAttention){g.translate(14,40);g.rotate(-.08);g.translate(-14,-40)}poly(guilty?[[1,5],[-1,-3],[11,1],[25,-3],[24,6]]:[[1,5],[4,-7],[12,-1],[21,-7],[24,6]],'#141b23');r(2,2,22,17,'#171e28');r(4,6,18,10,'#252c35');r(2,19,arlo?29:23,20,'#171e28');if(arlo){r(-2,22,6,13,'#222a33');r(26,24,6,12,'#222a33');r(4,20,18,2,'#718fa1')}r(5,9,4,2,'#d2bd76');r(17,9,4,2,'#d2bd76');if(options.fridgeAttention){r(5,9,1,2,'#17212b');r(17,9,1,2,'#17212b')}if(arlo&&options.watchOrchid&&!options.fridgeAttention){const offset=options.lookAway?2:0;r(5+offset,9,1,2,'#17212b');r(17+offset,9,1,2,'#17212b')}if(arlo&&options.arloLookDown){r(6,10,2,1,'#17212b');r(18,10,2,1,'#17212b')}if(!arlo&&options.maxMirror!=null){const looking=options.maxMirror>2.7?-1:1;r(6+looking,9,1,2,'#17212b');r(18+looking,9,1,2,'#17212b');line(5,6,9,5,'#788590');line(17,5,21,6,'#788590')}if(guilty){r(5,9,4,2,'#d2bd76');r(17,9,4,2,'#d2bd76');r(8,9,1,2,'#17212b');r(20,9,1,2,'#17212b');line(5,7,9,6,'#8a959c');line(17,6,21,7,'#8a959c')}if(arlo&&options.arloSurprised){for(const x of [7,19]){g.fillStyle='#fff2d8';g.beginPath();g.ellipse(x,9,3.5,4,0,0,Math.PI*2);g.fill();r(x-1,7,2,4,'#17212b')}line(5,3,9,2,'#8a959c');line(17,2,21,3,'#8a959c');g.fillStyle='#bc827f';g.beginPath();g.ellipse(14,17,2.5,3,0,0,Math.PI*2);g.fill();r(13,16,2,3,'#17212b')}if(!arlo&&options.maxOffended){r(5,9,4,1,'#171e28');r(17,9,4,1,'#171e28');line(5,7,9,8,'#8a959c');line(17,8,21,7,'#8a959c');line(11,17,14,16,'#bc827f');line(14,16,17,17,'#bc827f')}if(!arlo&&options.maxStartled){for(const x of [7,19]){g.fillStyle='#fff2d8';g.beginPath();g.ellipse(x,9,3.5,4,0,0,Math.PI*2);g.fill();r(x-1,7,2,4,'#32323b')}r(11,17,5,2,'#bc827f')}else if(!arlo&&options.maxFeign){r(5,9,4,1,'#171e28');r(17,9,4,1,'#171e28');r(8,10,1,1,'#17212b');r(20,10,1,1,'#17212b')}r(13,14,2,1,'#ac8a88');if(options.speaker===(arlo?'Arlo':'Max')&&options.mouthOpen)r(11,16,6,options.mouthOpen+1,'#bc827f');if(!options.waving&&(!options.grooming||arlo)){const tuck=!arlo?(options.maxHide||0):0;if(tuck){const lift=Math.min(1,tuck/.35),sweep=Math.max(0,(tuck-.35)/.65),handX=19+6*lift-23*sweep,handY=38-13*lift+12*sweep;poly([[20,26],[26,28],[handX+6,handY],[handX+1,handY+4]],'#303c48');r(handX,handY,8,5,'#414d5c');r(handX+1,handY+1,3,2,'#efd285');r(handX+5,handY+2,2,2,'#fff0ac');r(handX+3,handY-1,2,2,'#d7b251');poly([[2,28],[9,28],[11,39],[2,40]],'#222c38');r(5,9,1,2,'#101922');r(17,9,1,2,'#101922')}else{const distance=arlo?(options.arloDistance||0)*6:0;if(distance)poly([[21,28],[27,28],[27+distance,39],[21+distance,39]],'#222a33');r(19+distance-legStride*3,38-Math.max(0,-legStride)*2,7,4,'#111820')}}r(2+legStride*3,38-Math.max(0,legStride)*2,7,4,'#111820');if(!arlo&&options.paperTime>=.8&&options.paperTime<2.2){const pull=Math.sin((options.paperTime-.8)*8)*3;poly([[7,27],[10,31],[-6,20+pull],[-11,18+pull],[-12,14+pull],[-6,14+pull]],'#303c48')}if(arlo&&options.arloWater&&!options.arloSurprised){const tap=options.reducedMotion?.75:(1+Math.sin((options.petTime||0)*7))/2,handX=32+6*tap,handY=31-3*tap;poly([[21,25],[27,27],[handX+5,handY],[handX+5,handY+4],[handX,handY+5],[22,32]],'#303c48');r(handX,handY,6,5,'#414d5c');if(tap>.55)for(let i=0;i<3;i++)r(handX+3+i*2,handY+7+i%2*3,1,2,'#79cbf4')}if(arlo&&options.arloTidy!=null&&options.arloTidy<2.5){const reach=Math.sin(Math.min(1,options.arloTidy/2.5)*Math.PI);poly([[5,26],[10,28],[8-15*reach,36],[2-15*reach,34]],'#2e3946');r(1-15*reach,33,7,5,'#354354')}if(!arlo&&options.maxWater>=1&&options.maxWater<3.1){const shake=options.maxWater>=2.2?(options.reducedMotion?2:Math.sin(options.maxWater*36)*3):0;poly([[20,26],[26,26],[37,30+shake],[36,35+shake],[24,33]],'#303c48');r(34,30+shake,7,5,'#414d5c');if(options.maxWater>=2.2)for(let i=0;i<4;i++)r(38+i*3,31+shake+i%2*5,2,2,'#79cbf4')}if(!arlo&&options.grooming){const bob=Math.sin((options.groomTime||0)*7);poly([[21,29],[15,23],[11,20+bob],[14,17+bob],[18,22],[25,26]],'#303c48');r(11,17+bob,6,4,'#3d4957');if(bob>0)r(13,17,2,3,'#d79aa4')}g.save();g.translate(arlo?28:22,guilty?32:27);const sway=options.petTime==null||options.reducedMotion?0:Math.sin(options.petTime*(arlo?1.8:2.2)+(arlo?1.3:0))*(guilty?.12:arlo?.22:.28);g.rotate(sway);g.strokeStyle='#171e28';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(0,0);if(guilty)g.bezierCurveTo(9,5,9,2,7,-3);else g.bezierCurveTo(10,3,20,-1,16,-10);g.stroke();g.restore();if(!arlo)r(6,20,14,2,'#6d9479');if(options.waving){g.save();g.translate(25,25);g.rotate((options.wavePhase||0)*.3);poly([[0,0],[4,2],[15,-11],[10,-15]],'#252c35');r(10,-19,7,9,'#252c35');r(12,-17,3,4,'#b68a95');g.restore()}g.restore()}
 function dog(x,y,scale=1,stride=0,tail=0){g.save();g.translate(x,y);g.scale(scale,scale);r(9,18,35,18,'#ede5cf');g.save();if(options.chinRest||options.sleepyTippie)g.translate(-2,3);if(options.tippieHeadTilt){g.translate(14,23);g.rotate(options.tippieHeadTilt);g.translate(-14,-23);}r(2,1,24,24,'#f6eedc');r(0,5,7,19,'#e6dcc7');r(23,5,7,19,'#e6dcc7');r(1,10,3,4,'#9a7754');r(25,8,3,5,'#aa8058');if(options.sleepyTippie){line(7,14,10,14,'#343435');line(18,14,21,14,'#343435')}else if(options.chinRest){line(7,13,10,12,'#343435');line(18,12,21,13,'#343435')}else{r(7,11,3,3,'#343435');r(18,11,3,3,'#343435')}if(options.tippieLookRight){for(const ex of [7,18]){r(ex,11,4,3,'#f7f1e3');r(ex+2,11,2,3,'#343435');}}r(12,18,5,3,'#53463f');if(options.tippieGravyNose){g.fillStyle='#94633b';g.beginPath();g.ellipse(16,19,2.5,1.7,0,0,Math.PI*2);g.fill();}r(11,22,7,2,'#bd927f');if(options.tongueOut){poly([[12,23],[17,23],[17,28],[15,30],[12,28]],'#df8d9e');line(14,24,14,28,'#b9657c');r(12,24,2,2,'#f4b0bc')}if(options.speaker==='Tippie'&&options.mouthOpen)r(11,22,7,options.mouthOpen+2,'#854c46');g.restore();if(!options.waving)r(11+Math.round(stride*5),35-Math.round(Math.max(0,stride)*2),6,7,'#e4dac3');else{g.save();g.translate(11,26);g.rotate((options.wavePhase||0)*.3);poly([[0,2],[-5,2],[-15,-12],[-10,-16],[3,-2]],'#f6eedc');r(-16,-20,8,9,'#f6eedc');r(-14,-18,3,4,'#d8a3a0');g.restore()}r(35-Math.round(stride*5),35-Math.round(Math.max(0,-stride)*2),6,7,'#e4dac3');g.save();g.translate(44,24);g.rotate(tail*.65);poly([[-1,-2],[9,-12],[11,-10],[3,4]],'#e9dfc8');g.restore();g.restore()}
 function walkingTippie(x,y,stride=0,direction='right'){
  g.save();g.translate(x,y);g.scale(.9,.9);if(direction==='left'){g.translate(66,0);g.scale(-1,1)}
  const step=stride*5;
  for(const [leg,swing]of [[19,-step],[39,step]]){poly([[leg,29],[leg+5,29],[leg+5+swing,41],[leg-1+swing,41]],'#d6cdbb');r(leg-2+swing,40,9,3,'#d6cdbb')}
  poly([[12,18],[34,15],[48,20],[49,32],[36,35],[13,33],[9,25]],'#ede5cf');
  g.save();g.translate(13,23);g.rotate(options.tippieEager&&!options.reducedMotion?Math.sin((options.petTime||0)*12)*.65:0);poly([[0,-2],[-7,-5],[-11,-12],[-13,-10],[-10,1],[-1,4]],'#eee6d2');g.restore();
  poly([[39,6],[48,3],[57,8],[59,15],[66,17],[65,23],[54,26],[44,23],[40,17]],'#f6eedc');
  poly([[42,7],[49,7],[50,23],[45,28],[40,24]],'#e6dcc7');r(43,13,4,5,'#9a7754');r(45,21,3,4,'#aa8058');
  r(55,10,3,3,'#343435');if(options.tippieAlarm){g.fillStyle='#fff9ea';g.beginPath();g.ellipse(56,11,3.5,4,0,0,Math.PI*2);g.fill();r(54,9,2,4,'#343435');line(52,5,58,4,'#9a7754');}r(63,16,4,4,'#53463f');line(58,22,63,22,'#bd927f');if(options.tippieEager){const pant=options.reducedMotion?0:(1+Math.sin((options.petTime||0)*9))*.7;poly([[55,21],[64,21],[64,26+pant],[59,28+pant],[55,25]],'#854c46');poly([[58,24],[63,24],[63,30+pant],[61,32+pant],[58,30+pant]],'#df8d9e');line(60,26,60,30+pant,'#b9657c');r(59,25,2,2,'#f4b0bc')}
  for(const [leg,swing]of [[13,step],[36,-step]]){poly([[leg,29],[leg+6,29],[leg+6+swing,41],[leg+swing,41]],'#f6eedc');r(leg-1+swing,40,10,3,'#e4dac3')}
  g.restore();
 }
 function ornament(x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);r(7,-4,5,5,'#a89159');poly([[4,0],[16,0],[21,6],[20,16],[13,21],[4,19],[0,11]],'#c89d43');r(4,3,12,12,'#e1bd66');r(8,5,6,6,'#ddc9a2');poly([[7,5],[11,0],[15,5]],'#a34c3c');r(8,10,6,6,'#e8dec1');line(2,14,17,7,'#7e694b');glitter(0,0,5);g.restore()}
 function tree(x,y,fallen=false){g.save();g.translate(x,y);if(fallen){g.translate(90,20);g.rotate(Math.PI/2.7)}r(-4,80,9,17,'#806446');poly([[0,0],[-20,30],[-11,30],[-35,58],[-22,58],[-49,88],[47,88],[22,58],[34,58],[13,31],[21,31]],'#31574e');poly([[0,4],[-11,31],[-2,31],[-24,60],[-8,59],[-35,84],[5,84]],'#426e5b');for(let i=0;i<12;i++){let a=(i*17%57)-27,b=35+(i*19%48);r(a,b,4,4,i%3?'#b65e47':'#dfbd6c');r(a+1,b,1,1,'#f7d89c')}g.restore()}
 r(0,0,480,280,'#687c76');for(let y=0;y<190;y+=4)r(0,y,480,1,y%8?'#6b7e78':'#667a74');r(0,181,480,9,'#b6aa8c');
 if(options.drawScene){options.drawScene({g,r,line,poly,floor,cat,dog,human,walkingDesiree,walkingTippie,windowAt,familyPortrait,petPortraits,refrigerator,squirrelAtWindow});g.restore();return;}
 if(room==='curtain'){
  r(0,0,480,280,'#648e84');g.fillStyle='#82ab96';g.beginPath();g.ellipse(240,111,168,106,0,0,Math.PI*2);g.fill();r(0,224,480,56,'#e6d5ac');
  for(let i=0;i<30;i++){const x=20+i*47%440,y=16+i*29%186;if(x>144&&x<337&&y>59&&y<190)continue;r(x,y,2,3,i%2?'#f4d078':'#c2dac0')}
  const e=Math.min(1,options.entrance||0),ease=t=>{t=Math.max(0,Math.min(1,t));return 1-(1-t)**3},d=ease(e*1.5),j=ease((e-.1)*1.6),m=ease((e-.3)*1.8),a=ease((e-.4)*2),t=ease((e-.45)*2);
  human(-70+134*d,91,'desiree',1.5,Math.sin(e*20)*(e<.7?1:0),options.waving?'wave':'stand');human(490-128*j,84,'jose',1.6,0,options.waving?'wave':'stand');const petTime=options.finalePetTime??-1,grab=petTime>=2.55&&petTime<3.8,press=petTime<3.05?0:options.reducedMotion?1:Math.min(1,(petTime-3.05)/.35),saved=options;options={...saved,waving:saved.waving&&!grab&&!saved.curtainMaxSearch};g.save();if(saved.curtainMaxSearch)g.translate(70*saved.curtainMaxSearch,-144*saved.curtainMaxSearch);cat(-45+209*m,211,false,1.15);g.restore();options=saved;cat(500-217*a,207,true,1.3);if(grab){const handY=229+13*press;poly([[190,242],[195,243],[201,handY+4],[198,handY]],'#303c48');r(196,handY,7,5,'#414d5c')}if(petTime>=2.45){const fall=options.reducedMotion?1:Math.min(1,(petTime-2.45)/.95);r(198,218+fall*fall*51,2,2,'#fff0ac')}if(options.finaleGlitter!=null){const p=options.finaleGlitter;for(let i=0;i<7;i++){const fall=Math.min(1,Math.max(0,p*1.4-i*.065));r(178+(i%3-1)*4+fall*(i-3),237+fall*fall*(36-i%3),2,2,i%2?'#fff0ac':'#d7b251')}}dog(220,330-113*t,1.1);
 }
 else if(room==='title'){floor('carpet');windowAt(30,32,68,105);windowAt(382,32,68,105);tree(239,77);r(232,170,15,12,'#ad8157');human(106,152,'desiree',1.1);human(339,145,'jose',1.18);cat(182,213);cat(282,213,true,1.12);dog(229,228);for(let i=0;i<28;i++)r((i*47)%480,20+(i*31)%145,1,1,'#c9b77e')}
 else if(room==='opening'||room==='bedroom'){floor('carpet');
 r(31,29,104,161,'#d1c5a7');r(39,37,88,147,'#bba66f');
 r(43,41,80,108,'#d7c486');poly([[39,148],[127,148],[127,184],[39,184]],'#a58b64');
 r(57,56,59,122,'#766b54');r(61,60,51,116,'#f4d58c');
 poly([[61,60],[104,63],[104,174],[61,176]],'#a7aaa0');r(66,68,32,45,'#bdc0af');r(66,121,32,46,'#b7baa8');r(97,117,3,3,'#725d3d');
 r(105,61,7,115,'#ffe8a0');r(112,61,3,115,'#d8bd77');
 r(116,46,7,11,'#8b724b');r(113,42,13,8,'#fff1b7');r(111,50,16,2,'#e7ca82');
 poly([[31,37],[13,51],[13,189],[31,181]],'#c3c4b0');line(18,60,18,174,'#9b9f91');r(22,118,3,4,'#ac915e');
 r(32,181,101,6,'#c9b693');r(170,78,244,154,'#514842');r(177,84,230,141,'#9f8b70');r(180,100,224,124,'#e6d6b6');r(193,105,88,40,'#f0e4c9');r(302,105,84,40,'#f0e4c9');if(options.pillowLift){r(302,125,20,20,'#d8c7a7');poly([[304,138],[309,131],[316,133],[320,139],[313,142]],'#c4778f');r(308,135,3,2,'#e9abb7');line(318,137,324,134,'#a0657b');poly([[302,105],[323,105],[328,125],[304,132]],'#fff0d3');line(305,128,326,122,'#d9c7a6')}const gettingUp=room==='bedroom'&&options.climb!=null,p=options.climb||0;if(room==='opening'||gettingUp&&p<.35){const recline=options.reclined?(gettingUp?1-Math.min(1,p/.35):1):room==='opening'&&options.wake!=null?1-options.wake:0;g.save();if(recline>0){g.beginPath();g.rect(180,0,110,228);g.clip()}if(options.sleepWakeProgress!=null){
 const wake=Math.max(0,Math.min(1,options.sleepWakeProgress)),ease=wake*wake*(3-2*wake);
 // Keep a connected neck/shoulder behind the head as it lifts from the pillow.
 if(wake<.5){g.save();g.globalAlpha=1-wake*2;restingShoulder(237-2.7*ease,125-39.25*ease,'#477b9f');g.restore();}
 g.save();g.translate(237-2.7*ease,125-39.25*ease);g.rotate(.12*(1-ease));g.scale(1.45,1.45);if(wake<.4)g.scale(-1,1);g.translate(-14,-15);
 g.beginPath();g.rect(-8,-8,50,39+54*ease);g.clip();
 human(0,0,'desiree',1,0,wake<.4?'side':'stand');g.restore();
}else human(214,64+40*recline,'desiree',1.45,0,options.reclined&&recline>.8?'side':gettingUp?'lift':'stand');g.restore();}g.save();g.beginPath();g.rect(options.comfort?250:298,0,options.comfort?158:110,228);g.clip();if(options.reclinedJose){
 restingShoulder(346,125,'#eee6d2',1.08);
 const turn=Math.max(0,Math.min(1,options.joseTurn||0)),headPose=turn>.25&&turn<.75?'stand':'side';
 g.save();g.translate(346-2*turn,125);g.rotate(-.12-.18*turn);g.scale(1.56,1.56);g.translate(-14,-15);g.beginPath();g.rect(-8,-8,48,41);g.clip();human(0,0,'jose',1,0,headPose);g.restore();
}else human(options.comfort?256:321,101,'jose',1.56,0,options.comfort||options.blanketTime!=null&&options.blanketTime<1.5?'side':'stand');g.restore();const blanketProgress=options.blanketTime==null?1:Math.min(1,Math.max(0,(options.blanketTime-.5)/1.1)),blanketPull=Math.max(0,(options.blanketLevel||0)-(options.blanketTime==null?0:1-blanketProgress))*6;if(options.reclinedJose){
 g.fillStyle='#44878a';g.beginPath();g.moveTo(286,146);g.lineTo(357,146);g.bezierCurveTo(369,146,375,134,388,139);g.quadraticCurveTo(398,141,402,147);g.lineTo(402,228);g.lineTo(286,228);g.closePath();g.fill();
 g.strokeStyle='#72aaa5';g.lineWidth=2;g.beginPath();g.moveTo(290,147);g.lineTo(357,147);g.bezierCurveTo(369,147,376,136,388,141);g.lineTo(399,147);g.stroke();
}else r(286,150+blanketPull,116,78-blanketPull,'#44878a');
 const coverTop=options.sleepWakeProgress!=null?146+11*options.sleepWakeProgress:room==='opening'?(options.reclined?150:options.wake!=null?150+7*options.wake:157):gettingUp?(p<.35?(options.reclined?150:157)-(options.reclined?12:19)*Math.sin(p/.35*Math.PI/2):138+60*Math.min(1,(p-.35)/.3)):198;
 if(options.sleepWakeProgress!=null){
 const rest=1-options.sleepWakeProgress;
 g.fillStyle='#44878a';g.beginPath();g.moveTo(182,coverTop);g.lineTo(244,coverTop);g.bezierCurveTo(253,coverTop,263,coverTop-10*rest,274,coverTop-7*rest);g.quadraticCurveTo(281,coverTop-5*rest,286,coverTop);g.lineTo(286,228);g.lineTo(182,228);g.closePath();g.fill();
 g.strokeStyle='#72aaa5';g.lineWidth=2;g.beginPath();g.moveTo(185,coverTop+1);g.lineTo(244,coverTop+1);g.bezierCurveTo(253,coverTop+1,263,coverTop-8*rest,274,coverTop-5*rest);g.lineTo(284,coverTop+1);g.stroke();
}else r(182,coverTop,104,228-Math.floor(coverTop),'#44878a');
 for(let y=154;y<226;y+=6){if(y>=150+blanketPull){r(286,y,113,1,'#559997');r(289,y+2,108,1,'#3e7b80');}if(y>coverTop){r(185,y,101,1,'#559997');r(189,y+2,97,1,'#3e7b80')}}
 if(gettingUp||room==='bedroom')poly([[182,coverTop],[230,coverTop-8],[286,coverTop],[273,coverTop+8],[182,coverTop+6]],'#72aaa5');
 r(182,223,220,6,'#316970');if(options.comfort){const rub=Math.sin((options.comfortTime||0)*3)*1.6;
// Cuddled shoulder, a tucked elbow, and a small palm resting flat on her back.
g.fillStyle='#eee6d2';g.beginPath();g.moveTo(278,147);g.quadraticCurveTo(287,151,286,161);g.quadraticCurveTo(286,171,278,171);g.lineTo(264,163+rub);g.lineTo(267,155+rub);g.lineTo(278,161);g.lineTo(274,151);g.closePath();g.fill();line(282,152,282,163,'#d0c8b7');line(277,168,266,162+rub,'#c8c0ae');
g.fillStyle='#d8a37e';g.beginPath();g.moveTo(268,156+rub);g.lineTo(260,152+rub);g.quadraticCurveTo(258,148+rub,255,149+rub);g.lineTo(252,151+rub);g.quadraticCurveTo(249,151+rub,249,154+rub);g.lineTo(250,159+rub);g.quadraticCurveTo(251,162+rub,255,161+rub);g.lineTo(260,159+rub);g.lineTo(266,163+rub);g.closePath();g.fill();line(252,153+rub,256,152+rub,'#e5b48c');line(251,156+rub,255,156+rub,'#c18d71');line(252,159+rub,256,158+rub,'#c18d71');line(267,155+rub,264,163+rub,'#bfb9aa');}if((room==='bedroom'||room==='opening')&&options.tippieVisible){if(options.chinRest){poly([[364,185],[370,190],[354,201],[340,201],[338,196],[351,195]],'#d8a37e');poly([[363,183],[371,187],[367,192],[359,187]],'#eee6d2')}dog(328,170,1.1,0,options.tailWag||0);if(blanketPull>0){poly([[348,205-blanketPull*.25],[382,199-blanketPull*.25],[397,210],[395,226],[347,226]],'#44878a');for(let y=210;y<225;y+=5)line(350,y,392,y-3,'#72aaa5');if(options.blanketTime!=null&&options.blanketTime<1.8){r(346,199-blanketProgress*3,9,6,'#f6eedc');line(348,202-blanketProgress*3,352,201-blanketProgress*3,'#d8cbb2')}}}if(options.grooming){cat(92,223);cat(342,229,true,1.12)}if(options.lampOn){const light=g.createRadialGradient(449,94,4,449,94,61);light.addColorStop(0,'#fff0b7a6');light.addColorStop(1,'#fff0b700');g.fillStyle=light;g.fillRect(389,34,91,122);}r(427,125,43,68,'#7b5a45');r(432,132,33,17,'#926e50');r(445,138,6,2,'#c9ac70');r(447,97,4,29,'#c3a56c');poly([[435,78],[462,78],[470,98],[428,98]],options.lampOn?'#ffe9a6':'#b49f76');if(options.lampOn){poly([[439,81],[458,81],[463,94],[435,94]],'#fff5ce');r(432,98,35,2,'#ffe7a4');}if(room==='bedroom'){if(gettingUp){
 if(p>=.35&&p<.65){const t=(p-.35)/.3;human(214-40*t,64+14*t,'desiree',1.45,0,'sit')}
 else if(p>=.65&&p<.85){const t=(p-.65)/.2;human(174-31*t,78+30*t,'desiree',1.45,Math.sin(t*Math.PI)*.7)}
 else if(p>=.85){const t=(p-.85)/.15;human(143-38*t,108,'desiree',1.45,Math.sin(t*Math.PI))}
 }else walkingDesiree(options.x||105,108-60*(options.depth||0)-(options.startleLift||0),options.stride||0,options.expression||'neutral');}}
 else if(room==='bathroom'){floor('lino');windowAt(30,35,65,84);r(151,34,132,114,'#c8b99a');r(157,40,120,102,'#819da6');r(161,44,112,93,'#9eb3b5');poly([[163,46],[190,46],[270,119],[248,119]],'#acc0be');g.save();g.beginPath();g.rect(161,44,112,93);g.clip();g.globalAlpha=.72;const realOptions=options;options={...options,facing:options.facing==='left'||options.facing==='right'?options.facing:'back',speaker:'',mouthOpen:0,reactionShift:0};walkingDesiree((options.x||150)-24,108,options.stride||0);if(options.maxMirror>=1&&options.maxMirror<2.7){const saved=options;options={...options,maxMirror:undefined};cat(185,99,false,.85);options=saved}options=realOptions;g.restore();g.save();g.globalAlpha=.14;poly([[163,46],[190,46],[270,119],[248,119]],'#d9eeee');g.restore();for(let x=0;x<480;x+=24)line(x,138,x,180,'#526b66');line(0,157,480,157,'#526b66');r(40,125,52,41,'#d5ddd1');r(37,121,58,7,'#f3eddb');r(44,131,42,28,'#e7e7d8');r(78,134,9,3,'#a4b6ae');poly([[49,177],[83,177],[81,201],[88,206],[44,206],[50,198]],'#c7d3c9');r(48,200,35,6,'#aabdb5');g.fillStyle='#e9e9d9';g.beginPath();g.ellipse(66,172,35,19,0,0,Math.PI*2);g.fill();g.fillStyle='#9fbab7';g.beginPath();g.ellipse(66,169,25,11,0,0,Math.PI*2);g.fill();g.fillStyle='#c6d8cf';g.beginPath();g.ellipse(66,171,18,6,0,0,Math.PI*2);g.fill();flushingWater(options.flushTime);g.save();g.translate(145,0);r(19,146,100,42,'#b5b4a0');r(23,153,43,33,'#bfbca5');r(71,153,43,33,'#c8c3aa');r(57,163,4,3,'#777e72');r(74,163,4,3,'#777e72');r(13,136,111,12,'#e6dcc1');r(31,137,53,5,'#829894');r(54,122,4,14,'#c5d0c5');r(54,121,15,4,'#d5ded1');if(options.faucetOn){r(66,125,3,14,'#52b8f0');r(67,126,1,12,'#c0edff');g.strokeStyle='#79cbf4';g.lineWidth=1;g.beginPath();g.ellipse(67,140,7,2,0,0,Math.PI*2);g.stroke();for(let i=0;i<3;i++)r(66,126+(i*5+(options.waterTime||0)*20)%12,2,1,'#e1f8ff');}g.restore();const paperT=options.paperTime,unroll=options.paperUnrolled?(paperT==null?1:Math.min(1,Math.max(0,(paperT-.8)/1.4))):0;line(116,173,139,173,'#8f9e94');r(120,167,17,16,'#fff3dc');r(122,169,11,12,'#e6e3d4');r(121,170,3,9,'#fffaf0');r(127,181,9,27+unroll*26,'#f5efdf');for(let y=187;y<207+unroll*26;y+=8)line(128,y,135,y,'#d7d7ca');if(unroll){poly([[127,232],[136,232],[145,240],[162,241],[161,246],[142,245],[128,238]],'#f5efdf');line(142,242,158,244,'#d7d7ca')}r(372,36,79,145,'#c2b492');r(379,43,65,138,'#849b9a');r(385,51,52,122,'#9fb0a9');walkingDesiree(options.x||150,108,options.stride||0,options.expression||'neutral');if(!options.tippieArrived){const run=options.tippieRun||0;dog(180-245*run,210-(run?Math.abs(Math.sin(run*25))*2:0),1,run?Math.sin(run*25):0)}if(options.paperTime!=null){const t=options.paperTime,b=t<.8?t/.8:t<2.2?1:Math.max(0,1-(t-2.2));cat(257-118*b,202)}else if(options.maxMirror!=null){const t=options.maxMirror,b=t<1?t:t<4.2?1:Math.max(0,1-(t-4.2)/.8),peek=Math.max(0,Math.min(1,(t-2.7)/.45))*Math.max(0,Math.min(1,(4.2-t)/.3)),x=257-84*b-35*peek,y=202-103*b-(t<1||t>4.2?Math.sin(b*Math.PI)*24:0);g.save();if(peek>.5){g.beginPath();g.rect(0,0,151,280);g.clip()}cat(x,y);g.restore()}else if(options.maxWater==null)cat(257,202);else{const t=options.maxWater,blend=t<1?t:t<3.1?1:Math.max(0,1-(t-3.1)/.9),arc=t<1||t>=3.1?Math.sin(blend*Math.PI)*24:0;cat(257-84*blend,202-103*blend-arc)}cat(362,199,true,1.12);if(!options.picked){const bat=(1+Math.sin((options.maxPlay||0)*5))/2;if(!options.maxHide&&options.maxWater==null&&options.maxMirror==null&&options.paperTime==null){poly([[278,217],[284,219],[299+bat*9,234],[294+bat*9,239],[278,229]],'#171e28');r(295+bat*9,234,7,5,'#252c35');}ornament(306+Math.sin((options.maxPlay||0)*5+.5)*14,238,.6)}glitter(187,249,30);}
 else if(room==='kitchen'){floor('parquet');refrigerator();windowAt(211,37,73,70);if(options.birdProgress!=null){birdAtWindow(options.birdProgress);
  // Glass reflections and the room-side frame stay in front of the outside bird.
  g.save();g.beginPath();g.rect(215,41,65,62);g.clip();poly([[252,41],[256,41],[279,103],[275,103]],'rgba(232,248,247,.20)');poly([[220,41],[222,41],[242,103],[240,103]],'rgba(232,248,247,.12)');g.restore();
  r(245.5,37,4,70,'#d6c8a7');r(211,72,73,4,'#d6c8a7');
 }r(153,134,266,49,'#9b9e88');r(147,126,281,10,'#e0d5b7');for(let x=157;x<419;x+=52){r(x,140,45,37,'#aeb099');r(x+18,145,9,2,'#6e7f76')}r(317,117,33,9,'#6b8279');r(329,100,3,18,'#c3cabc');r(329,99,13,3,'#c3cabc');if(options.faucetOn){r(339,102,3,21,'#52b8f0');r(340,103,1,18,'#c0edff');g.strokeStyle='#79cbf4';g.lineWidth=1;g.beginPath();g.ellipse(340,123,6,2,0,0,Math.PI*2);g.stroke();for(let i=0;i<4;i++)r(339,104+(i*5+(options.waterTime||0)*20)%17,2,1,'#e1f8ff');}orchid();glitter(60,239,65);if(options.arloWaterBlend>0){const b=options.arloWaterBlend,saved=options;options={...options,fridgeAttention:false,arloGuilty:false,watchOrchid:false};cat(367-71*b,212-132*b-Math.sin(Math.PI*b)*27,true,1.12);options=saved}walkingDesiree(options.x||240,112,options.stride||0,options.expression||'neutral');if(options.tippiePeek>0)walkingTippie(-72+117*options.tippiePeek,207,options.tippieStride||0,options.tippieDirection||'right');if(options.fridgeCatBlend>0)cat(-48+195*options.fridgeCatBlend,233);if(!(options.arloWaterBlend>0))cat(367,212,true,1.12);}
 else if(room==='living'){floor('carpet');windowAt(45,36,85,104);if(options.squirrelProgress!=null)squirrelAtWindow(options.squirrelProgress);familyPortrait();petPortraits();r(265,107,175,76,'#805e46');r(271,114,78,61,'#9a7353');r(356,114,78,61,'#946c4e');r(279,122,62,46,'#866448');r(364,122,62,46,'#805e46');r(339,140,4,5,'#d3b375');r(366,140,4,5,'#d3b375');r(258,101,188,9,'#b29368');r(277,183,10,10,'#5d493c');r(419,183,10,10,'#5d493c');sparklyCloth([[242,218],[309,205],[382,233],[339,259],[254,249]]);line(247,229,327,249,'#bdcdd5');line(267,218,353,242,'#bdcdd5');tree(282,159,true);for(let i=0;i<9;i++){r(207+i*23,237+(i%3)*9,5,5,i%2?'#b34f43':'#c7a35d');line(205+i*23,235+(i%3)*9,216+i*23,239+(i%3)*9,'#738e68')}g.strokeStyle='#5e7b64';g.lineWidth=1.5;g.beginPath();g.moveTo(179,266);g.bezierCurveTo(222,248,225,281,187,270);g.bezierCurveTo(171,253,230,260,222,273);g.stroke();for(let i=0;i<7;i++)r(181+i*6,262+i%3*3,3,3,i%2?'#e2bd69':'#bf6557');g.strokeStyle='#82979e';g.lineWidth=1.4;g.beginPath();g.moveTo(263,263);g.bezierCurveTo(251,254,247,267,256,268);g.lineTo(263,272);g.quadraticCurveTo(269,276,271,269);g.stroke();glitter(119,245,40);walkingDesiree(options.x||133,108,options.stride||0,options.expression||'neutral');const tidy=options.arloTidy==null?0:Math.min(1,Math.max(0,(options.arloTidy-.8)/1.1));g.save();g.translate(400-13*tidy,259-3*tidy);g.rotate((1-tidy)*.8);g.fillStyle='#e3bc68';g.beginPath();g.ellipse(0,0,5,5,0,0,Math.PI*2);g.fill();r(-2,-7,4,2,'#b9a47d');r(-2,-3,2,2,'#fff0ac');g.restore();cat(405,219,true);}
 else if(room==='paws'){
  // Original top-down black-cat forepaws: four rounded toes, retracted claws,
  // directional fur and warm reflected light; glitter remains the clue.
  r(0,0,480,280,'#d8edf2');for(let y=0;y<280;y+=56){line(0,y,480,y,'#c1e0e7');for(let x=(y/56%2)*60;x<480;x+=120)line(x,y,x,y+56,'#c1e0e7')}
  function paw(x,y,angle,top=-35){g.save();g.translate(x,y);g.rotate(angle);
   if(top<-35){const fur=g.createLinearGradient(-55,0,58,20);fur.addColorStop(0,'#303b50');fur.addColorStop(.34,'#65728a');fur.addColorStop(.62,'#46536b');fur.addColorStop(1,'#2e394d');g.fillStyle=fur;g.fillRect(-34,top,66,-35-top+.5)}
   g.fillStyle='#abcad1';g.beginPath();g.ellipse(4,175,62,23,0,0,Math.PI*2);g.fill();
   g.beginPath();g.moveTo(-34,-35);g.bezierCurveTo(-37,24,-32,82,-43,111);g.bezierCurveTo(-59,134,-57,163,-44,172);g.bezierCurveTo(-44,186,-23,196,-12,186);g.bezierCurveTo(0,199,20,196,27,184);g.bezierCurveTo(45,188,60,174,54,158);g.bezierCurveTo(60,134,45,115,38,103);g.bezierCurveTo(31,66,37,9,32,-35);g.closePath();
   const fur=g.createLinearGradient(-55,0,58,20);fur.addColorStop(0,'#303b50');fur.addColorStop(.34,'#65728a');fur.addColorStop(.62,'#46536b');fur.addColorStop(1,'#2e394d');g.fillStyle=fur;g.fill();g.save();g.clip();
   for(let i=0;i<100;i++){const a=(i*47%113)-56,b=(i*31%240)-30;line(a,b,a+Math.sin(b*.035)*2,b+3+i%5,['#75849b','#5c6b83','#364258','#4c5c76'][i%4])}
   g.restore();
   // Short curved separations suggest toes beneath fur rather than exposed pads.
   g.strokeStyle='#2e394d';g.lineWidth=2;for(const [a,b,c]of [[-29,156,-21],[-7,162,-9],[23,158,28]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a-2,b+12,c,184);g.stroke()}
   for(let i=0;i<37;i++){const a=(i*29%83)-39,b=99+(i*17%78);r(a,b,i%3===0?2:1,1,i%3?'#dfb451':'#fff0a0');if(i%9===0){line(a-2,b,a+3,b,'#fff0a0');line(a,b-2,a,b+3,'#fff0a0')}}
   g.restore();
  }
  paw(155,40,-.10,-65);paw(327,32,.10);
 }
 else if(room==='gown'){
  r(0,0,480,280,'#fff0d0');g.fillStyle='#c5d9dc';g.beginPath();g.ellipse(244,225,193,25,0,0,Math.PI*2);g.fill();
  g.fillStyle='#f5f6ef';g.beginPath();g.moveTo(56,66);g.quadraticCurveTo(192,30,351,51);g.lineTo(430,192);g.quadraticCurveTo(256,271,48,199);g.closePath();g.fill();
  line(65,78,343,63,'#d3e1e8');line(59,185,412,184,'#d3e1e8');for(let i=0;i<5;i++)poly([[91+i*48,95],[104+i*48,119],[117+i*48,95],[104+i*48,106]],'#e0e9ed');
  for(let i=0;i<72;i++){const x=74+i*37%310,y=78+i*23%105;r(x,y,2,1,'#bdcfda');if(i%5===0){line(x-3,y,x+3,y,'#d3e4ec');line(x,y-3,x,y+3,'#d3e4ec');r(x,y,1,1,'#ffffff')}}
  for(let i=0;i<5;i++){g.fillStyle='#7e8f98';g.beginPath();g.ellipse(288+i*14,146+(i%2)*5,4,6,-.3,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(289+i*14,171-(i%2)*4,4,5,.3,0,Math.PI*2);g.fill()}

  line(106,145,166,212,'#bccdd7');line(194,116,228,236,'#bccdd7');
 }
 else if(room==='nose'){
  r(0,0,480,280,'#c5eaf2');g.fillStyle='#f9dfac';g.beginPath();g.ellipse(240,253,149,17,0,0,Math.PI*2);g.fill();
  function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
  oval(141,142,34,81,'#e5d5bd');oval(339,142,34,81,'#e5d5bd');oval(240,134,103,112,'#fff8e8');oval(140,127,18,57,'#fff2d9');oval(341,124,19,59,'#fff2d9');
  oval(138,111,9,15,'#b28b67');oval(344,95,9,13,'#b28b67');oval(340,151,6,9,'#c19a73');
  oval(199,127,11,15,'#514344');oval(280,127,11,15,'#514344');oval(196,122,4,5,'#fffef8');oval(277,122,4,5,'#fffef8');
  oval(239,179,43,30,'#f1e4ca');oval(239,169,18,12,'#514344');oval(234,165,6,3,'#8b7670');line(239,180,239,193,'#9b7d72');line(239,193,225,197,'#9b7d72');line(239,193,252,197,'#9b7d72');
  glitter(209,145,25);glitter(239,166,12);
 }
 else if(room==='escape'){
  r(0,0,480,280,'#d1edf0');g.fillStyle='#acd2d8';g.beginPath();g.ellipse(241,251,103,14,0,0,Math.PI*2);g.fill();
  r(217,18,46,30,'#c6a15d');r(224,12,32,9,'#ffe5a1');g.fillStyle='#d8a245';g.beginPath();g.arc(240,143,104,0,Math.PI*2);g.fill();g.fillStyle='#f6cf6c';g.beginPath();g.ellipse(233,133,92,94,0,0,Math.PI*2);g.fill();
  poly([[202,107],[238,57],[277,109]],'#c96560');r(203,105,74,9,'#fff3dd');g.fillStyle='#fff3dd';g.beginPath();g.ellipse(240,126,27,30,0,0,Math.PI*2);g.fill();g.fillStyle='#eebd98';g.beginPath();g.ellipse(240,120,21,19,0,0,Math.PI*2);g.fill();r(229,116,4,5,'#554b48');r(247,116,4,5,'#554b48');poly([[214,130],[239,139],[265,130],[256,163],[240,176],[223,162]],'#fff7e6');
  poly([[219,170],[260,170],[277,208],[204,208]],'#bd655d');line(240,178,240,203,'#ffe3a0');line(228,187,252,187,'#ffe3a0');
  g.strokeStyle='#986744';g.lineWidth=3;g.beginPath();g.moveTo(164,178);g.lineTo(201,158);g.lineTo(190,146);g.lineTo(227,135);g.stroke();line(269,209,293,184,'#986744');
  for(const [x,y]of [[173,94],[294,132],[179,201],[282,76],[303,191]]){line(x-6,y,x+6,y,'#fff7cb');line(x,y-6,x,y+6,'#fff7cb')}
 }
 else if(room.startsWith('event')){
  const n=Number(room.slice(5)),animated=options.replayProgress!=null,p=animated?options.replayProgress:1,clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
  function stroke(points,c,w=4){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  function petShadow(x,y,rx,height=0){g.save();g.translate(x,y+2);g.scale(1,.16);const spread=rx*Math.max(.65,1-height/300),shade=g.createRadialGradient(0,0,0,0,0,spread);shade.addColorStop(0,`rgba(39,48,47,${.16*Math.max(.35,1-height/200)})`);shade.addColorStop(1,'rgba(39,48,47,0)');g.fillStyle=shade;g.beginPath();g.arc(0,0,spread,0,Math.PI*2);g.fill();g.restore()}
  function movieCat(x,y,{arlo=false,walk=0,reach=0,headDrop=0,face=1,groundY=y}={}){
   petShadow(x,groundY,arlo?35:30,Math.max(0,groundY-y));g.save();g.translate(x,y);g.scale(face,1);const size=arlo?1.12:1;g.scale(size,size);

   g.strokeStyle='#242e38';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(-22,-23);const tail=options.petTime==null||options.reducedMotion?0:Math.sin((options.petTime||0)*(arlo?1.8:2.2)+(arlo?1.3:0))*6;g.bezierCurveTo(-44+tail*.35,-29,-43+tail,-55,-33+tail,-51);g.stroke();
   for(let i=0;i<4;i++){const hip=[-18,-9,13,21][i],swing=Math.sin(walk+(i%2)*Math.PI)*(walk?8:0);if(i===3&&reach){stroke([[hip,-19],[31+reach,-13],[40+reach,-6]],'#303c48',6);oval(41+reach,-6,5,3,'#303c48')}else{stroke([[hip,-18],[hip-swing*.35,-9],[hip+swing,0]],i%2?'#303c48':'#18212b',6);oval(hip+swing+2,0,5,3,i%2?'#303c48':'#18212b')}}
   oval(0,-24,27,16,arlo?'#303a46':'#242e39');oval(5,-30,21,8,'#3c4855');
   if(arlo){poly([[-24,-33],[-30,-28],[-26,-19],[-32,-13],[-21,-11]],'#303a46');poly([[17,-35],[24,-31],[26,-20],[21,-12]],'#303a46')}
   g.save();g.translate(26,-35+headDrop);oval(0,0,15,14,'#303c48');poly([[-12,-6],[-12,-23],[-2,-13]],'#242e39');poly([[5,-12],[12,-23],[14,-4]],'#242e39');poly([[-10,-12],[-10,-19],[-5,-13]],'#8b7781');poly([[8,-12],[12,-19],[12,-10]],'#8b7781');oval(7,3,11,7,'#414e5b');oval(4,-3,3,3,arlo?'#c9bc83':'#d9c66f');oval(5,-3,1,3,'#17212b');oval(14,1,3,2,'#ad8a8d');line(10,6,16,7,'#17212b');line(7,6,19,5,'#a4aab0');line(7,8,18,10,'#a4aab0');g.restore();
   stroke([[14,-24+headDrop*.35],[23,-20+headDrop*.35],[32,-22+headDrop*.35]],arlo?'#5f91bd':'#5f9d6e',3);oval(25,-17+headDrop*.35,1.5,2,'#d4bc78');
   g.restore();
  }
  function movieDog(x,y,wake=1,walk=0,{mouth=0,holding=false,jump=0,dust=false,startled=false}={}){
   petShadow(x,242,40,Math.max(0,242-y));g.save();g.translate(x,y);const bodyY=-9-13*wake,headY=-11-24*wake;
   if(wake>0)for(let i=0;i<4;i++){const hip=[-20,-11,15,23][i],swing=Math.sin(walk+i%2*Math.PI)*(walk?6:0);const leg=i<2&&jump>0?[[hip,bodyY+3],[hip-9*jump,-8-12*jump],[hip-15*jump,-18*jump]]:[[hip,bodyY+3],[hip+swing*.4,-8],[hip+swing,-5*jump]];stroke(leg,i%2?'#fff5de':'#dfd5bf',7)}
   oval(0,bodyY,34,18,'#f8f0dc');oval(2,bodyY-6,26,8,'#fff9e9');g.strokeStyle='#f8f0dc';g.lineWidth=7;g.beginPath();g.moveTo(28,bodyY);g.quadraticCurveTo(47,bodyY-5,43,bodyY-18);g.stroke();
   oval(-27,headY,19,18,'#fff7e6');oval(-17,headY+4,8,21,'#e9dfca');oval(-17,headY+7,3,6,'#b58f6b');oval(-18,headY-5,3,5,'#a67d5c');oval(-43,headY+8,11,8,'#f1e7d0');oval(-50,headY+5,4,3,'#534b48');
   if(wake<.4)stroke([[-35,headY-1],[-29,headY]],'#68594e',2);else{if(startled)oval(-33,headY-2,5,6,'#fffaf0');oval(-33,headY-2,startled?2:3,4,'#4c4844');oval(-34,headY-3,1,1,'#fffaf0')}
   if(mouth>0){const gap=2+mouth*12;poly([[-51,headY+10],[-33,headY+10],[-33,headY+13+gap],[-48,headY+14+gap]],'#714b47');oval(-43,headY+14+gap,10,4,'#fff7e6');for(const tx of [-47,-40])poly([[tx,headY+10],[tx+3,headY+10],[tx+1.5,headY+14]],'#fffdf3');if(mouth>.4)poly([[-45,headY+12+gap],[-41,headY+12+gap],[-43,headY+8+gap]],'#fffdf3');if(holding){poly([[-54,headY+12],[-37,headY+13],[-40,headY+17],[-54,headY+16]],'#f5f6ef');line(-53,headY+15,-39,headY+15,'#bdcdd5')}}else line(-50,headY+12,-39,headY+12,'#ae8d7b');if(dust){for(const [dx,dy]of [[-48,3],[-43,5],[-34,-1],[-28,-5]])r(dx,headY+dy,2,1,'#e3bd62')}g.restore();
  }
  function ball(x,y,size=1,rotation=0,cracked=false){g.save();g.translate(x,y);g.rotate(rotation);g.scale(size,size);oval(0,1,10,10,'#c89435');oval(-1,-1,9,9,'#f3cc67');r(-3,-13,6,4,'#b69452');poly([[-4,-3],[0,-8],[5,-3]],'#b85e53');oval(0,-1,3,3,'#edc7a0');poly([[-4,0],[0,3],[4,0],[2,6],[0,8],[-3,5]],'#fff5d9');oval(-5,-5,2,3,'#ffedaa');if(cracked)stroke([[-8,5],[-3,1],[-5,-1],[1,-4]],'#8f6d40',1);g.restore()}
  function living(){r(0,0,480,194,'#91aaa0');r(0,184,480,10,'#cbb995');floor('carpet');windowAt(315,23,105,119);r(30,113,165,82,'#9b7555');r(35,119,72,69,'#b08960');r(114,119,75,69,'#ad835b');r(96,147,4,7,'#e1c28a');r(118,147,4,7,'#e1c28a');r(24,105,178,9,'#d4b17a');}
  if(n<3){
   living();const takeoff=n===2?smooth((p-.12)/.18):0,landing=n===2?smooth((p-.43)/.23):0,pull=landing,dogX=244+35*pull,dogY=242-48*takeoff*(1-landing),fall=n===2?clamp((p-.47)/.47):0;
   const baseX=135+60*fall*fall,baseY=105+98*fall*fall,biteX=n===2&&p>=.3?dogX-50:194,biteY=n===2&&p>=.3?dogY-21:173;
   const hanging=[[baseX-31,baseY],[baseX+23,baseY-2],[202+60*fall*fall,baseY+6],[biteX+10,biteY-8],[biteX+7,biteY+4],[biteX-5,biteY+1],[190+60*fall*fall,baseY+10],[baseX-10,baseY+8]],fallen=[[177,224],[235,218],[271,220],[299,239],[295,246],[241,253],[182,254],[174,240]],release=n===2?smooth((p-.9)/.1):0;
   const gown=hanging.map(([x,y],i)=>[x+(fallen[i][0]-x)*release,y+(fallen[i][1]-y)*release]);sparklyCloth(gown);line(baseX+23,baseY+3,biteX+4+(235-biteX-4)*release,biteY-3,'#bdcdd5');
   if(n===2){const wobble=p<.47?Math.sin(p*65)*Math.max(0,p-.33)*.08:0;g.save();g.translate(baseX,baseY);g.rotate(fall*fall*1.48+wobble);tree(0,-89);g.restore()}else tree(135,16);
   let mx=112,my=105;if(n===2){const jump=clamp((p-.58)/.34);mx+=78*jump;my+=137*jump*jump-38*Math.sin(jump*Math.PI)}
   movieCat(mx,my,{groundY:n===2&&p>.58?242:my,reach:n===0?7+Math.max(0,Math.sin(p*15))*12:0,headDrop:n===1?-3*smooth((p-.3)/.2):0,walk:n===2&&p>.58?p*30:0});
   const wake=n===0?0:n===1?smooth((p-.3)/.25):p<.12?1-.22*Math.sin(p/.12*Math.PI):1;
   const mouth=n===2?(p<.29?smooth((p-.13)/.1):p<.335?1-.86*smooth((p-.29)/.045):p<.9?.14:0):0;
   movieDog(dogX,n===1?242-5*Math.sin(clamp((p-.3)/.22)*Math.PI):dogY,wake,n===2&&p>.66?p*10:0,{mouth,holding:n===2&&p>=.335&&p<.9,jump:takeoff*(1-landing),dust:n>=2||n===1&&p>=.3,startled:n===1&&p>=.3&&p<.62});
   if(n===0){const roll=clamp((p-.65)/.35);ball(166+24*roll+Math.sin(p*15)*3*(1-roll),101,1,p*2)}
   if(n===1){const drop=clamp(p/.3);if(p<.3)ball(190+4*drop,102+134*drop*drop,1,p*4);else{const bounce=clamp((p-.3)/.7);ball(194+30*bounce,236+5*bounce-12*Math.sin(bounce*Math.PI)*Math.exp(-bounce*2),1,p*4,true)}if(p>=.28&&p<.39){line(178,232,182,233,'#fff2b6');line(188,220,190,225,'#fff2b6')}}
   if(n===2){ball(224,241,1,.8,true);if(p>.88){const spread=clamp((p-.88)/.12);for(let i=0;i<8;i++)ball(198+(i*23%137)*spread,223+16*Math.abs(Math.sin(i*2+spread*3)),.28,i+spread*3)}}
   movieCat(385,245,{arlo:true,face:-1});
  }else if(p<.45){
   living();g.save();g.translate(195,203);g.rotate(1.48);tree(0,-89);g.restore();sparklyCloth([[177,224],[235,218],[271,220],[299,239],[295,246],[241,253],[182,254],[174,240]]);movieDog(279,242,1);
   const lift=smooth(p/.14),run=clamp((p-.14)/.31),x=190+320*run,y=242-Math.abs(Math.sin(run*30))*3;movieCat(x,y,{walk:run*28,headDrop:27*(1-lift)});ball(224+(x+41-224)*lift,241+(y-27-241)*lift,1,.8-.7*lift,true);movieCat(385+135*clamp((p-.3)/.15),245,{arlo:true,walk:p>.3?run*18:0,face:p<.3?-1:1});
  }else{
   r(0,0,480,194,'#a6c5bd');floor('lino');r(153,30,132,95,'#dec9a2');r(159,36,120,83,'#a4c5cb');r(152,137,137,13,'#eee0be');r(160,150,121,42,'#bdc1aa');r(215,123,6,14,'#d8e3d5');
   const t=clamp((p-.45)/.55),enter=smooth(t/.25),x=-45+251*enter,release=smooth((t-.25)/.12),play=Math.max(0,t-.37),reach=play?7+Math.max(0,Math.sin(play*17))*12:0;movieCat(-50+440*smooth((t-.32)/.63),209+36*smooth((t-.72)/.23),{arlo:true,walk:t>.32&&t<.95?t*20:0,face:t<.95?1:-1});movieCat(x,241,{walk:t<.25?t*35:0,reach,headDrop:release<1?release*21:0});ball(x+41+11*release+Math.sin(play*17)*14*release,214+23*release,1,t*2,true);glitter(220,248,20);
  }
 }

 if(options.afterScene)options.afterScene({g,r,line,poly,cat,dog,walkingTippie});
 g.restore();
};
