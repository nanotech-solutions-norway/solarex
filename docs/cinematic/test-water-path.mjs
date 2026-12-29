import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source=readFileSync(new URL('./water-path.js',import.meta.url),'utf8');
const {quartzWater,quartzGrain,titanState}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let n=0;
for(let lane=0;lane<3;lane++){let past=Infinity;for(let k=0;k<150;k++){const q=k/1000,w=quartzWater(q,lane);assert(w.altitude>=0);assert(w.altitude<=past+1e-9);if(!w.grounded)assert(!quartzGrain(q,{x:-3.7,z:w.z,size:.02},1).carried);else assert.equal(w.altitude,0);past=w.altitude;n++;}}
for (let i=0;i<54;i++){
 const d={x:-3.8+(i%9)*.9,z:-2.1+(i%7)*.68,size:.03};
 let caught=false,last=-100;
 for(let k=0;k<=900;k+=5){
  const q=k/1000,g=quartzGrain(q,d,i);
  if(!g.carried){assert.equal(g.x,d.x);assert.equal(g.z,d.z);assert.equal(g.y,d.size*.55);assert(g.visible);assert(!caught)}
  else {caught=true;const water=[0,1,2].map(j=>quartzWater(q,j)).sort((a,b)=>Math.abs(a.z-d.z)-Math.abs(b.z-d.z))[0];assert(water.x>=d.x-Math.sqrt(Math.max(0,water.radius**2-(d.z-water.z)**2)));assert(Math.abs(g.x-water.x)<=water.radius+.001);assert(Math.abs(g.z-water.z)<water.radius);assert(g.x>=last-1e-8);}
  last=g.x;n++;
 }
 const end=quartzGrain(.89,d,i);if(caught)assert(!end.visible);else assert(end.visible);
}
for(let k=0;k<1000;k++){const q=k/1000,s=titanState(q);if(q<1/3){assert.equal(s.uv,false);assert.equal(s.react,0);assert.equal(s.rinse,0);}if(q>=1/3&&q<2/3){assert(s.uv);assert.equal(s.wet,1);assert.equal(s.rinse,0);}if(q>=2/3){assert(!s.uv);assert.equal(s.react,1);}n++}
assert(titanState(.25).wet>.99);assert(titanState(.85).rinse>.9);
console.log(n+' deterministic contact and wetting/UV timeline samples passed');
