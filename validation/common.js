'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const origin = 'https://www.solarex.no';
const expected = ['/', '/technology/', '/quartz/', '/titan/', '/applications/', '/applications/desert-and-dust/', '/applications/coastal-and-salt/', '/applications/commercial-rooftop/', '/applications/utility-scale/', '/markets/', '/markets/europe/', '/markets/middle-east-gcc/', '/markets/nordics/', '/proof-results/', '/projects/', '/case-studies/', '/documentation/', '/faq/', '/partners/', '/technical-review/', '/roi-calculator/', '/contact/'];
const roiCanonical = 'https://nanotech-solutions-norway.github.io/SolarEX-ROI-Calculator/';
function canonicalFor(route) { return route === '/roi-calculator/' ? roiCanonical : origin + route; }
function fileFor(route, dir = root) {
  return path.join(dir, route.replace(/^\/+/, ''), 'index.html');
}
function read(route, dir = root) { return fs.readFileSync(fileFor(route, dir), 'utf8'); }
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/\b([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(m => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
}
function tags(html, name) { return [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => attrs(m[0])); }
function sitemap(dir = root) {
  return [...fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
}
function routeErrors(dir = root) {
  const errors = [];
  const urls = sitemap(dir);
  const target = expected.map(r => origin + r);
  for (const url of target) if (!urls.includes(url)) errors.push('Missing sitemap URL: ' + url);
  for (const url of urls) if (!target.includes(url)) errors.push('Unexpected sitemap URL: ' + url);
  if (new Set(urls).size !== urls.length) errors.push('Duplicate sitemap URL');
  for (const route of expected) if (!fs.existsSync(fileFor(route, dir))) errors.push('Missing route: ' + route);
  return errors;
}
function seoErrors(dir = root) {
  const errors = [], titles = new Map(), descriptions = new Map();
  for (const route of expected) {
    if (!fs.existsSync(fileFor(route, dir))) { errors.push(route + ': missing'); continue; }
    const html = read(route, dir);
    const title = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(m => m[1].trim());
    const desc = tags(html, 'meta').filter(a => a.name?.toLowerCase() === 'description');
    const canon = tags(html, 'link').filter(a => a.rel?.toLowerCase().split(/\s+/).includes('canonical'));
    if (title.length !== 1 || !title[0]) errors.push(route + ': requires exactly one nonempty title');
    if (desc.length !== 1 || !desc[0]?.content?.trim()) errors.push(route + ': requires exactly one nonempty description');
    if (canon.length !== 1 || canon[0]?.href !== canonicalFor(route)) errors.push(route + ': canonical mismatch');
    if ((html.match(/<h1(?:\s|>)/gi) || []).length !== 1) errors.push(route + ': requires exactly one H1');
    for (const [map, value, label] of [[titles, title[0], 'title'], [descriptions, desc[0]?.content, 'description']]) {
      if (!value) continue;
      const key = value.trim().toLowerCase();
      if (map.has(key)) errors.push(route + ': duplicate ' + label + ' with ' + map.get(key));
      else map.set(key, route);
    }
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (attrs(match[1]).type === 'application/ld+json') {
        try { JSON.parse(match[2]); } catch { errors.push(route + ': invalid inline JSON-LD'); }
      }
    }
  }
  return errors;
}
// Index only regular files in public route/asset roots. Untrusted link text is
// compared with this inventory, never passed to a filesystem operation.
function publicFileIndex(dir = root) {
  const files = new Set();
  const roots = new Set(['assets', ...expected.filter(r => r !== '/').map(r => r.split('/')[1])]);
  const rootFiles = new Set(['index.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'llms.txt', 'llms-full.txt', 'favicon.ico']);
  function walk(folder, prefix = '') {
    for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
      if (entry.isSymbolicLink()) continue;
      if (!prefix && !roots.has(entry.name) && !rootFiles.has(entry.name)) continue;
      if (prefix && entry.name.startsWith('.')) continue;
      const key = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.isDirectory()) walk(path.join(folder, entry.name), key);
      else if (entry.isFile()) files.add(key);
    }
  }
  walk(dir);
  return files;
}
function localTarget(href, route, dir = root, files = publicFileIndex(dir)) {
  if (!href || /^(?:mailto:|tel:|data:|javascript:|#)/i.test(href)) return null;
  let u;
  try { u = new URL(href, origin + route); } catch { return false; }
  if (u.origin !== origin && u.origin !== 'https://solarex.no') return null;
  let relative;
  try { relative = decodeURIComponent(u.pathname).replace(/^\/+|\/+$/g, ''); } catch { return false; }
  if (/[\\\u0000-\u001f\u007f]/.test(relative) || relative.split('/').some(part => part === '.' || part === '..')) return false;
  return files.has(relative) || files.has(relative ? relative + '/index.html' : 'index.html');
}
function linkErrors(dir = root) {
  const errors = new Set();
  const files = publicFileIndex(dir);
  for (const route of expected) {
    if (!fs.existsSync(fileFor(route, dir))) { errors.add(route + ': missing'); continue; }
    const html = read(route, dir);
    for (const name of ['a','link','script','img','source','video','iframe']) {
      for (const a of tags(html, name)) {
        for (const ref of [a.href, a.src, a.poster]) if (ref && localTarget(ref, route, dir, files) === false) errors.add(route + ': unresolved ' + ref);
      }
    }
  }
  return [...errors];
}
function report(label, errors) {
  for (const e of errors) console.error(e);
  console.log(label + ': ' + (errors.length ? 'FAIL (' + errors.length + ')' : 'PASS') + ' — static source checks only');
  if (errors.length) process.exitCode = 1;
}
module.exports = { root, origin, expected, canonicalFor, fileFor, read, attrs, tags, sitemap, routeErrors, seoErrors, localTarget, linkErrors, report };
