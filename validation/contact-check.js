'use strict';
const {routes,routeFile,read,tags,fail} = require('./site-source');
const errors=[];
const expected = new Map([
  ['/contact/','SolarEX Inquiry'],
  ['/technical-review/','SolarEX Technical Review'],
  ['/partners/','SolarEX Partner Inquiry'],
  ['/documentation/','SolarEX Documentation Request'],
]);
const approved = new Set([...expected.values(),'SolarEX Commercial Discussion']);
let checked=0;
for (const route of routes) {
  const file=routeFile(route),html=read(file);
  if (/<\s*(?:form|input|textarea|select)\b/i.test(html)) errors.push(file+': public form control');
  if (/\brx-admin\b|forms\.nanotech-solutions\.com\/solarex_admin\//i.test(html)) errors.push(file+': public admin route');
  if (tags(html,'script').some(s=>s.src?.endsWith('/forms.js'))) errors.push(file+': dormant form script referenced');
  const found = new Set();
  for (const tag of tags(html,'a')) {
    if (!tag.href?.toLowerCase().startsWith('mailto:')) continue;
    try {
      const u = new URL(tag.href);
      const entries=[...u.searchParams];
      if (u.protocol!=='mailto:'||u.pathname!=='info@solarex.no'||u.hash||u.host||
        entries.length>1||entries.some(([k,v])=>k!=='subject'||!approved.has(v))) throw Error();
      found.add(u.searchParams.get('subject'));
      checked++;
    } catch {errors.push(file+': unapproved email route');}
  }
  if (expected.has(route.pathname)&&!found.has(expected.get(route.pathname))) errors.push(file+': expected email link missing');
}
fail(errors);
console.log('Contact gate passed: '+routes.length+' routes, '+checked+' approved mailto links, no forms/admin navigation or form script references');

