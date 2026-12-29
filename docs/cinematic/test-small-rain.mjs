import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const {makeSmallRain,smallRainPose,smallRainContact,smallRainGrain}=await import('data:text/javascript;base64,'+readFileSync(new URL('./water-path.js',import.meta.url)).toString('base64'));
let n=0,counts=[];
for(const seed of [11231,17781,22231,22291,32280,46850,46695,43347]){
 const drops=makeSmallRain(seed,2000,.15);assert.equal(drops.length,2000);counts.push(drops.length);
 for(const d of drops){let past=-100;for(let k=0;k<930;k+=7){const q=k/1000,p=smallRainPose(q,d);assert(p.x>=past-1e-10);assert(p.radius>=.0132&&p.radius<=.03195+1e-10);if(q<d.land)assert(!p.grounded);past=p.x;n++;}}
 for(let i=0;i<132;i++){const g={x:-3.8+(i%12)*.66,z:-2.10+(i%15)*.30,size:.02},c=smallRainContact(g,i,drops);if(c){const d=drops[c.i],p=smallRainPose(c.q,d);assert(p.grounded&&p.visible);assert(Math.hypot(g.x-p.x,g.z-p.z)<=d.radius+1e-6);}
  for(let k=0;k<930;k+=7){const q=k/1000,p=smallRainGrain(q,g,c,drops);if(!c||q<c.q){assert.equal(p.x,g.x);assert.equal(p.z,g.z);assert(!p.carried);}else{const w=smallRainPose(q,drops[c.i]);assert(w.grounded);assert(Math.hypot(p.x-w.x,p.z-w.z)<=w.radius+1e-5);assert(p.carried);}n++;}}
 assert(drops.filter(d=>smallRainPose(.40,d).visible).length>=400);
}
console.log(n,'scattered-droplet trajectory and contact samples passed; counts:',counts.join(','));
