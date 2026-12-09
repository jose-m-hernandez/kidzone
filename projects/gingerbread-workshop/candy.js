// Original candy artwork shared by the flat editor and raised 3D decorations.
const rectangle=(x,y,w,h,color)=>({color,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
const circle=(x,y,r,color)=>({color,points:Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return [x+Math.cos(a)*r,y+Math.sin(a)*r];})});
export const extraCandies=[
 {id:'lollipop',label:'Lollipop',icon:'🍭'},
 {id:'candy-corn',label:'Candy corn',icon:'▲'},
 {id:'candy-cane',label:'Candy cane',icon:'⌁'},
 {id:'chocolate',label:'Chocolate Kiss',icon:'♦'},
 {id:'chocolate-bar',label:'Chocolate bar',icon:'▦'},
 {id:'star',label:'Sugar star',icon:'★'},
 {id:'frosting-window',label:'Frosting window',icon:'⊞'}
];
export function candyParts(tool,color){
 const cream='#fff3d5';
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
 if(tool==='star')return [{color:'#d9f2ff',points:Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:17;return [Math.cos(a)*r,Math.sin(a)*r];})}];
 return [];
}
