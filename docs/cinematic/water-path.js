// Conceptual trajectories, not measured product data. Contaminants cannot move before direct wet contact.
const C=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), S=v=>{v=C(v);return v*v*(3-2*v)};
export const quartzLanes=[-1.35,0,1.35];
export function quartzWater(q,i){
 const progress=S((q-.065-i*.025)/.67),x=-5.25+11.1*progress;
 return {x,z:quartzLanes[i],radius:.83,height:.39,visible:q>.065+i*.025&&q<.90};
}
export function quartzGrain(q,d,i){
 const lane=quartzLanes.reduce((a,z,j)=>Math.abs(d.z-z)<Math.abs(d.z-quartzLanes[a])?j:a,0),w=quartzWater(q,lane);
 const dz=d.z-w.z,footprint=Math.sqrt(Math.max(0,w.radius*w.radius-dz*dz));
 const contactX=d.x-footprint,contacted=Math.abs(dz)<w.radius&&i%19!==0&&w.x>=contactX&&q>.065+lane*.025;
 if(!contacted)return {x:d.x,y:d.size*.55,z:d.z,visible:true,carried:false};
 // Move only after the physical front has touched a grain; the grain stays in the droplet footprint.
 const advance=C((w.x-contactX)/.6),offset=footprint-Math.min((w.x-contactX)*.70,footprint+.13);
 const x=w.x+offset,z=w.z+dz*(1-.23*advance),y=d.size*.55+.27*S(advance);
 return {x,y,z,visible:x<5.25&&q<.90,carried:true};
}
export function titanState(q){
 const wet=S((q-.055)/.20),uv=q>=1/3&&q<2/3,react=S((q-1/3)/.31),rinse=S((q-2/3)/.19);
 return {wet,uv,react,rinse,reset:q>=.93,film:q<.93?wet*(1-.91*rinse):0};
}
