const fs=require('node:fs');
const path=require('node:path');
const {root,origin,roi,routes,routeFile,read,tags,fail}=require('./site-source');
const errors=[]; let checked=0;
for(const route of routes){
  const file=routeFile(route), html=read(file);
  for(const [tag,attr] of [['a','href'],['img','src'],['script','src'],['link','href']]) for(const element of tags(html,tag)){
    const raw=element[attr]; if(!raw||raw.startsWith('data:')) continue;
    let url;try{url=new URL(raw,route)}catch{errors.push(file+': invalid URL '+raw);continue;}
    if(url.origin!==origin)continue;
    if(tag==='link'&&element.rel==='canonical')continue;
    let relative;try{relative=decodeURIComponent(url.pathname).replace(/^\/+/, '')}catch{errors.push(file+': invalid path '+raw);continue;}
    let target=path.resolve(root,relative);
    if(target!==root&&!target.startsWith(root+path.sep)){errors.push(file+': path escapes site '+raw);continue;}
    try{if(fs.statSync(target).isDirectory())target=path.join(target,'index.html'); if(!fs.statSync(target).isFile())throw Error();}catch{errors.push(file+': missing local target '+raw);continue;}
    if(url.hash&&target.endsWith('.html')){
      const fragment=decodeURIComponent(url.hash.slice(1));
      const targetHtml=fs.readFileSync(target,'utf8');
      const ids=[...targetHtml.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
      if(!ids.includes(fragment))errors.push(file+': missing fragment '+raw);
    }
    checked++;
  }
}
// CSS paths must resolve both at the domain root and at the GitHub Pages project prefix.
let cssChecked=0;
for(const name of fs.readdirSync(path.join(root,'assets/css')).filter(x=>x.endsWith('.css'))){
  const file=path.join(root,'assets/css',name),css=fs.readFileSync(file,'utf8');
  for(const match of css.matchAll(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi)){
    const raw=match[1]; if(raw.startsWith('data:')||raw.startsWith('#')||/^https?:\/\//i.test(raw)) continue;
    if(raw.startsWith('/')){errors.push(name+': root-relative CSS URL breaks project preview '+raw);continue;}
    const target=path.resolve(path.dirname(file),raw.split(/[?#]/,1)[0]);
    if(!target.startsWith(root+path.sep)){errors.push(name+': CSS path escapes site '+raw);continue;}
    try{if(!fs.statSync(target).isFile())throw Error();}catch{errors.push(name+': missing CSS target '+raw);continue;}
    cssChecked++;
  }
}
const handoff=read('roi-calculator/index.html');
const refresh=tags(handoff,'meta').find(t=>t['http-equiv']?.toLowerCase()==='refresh');
if(refresh?.content!=='0; url='+roi||!tags(handoff,'a').some(a=>a.href===roi))errors.push('ROI canonical handoff or fallback link missing');
fail(errors);
console.log('Link check passed: '+checked+' local HTML references, '+cssChecked+' CSS references and approved ROI handoff (external availability not tested)');
