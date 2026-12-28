const {origin,roi,routes,routeFile,read,tags,fail}=require('./site-source');
const errors=[], titles=new Set(), descriptions=new Set();
for(const route of routes){
  const file=routeFile(route), html=read(file);
  const title=html.match(/<title\b[^>]*>([^<]+)<\/title>/i)?.[1].trim();
  const meta=tags(html,'meta').filter(x=>x.name?.toLowerCase()==='description');
  const canon=tags(html,'link').filter(x=>x.rel?.toLowerCase()==='canonical');
  const desc=meta[0]?.content?.trim();
  if(!title||title.length>70||titles.has(title)) errors.push(file+': missing, duplicate or overlong title');
  if(meta.length!==1||!desc||desc.length>160||descriptions.has(desc)) errors.push(file+': missing, duplicate or overlong description');
  const expected=route.pathname==='/roi-calculator/'?roi:origin+route.pathname;
  if(canon.length!==1||canon[0].href!==expected) errors.push(file+': canonical does not match approved route');
  titles.add(title); descriptions.add(desc);
}
fail(errors);
console.log('SEO check passed: '+routes.length+' unique title, description and canonical records');
