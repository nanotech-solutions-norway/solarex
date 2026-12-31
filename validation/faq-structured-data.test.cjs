// Offline accuracy regression. Not rich-result eligibility, ranking or release acceptance.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'faq/index.html'),'utf8');
const code=fs.readFileSync(path.join(root,'assets/js/structured-data.js'),'utf8');
const priorGraphHashes={
  "/": "c6701a3515691230811ce2ff10be95cfa32c0285ea0add8adb37c0595690c011",
  "/technology/": "dde9f131c2ff25551de5a944ed83606650d4ad532f4eaa1c4ff28603c77be492",
  "/quartz/": "03646d4c3ec57fd116c2f6e711196962dfa35db70230a154d76f9af82bfbc0c6",
  "/titan/": "1ff814e8152dc1423d34de8d16f4b5e4be986d7d666219b3a10ce5325c123df8",
  "/applications/": "b52c33073146ce12cf4e0ee58eb82775550083816c362ffcc4e9efb8f636e167",
  "/applications/desert-and-dust/": "c50a8fe2a1ff383f41e0aec7fe80b0e113fd9821d6f4286f13e5278aa2359d63",
  "/applications/coastal-and-salt/": "b8f4cbb59c238b29f3c0b25507bda64d0626b6fd907c58c35df5ad8eb30fb9bd",
  "/applications/commercial-rooftop/": "70b827245cb082e4ceeca7b9f18b74104454d20c052e40046ea086324a5e3972",
  "/applications/utility-scale/": "3ecb4f097e42daf411b0680259f468baf623d67d28d90a2df9d048af6c1b471d",
  "/markets/": "65e2b76cd84d6bbbef2ec62362467d596d09bf3e4eab55a6fdf7ebf1875d1629",
  "/markets/europe/": "561c4c0523a83593f400356dc00da11b30fb19600635c5f858e0bbfb427ba3ff",
  "/markets/middle-east-gcc/": "ce18caead2727e626abd42fd4bd63e5eca92372d6ffe252ed6ba570a177e0a62",
  "/markets/nordics/": "18d2efae02bf1ea4c5fcdc83badf9d20828b2dda9df0154e625eb298d7d92a6f",
  "/proof-results/": "4af4eb0fcdce5a34aee208f06e47453d0903b8102665b10b198a0fff1bcbf702",
  "/projects/": "9056c66132e04a03b684906d13472e6e75771f583f9ed50acb71bb83de4b2217",
  "/case-studies/": "0598e9413041ef7e7de3aed2271a6863d98d89eaa1489d2a727fdb574413f654",
  "/documentation/": "6e51d230fac84f28187441e51cd3a81b8ab6c1246e776fea62940ca7c0d2e973",
  "/partners/": "7ba61474360cf55f318413a29c48cd0e90427f43c49b6de584324e50b8da9182",
  "/technical-review/": "2b41bf6983a003a994474c9fff26f70350e37efc3add24214e55ee7e37e6e3ac",
  "/roi-calculator/": "3bf4c6657a0168465999ac6db5add9181246d4c6da2d5c8013c11dbb9d4d9be4",
  "/contact/": "bfe62e846390bf805c86e4627be18496e59418ad1df1ce68f4cce2f51e3b923f"
};
const expectedNames=[
  "What is the difference between Quartz SiO₂ and Titan TiO₂?",
  "Does Quartz replace cleaning?",
  "Does Titan work without UV?"
];
function graph(route){
 let out;
 const document={getElementById:()=>null,createElement:()=>({}),head:{appendChild:s=>out=JSON.parse(s.textContent)},readyState:'complete'};
 vm.runInNewContext(code,{window:{location:{pathname:route}},document});
 return out;
}
test('one inline FAQPage matches the visible questions and answers exactly',()=>{
 const ld=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert.equal(ld.length,1);
 const page=ld[0];
 assert.equal(page['@type'],'FAQPage');
 assert.equal(page['@id'],'https://www.solarex.no/faq/#webpage');
 assert.equal(page.url,'https://www.solarex.no/faq/');
 assert.equal(page.inLanguage,'en');
 assert.deepEqual(page.isPartOf,{'@id':'https://www.solarex.no/#website'});
 assert.deepEqual(page.publisher,{'@id':'https://www.solarex.no/#organization'});
 const pairs=new Map([...html.matchAll(/<details[^>]*><summary>([^<]+)<\/summary><p>([^<]+)<\/p><\/details>/g)].map(m=>[m[1],m[2]]));
 assert.equal(page.mainEntity.length,3);
 assert.deepEqual(page.mainEntity,expectedNames.map(name=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:pairs.get(name)}})));
});
for(const route of ['/faq/','/faq','/solarex/faq/','/solarex/faq']) test('FAQ dynamic graph has no duplicate page: '+route,()=>{
 const nodes=graph(route)['@graph'];
 assert.deepEqual(nodes.map(x=>x['@type']),['Organization','WebSite','BreadcrumbList']);
 assert.equal(nodes[0]['@id'],'https://www.solarex.no/#organization');
 assert.equal(nodes[1]['@id'],'https://www.solarex.no/#website');
 assert.equal(nodes[2]['@id'],'https://www.solarex.no/faq/#breadcrumb');
 assert.equal(nodes[2].itemListElement.at(-1).item,'https://www.solarex.no/faq/');
});
for(const [route,expected] of Object.entries(priorGraphHashes)) test('non-FAQ graph unchanged: '+route,()=>{
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(graph(route))).digest('hex'),expected);
});
