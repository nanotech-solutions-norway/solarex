const fs = require('node:fs');
const path = require('node:path');
const {root,origin,routes,routeFile,read,tags,fail} = require('./site-source');
const errors = [], seen = new Set();
for (const route of routes) {
  if (route.origin !== origin || !route.pathname.endsWith('/') || route.search || route.hash || seen.has(route.pathname)) errors.push('Invalid or duplicate sitemap route: '+route);
  seen.add(route.pathname);
  const file = routeFile(route);
  if (!fs.existsSync(path.join(root,file))) { errors.push('Missing route: '+file); continue; }
  if (tags(read(file),'h1').length !== 1) errors.push(file+' must have exactly one H1');
}
function walk(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? (['.git','.github','node_modules','_site','docs','validation'].includes(e.name) ? [] : walk(path.join(dir,e.name))) : (e.name==='index.html' ? [path.relative(root,path.join(dir,e.name)).split(path.sep).join('/')] : []));
}
const listed = new Set(routes.map(routeFile));
for (const file of walk(root)) if (!listed.has(file)) errors.push('Unlisted route: '+file);
if (!routes.length) errors.push('Empty sitemap');
fail(errors);
console.log('Route check passed: '+routes.length+' sitemap routes, all indexed and one H1 each');
