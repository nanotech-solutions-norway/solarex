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

test('link inventory excludes symlinks, nonpublic files and encoded traversal', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'solarex-link-boundary-'));
  try {
    const dir = path.join(base, 'site');
    fs.mkdirSync(path.join(dir, 'assets'), {recursive:true});
    fs.mkdirSync(path.join(dir, 'docs'));
    fs.mkdirSync(path.join(dir, 'contact'));
    fs.mkdirSync(path.join(base, 'external'));
    fs.writeFileSync(path.join(dir, 'index.html'), 'root');
    fs.writeFileSync(path.join(dir, 'contact', 'index.html'), 'contact');
    fs.writeFileSync(path.join(dir, 'assets', 'sample file.png'), 'synthetic');
    fs.writeFileSync(path.join(dir, 'docs', 'internal.txt'), 'synthetic');
    fs.writeFileSync(path.join(base, 'external', 'outside.txt'), 'synthetic');
    fs.symlinkSync(path.join(base, 'external', 'outside.txt'), path.join(dir, 'assets', 'linked.txt'));
    fs.symlinkSync(path.join(base, 'external'), path.join(dir, 'assets', 'linked-dir'));
    assert.equal(c.localTarget('/', '/', dir), true);
    assert.equal(c.localTarget('/contact/', '/', dir), true);
    assert.equal(c.localTarget('/assets/sample%20file.png', '/', dir), true);
    assert.equal(c.localTarget('https://example.com/', '/', dir), null);
    for (const href of ['/assets/linked.txt', '/assets/linked-dir/outside.txt', '/docs/internal.txt', '/assets/%2e%2e%2fdocs/internal.txt', '/assets/%5coutside.txt', '/assets/%00x', '/assets/%ZZ']) {
      assert.equal(c.localTarget(href, '/', dir), false, href);
    }
  } finally { fs.rmSync(base,{recursive:true,force:true}); }
});
