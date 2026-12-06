'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const c = require('./common');
test('valid source fixture and negative mutations', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'solarex-validation-'));
  try {
    fs.writeFileSync(path.join(dir,'sitemap.xml'),'<urlset>'+c.expected.map(r=>'<url><loc>'+c.origin+r+'</loc></url>').join('')+'</urlset>');
    for (let i=0;i<c.expected.length;i++) {
      const r=c.expected[i], p=c.fileFor(r,dir);
      fs.mkdirSync(path.dirname(p),{recursive:true});
      fs.writeFileSync(p,'<html><head><title>Page '+i+'</title><meta name="description" content="Description '+i+'"><link rel="canonical" href="'+c.canonicalFor(r)+'"></head><body><h1>Page</h1><a href="/contact/">Contact</a></body></html>');
    }
    assert.deepEqual(c.routeErrors(dir),[]);
    assert.deepEqual(c.seoErrors(dir),[]);
    assert.deepEqual(c.linkErrors(dir),[]);
    fs.appendFileSync(c.fileFor('/',dir),'<a href="/missing/">Broken</a><h1>Duplicate</h1>');
    assert.ok(c.linkErrors(dir).some(x=>x.includes('/missing/')));
    assert.ok(c.seoErrors(dir).some(x=>x.includes('H1')));
    fs.unlinkSync(c.fileFor('/contact/',dir));
    assert.ok(c.routeErrors(dir).some(x=>x.includes('/contact/')));
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
