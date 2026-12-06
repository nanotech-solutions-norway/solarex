'use strict';
// Local-only review artifact. Not a deployment or production build.
const fs = require('node:fs');
const path = require('node:path');
const { root, expected, fileFor, routeErrors } = require('./common');
const dest = path.join(root, '.solarex-local-review');
const marker = path.join(dest, '.solarex-review-marker');
const failures = routeErrors();
if (failures.length) throw new Error(failures.join('\n'));
if (fs.existsSync(dest)) {
  if (fs.lstatSync(dest).isSymbolicLink() || !fs.existsSync(marker) || fs.readFileSync(marker, 'utf8') !== 'SOLAREX_LOCAL_REVIEW_V1\n') throw new Error('Review directory exists without expected marker; refuse overwrite');
  fs.rmSync(dest, {recursive:true, force:true});
}
fs.mkdirSync(dest);
fs.writeFileSync(marker, 'SOLAREX_LOCAL_REVIEW_V1\n');
const policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const guard = "document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const form=e.target;let s=form.querySelector('[data-pilot-status]');if(!s){s=document.createElement('p');s.dataset.pilotStatus='';s.setAttribute('role','status');form.append(s);}s.textContent='Review only — no information transmitted.';},true);";
for (const route of expected) {
  let html = fs.readFileSync(fileFor(route), 'utf8');
  if (!/<head(?:\s[^>]*)?>/i.test(html)) throw new Error('Missing head: ' + route);
  html = html.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi, '');
  // Disable auto-redirects in the isolated review copy, including the approved ROI handoff.
  html = html.replace(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*>/gi, '');
  html = html.replace(/<head(?:\s[^>]*)?>/i, m => m + '\n<meta name="robots" content="noindex,nofollow,noarchive">\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">\n<script src="/assets/js/pilot-guard.js"></script>\n');
  // Preserve form layout, strip actual target/action attributes; capture handler + CSP prevent submission.
  html = html.replace(/<form\b[^>]*>/gi, m => m.replace(/\s(?:action|method|target)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ''));
  // Disable known live external operations in review artifact only.
  html = html.replace(/\bhref\s*=\s*("https:\/\/forms\.nanotech-solutions\.com\/[^"]*"|'https:\/\/forms\.nanotech-solutions\.com\/[^']*'|"mailto:[^"]*"|'mailto:[^']*')/gi, 'href="#" aria-disabled="true"');
  // Do not navigate to external forms or the live calculator during an isolated review.
  html = html.replace(/\bhref\s*=\s*("https?:\/\/[^"\s]+"|'https?:\/\/[^'\s]+')/gi, (match, value) => /(?:docs\.google\.com\/forms|forms\.gle|SolarEX-ROI-Calculator\/)/i.test(value) ? 'href="#" aria-disabled="true"' : match);
  const output = fileFor(route, dest);
  fs.mkdirSync(path.dirname(output), {recursive:true});
  fs.writeFileSync(output, html);
}
for (const dir of ['css','js']) {
  const source = path.join(root, 'assets', dir), target = path.join(dest, 'assets', dir);
  fs.mkdirSync(target, {recursive:true});
  for (const item of fs.readdirSync(source, {withFileTypes:true})) {
    if (!item.isFile() || !item.name.endsWith('.' + dir)) continue;
    if (dir === 'js' && ['forms.js','validation-hooks.js','pilot-guard.js'].includes(item.name)) continue;
    fs.copyFileSync(path.join(source,item.name),path.join(target,item.name));
  }
}
fs.writeFileSync(path.join(dest,'assets/js/forms.js'), '// Local review: live form processing intentionally disabled.\n');
fs.writeFileSync(path.join(dest,'assets/js/validation-hooks.js'), 'window.SolarEXValidation={reviewOnly:true};\n');
fs.writeFileSync(path.join(dest,'assets/js/pilot-guard.js'), guard);
fs.copyFileSync(path.join(root,'site.webmanifest'),path.join(dest,'site.webmanifest'));
fs.writeFileSync(path.join(dest,'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('Local review artifact: ' + dest + ' (' + expected.length + ' routes). No deploy performed. Bind local server to loopback; missing assets and all publication gates remain open.');
