import * as THREE from 'three';
import {recipes} from './recipes.js';
import {quartzWater,quartzGrain,titanState,quartzRainTrack,quartzRainGrain,organicResponse,makeSmallRain,smallRainPose,smallRainContact,smallRainGrain} from './water-path.js';
export {recipes};
const C=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),S=v=>{v=C(v);return v*v*(3-2*v)},L=(a,b,x)=>a+(b-a)*x;
const v=x=>new THREE.Vector3(...x);
function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const random=key=>seed([...key].reduce((a,c)=>(Math.imul(31,a)+c.charCodeAt(0))>>>0,23847));
export function createScene(canvas,key,callbacks={}){
 const cfg=recipes[key];if(!cfg)throw Error('Unknown stage');const product=cfg.product||key,macro=product==='quartz'||product==='titan';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 renderer.setClearColor(cfg.back);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.transmissionResolutionScale=macro?.85:.65;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.055,100);scene.fog=new THREE.FogExp2(cfg.back,.021);
 const pmrem=new THREE.PMREMGenerator(renderer),env=new THREE.Scene();env.background=new THREE.Color(0x101d30);
 function softbox(p,s,c){let o=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:c}));o.position.set(...p);env.add(o)}
 softbox([0,7,1],[10,.15,4],0xffffff);softbox([-7,2,2],[.15,4,8],0x9dc5f1);softbox([5,3,-5],[.3,3.5,8],0xf1f6ff);softbox([0,2,7],[5,3,.15],0x52718a);
 const envRT=pmrem.fromScene(env,.04);scene.environment=envRT.texture;pmrem.dispose();env.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 const hemi=new THREE.HemisphereLight(0xdbe8f0,0x111b25,1.05);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xe8f4ff,2.5);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;sun.shadow.bias=-.0005;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xd7e9f7,1.2);fill.position.set(7,3,-5);scene.add(fill);
 const rim=new THREE.PointLight(0xc3e4fa,9,26,2);rim.position.set(-5,2,2);scene.add(rim);
 const mat=(c,m=.2,r=.45,more={})=>new THREE.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,...more});
 const dark=mat(0x070f19,.15,.44),metal=mat(0xa8bdcc,.88,.22),glass=mat(0x4f8bb7,.015,.035,{transmission:.92,thickness:.025,ior:1.46,transparent:true,opacity:.32,clearcoat:1,clearcoatRoughness:.04,depthWrite:false}),coat=mat(cfg.accent,.02,.17,{transparent:true,opacity:.065,clearcoat:1,depthWrite:false});
 // Original deterministic micro-texture: subtle wafer grain, not a copied image.
 const texRand=random('pv-texture'),pix=new Uint8Array(256*256*4);for(let i=0;i<256*256;i++){const x=i%256,y=Math.floor(i/256),j=i*4,k=texRand(),stri=.035*Math.sin(x*.17+y*.031),v=.90+.10*k+stri;pix[j]=Math.round(28*v);pix[j+1]=Math.round(51*v);pix[j+2]=Math.round(83*v);pix[j+3]=255;}
 const waferMap=new THREE.DataTexture(pix,256,256,THREE.RGBAFormat);waferMap.colorSpace=THREE.SRGBColorSpace;waferMap.magFilter=THREE.LinearFilter;waferMap.minFilter=THREE.LinearMipmapLinearFilter;waferMap.generateMipmaps=true;waferMap.needsUpdate=true;
 const cellsMat=mat(0xffffff,.16,.33,{map:waferMap,clearcoat:.55,clearcoatRoughness:.13}),wire=mat(macro?0x526c80:0xb1bec6,macro?.18:.68,macro?.61:.31),edge=mat(0x405967,.65,.27);
 const floorMat=mat(cfg.kind==='desert'||cfg.kind==='gcc'?0x211d22:0x040b14,.12,.58);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(150,150),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.65;floor.receiveShadow=true;scene.add(floor);
 const grid=new THREE.GridHelper(38,76,0x16435c,0x17334a);grid.position.y=-.643;grid.material.opacity=.065;grid.material.transparent=true;scene.add(grid);
 const M=new THREE.Matrix4(),rand=random(key),main=new THREE.Group();scene.add(main);
 function box(parent,w,h,d,x,y,z,material,sh=false){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;parent.add(o);return o}
 function instanced(parent,g,m,matrices){const o=new THREE.InstancedMesh(g,m,matrices.length);matrices.forEach((p,i)=>o.setMatrixAt(i,M.makeTranslation(...p)));o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;parent.add(o);return o}
 function panel(x,z,scale=1,tilt=0,role='sample'){
  const g=new THREE.Group();g.position.set(x,.16,z);g.scale.setScalar(scale);if(macro){g.rotation.z=-.07;}else{g.rotation.x=tilt;}main.add(g); // product +X water path follows downhill slope
  box(g,8.76,.23,5.1,0,-.23,0,dark,true);box(g,8.74,.08,5.08,0,-.07,0,metal);
  const cell=[],bus=[],finger=[];
  // Module-scale context: 60 cells (10 x 6). Product view instead represents a magnified glass coupon over a single wafer region.
  if(macro){
   box(g,8.48,.035,4.84,0,.002,0,cellsMat);
   for(let j=0;j<4;j++)bus.push([-3+j*2,.023,0]);for(let j=0;j<18;j++)finger.push([0,.025,-2.34+j*.267]);
   instanced(g,new THREE.BoxGeometry(.028,.003,4.72),wire,bus);instanced(g,new THREE.BoxGeometry(8.40,.001,.0025),wire,finger);
  }else{
   for(let i=0;i<10;i++)for(let k=0;k<6;k++){const xx=-3.825+i*.85,zz=-2.02+k*.808;cell.push([xx,.002,zz]);for(let j=0;j<3;j++)bus.push([xx-.26+j*.26,.023,zz]);for(let j=0;j<12;j++)finger.push([xx,.025,zz-.34+j*.06])}
   instanced(g,new THREE.BoxGeometry(.815,.038,.773),cellsMat,cell);instanced(g,new THREE.BoxGeometry(.009,.002,.752),wire,bus);instanced(g,new THREE.BoxGeometry(.79,.001,.002),wire,finger);
  }
  box(g,8.52,.075,4.88,0,.064,0,glass).renderOrder=2;const c=box(g,8.52,.012,4.88,0,.108,0,role==='reference'?glass:coat);c.renderOrder=3;
  for(const z0 of [-2.51,2.51])box(g,8.82,macro?.06:.19,macro?.09:.13,0,macro?-.025:.018,z0,metal);for(const x0 of [-4.36,4.36])box(g,macro?.09:.13,macro?.06:.19,4.9,x0,macro?-.025:.018,0,metal);for(const z0 of [-2.445,2.445])box(g,8.58,.009,.018,0,.12,z0,edge);
  const surface=new THREE.Group();surface.position.y=.13;g.add(surface);return {g,surface,role};
 }
 const panels=[],aux=[];
 function add(x,z,s,t,r){const p=panel(x,z,s,t,r);panels.push(p);return p}
 function rack(x,z,role){return add(x,z,.52,-.21,role)}
 const kind=cfg.kind;
 if(['dual','comparison','paired','pilot','faq'].includes(kind)){add(-2.75,0,.59,-.09,'reference');add(2.75,0,.59,-.09,'test')}
 else if(kind==='array'){for(const x of [-4.1,-.15,3.8])for(const z of [-2,1.2])rack(x,z,x<0?'reference':'test')}
 else if(['regions','coupons'].includes(kind)){for(let i=0;i<3;i++)add(-4.2+4.2*i,0,.43,-.1,i===0?'reference':'test')}
 else if(kind==='roof'){const pp=add(0,0,.95,-.22,'test');box(main,10,.19,6.1,0,-.38,0,mat(0x253748,.24,.78),true);for(let x of [-4.4,4.4])box(main,.10,.05,5.9,x,-.21,0,metal);box(main,9.1,.11,.22,0,-.10,2.97,edge);pp.g.position.y=.55;}
 else if(['lab','bench','workflow','enquiry','inspection'].includes(kind)){add(kind==='workflow'||kind==='enquiry'?-1.8:-1,0,.76,-.03,'test')}
 else add(0,0,1,kind==='coast'||kind==='desert'||kind==='gcc'?-.08:-.045,'test');
 // Auxiliary physical geometry rather than fabricated UI: test coupon, record cards and observation instrument.
 const blue=mat(0x1d435a,.30,.33),white=mat(0xd0e2e8,.02,.65),cyan=new THREE.MeshBasicMaterial({color:cfg.accent,transparent:true,opacity:.38,depthWrite:false});
 function record(x,z){const g=new THREE.Group();g.position.set(x,.2,z);main.add(g);box(g,2.3,.12,2.9,0,-.12,0,blue);box(g,2.08,.035,2.65,0,-.035,0,white);for(let i=0;i<7;i++)box(g,1.62-(i%3)*.25,.008,.025,-.03,-.011,-.85+i*.245,blue);const marker=box(g,1.85,.012,.22,0,.01,.65,cyan);aux.push({g,type:'record',marker});return g}
 function coupon(x,z){const g=new THREE.Group();g.position.set(x,.18,z);main.add(g);box(g,1.85,.16,1.35,0,-.1,0,metal,true);box(g,1.75,.055,1.24,0,.025,0,glass);box(g,1.75,.018,1.24,0,.062,0,coat);const marker=box(g,1.6,.012,.055,0,.08,-.5,cyan);aux.push({g,type:'sample',marker});return g}
 function microscope(x,z){const g=new THREE.Group();g.position.set(x,.12,z);main.add(g);box(g,1.1,.13,1.0,0,-.1,0,blue,true);box(g,.17,1.45,.20,-.42,.68,0,metal);box(g,.85,.14,.21,-.05,1.39,0,metal);const lens=new THREE.Mesh(new THREE.CylinderGeometry(.22,.15,.47,32),blue);lens.position.set(.28,1.14,0);g.add(lens);const glow=box(g,.37,.015,.37,.28,.11,0,cyan);aux.push({g,type:'scope',marker:glow});}
 if(kind==='lab'){coupon(1.35,-.75);record(3.25,.15);microscope(1.7,1.38)}
 if(kind==='bench'){microscope(1.65,-1.35);record(3.2,.65)}
 if(kind==='workflow'||kind==='enquiry'){coupon(1.2,-1.1);record(3.2,.9)}
 if(kind==='inspection'){microscope(1.6,-1.2);coupon(2.9,1.25)}
 if(kind==='pilot'){record(0,3.35)}
 // Particle, liquid and reaction actors are bounded and scoped to the module.
 const dustMats=[mat(0xa19071,.02,.8,{flatShading:true}),mat(0x8b7764,.05,.92,{flatShading:true}),mat(0xc4b497,.02,.76,{flatShading:true}),mat(0x525b61,.06,.83,{flatShading:true})];
 const dustGeo=new THREE.IcosahedronGeometry(1,1);
 const waterMat=mat(0xb8e7fa,.02,.025,{transmission:.95,thickness:.35,ior:1.333,clearcoat:1,clearcoatRoughness:.015,transparent:true,depthWrite:true});
 // Sessile cap has a surface-contacting base, not a floating flattened sphere. Curvature is qualitative, not a claimed contact angle.
 const profile=[];for(let j=0;j<=36;j++){const u=j/36;profile.push(new THREE.Vector2(Math.sqrt(Math.max(0,1-u*u)),u));}profile.unshift(new THREE.Vector2(0,0));
 const capGeo=new THREE.LatheGeometry(profile,64),waterGeo=new THREE.SphereGeometry(1,32,20),nodeGeo=new THREE.SphereGeometry(1,12,9),nodeMats=[mat(0x684c37,.08,.55),mat(0xe1cfad,.05,.34),mat(0xb9a487,.05,.36)];
 const glow=new THREE.MeshBasicMaterial({color:cfg.accent,transparent:true,opacity:.62,depthWrite:false,blending:THREE.AdditiveBlending});
 const rayMaterial=new THREE.MeshBasicMaterial({color:0xa48dff,transparent:true,opacity:.17,depthWrite:false,blending:THREE.AdditiveBlending});
 const finePix=new Uint8Array(256*256*4),fineRand=random('context-mineral-texture');for(let n=0;n<3400;n++){const x=Math.floor(fineRand()*256),y=Math.floor(fineRand()*256),j=(y*256+x)*4;finePix[j]=161+Math.floor(fineRand()*65);finePix[j+1]=140+Math.floor(fineRand()*42);finePix[j+2]=100+Math.floor(fineRand()*55);finePix[j+3]=30+Math.floor(fineRand()*130);}
 const fineMap=new THREE.DataTexture(finePix,256,256,THREE.RGBAFormat);fineMap.needsUpdate=true;fineMap.colorSpace=THREE.SRGBColorSpace;fineMap.magFilter=THREE.LinearFilter;fineMap.minFilter=THREE.LinearMipmapLinearFilter;fineMap.generateMipmaps=true;
 const effects=[];
 for(let pi=0;pi<panels.length;pi++){
  const P=panels[pi],parent=P.surface,dust=[],water=[],molecules=[],rays=[],uvPulses=[],rain=[],salt=[],dews=[],glows=[];
  const soil=new THREE.Mesh(new THREE.PlaneGeometry(8.25,4.65),new THREE.MeshBasicMaterial({map:fineMap,transparent:true,opacity:.0,depthWrite:false}));soil.rotation.x=-Math.PI/2;soil.position.y=.005;soil.renderOrder=4;parent.add(soil);soil.visible=false;
  const detail=panels.length===1?1:panels.length>3?.32:.55;
  for(let i=0;i<Math.round((macro?132:75)*detail);i++){const mesh=new THREE.Mesh(dustGeo,dustMats[i%4]);const size=macro?(.009+Math.pow(rand(),2.4)*.030):(.003+Math.pow(rand(),2.3)*.019),x=-3.8+rand()*7.6,z=-2.11+rand()*4.22;mesh.scale.set(size,size*(.48+rand()*.40),size*(.66+rand()*.46));const spin=rand()*6.28;mesh.rotation.set(rand()*4,spin,rand()*4);mesh.castShadow=macro&&i%4===0;parent.add(mesh);dust.push({mesh,size,x,z,spin,pick:i%4!==0&&Math.abs(z-.40)<.9})}
  for(let i=0;i<3;i++){const o=new THREE.Mesh(macro?capGeo:waterGeo,waterMat.clone());o.renderOrder=6;o.castShadow=true;parent.add(o);water.push(o)}
  const waterGeom=new THREE.PlaneGeometry(7.7,4.2,48,28);waterGeom.rotateX(-Math.PI/2);const initial=waterGeom.attributes.position.array.slice();const filmMat=mat(0x8bd1ec,.005,.04,{transmission:.92,roughness:.045,thickness:.035,ior:1.333,transparent:true,opacity:.4,depthWrite:false,clearcoat:1});const film=new THREE.Mesh(waterGeom,filmMat);film.renderOrder=7;parent.add(film);
  const ripples=[];if(product==="titan"){for(let k=0;k<6;k++){const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(45*3),3));const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xa5e9ff,transparent:true,opacity:.38,depthWrite:false}));line.renderOrder=9;parent.add(line);ripples.push(line)}}
  const count=Math.round((macro?22:15)*detail);for(let i=0;i<count;i++){
   const g=new THREE.Group(),x=-3.25+rand()*6.5,z=-1.7+rand()*3.4;
   if(product==='titan'||!macro){
    const radius=macro?.055+rand()*.13:.018+rand()*.055,parts=[];
    for(let j=0;j<6;j++){const angle=rand()*Math.PI*2,dist=j===0?0:radius*(.23+rand()*.58),ox=Math.cos(angle)*dist,oz=Math.sin(angle)*dist;
     const shape=new THREE.Shape(),r=radius*(j===0?.66:.26+rand()*.23);for(let k=0;k<=17;k++){const an=k/17*Math.PI*2,rr=r*(.77+rand()*.30),xx=Math.cos(an)*rr,yy=Math.sin(an)*rr;if(k===0)shape.moveTo(xx,yy);else shape.lineTo(xx,yy)}shape.closePath();
     const geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);const material=mat(j%3===0?0x806245:0x9a754d,.02,.67,{transparent:true,opacity:.78,depthWrite:false,side:THREE.DoubleSide});const patch=new THREE.Mesh(geo,material);patch.position.set(ox,.002+j*.0007,oz);patch.renderOrder=4;g.add(patch);parts.push({patch,ox,oz,angle,dist});
    }
    g.position.set(x,.016,z);parent.add(g);molecules.push({g,x,z,parts,i});continue;
   }
   const pts=[[0,0,0],[.13,.07,.06],[-.13,.07,.06],[0,.14,-.10]],nodes=pts.map((pt,j)=>{const o=new THREE.Mesh(nodeGeo,nodeMats[j%3]);o.scale.setScalar(.075-j*.009);o.position.set(...pt);g.add(o);return o});
   const connectors=[];for(let j=1;j<4;j++){const a=v(pts[0]),b=v(pts[j]);const o=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,a.distanceTo(b),8),nodeMats[0]);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());g.add(o);connectors.push(o)}
   g.position.set(x,.085,z);parent.add(g);molecules.push({g,x,z,pts,nodes,connectors,i})
  }
  for(let i=0;i<Math.round((macro?7:5)*detail);i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.012,.035,2.1,12,1,true),rayMaterial);o.position.set(-3.35+i*6.7/Math.max(1,Math.round((macro?7:5)*detail)-1),1.6,-1.05+(i%4)*.7);o.rotation.z=-.36;parent.add(o);rays.push(o)}
  if(product==='titan'){for(let i=0;i<rays.length;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.023,12,9),new THREE.MeshBasicMaterial({color:0xc7a6ff,transparent:true,opacity:.80,depthWrite:false,blending:THREE.AdditiveBlending}));o.renderOrder=8;parent.add(o);uvPulses.push(o)}}
  for(let i=0;i<Math.round(22*detail);i++){const o=new THREE.Mesh(nodeGeo,glow);o.scale.setScalar(.036);parent.add(o);glows.push(o)}
  for(let i=0;i<Math.round((macro?35:44)*detail);i++){const o=new THREE.Mesh(waterGeo,waterMat);const size=macro?.041+rand()*.046:.011+rand()*.016;o.scale.set(size,size*.75,size);parent.add(o);const x=-3.95+rand()*7.9,z=-2.2+rand()*4.4,offset=rand(),speed=1.2+rand()*.7;
   const ring=new THREE.Mesh(new THREE.RingGeometry(.75,1,24),new THREE.MeshBasicMaterial({color:0xb6e8ff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.014,z);parent.add(ring);rain.push({o,ring,x,z,offset,speed,size})}
  for(let i=0;i<Math.round(18*detail);i++){const o=new THREE.Mesh(nodeGeo,waterMat);parent.add(o);dews.push({o,x:-3.7+rand()*7.4,z:-2.1+rand()*4.2,size:(macro?.032:.018)+rand()*(macro?.045:.025)})}

  for(let i=0;i<Math.round(22*detail);i++){const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),white);o.rotation.set(rand()*2,rand()*2,rand()*2);parent.add(o);salt.push({o,x:-3.5+rand()*7,z:-2.0+rand()*4,size:.005+rand()*.020})}
  // Roof runoff is downslope in local -Z; thin ribbons represent moving water, not arrows or dirt displacement.
  const rivulets=[];if(kind==='roof'){for(let j=0;j<5;j++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(44*3),3));const ix=[];for(let k=0;k<21;k++){let a=k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(ix);const material=mat(0xc1e9f4,.0,.08,{transparent:true,opacity:.54,depthWrite:false,side:THREE.DoubleSide,clearcoat:1});const mesh=new THREE.Mesh(geo,material);mesh.renderOrder=8;mesh.visible=false;parent.add(mesh);rivulets.push(mesh)}}
  const quartzFlow=[],uvSpots=[];let dropletSet=[],fallingDrops=null,settledDrops=null,grainContacts=[];
  if(product==='quartz'){
   dropletSet=makeSmallRain(11231+[...key].reduce((a,c)=>a+c.charCodeAt(0)*31,0),1000,.10);
   const liquid=mat(0xd1eaf4,0,.035,{transmission:.89,thickness:.055,ior:1.333,transparent:true,opacity:.9,depthWrite:false,clearcoat:1,clearcoatRoughness:.025});
   // 1,000 micro-droplets: reduced tessellation for the subpixel-sized geometry, with only two instanced draws.
   const sphere=new THREE.SphereGeometry(1,10,6),microProfile=profile.filter((_,i)=>i%4===0||i===profile.length-1),cap=new THREE.LatheGeometry(microProfile,12);
   fallingDrops=new THREE.InstancedMesh(sphere,liquid,dropletSet.length);settledDrops=new THREE.InstancedMesh(cap,liquid,dropletSet.length);
   for(const m of [fallingDrops,settledDrops]){m.frustumCulled=false;m.renderOrder=6;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);parent.add(m)}
   grainContacts=dust.map((d,i)=>smallRainContact(d,i,dropletSet));
  }
  if(product==='titan'){const pix=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const u=(y*32+x)*4,r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);pix[u]=198;pix[u+1]=160;pix[u+2]=255;pix[u+3]=Math.round(255*Math.pow(Math.max(0,1-r),1.6));}const glowMap=new THREE.DataTexture(pix,32,32,THREE.RGBAFormat);glowMap.needsUpdate=true;glowMap.magFilter=THREE.LinearFilter;for(const stain of molecules){const ring=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:glowMap,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));ring.rotation.x=-Math.PI/2;ring.renderOrder=9;ring.visible=false;parent.add(ring);uvSpots.push(ring)}}
  const scan=box(parent,.05,.025,4.5,0,.035,0,glow);scan.renderOrder=8;
  const brush=new THREE.Group();box(brush,.35,.17,3.65,0,.25,0,blue);for(let j=0;j<42;j++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,.18,5),dark);b.position.set((j%3-1)*.09,.12,-1.7+Math.floor(j/3)*.26);brush.add(b)}parent.add(brush);
  effects.push({P,soil,dust,water,film,filmMat,waterGeom,initial,ripples,rivulets,quartzFlow,uvSpots,dropletSet,fallingDrops,settledDrops,grainContacts,molecules,rays,uvPulses,glows,rain,salt,dews,scan,brush})
 }
 const state={time:0,paused:false,inView:false,lost:false,destroyed:false,dragX:0,dragY:0,last:0,active:false};
 let width=1,height=1,frameCount=0,loop=null;
 function actionFor(t,pi,phase){
  let a=cfg.actions[phase];
  if(kind==='dual'){return pi===0?(phase===0?'surface':'quartz'):(phase===2?'film':phase===1?'reaction':'uv')}
  if(kind==='comparison'){return pi===0?'quartz':phase===0?'uv':phase===1?'reaction':'film'}
  if(kind==='faq'){return pi===0?(phase===2?'residue':'quartz'):(phase===2?'residue':'reaction')}
  if(kind==='coupons')return ['dust','dew','reaction'][pi];
  if(kind==='regions')return ['wind','rain','dew'][pi];
  if(a==='shared')return pi%2===0?'rain':'rain';
  if(a==='roof')return 'surface';if(a==='site')return 'surface';return a;
 }
 function updateStain(o,p,drift){
  // The irregular patches are macroscopic residue islands, not enlarged literal molecules.
  const x=L(o.x,5.6,drift);o.g.visible=x<4.95&&drift<.98;o.g.position.set(x,.017,o.z+drift*.06*Math.sin(o.i));
  o.parts.forEach((r,j)=>{const disperse=.075*p*(j===0?.3:1);r.patch.position.set(r.ox+Math.cos(r.angle)*disperse,.002+j*.0007,r.oz+Math.sin(r.angle)*disperse);const scale=Math.max(.04,1-p*(j===0?.88:.72));r.patch.scale.set(scale,1,scale);r.patch.material.opacity=.78*(1-.58*p)*(1-.26*drift);r.patch.visible=true;});
 }
 function rainMotion(r,q,active,slow=false){
  const u=(q*(slow?5.1:7.2)*r.speed+r.offset)%1,fall=C(u/.72),hit=C((u-.72)/.28),h=(slow?1.65:3.65)*(1-fall);r.o.visible=active&&u<.72&&u>.03;
  r.o.position.set(r.x-.17*(1-fall),r.size+h,r.z+.06*(1-fall));r.o.scale.set(r.size,r.size*(slow?.82+.11*Math.sin(u*15):1.45+.1*Math.sin(u*15)),r.size);
  r.ring.visible=active&&u>=.72&&hit<.98;r.ring.scale.setScalar((slow?.14:.085)*(.35+1.5*S(hit)));r.ring.material.opacity=.42*(1-S(hit));
 }
 function updateProductActors(f,t,phase,product){
  const q=t/cfg.duration, reset=q>=.93, qq=reset?0:q;
  // All primary actor states are deterministic from time. No attraction field, particle teleportation or reverse chemistry.
  [...f.rays,...f.uvPulses,...f.glows,...f.dews.map(x=>x.o),...f.rain.flatMap(x=>[x.o,x.ring]),...f.salt.map(x=>x.o),f.scan,f.brush].forEach(o=>o.visible=false);
  if(product==='quartz'){
   f.film.visible=false;f.molecules.forEach(o=>o.g.visible=false);f.water.forEach(o=>o.visible=false);
   // Individually scattered, small raindrops; no water stripes, rows or oversized domes.
   const o=new THREE.Object3D();let air=0,wet=0;
   f.dropletSet.forEach(d=>{const w=smallRainPose(qq,d);if(!w.visible)return;const a=Math.max(0,qq-d.land),settling=w.grounded?Math.exp(-a*42)*Math.sin(a*108)*.08:0,off=Math.max(0,w.x-4.30);
    if(w.grounded&&off<.04){o.position.set(w.x,.004,w.z);o.scale.set(w.radius*(1-settling),w.radius*(.71+settling),w.radius);o.updateMatrix();f.settledDrops.setMatrixAt(wet++,o.matrix);}
    else{o.position.set(w.x,w.y+w.radius*.78,w.z);o.scale.set(w.radius*.76,w.radius*.83,w.radius*.76);o.updateMatrix();f.fallingDrops.setMatrixAt(air++,o.matrix);}
   });
   f.fallingDrops.count=air;f.settledDrops.count=wet;f.fallingDrops.instanceMatrix.needsUpdate=true;f.settledDrops.instanceMatrix.needsUpdate=true;
   f.dust.forEach((d,i)=>{const g=smallRainGrain(qq,d,f.grainContacts[i],f.dropletSet);d.mesh.position.set(g.x,g.y,g.z);d.mesh.rotation.y=d.spin+(g.carried?g.x-d.x:0)*.8;d.mesh.visible=g.visible});
   return;
  }
  const m=titanState(qq);
  // Wetting first: flat, calm film. No oscillatory geometry or animated ripple/wave lines.
  f.water.forEach(o=>o.visible=false);
  f.rain.forEach((r,i)=>{const u=(qq*6.7*r.speed+r.offset)%1;r.o.visible=qq>.02&&qq<.21&&u<.87;r.ring.visible=false;r.o.position.set(r.x,.035+1.55*(1-u),r.z);r.o.scale.set(.012,.10,.012)});
  f.film.visible=m.film>.025;
  if(f.film.visible){const a=f.waterGeom.attributes.position;for(let i=0;i<a.count;i++){const u=(f.initial[i*3]+3.85)/7.7,z=f.initial[i*3+2],front=-3.85+7.7*m.wet+.12*Math.sin(Math.PI*m.wet)*Math.sin(z*3.1);const x=-3.85+(front+3.85)*u;a.setXYZ(i,x,0,z)}a.needsUpdate=true;f.waterGeom.computeVertexNormals();f.film.position.y=.020;f.filmMat.color.set(0xb5dfee);f.filmMat.transmission=.76;f.filmMat.opacity=.30*(1-.58*m.rinse);}
  f.ripples.forEach(line=>line.visible=false);
  // Mineral grains do not react. Organic islands remain fixed until the rinse; UV-driven visible change happens BEFORE water removes products.
  f.dust.forEach((d,i)=>{d.mesh.visible=i%5===0;d.mesh.position.set(d.x,d.size*.55,d.z)});
  f.molecules.forEach((o,i)=>{const st=organicResponse(qq,i),p=st.p,drift=st.drift*p,x=L(o.x,5.6,drift);o.g.visible=x<4.95&&drift<.98;o.g.position.set(x,.031,o.z);o.parts.forEach((r,j)=>{const disperse=.11*p*(j===0?.1:1),scale=Math.max(.035,1-p*(j===0?.93:.80));r.patch.position.set(r.ox+Math.cos(r.angle)*disperse,.002+j*.0007,r.oz+Math.sin(r.angle)*disperse);r.patch.scale.set(scale*1.4,1,scale*1.4);r.patch.material.color.set(0x947047).lerp(new THREE.Color(0xdec69f),p*.82);r.patch.material.opacity=(.95*(1-.78*p))*(1-.3*drift);r.patch.visible=true});
    const ring=f.uvSpots[i];ring.visible=st.uv&&i%3===0;ring.position.set(o.x,.045,o.z);ring.scale.setScalar(.75+.45*(1-p));ring.material.opacity=.20+.32*st.flash;});
  // Aim violet explanatory light shafts at fixed organic sites instead of a disconnected generic beam.
  f.rays.forEach((o,i)=>{const a=f.molecules[(i*3)%f.molecules.length];o.visible=m.uv;if(!a)return;const target=new THREE.Vector3(a.x,.045,a.z),src=new THREE.Vector3(a.x-1.08,1.88,a.z-.14),dir=src.clone().sub(target);o.position.copy(src).add(target).multiplyScalar(.5);o.scale.y=dir.length()/2.1;o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize())});
  f.uvPulses.forEach((o,i)=>{const a=f.molecules[(i*3)%f.molecules.length],u=(t*.55+i*.137)%1;o.visible=m.uv;if(a)o.position.set(a.x-1.08*(1-u),.045+1.835*(1-u),a.z-.14*(1-u));});
  f.glows.forEach(o=>o.visible=false);

 }
 function updateActors(f,t,phase,local,pi){
  if(product==='quartz'||product==='titan'){updateProductActors(f,t,phase,product);return;}
  const a=actionFor(t,pi,phase),q=t/cfg.duration,reset=S((q-.91)/.09),fade=1-reset;
  const isQuartz=a==='quartz'||a==='runoff',isOrg=a==='uv'||a==='reaction'||(a==='film'&&['titan','compare','tech'].includes(product)),isFilm=a==='film'||a==='runoff',wind=a==='wind'||a==='aerosol',isDew=a==='dew'||a==='season',isSalt=a==='salt'||a==='aerosol'||(kind==='coast'&&a==='film'),isRain=a==='rain'||a==='runoff',scanning=['scan','record','optics','baseline','sample'].includes(a),isBrush=a==='brush';
  // Primary product timelines are continuous across their stages; other routes depict distinct scenarios.
  const sweep=(product==='quartz'||kind==='dual'||kind==='comparison'||kind==='faq')?S((q-.24)/.62):S(local),dropX=-3.25+6.55*sweep;
  const progress=(product==='titan'||kind==='dual'||kind==='comparison')?S((q-.12)/.50):S(local);
  const filming=(product==='titan'||kind==='dual'||kind==='comparison')?S((q-.60)/.27)*fade:S(local)*fade;
  let organicVisible=isOrg||a==='mixed'||a==='reaction';
  // Dust layer is a qualitative visual density, not measured transmittance or treatment performance.
  f.soil.visible=['dust','wind','aerosol','dew','season','residue','salt','mixed','rain','runoff','film','brush'].includes(a);
  f.soil.material.opacity=(kind==='desert'||kind==='gcc'?.62:kind==='coast'?.38:.26)*(.74+.26*S(local));
  for(let i=0;i<f.dust.length;i++){const d=f.dust[i],u=(q*2.2+(i*.173)%1)%1;
   const attached=0; // context runoff does not imply particle removal
   let xx=L(d.x,dropX-.24-i%4*.04,attached),zz=L(d.z,.40,attached*.74),yy=d.size*.55+Math.sin(attached*Math.PI)*.08;
   if(wind&&i%3===0){xx=-4.1+8.2*u;yy=.025+.16*Math.sin(Math.PI*u);zz=d.z+.09*Math.sin(i+u*5)}
   d.mesh.position.set(xx,yy,zz);
   d.mesh.visible=!['record','sample','baseline','optics'].includes(a)&&(!organicVisible||i%3===0)&&(!wind||i%3!==0||u>.025&&u<.975);
  }
  for(let i=0;i<f.water.length;i++){
   const o=f.water[i],sz=[.085,.065,.045][i],arrival=product==='quartz'?S((q-.15-i*.025)/.13):S(local*2);
   o.visible=isQuartz&&arrival>.015&&fade>.02;
   const scale=Math.max(.001,arrival*fade),x=i===2?Math.min(dropX-.76,-.55):dropX-.38*i;
   o.scale.set(sz*scale,sz*.77*scale,sz*scale);
   if(a==='runoff')o.position.set(-.6+i*.6,sz*.48*scale,2-4*sweep);else o.position.set(x,.05+sz*.45*scale,.40+(i-1)*.79);
   const cloud=0;o.material.color.set(0xb8e7fa).lerp(new THREE.Color(0xb9aa8d),cloud);o.material.roughness=.025+.13*cloud;o.material.transmission=.95-.33*cloud
  }
  f.film.visible=isFilm&&filming>.018;
  if(f.film.visible){const arr=f.waterGeom.attributes.position;
   for(let i=0;i<arr.count;i++){const u=(f.initial[3*i]+3.85)/7.7,z=f.initial[3*i+2],end=-3.85+7.7*Math.max(.012,filming)+(.19*Math.sin(z*3.1+t*2)+.11*Math.sin(z*7-t))*filming;
    const x=-3.85+(end+3.85)*u,zz=z*(.68+.32*S(filming));arr.setXYZ(i,x,.013*Math.sin(x*5-t*6)+.008*Math.cos(z*6+t*3)+.007*Math.sin(z*2+x*4),zz)}
   arr.needsUpdate=true;f.waterGeom.computeVertexNormals();f.film.position.y=.075;f.filmMat.opacity=.28+.16*filming;
  }
  for(const o of f.molecules){o.g.visible=organicVisible;let p=(a==='reaction'||a==='film'?progress:0)*fade,washed=isFilm?C((-3.85+7.7*filming-o.x+.35)/.9)*p:0;if(o.parts){updateStain(o,p,washed);o.g.visible=organicVisible&&o.g.visible;continue;}o.g.position.set(o.x+washed*.6,.075,o.z+washed*.12*Math.sin(o.i));o.nodes.forEach((node,j)=>{const pt=o.pts[j];node.position.set(pt[0]*(1+p*.9),pt[1]+p*.15*(j%2),pt[2]*(1+p*.7));node.scale.setScalar((.075-j*.009)*(1-p*.43))});o.connectors.forEach((c,j)=>c.visible=p<.45+j*.14)}
  for(let i=0;i<f.rays.length;i++){const o=f.rays[i];o.visible=a==='uv'||a==='reaction'||a==='optics';o.position.y=1.5+Math.sin(t*2+i*.31)*.22}
  for(let i=0;i<f.uvPulses.length;i++){
   const p=f.uvPulses[i],r=f.rays[i],exposure=a==='uv'||a==='reaction';p.visible=exposure;
   if(exposure){const u=(t*.48+i*.137)%1;p.position.set(r.position.x+(u-.5)*-.69,2.48-2.25*u,r.position.z);}
  }
  for(let i=0;i<f.glows.length;i++){const o=f.glows[i],m=f.molecules[i%f.molecules.length];o.visible=(a==='reaction'||a==='uv')&&!!m;if(m)o.position.set(m.x+.26*Math.sin(i+t*1.9),.1+.30*Math.abs(Math.sin(t*1.8+i*.4)),m.z+.26*Math.cos(i+t*1.8))}
  for(const r of f.rain)rainMotion(r,q,isRain,false)
  for(const r of f.dews){r.o.visible=isDew;const s=r.size*(.18+.82*S(local));r.o.scale.set(s,.58*s,s);r.o.position.set(r.x,s*.48,r.z)}
  for(const r of f.salt){r.o.visible=isSalt;r.o.scale.setScalar(r.size*(.4+.6*S(local)));r.o.position.set(r.x,r.size*.42,r.z)}
  for(let j=0;j<f.rivulets.length;j++){const o=f.rivulets[j];o.visible=isRain;const a=o.geometry.attributes.position,p=(t*.24+j*.17)%1,front=2.36-4.86*p;if(o.visible){for(let k=0;k<22;k++){const z=front+.75*k/21,x=-3.2+j*1.58+.065*Math.sin(z*5+j+t*.45),w=.012+.024*Math.sin(Math.PI*k/21);a.setXYZ(k*2,x-w,.016,z);a.setXYZ(k*2+1,x+w,.016,z)}a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();o.material.opacity=.48*S(p*10)*(1-S((p-.84)/.16))}}
  f.scan.visible=scanning;f.scan.position.x=-4+8*S(local);f.brush.visible=isBrush;f.brush.position.set(-3.4+6.8*S(local),0,0);
 }
 function pose(t){
  const q=t/cfg.duration;let phase=Math.min(2,Math.floor(q*3)),local=(q*3)-phase;
  let from=phase===0?0:phase-1,to=phase;const mix=S(local*1.45),reset=S((q-.91)/.09);
  let cp=v(cfg.cam[from]).lerp(v(cfg.cam[to]),mix),fp=v(cfg.focus[from]).lerp(v(cfg.focus[to]),mix);
  if(macro){const zoom=S((q-.04)/.22)*(1-S((q-.74)/.17));let x=product==='quartz'?L(-1.85,1.85,S((q-.12)/.68)):0;fp.x=L(fp.x,x,zoom*.72);const offset=cp.clone().sub(fp);cp.copy(fp).add(offset.multiplyScalar(1-.27*zoom));cp.x=L(cp.x,x+2.65,zoom*.29);cp.y=L(cp.y,1.58,zoom*.42);}
  if(!macro&&['coast','desert','gcc','wear','season','roof','inspection'].includes(kind)){const zoom=S((q-.14)/.28)*(1-S((q-.79)/.12));const off=cp.clone().sub(fp);cp.copy(fp).add(off.multiplyScalar(1-.24*zoom))}if(reset>0){cp.lerp(v(cfg.cam[0]),reset);fp.lerp(v(cfg.focus[0]),reset)}
  // Camera always returns to its original view; physical process itself is not run backwards.
  const fit=camera.aspect<1.4?1.20:1;cp.multiplyScalar(fit);cp.x+=state.dragX+.055*Math.sin(q*2*Math.PI);cp.y=Math.max(macro?.85:1.4,cp.y+state.dragY+.035*Math.sin(q*2*Math.PI));
  camera.position.copy(cp);camera.fov=L(L(cfg.lens[from],cfg.lens[to],mix),cfg.lens[0],reset);camera.updateProjectionMatrix();camera.lookAt(fp);
  return {phase,local,reset}
 }
 function draw(at){
  if(state.lost||state.destroyed)return;
  const t=((at%cfg.duration)+cfg.duration)%cfg.duration,{phase,local,reset}=pose(t);
  if(kind==='gcc'||kind==='season'){sun.intensity=L(2.6,1.1,Math.sin(Math.PI*C(t/cfg.duration)));fill.intensity=1.4+Math.sin(t/cfg.duration*Math.PI)*.6}
  rayMaterial.opacity=(product==='titan'?.22:.12)+.04*(.5+.5*Math.sin(t*Math.PI*.40));
  for(let i=0;i<effects.length;i++)updateActors(effects[i],t,phase,local,i);
  for(let i=0;i<aux.length;i++){const a=aux[i];a.marker.visible=(cfg.actions[phase]==='record'||cfg.actions[phase]==='sample'||cfg.actions[phase]==='scan'||cfg.actions[phase]==='optics');a.marker.material.opacity=.22+.22*(.5+.5*Math.sin(t*2+i));if(a.type==='sample')a.marker.position.z=-.56+1.08*S(local)}
  renderer.render(scene,camera);frameCount++;
  callbacks.frame?.({phase,uvExposure:product==='titan'&&titanState(t/cfg.duration).uv,time:t,progress:t/cfg.duration,reset:reset>.05,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
 }
 function resize(){const r=canvas.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(state.inView&&!state.active)draw(state.time)}}
 function cancel(){if(loop!==null){cancelAnimationFrame(loop);loop=null}state.active=false;state.last=0}
 function tick(ms){loop=null;if(state.paused||!state.inView||document.hidden||reduced.matches||state.lost||state.destroyed){cancel();return}
  const dt=state.last?Math.min(.2,(ms-state.last)/1000):0;state.last=ms;state.time=(state.time+dt)%cfg.duration;draw(state.time);loop=requestAnimationFrame(tick)}
 function start(){if(state.paused||!state.inView||document.hidden||reduced.matches||state.lost||state.destroyed){cancel();return}if(loop===null){state.active=true;state.last=0;loop=requestAnimationFrame(tick)}}
 function setVisible(on){state.inView=on;if(on){resize();if(!state.active&&!state.paused&&!reduced.matches)start();else if(state.paused)draw(state.time)}else cancel()}
 function pause(on){state.paused=on;if(on){cancel();if(state.inView)draw(state.time)}else start()}
 function seek(time){state.time=C(time,0,cfg.duration-.001);draw(state.time)}
 function reset(){seek(0)}
 function dispose(){if(state.destroyed)return;cancel();state.destroyed=true;scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});waferMap.dispose();fineMap.dispose();envRT.dispose();renderer.dispose();resizeObs.disconnect();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motion);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored)}
 function lost(event){event.preventDefault();state.lost=true;cancel();callbacks.lost?.()}
 function restored(){callbacks.lost?.()} // explanatory fallback stays until explicit page refresh
 canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
 function visibility(){if(document.hidden)cancel();else start()}
 function motion(){if(reduced.matches)cancel();else start()}
 document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',motion);
 let drag=null;canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,state.dragX,state.dragY];canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;state.dragX=C(drag[2]+(e.clientX-drag[0])*.012,-2.7,2.7);state.dragY=C(drag[3]-(e.clientY-drag[1])*.012,-1.6,1.6);draw(state.time)});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
 const resizeObs=new ResizeObserver(resize);resizeObs.observe(canvas);resize();draw(0);
 return {cfg,seek,reset,pause,setVisible,dispose,inspect:()=>({frames:frameCount,active:state.active,time:state.time,lost:state.lost,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),simulateContextLoss:()=>renderer.getContext().getExtension('WEBGL_lose_context')?.loseContext()};
}
