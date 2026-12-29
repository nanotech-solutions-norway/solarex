from pathlib import Path
import json,time,threading,http.server,sys,os
from playwright.sync_api import sync_playwright
root=Path(os.environ.get('SOLAREX_SOURCE_ROOT',Path(__file__).resolve().parents[2])).resolve();D=Path(os.environ.get('SOLAREX_QA_OUTPUT','cinematic-qa')).resolve();D.mkdir(exist_ok=True);S=D/'cinematic-test-frames';S.mkdir(exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'")
  super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(srv.server_port)
allroutes=sorted(x.relative_to(root).as_posix().removesuffix('index.html') for x in root.rglob('index.html') if x.relative_to(root).as_posix()!='roi-calculator/index.html')
routes=['','quartz/','titan/','technology/'] if 'pilot' in sys.argv else allroutes
widths=[390,768,1440] if 'pilot' in sys.argv else [390,768,1440]
results=[];external=[];errs=[]
def spin(fn,limit=30,label='timeout'):
 for n in range(limit):
  if fn():return
  time.sleep(.1)
 raise AssertionError(label)
def launch(p,disable=False):
 flags=['--disable-background-networking']
 if disable:flags+=['--disable-webgl']
 else:flags+=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
 return p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=flags)
with sync_playwright() as p:
 b=launch(p)
 for w in widths:
  ctx=b.new_context(viewport={'width':w,'height':900},device_scale_factor=1,service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else (external.append(r.request.url),r.abort()))
  for route in routes:
   page=ctx.new_page();page.on('pageerror',lambda e:errs.append(str(e)));requests=[];page.on('request',lambda req:requests.append(req.url))
   resp=page.goto(origin+'/'+route);assert resp.status==200,(route,resp.status)
   assert page.evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth'),(route,w)
   fig=page.locator('[data-em-scene]');assert fig.count()==1
   # Bundle should not download before the first actual intersection. Existing content may place it in view on wide screens.
   initial=fig.get_attribute('data-cinematic-state')
   fig.locator('.em-head').scroll_into_view_if_needed()
   spin(lambda:fig.get_attribute('data-cinematic-state')=='ready',200,(route,w,fig.get_attribute('data-cinematic-state')))
   assert fig.locator('.cinematic-canvas').is_visible() and not fig.locator('.em-board').is_visible(),(route,w)
   pause=fig.locator('[data-cin-pause]');pause.click();assert pause.get_attribute('aria-pressed')=='true'
   slider=fig.locator('[data-cin-slider]');slider.click(position={'x':slider.bounding_box()['width']*.5,'y':22})
   spin(lambda:abs(int(slider.get_attribute('aria-valuenow'))-500)<8,30,(route,w,'seek'))
   assert len(fig.locator('[data-cin-label]').inner_text())>5
   if route=='quartz/' and w==390:
    slider.press('Home');assert int(slider.get_attribute('aria-valuenow'))==0;slider.press('ArrowRight');assert 18<=int(slider.get_attribute('aria-valuenow'))<=21;slider.click(position={'x':slider.bounding_box()['width']*.5,'y':22})
   if w in [390,1440]:fig.locator('.cinematic-stage').screenshot(path=str(S/((route.replace('/','_') or 'home')+f'-{w}-50.png')),animations='allow')
   slider.click(position={'x':slider.bounding_box()['width']*.76,'y':22});spin(lambda:abs(int(slider.get_attribute('aria-valuenow'))-760)<8,30,(route,w,'seek 2'))
   if w==1440:fig.locator('.cinematic-stage').screenshot(path=str(S/((route.replace('/','_') or 'home')+f'-{w}-76.png')),animations='allow')
   val=slider.get_attribute('aria-valuenow');time.sleep(.23);assert slider.get_attribute('aria-valuenow')==val,(route,w,'still running paused')
   pause.click();assert pause.get_attribute('aria-pressed')=='false';spin(lambda:slider.get_attribute('aria-valuenow')!=val,40,(route,w,'no loop'))
   if route in ('','quartz/','titan/','technology/') and w==390:
    # Native WebGL context-loss extension, no recovery bypass; retain readable original SVG board.
    canvas=fig.locator('canvas');canvas.evaluate("e=>e.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    spin(lambda:fig.get_attribute('data-cinematic-state')=='context-lost',100,(route,w,'context loss'))
    assert fig.locator('.em-board').is_visible() and not fig.locator('.cinematic-stage').is_visible()
   else:
    page.evaluate('window.scrollTo(0,0)');spin(lambda:fig.get_attribute('data-cinematic-state')=='offscreen',40,(route,w,'offscreen'))
    val=slider.get_attribute('aria-valuenow');time.sleep(.3);assert slider.get_attribute('aria-valuenow')==val,(route,w,'offscreen tick')
   assert page.evaluate('localStorage.length+sessionStorage.length')==0
   stats={'calls':fig.get_attribute('data-cinematic-calls'),'triangles':fig.get_attribute('data-cinematic-triangles')}
   assert sum('cinematic-scenes.bundle.js' in u for u in requests)==1
   results.append({'route':route,'width':w,'state':fig.get_attribute('data-cinematic-state'),'stats':stats})
   page.close()
  ctx.close()
 # separate reduced motion and webgl disabled; no module should download in reduced.
 for route in (['','quartz/','titan/','technology/'] if 'pilot' in sys.argv else allroutes):
  ctx=b.new_context(viewport={'width':390,'height':900},reduced_motion='reduce');ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort());page=ctx.new_page();req=[];page.on('request',lambda r:req.append(r.url))
  page.goto(origin+'/'+route);fig=page.locator('[data-em-scene]');fig.scroll_into_view_if_needed();assert fig.locator('.em-board').is_visible();time.sleep(.08)
  assert not any('cinematic-scenes.bundle.js' in x for x in req);assert fig.get_attribute('data-cinematic-state')=='reduced-motion';page.close();ctx.close()
 b.close()
 b=launch(p,True)
 for route in ['','quartz/','titan/','technology/']:
  page=b.new_page(viewport={'width':390,'height':900});page.goto(origin+'/'+route);fig=page.locator('[data-em-scene]');fig.locator('.em-head').scroll_into_view_if_needed()
  spin(lambda:fig.get_attribute('data-cinematic-state')=='unavailable',100,(route,'disabled fallback'))
  assert fig.locator('.em-board').is_visible() and not fig.locator('.cinematic-stage').is_visible();page.close()
 b.close()
srv.shutdown()
assert not errs and not external,(errs,external)
name='cinematic-pilot-tests.json' if 'pilot' in sys.argv else 'cinematic-all-tests.json'
(D/name).write_text(json.dumps({'routes':results,'errors':errs,'external':external,'reduced':len(routes),'disabled':4},indent=2))
print(len(results),'route-width checks, pause/seek/resume, offscreen/context loss, reduced motion, WebGL disabled; no external calls/errors.')
