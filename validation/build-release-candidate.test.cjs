'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {prepareCandidate,PUBLIC_FILES} = require('./build-release-candidate.cjs');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'solarex-qa-fixture-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for (const name of PUBLIC_FILES) {
    const target=path.join(dir,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,'synthetic '+name);
  }
  return dir;
}
function walk(dir,base=dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    const f=path.join(dir,e.name);
    return e.isDirectory()?walk(f,base):[path.relative(base,f).split(path.sep).join('/')];
  });
}
test('candidate contains precisely allowlisted paths and no private/internal build files',t=>{
  const fixtureDir=fixture(t);
  const omitted=['.github/qualification/private-fixture.txt','content/rebuild/test.json','docs/internal.txt','validation/internal.cjs','backend-domeneshop/test.php','assets/extra-unreviewed.txt','extra/index.html','old.zip'];
  for(const name of omitted){const f=path.join(fixtureDir,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'synthetic excluded');}
  const result=prepareCandidate(fixtureDir);t.after(()=>fs.rmSync(result.outputDirectory,{recursive:true,force:true}));
  assert.equal(result.classification,'QA_ONLY_NOT_RELEASE_AUTHORIZED');
  assert.deepEqual(walk(result.outputDirectory).sort(),[...PUBLIC_FILES].sort());
  assert.equal(result.routes,22);
  assert.equal(result.files,PUBLIC_FILES.length);
  assert.equal(result.manifest.length,PUBLIC_FILES.length);
});
test('missing allowlisted source fails before output',t=>{
  const dir=fixture(t);fs.unlinkSync(path.join(dir,'index.html'));
  assert.throws(()=>prepareCandidate(dir),{code:'ENOENT'});
});
test('file symlink rejected even when pointing to another allowed source',t=>{
  const dir=fixture(t);fs.unlinkSync(path.join(dir,'index.html'));
  fs.symlinkSync(path.join(dir,'robots.txt'),path.join(dir,'index.html'));
  assert.throws(()=>prepareCandidate(dir),/Symlink not accepted/);
});
test('directory symlink rejected',t=>{
  const dir=fixture(t);const css=path.join(dir,'assets/css');
  fs.renameSync(css,path.join(dir,'renamed-css'));fs.symlinkSync(path.join(dir,'renamed-css'),css);
  assert.throws(()=>prepareCandidate(dir),/Symlink not accepted/);
});
test('candidate bytes match source files and no preview prefix rewriting',t=>{
  const dir=fixture(t);const content='<a href="/contact/">Contact</a>';
  fs.writeFileSync(path.join(dir,'index.html'),content);
  const result=prepareCandidate(dir);t.after(()=>fs.rmSync(result.outputDirectory,{recursive:true,force:true}));
  assert.equal(fs.readFileSync(path.join(result.outputDirectory,'index.html'),'utf8'),content);
});
