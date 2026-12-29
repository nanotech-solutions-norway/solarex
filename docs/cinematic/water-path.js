// Conceptual trajectories, not measured product data. Contaminants cannot move before direct wet contact.
const C=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), S=v=>{v=C(v);return v*v*(3-2*v)};
export const quartzLanes=[-1.35,0,1.35];
export function quartzWater(q,i){
 const start=.028+i*.021,land=.115+i*.021,fall=C((q-start)/(land-start)),grounded=q>=land,progress=S((q-land)/.64),x=-3.70+9.53*progress;
 return {x,z:quartzLanes[i],radius:.83,height:.69,altitude:1.35*(1-fall*fall),grounded,visible:q>start&&q<.90};
}
export function quartzGrain(q,d,i){
 const lane=quartzLanes.reduce((a,z,j)=>Math.abs(d.z-z)<Math.abs(d.z-quartzLanes[a])?j:a,0),w=quartzWater(q,lane);
 const dz=d.z-w.z,footprint=Math.sqrt(Math.max(0,w.radius*w.radius-dz*dz));
 const contactX=Math.max(-3.70,d.x-footprint),contacted=Math.abs(dz)<w.radius&&i%19!==0&&w.grounded&&w.x>=contactX&&Math.abs(d.x-contactX)<=footprint+.00001;
 if(!contacted)return {x:d.x,y:d.size*.55,z:d.z,visible:true,carried:false};
 // Move only after the physical front has touched a grain; the grain stays in the droplet footprint.
 const advance=C((w.x-contactX)/.6),offset=d.x-contactX-Math.min((w.x-contactX)*.70,Math.max(0,d.x-contactX+.13));
 const x=w.x+offset,z=w.z+dz*(1-.23*advance),y=d.size*.55+.31*S(advance);
 return {x,y,z,visible:x<5.25&&q<.90,carried:true};
}
export function titanState(q){
 const wet=S((q-.055)/.20),uv=q>=1/3&&q<2/3,react=S((q-1/3)/.31),rinse=S((q-2/3)/.19);
 return {wet,uv,react,rinse,reset:q>=.93,film:q<.93?wet*(1-.91*rinse):0};
}
