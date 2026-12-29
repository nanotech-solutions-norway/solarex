from pathlib import Path
import json,time,threading,http.server,os
from playwright.sync_api import sync_playwright
root=Path(os.environ.get('SOLAREX_SOURCE_ROOT',Path(__file__).resolve().parents[2])).resolve();D=Path(os.environ.get('SOLAREX_QA_OUTPUT','coating-qa')).resolve();D.mkdir(exist_ok=True);S=D/'coating-label-frames';S.mkdir(exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root),**k)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; form-action 'none'")
  super().end_headers()
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=sv.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(sv.server_port)
routes=sorted(f.relative_to(root).as_posix().removesuffix('index.html') for f in root.rglob('index.html') if f.relative_to(root).as_posix()!='roi-calculator/index.html')
product=['','quartz/','titan/','technology/','faq/'];split=['','technology/','faq/']
checks=[];uv_checks=[];errors=[];net=[]
def spin(fn,limit=100,label='timeout'):
 for i in range(limit):
  if fn():return
  time.sleep(.1)
 raise AssertionError(label)
def launch(p,disabled=False):
 args=['--disable-background-networking']+(['--disable-webgl'] if disabled else ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 return p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=args)
def scrub(fig,n):
 s=fig.locator('[data-cin-slider]');r=s.bounding_box();s.click(position={'x':max(1,min(r['width']-1,r['width']*n/1000)),'y':22});spin(lambda:abs(int(s.get_attribute('aria-valuenow'))-n)<12,60,('seek',n,s.get_attribute('aria-valuenow')))
with sync_playwright() as p:
 b=launch(p)
 for w in [390,768,1440]:
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block')
  def intercept(r):
   if r.request.url.startswith(origin+'/'):r.continue_()
   else:net.append(r.request.url);r.abort()
  ctx.route('**/*',intercept)
  for path in routes if w==390 else product:
   pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)));r=pg.goto(origin+'/'+path);assert r.status==200
   assert pg.evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth'),(path,w)
   figs=pg.locator('[data-em-scene]');assert figs.count()==(2 if path in split else 1),(path,w,figs.count())
   ids=pg.evaluate('[...document.querySelectorAll("[id]")].map(e=>e.id)');assert len(ids)==len(set(ids)),path
   if path in split:assert figs.nth(0).get_attribute('data-coating')=='quartz' and figs.nth(1).get_attribute('data-coating')=='titan'
   for i,fig in enumerate(figs.all()):
    typ=fig.get_attribute('data-coating');badge=fig.locator('.coating-badge').inner_text()
    assert (('SolarEX Quartz (SiO₂)'==badge) if typ=='quartz' else ('SolarEX Titan (TiO₂)'==badge) if typ=='titan' else ('Operating / evaluation context'==badge)) and fig.locator('.coating-badge').is_visible()
    fig.locator('.em-head').scroll_into_view_if_needed()
    spin(lambda:fig.get_attribute('data-cinematic-state')=='ready',180,(path,w,typ,fig.get_attribute('data-cinematic-state')))
    assert fig.locator('canvas').is_visible() and not fig.locator('.em-board').is_visible()
    btn=fig.locator('[data-cin-pause]');btn.click();assert btn.get_attribute('aria-pressed')=='true'
    if typ=='titan':
     for n,uv in [(180,False),(500,True),(780,False)]:
      scrub(fig,n);assert fig.get_attribute('data-uv-exposure')==str(uv).lower(),(path,w,n,fig.get_attribute('data-uv-exposure'))
      label=fig.locator('[data-cin-uv]').inner_text();assert ('UV EXPOSURE' in label if uv else 'WATER FIRST' in label if n==180 else 'AFTER UV' in label)
      if w==390 and path in ('','titan/'):
       fig.locator('.cinematic-stage').screenshot(path=str(S/((path.replace('/','_') or 'home')+f'-{typ}-{n}.png')),animations='allow')
      uv_checks.append([path,w,n,uv])
    elif typ=='quartz':
     scrub(fig,500);assert fig.locator('[data-cin-uv]').count()==0 and 'UV-INDEPENDENT' in fig.locator('.cinematic-hud').inner_text()
     if w==390 and path in ('','quartz/'):fig.locator('.cinematic-stage').screenshot(path=str(S/((path.replace('/','_') or 'home')+'-quartz.png')),animations='allow')
    else:
     assert 'NOT A PRODUCT EFFECT' in fig.locator('.cinematic-hud').inner_text();scrub(fig,500)
    val=fig.locator('[data-cin-slider]').get_attribute('aria-valuenow');time.sleep(.15);assert fig.locator('[data-cin-slider]').get_attribute('aria-valuenow')==val
    btn.click();spin(lambda:fig.locator('[data-cin-slider]').get_attribute('aria-valuenow')!=val,80,('resume',path,w,typ))
    checks.append([path,w,typ])
   assert pg.evaluate('localStorage.length+sessionStorage.length')==0
   pg.close()
  ctx.close()
 # Split fallbacks remain separately labeled, no WebGL load when reduced motion.
 for path in product:
  ctx=b.new_context(viewport={'width':390,'height':900},reduced_motion='reduce');pg=ctx.new_page();req=[];pg.on('request',lambda r:req.append(r.url));pg.goto(origin+'/'+path)
  for f in pg.locator('[data-em-scene]').all():
   f.scroll_into_view_if_needed();assert f.locator('.em-board').is_visible() and f.locator('.coating-badge').is_visible()
  assert not any('cinematic-scenes.bundle.js' in u for u in req);pg.close();ctx.close()
 b.close()
 b=launch(p,True)
 pg=b.new_page(viewport={'width':390,'height':900});pg.goto(origin)
 for f in pg.locator('[data-em-scene]').all():
  f.locator('.em-head').scroll_into_view_if_needed();spin(lambda:f.get_attribute('data-cinematic-state')=='unavailable',100)
  assert f.locator('.em-board').is_visible() and f.locator('.coating-badge').is_visible()
 pg.close();b.close()
sv.shutdown()
assert not errors and not net,(errors,net)
(D/'coating-label-tests.json').write_text(json.dumps({'checks':checks,'uv_checks':uv_checks,'errors':errors,'external':net,'reduced_routes':product,'disabled_split':2},indent=2));print(len(checks),'figure-width checks,',len(uv_checks),'Titan UV phase checks, 5 reduced-motion product routes and two WebGL-disabled fallback figures, no external calls/errors')
