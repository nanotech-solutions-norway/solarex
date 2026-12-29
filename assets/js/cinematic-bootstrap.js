// Load the local scene bundle only when the visual enters the viewport.
const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
const figures=[...document.querySelectorAll('[data-em-scene]')];
let bundle;
for(const fig of figures){
 const shell=fig.querySelector('[data-cinematic-shell]');if(!shell)continue;
 const uv=shell.querySelector('[data-cin-uv]');const canvas=shell.querySelector('canvas'),button=shell.querySelector('[data-cin-pause]'),replay=shell.querySelector('[data-cin-replay]'),slider=shell.querySelector('[data-cin-slider]'),label=shell.querySelector('[data-cin-label]'),progress=shell.querySelector('[data-cin-progress]'),fallback=fig.querySelector('[data-em-toggle]');
 let control=null,visible=false,failed=false,loading=false,paused=false,phase=-1,uvState='',lastStats=0;
 function showFallback(reason,permanent=false){
  control?.dispose();control=null;fig.classList.remove('cinematic-active');shell.hidden=true;fig.dataset.cinematicState=reason;failed=permanent;loading=false;
 }
 function setPause(on){
  paused=on;button.setAttribute('aria-pressed',String(on));button.textContent=on?'Play':'Pause';control?.pause(on);
 }
 async function load(){
  if(control||failed||loading||!visible||document.hidden||preference.matches||navigator.connection?.saveData)return;
  loading=true;fig.dataset.cinematicState='loading';
  try{
   bundle??=import('./cinematic-scenes.bundle.js');const engine=await bundle;
   if(!visible||preference.matches||document.hidden){loading=false;fig.dataset.cinematicState='fallback';return}
   shell.hidden=false;
   control=engine.createScene(canvas,fig.dataset.emScene,{frame:info=>{
    const cfg=engine.recipes[fig.dataset.emScene];fig.dataset.cinematicReset=String(info.reset);if(uv){const active=info.uvExposure, next=info.reset?'LOOP RESET':active?'UV EXPOSURE · ILLUSTRATIVE':info.phase===0?'WATER FIRST · UV OFF':'RINSE · AFTER UV';if(next!==uvState){uvState=next;uv.textContent=next;uv.classList.toggle('uv-active',active);fig.dataset.uvExposure=String(active)}}if(info.reset){if(phase!==3){phase=3;label.textContent='Illustration resets for the next cycle';}}
    else if(phase!==info.phase){phase=info.phase;label.textContent=cfg.steps[phase];}
    slider.setAttribute('aria-valuenow',String(Math.floor(info.progress*1000)));slider.setAttribute('aria-valuetext',info.reset?'Loop reset':cfg.steps[info.phase]);slider.querySelector('[data-cin-thumb]').style.left=(info.progress*100).toFixed(2)+'%';progress.style.width=(info.progress*100).toFixed(2)+'%';
    if(performance.now()-lastStats>500){lastStats=performance.now();fig.dataset.cinematicCalls=String(info.drawCalls);fig.dataset.cinematicTriangles=String(info.triangles);}
   },lost:()=>{queueMicrotask(()=>showFallback('context-lost',true))}});
   fig.classList.add('cinematic-active');fig.dataset.cinematicState='ready';loading=false;control.setVisible(true);setPause(paused);
  }catch(e){showFallback('unavailable',true)}
 }
 const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(control){control.setVisible(visible);fig.dataset.cinematicState=visible?'ready':'offscreen'}else if(visible)load()},{threshold:.01});
 observer.observe(fig);
 button.addEventListener('click',()=>setPause(!paused));
 replay.addEventListener('click',()=>{control?.reset();setPause(false)});
 function seekTo(value){if(!control)return;const target=Math.max(0,Math.min(1000,value))/1000*control.cfg.duration;setPause(true);control.seek(target)}
 function fromPointer(e){const r=slider.getBoundingClientRect();seekTo(1000*(e.clientX-r.left)/Math.max(1,r.width))}
 let sliding=false;slider.addEventListener('pointerdown',e=>{sliding=true;slider.setPointerCapture(e.pointerId);fromPointer(e)});
 slider.addEventListener('pointermove',e=>{if(sliding)fromPointer(e)});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])slider.addEventListener(name,()=>sliding=false);
 slider.addEventListener('keydown',e=>{const current=Number(slider.getAttribute('aria-valuenow'));let value=current;if(e.key==='Home')value=0;else if(e.key==='End')value=1000;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')value-=20;else if(e.key==='ArrowRight'||e.key==='ArrowUp')value+=20;else if(e.key==='PageUp')value+=100;else if(e.key==='PageDown')value-=100;else return;e.preventDefault();seekTo(value)});
 preference.addEventListener('change',()=>{if(preference.matches){showFallback('reduced-motion');}else if(visible){load()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!control)load()});
 if(preference.matches)fig.dataset.cinematicState='reduced-motion';else if(navigator.connection?.saveData)fig.dataset.cinematicState='data-saver';else fig.dataset.cinematicState='fallback';
}
