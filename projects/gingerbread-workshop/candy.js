// Original candy artwork shared by the flat editor and raised 3D decorations.
const rectangle=(x,y,w,h,color)=>({color,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
const circle=(x,y,r,color)=>({color,points:Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return [x+Math.cos(a)*r,y+Math.sin(a)*r];})});
export function candyParts(tool, color, rotation = 0) {
 const parts = baseCandyParts(tool, color);
 if (!rotation) return parts;
 const radians = rotation * Math.PI / 180;
 const cos = Math.cos(radians), sin = Math.sin(radians);
 const turn = ([x, y]) => [x * cos - y * sin, x * sin + y * cos];
 return parts.map(part => ({...part, points: part.points.map(turn)}));
}
function baseCandyParts(tool,color){
 const cream='#fff3d5';
 if(tool==='candy-cane-flipped')return baseCandyParts('candy-cane',color).map(part=>({...part,points:part.points.map(([x,y])=>[-x,y]).reverse()}));
 if(tool==='poop')return [
  {color:'#865136',points:[[-17,16],[-22,10],[-21,5],[-15,0],[-15,-4],[-8,-10],[-6,-17],[-2,-23],[2,-16],[8,-12],[10,-5],[16,-1],[16,3],[21,7],[21,12],[16,16]]},
  {color:'#ac7250',points:[[-17,5],[-9,1],[10,0],[16,3],[8,4],[-6,5]]},
  {color:'#ac7250',points:[[-11,-6],[-6,-10],[5,-11],[9,-7],[1,-7]]},
  circle(-7,5,4,'#ffffff'),circle(7,5,4,'#ffffff'),
  circle(-6,5,1.7,'#38291f'),circle(6,5,1.7,'#38291f'),
  {color:'#ffffff',points:[[-6,11],[6,11],[3,14],[-3,14]]}
 ];
 if(tool==='gingerbread-person'){
  const cookie=color,icing=color==='#fff3d5'?'#684333':cream;
  const buttonColor=color==='#ce5262'?'#edbd59':'#ce5262';
  return [
   {color:cookie,points:[[-7,-12],[7,-12],[12,-8],[23,-4],[22,4],[12,2],[9,1],[8,12],[16,25],[9,30],[0,18],[-9,30],[-16,25],[-8,12],[-9,1],[-12,2],[-22,4],[-23,-4],[-12,-8]]},
   circle(0,-22,11,cookie),circle(-22,0,4,cookie),circle(22,0,4,cookie),
   circle(-12,26,4,cookie),circle(12,26,4,cookie),
   circle(-4,-24,1.6,icing),circle(4,-24,1.6,icing),
   {color:icing,points:[[-5,-18],[-3,-16],[3,-16],[5,-18],[3,-19],[2,-18],[-2,-18],[-3,-19]]},
   circle(0,-3,2,buttonColor),circle(0,4,2,buttonColor),circle(0,11,2,buttonColor)
  ];
 }

 if(tool==='arched-window'){
  const arc=(radius,reverse=false)=>Array.from({length:33},(_,i)=>{
   const angle=Math.PI+(reverse?32-i:i)*Math.PI/32;
   return [Math.cos(angle)*radius,-4+Math.sin(angle)*radius];
  });
  return [
   {color,points:[...arc(26),...arc(20,true)]},
   rectangle(-26,-4,6,31,color),rectangle(20,-4,6,31,color),
   rectangle(-26,24,52,6,color),rectangle(-2,-24,4,48,color),
   rectangle(-20,2,40,4,color),circle(-23,27,3,color),circle(23,27,3,color)
  ];
 }
 if(tool==='frosting-window')return [
  rectangle(-26,-30,52,6,color),rectangle(-26,24,52,6,color),
  rectangle(-26,-24,6,48,color),rectangle(20,-24,6,48,color),
  rectangle(-2,-24,4,48,color),rectangle(-20,-2,40,4,color),
  ...[[-23,-27],[23,-27],[-23,27],[23,27]].map(([x,y])=>circle(x,y,3,color))
 ];
 if(tool==='lollipop'){
  const parts=[rectangle(-2,7,4,28,cream),circle(0,-4,15,cream)];
  const rainbow=['#e95c72','#f1a640','#f4d95c','#69b99b','#72bfe2','#ad8ccf'];
  // Six curved ribbons wind from the center to the edge, with thin vanilla seams.
  const turns=1.05,steps=80,radius=14;
  for(let i=0;i<rainbow.length;i++){
   const phase=i*Math.PI/3;
   const edge=(t,offset)=>{
    const r=.35+t*(radius-.35),a=phase+offset+(1-t)*Math.PI*2*turns;
    return [Math.cos(a)*r,-4+Math.sin(a)*r];
   };
   parts.push({color:rainbow[i],points:[
    ...Array.from({length:steps+1},(_,j)=>edge(j/steps,0)),
    ...Array.from({length:steps+1},(_,j)=>edge(1-j/steps,Math.PI/3-.045))
   ]});
  }
  parts.push(circle(0,-4,.65,cream));return parts;
 }
 if(tool==='candy-corn')return [
  {color:'#f4c74d',points:[[-13,15],[13,15],[9,4],[-9,4]]},
  {color:'#f28a3b',points:[[-9,4],[9,4],[4,-9],[-4,-9]]},
  {color:cream,points:[[-4,-9],[4,-9],[0,-19]]}
 ];
 if(tool==='candy-cane'){
  const outer=Array.from({length:17},(_,i)=>{const a=Math.PI+i*Math.PI/16;return [Math.cos(a)*14,-8+Math.sin(a)*14];});
  const inner=Array.from({length:17},(_,i)=>{const a=2*Math.PI-i*Math.PI/16;return [Math.cos(a)*6,-8+Math.sin(a)*6];});
  const red='#dc3046',white='#fffdf5';
  const parts=[{color:white,points:[...outer,[14,28],[6,28],...inner]}];
  for(const y of [-5,6,17])parts.push({color:red,points:[[6,y],[14,y-3],[14,y+2],[6,y+5]]});
  for(const start of [Math.PI*1.12,Math.PI*1.55])parts.push({color:red,points:[...Array.from({length:5},(_,i)=>{const a=start+i*.08;return [Math.cos(a)*14,-8+Math.sin(a)*14];}),...Array.from({length:5},(_,i)=>{const a=start+(4-i)*.08;return [Math.cos(a)*6,-8+Math.sin(a)*6];})]});
  return parts;
 }
 if(tool==='chocolate')return [
  {color:'#603728',points:[[1,-22],[4,-18],[5,-10],[9,-3],[14,5],[16,12],[12,17],[0,19],[-12,17],[-16,12],[-14,5],[-9,-3],[-4,-12]]},
  {color:'#956044',points:[[1,-22],[-2,-10],[-5,0],[-9,9],[-8,14],[-3,16],[-4,10],[-1,0],[2,-10],[4,-18]]}
 ];
 if(tool==='chocolate-bar')return [rectangle(-15,-20,30,40,'#5b3529'),...[-11,2].flatMap(x=>[-16,-3,10].map(y=>rectangle(x,y,10,10,'#895238')))];
 if (tool === 'snowflake') {
  const arm = [[-2, 0], [-2, -8], [-7, -13], [-5, -15], [-2, -12], [-2, -18],
   [2, -18], [2, -12], [5, -15], [7, -13], [2, -8], [2, 0]];
  return Array.from({length: 6}, (_, i) => {
   const angle = i * Math.PI / 3, cos = Math.cos(angle), sin = Math.sin(angle);
   return {color: i % 2 ? '#eefaff' : '#c1eafa',
    points: arm.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos])};
  });
 }
 if(tool==='star')return [{color:'#d9f2ff',points:Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:17;return [Math.cos(a)*r,Math.sin(a)*r];})}];
 return [];
}
