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

// Rain-fed narrow intermittent runoff paths on a suitably modified hydrophobic surface.
// These are not a uniform water film, droplets enlarged into domes, or measured flow predictions.
export const rainLanes=[-1.95,-1.30,-.65,0,.65,1.30,1.95];
export function quartzRainTrack(q,i){
 const start=.045+(i%3)*.022,progress=S((q-start)/(.66+(i%4)*.016)),front=-4.15+9.8*progress;
 return {front,tail:front-(1.9+.47*(i%3)),z:rainLanes[i],halfWidth:.29+(i%2)*.025,wet:q>start&&q<.89};
}
export function quartzRainGrain(q,d,i){
 const lane=rainLanes.reduce((a,z,j)=>Math.abs(d.z-z)<Math.abs(d.z-rainLanes[a])?j:a,0),w=quartzRainTrack(q,lane);
 const edge=.15*(Math.abs(d.z-w.z)/w.halfWidth)**2,contacted=w.front>=d.x+edge&&Math.abs(d.z-w.z)<w.halfWidth&&i%19!==0&&q>.045+(lane%3)*.022;
 if(!contacted)return {x:d.x,y:d.size*.55,z:d.z,visible:true,carried:false};
 const x=w.front-edge-Math.min((w.front-edge-d.x)*.16,.24);
 return {x,y:d.size*.55+.008,z:d.z,visible:x<4.42,carried:true};
}
// UV response is activated by illumination only; a gradual illustrative residue response is not measured kinetics.
export function organicResponse(q,i){
 const delay=.344+(i%5)*.014,p=S((q-delay)/(.65-delay)),drift=S((q-2/3)/.20);
 return {p,drift,uv:q>=1/3&&q<2/3,flash:q>=delay&&q<2/3?Math.sin(Math.PI*p):0};
}

// Scattered small rain droplets. Scene dimensions and elapsed time are illustrative only.
// Each droplet falls, settles and moves downhill independently. No lanes or strip-like film.
export function smallRainPose(q,d){
 const fall=C((q-d.start)/(d.land-d.start)),grounded=q>=d.land,u=Math.max(0,q-d.land);
 const accel=.05,speed=d.speed,travel=u<accel?speed*u*u/(2*accel):speed*(u-accel/2);
 const x=d.x+travel,y=grounded?-(Math.max(0,x-4.30)**2)*.48:d.altitude*(1-fall*fall);
 return {x,y,z:d.z,radius:d.radius,grounded,visible:q>=d.start&&x<5.12&&q<.93};
}
export function makeSmallRain(seed=1,count=86,radiusScale=1){
 let state=seed>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const drops=[];
 for(let i=0;i<Math.max(900,count*8)&&drops.length<count;i++){
  const start=.008+.43*rnd(),d={start,land:start+.046+.045*rnd(),x:-3.92+7.30*Math.pow(rnd(),1.3),z:-2.06+4.12*rnd(),radius:radiusScale*(.088+.125*Math.pow(rnd(),.9)),altitude:.75+.90*rnd(),speed:8.8+5.8*rnd()};
  // Reject obviously intersecting tracks; independent droplets, not uniform rows. At tiny brief contacts no coalescence physics is claimed.
  let clear=true;for(const b of drops){if(Math.abs(d.z-b.z)>d.radius+b.radius)continue;
   const lo=Math.max(d.land,b.land),hi=Math.min(.91,d.land+(5-d.x)/d.speed+.06,b.land+(5-b.x)/b.speed+.06);
   for(let q=lo;q<=hi;q+=.025){const p=smallRainPose(q,d),r=smallRainPose(q,b);if(p.visible&&r.visible&&Math.hypot(p.x-r.x,p.z-r.z)<(d.radius+b.radius)*.86){clear=false;break;}}
   if(!clear)break;
  }if(clear)drops.push(d);
 }
 return drops;
}
export function smallRainContact(grain,index,drops){
 if(index%19===0)return null;
 let best=null;
 for(let i=0;i<drops.length;i++){const d=drops[i],dz=grain.z-d.z;
  if(Math.abs(dz)>=d.radius)continue;
  const reach=Math.sqrt(d.radius*d.radius-dz*dz),initial=grain.x-d.x;
  if(initial< -reach)continue;
  let target=Math.max(d.x,grain.x-reach),lo=d.land,hi=.93;
  if(smallRainPose(hi,d).x<target)continue;
  for(let j=0;j<25;j++){let mid=(lo+hi)/2;if(smallRainPose(mid,d).x<target)lo=mid;else hi=mid;}
  if(!best||hi<best.q){const p=smallRainPose(hi,d);best={i,q:hi,ox:grain.x-p.x,oz:dz};}
 }
 return best;
}
export function smallRainGrain(q,grain,contact,drops){
 if(!contact||q<contact.q)return {x:grain.x,y:grain.size*.55,z:grain.z,visible:true,carried:false};
 const d=drops[contact.i],p=smallRainPose(q,d),a=S((q-contact.q)/.065);
 const x=p.x+contact.ox*(1-.54*a),z=p.z+contact.oz*(1-.46*a),y=grain.size*.55+.12*d.radius*a+p.y;
 return {x,y,z,visible:p.visible,carried:true};
}
