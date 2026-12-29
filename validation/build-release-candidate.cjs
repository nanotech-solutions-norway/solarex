// Offline QA only. Does not deploy, publish, change DNS, or authorize content.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const PUBLIC_FILES = Object.freeze([
  ".nojekyll",
  "applications/coastal-and-salt/index.html",
  "applications/commercial-rooftop/index.html",
  "applications/desert-and-dust/index.html",
  "applications/index.html",
  "applications/utility-scale/index.html",
  "assets/css/application-subpages-phase1.css",
  "assets/css/applications-phase1.css",
  "assets/css/base.css",
  "assets/css/case-studies-phase1.css",
  "assets/css/contact-phase1.css",
  "assets/css/desert-dust-phase1.css",
  "assets/css/desktop-hero-placeholder-hotfix.css",
  "assets/css/documentation-desktop-hotfix.css",
  "assets/css/documentation-mobile-refinement.css",
  "assets/css/documentation-phase1.css",
  "assets/css/documentation-visual-refinement.css",
  "assets/css/faq-phase1.css",
  "assets/css/global-desktop-visual-baseline.css",
  "assets/css/home-visual-insertion-tags.css",
  "assets/css/markets-phase1.css",
  "assets/css/mobile-preview-fix.css",
  "assets/css/mobile-structure-pass2.css",
  "assets/css/partners-phase1.css",
  "assets/css/projects-phase1.css",
  "assets/css/proof-results-phase1.css",
  "assets/css/quartz-phase1.css",
  "assets/css/rebuild-phase1.css",
  "assets/css/responsive.css",
  "assets/css/solarex.css",
  "assets/css/technical-review-phase1.css",
  "assets/css/technology-phase1.css",
  "assets/css/titan-phase1.css",
  "assets/img/home/reference-components/evidence-diagram-unlabelled.png",
  "assets/img/home/reference-components/process-diagram-unlabelled.png",
  "assets/img/home/solar-ex-home-hero-pv-glass.png",
  "assets/img/case-studies/case-hero-evidence-contexts.webp",
  "assets/img/concepts/vis-applications-hero-001.svg",
  "assets/img/concepts/vis-coastal-hero-001.svg",
  "assets/img/concepts/vis-desert-hero-001.svg",
  "assets/img/concepts/vis-europe-hero-001.svg",
  "assets/img/concepts/vis-gcc-hero-001.svg",
  "assets/img/concepts/vis-markets-hero-001.svg",
  "assets/img/concepts/vis-nordics-hero-001.svg",
  "assets/img/concepts/vis-partners-hero-001.svg",
  "assets/img/concepts/vis-rooftop-hero-001.svg",
  "assets/img/concepts/vis-utility-hero-001.svg",
  "assets/img/documentation/documentation-hero-technical-files.webp",
  "assets/img/faq/faq-hero-questions.webp",
  "assets/img/projects/projects-hero-pilot-review.webp",
  "assets/img/proof-results/proof-hero-evidence.webp",
  "assets/img/quartz/quartz-hero-passive-sio2.webp",
  "assets/img/technology/technology-hero-surface-science.webp",
  "assets/img/titan/titan-hero-active-tio2.webp",
  "assets/js/case-studies-visual-insertion-tags.js",
  "assets/js/contact-visual-insertion-tags.js",
  "assets/js/documentation-mobile-refinement.js",
  "assets/js/faq-visual-insertion-tags.js",
  "assets/js/forms.js",
  "assets/js/home-visual-insertion-tags.js",
  "assets/js/navigation.js",
  "assets/js/projects-visual-insertion-tags.js",
  "assets/js/proof-results-visual-insertion-tags.js",
  "assets/js/quartz-visual-insertion-tags.js",
  "assets/js/roi-calculator.js",
  "assets/js/structured-data.js",
  "assets/js/technical-review-visual-insertion-tags.js",
  "assets/js/technology-visual-insertion-tags.js",
  "assets/js/titan-visual-insertion-tags.js",
  "assets/js/validation-hooks.js",
  "assets/js/visual-pilot.js",
  "assets/js/cinematic-bootstrap.js",
  "assets/js/cinematic-scenes.bundle.js",
  "assets/js/cinematic-three-LICENSE.txt",
  "case-studies/index.html",
  "contact/index.html",
  "documentation/index.html",
  "faq/index.html",
  "index.html",
  "llms-full.txt",
  "llms.txt",
  "markets/europe/index.html",
  "markets/index.html",
  "markets/middle-east-gcc/index.html",
  "markets/nordics/index.html",
  "partners/index.html",
  "projects/index.html",
  "proof-results/index.html",
  "quartz/index.html",
  "robots.txt",
  "roi-calculator/index.html",
  "site.webmanifest",
  "sitemap.xml",
  "technical-review/index.html",
  "technology/index.html",
  "titan/index.html"
]);
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
function prepareCandidate(source = root) {
  // Fixed allowlist, no globs or recursive source copying. New files need explicit review.
  const realSource = fs.realpathSync(source);
  const contents = PUBLIC_FILES.map(relative => {
    const input = path.join(realSource, relative);
    const actual = fs.realpathSync(input);
    assert.equal(actual, input, 'Symlink not accepted: ' + relative);
    assert(fs.lstatSync(input).isFile(), 'Expected a regular file: ' + relative);
    return {relative, data: fs.readFileSync(input)};
  });
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'solarex-root-qa-'));
  for (const {relative,data} of contents) {
    const target = path.join(out,relative);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,data,{flag:'wx'});
    assert.equal(sha256(fs.readFileSync(target)),sha256(data),'Copy mismatch: '+relative);
  }
  const listed = contents.filter(x => x.relative.endsWith('index.html'));
  const summary = {
    classification: 'QA_ONLY_NOT_RELEASE_AUTHORIZED',
    outputDirectory: out,
    files: contents.length,
    routes: listed.length,
    bytes: contents.reduce((sum,x)=>sum+x.data.length,0),
    manifest: contents.map(x=>({path:x.relative,sha256:sha256(x.data)})),
    observedReviewGates: {
      populatedReferenceHeroes: listed.reduce((n,x)=>n+[...x.data.toString('utf8').matchAll(/class=["'][^"']*\breference-hero\b[^"']*["']/gi)].length,0),
      placeholderHeroes: listed.reduce((n,x)=>n+[...x.data.toString('utf8').matchAll(/data-placeholder-id=["'][^"']*HERO[^"']*["']/gi)].length,0),
      pagesWithForms: listed.filter(x=>/<form\b/i.test(x.data.toString('utf8'))).length,
      pagesWithAdminLink: listed.filter(x=>/class=["'][^"']*\brx-admin\b[^"']*["']/i.test(x.data.toString('utf8'))).length
    }
  };
  return summary;
}
if (require.main === module) {
  for(const script of ['route-check.js','seo-check.js','link-check.js','contact-check.js']) {
    execFileSync(process.execPath,[path.join(__dirname,script)],{stdio:['ignore',2,2]});
  }
  console.log(JSON.stringify(prepareCandidate(),null,2));
}
module.exports={prepareCandidate,PUBLIC_FILES};
