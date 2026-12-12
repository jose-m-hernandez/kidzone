export const panels = [
 {id:'front',name:'Front wall',w:400,h:380,gable:true},
 {id:'back',name:'Back wall',w:400,h:380,gable:true},
 {id:'left',name:'Left wall',w:400,h:260},
 {id:'right',name:'Right wall',w:400,h:260},
 {id:'roof-left',name:'Left roof',w:440,h:257},
 {id:'roof-right',name:'Right roof',w:440,h:257},
 {id:'floor',name:'Floor',w:400,h:400}
];
export function contains(panel,x,y){return x>=0&&x<=panel.w&&y>=0&&y<=panel.h&&(!panel.gable||y>=120*Math.abs(x-200)/200);}
export function createDesign(){return Object.fromEntries(panels.map(p=>[p.id,[]]));}
export function addDecoration(design,id,item){const p=panels.find(p=>p.id===id);if(!p||!item.points.length||!item.points.every(([x,y])=>contains(p,x,y)))return false;design[id].push({...structuredClone(item),layer:nextLayer(design)});return true;}
export function undo(design,id){return design[id].pop();}
export function moveInside(position,yaw,distance){const x=position.x-Math.sin(yaw)*distance,z=position.z-Math.cos(yaw)*distance;
 const blocked=(x>-.8&&x<.65&&z>-.95&&z<1.35)||(x> -1.75&&x<-.85&&z>-.95&&z<-.05);
 return Math.abs(x)>1.7||Math.abs(z)>1.7||blocked?position:{x,z};}

export function decorationScale(item){return Math.max(.5,Math.min(2,Number(item.size)||1));}

export function nextLayer(design){return 1+Math.max(0,...Object.values(design).flat().map(item=>item.layer||0));}
