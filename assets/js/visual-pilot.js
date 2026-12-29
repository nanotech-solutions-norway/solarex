'use strict';
document.querySelectorAll('[data-visual-replay]').forEach(button => button.addEventListener('click', () => {
  const section = button.closest('[data-visual-pilot]');
  if (!section) return;
  section.classList.remove('rx-v-playing');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void section.offsetWidth;
    section.classList.add('rx-v-playing');
  }
}));
document.querySelectorAll('[data-visual-chart]').forEach(chart => {
  const output = chart.querySelector('[data-visual-result]');
  const value = chart.querySelector('[data-visual-value]');
  const bar = chart.querySelector('[data-visual-bar]');
  const buttons = [...chart.querySelectorAll('[data-visual-draw]')];
  function clear() {
    bar.style.width = '0%'; value.textContent = '—';
    buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
    output.textContent = 'Choose an example to draw the second bar.';
  }
  chart.querySelector('[data-visual-reset]').addEventListener('click', clear);
  buttons.forEach(button => button.addEventListener('click', () => {
    const v = Number(button.dataset.visualDraw);
    if (![0,2,8].includes(v)) { clear(); return; }
    const scenario = 100 + v;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    bar.style.width = (scenario / 200 * 100) + '%';
    value.textContent = String(scenario);
    output.textContent = 'Normalized hypothetical index: baseline 100; scenario ' + value.textContent + '. This is not measured product performance.';
  }));
});

// Evidence visuals are local-only and loop only when visible; no telemetry.
document.querySelectorAll('[data-em-scene]').forEach(figure => {
 const button=figure.querySelector('[data-em-toggle]');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let inView=false, paused=false;
 function update(){
  const reduced=motion.matches;
  figure.classList.toggle('em-running',inView&&!paused&&!reduced&&!document.hidden);
  button.hidden=reduced;
  button.setAttribute('aria-pressed',String(paused));
  button.textContent=paused?'Play animation':'Pause animation';
 }
 button.addEventListener('click',()=>{paused=!paused;update();});
 if ('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{inView=entries.some(e=>e.isIntersecting);update();},{threshold:0.15});
  observer.observe(figure);
 }else{inView=true;}
 if(motion.addEventListener)motion.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);update();
});
