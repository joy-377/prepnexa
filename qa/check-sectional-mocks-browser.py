from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,json,os
from playwright.sync_api import sync_playwright,expect
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).resolve().parents[1])))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
cases=[
 ('MTS','MTS',390,90,[40,50],[45,45],[3,2],2,150),
 ('STENO','STENO|2026',1024,200,[50,50,100],[30,30,60],[.75,.75,.75],2.25,200),
 ('SELECTION','SELECTION|matric',390,100,[25,25,25,25],[15,15,15,15],[1.5]*4,6,200),
]
def btn(p,act,arg=None):
 return p.locator(f'[data-act="{act}"]'+(f'[data-arg="{arg}"]' if arg is not None else ''))
def active(p):return p.evaluate('JSON.parse(localStorage.getItem("prepnexa-v2")).active')
def wrong_right(p,i,wrong=False):
 return p.evaluate('''([i,wrong])=>{const s=JSON.parse(localStorage.getItem("prepnexa-v2")).active,q=Object.values(window.BANK).flat().find(q=>q.id===s.ids[i]),k=q.correctOption;return wrong?(k==='A'?'B':'A'):k;}''',[i,wrong])
def start(p,card,kind):
 p.goto(base,wait_until='domcontentloaded');btn(p,'go','tests').filter(visible=True).first.click();btn(p,'mocktoggle',card).click()
 assert p.locator(f'#exam-mock-panel-{card} button[data-arg^="mockinfo:{kind}|"]').count()>=5
 btn(p,'go','mockinfo:'+kind+'|1').click();btn(p,'mockstart').click();expect(p.locator('.question')).to_be_visible()
def add_answers(p,f):
 btn(p,'answer',wrong_right(p,f)).click();expect(p.locator('.selected')).to_be_visible()
 btn(p,'next').click();expect(p.locator('.selected')).not_to_be_visible()
 btn(p,'answer',wrong_right(p,f+1,True)).click();expect(p.locator('.selected')).to_be_visible()
out=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for card,kind,w,n,sizes,mins,scores,score,maxscore in cases:
  c=browser.new_context(viewport={'width':w,'height':850},service_workers='block')
  p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
  start(p,card,kind);s=active(p);ids=s['ids'];ends=[x['ends'] for x in s['stages']]
  assert [x['to']-x['from'] for x in s['stages']]==sizes and ends==[sum(mins[:i+1])*60000 for i in range(len(mins))]
  assert len(ids)==len(set(ids))==n
  for i,st in enumerate(s['stages']):
   assert active(p)['index']==st['from']
   expect(btn(p,'prev')).to_be_disabled()
   expect(btn(p,'finish')).to_have_count(0)
   btn(p,'palette').click();expect(btn(p,'jump')).to_have_count(sizes[i])
   if i: expect(btn(p,'jump','0')).to_have_count(0)
   if i+1<len(sizes):expect(btn(p,'jump',str(st['to']))).to_have_count(0)
   btn(p,'jump',str(st['to']-1)).click();expect(btn(p,'next')).to_be_disabled()
   btn(p,'palette').click();btn(p,'jump',str(st['from'])).click();expect(btn(p,'prev')).to_be_disabled()
   add_answers(p,st['from'])
   # Expiry should work with open palette; earlier and future stages cannot be selected.
   btn(p,'palette').click()
   p.evaluate('(t)=>{Date.now=()=>t}',s['start']+st['ends']+50)
   if i+1<len(sizes):
    expect(p.locator('.qhead')).to_contain_text(s['stages'][i+1]['label'])
    expect(btn(p,'jump').filter(visible=True)).to_have_count(0)
    if i==0:
     # Resume at the new stage after actual reload (without resetting its absolute deadline).
     p.add_init_script('Date.now=()=>'+str(s['start']+st['ends']+80))
     p.reload(wait_until='domcontentloaded');expect(p.locator('.qhead')).to_contain_text(s['stages'][i+1]['label'])
     assert active(p)['stageIndex']==i+1
  expect(p.locator('.score')).to_have_text(f'{score:g} / {maxscore}')
  h=p.evaluate('JSON.parse(localStorage.getItem("prepnexa-v2")).history[0]')
  assert [x['score'] for x in h['parts']]==scores and h['correct']==h['wrong']==len(sizes) and h['ids']==ids
  btn(p,'retake').click();expect(p.locator('.question')).to_be_visible()
  retake=active(p);assert retake['ids']==ids and retake['stageIndex']==0 and not retake['answers']
  p.evaluate('(t)=>{Date.now=()=>t}',retake['start']+retake['duration']*60000+5)
  expect(p.locator('.score')).to_have_text(f'0 / {maxscore}')
  assert not err,err
  out.append(dict(id=kind,viewport=w,questionCount=n,minutes=mins,scoring=scores,rawDisplayedScore=score,max=maxscore,
   stageBoundaryBackAndForwardGuard=True,paletteAutoClosedAtTransition=True,reloadPreservesStage=True,retakeSameIDs=True,backgroundTimeoutAllStages=True,errors=err))
  c.close()
 c=browser.new_context(viewport={'width':390,'height':850},service_workers='block');p=c.new_page()
 start(p,'NTPC','NTPC|cbt2');s=active(p)
 assert len(s['ids'])==120 and s['negative']==1/3 and s['duration']==90 and not s['stages']
 btn(p,'finish').click();btn(p,'confirm').click();expect(p.locator('.score')).to_have_text('0 / 120')
 out.append(dict(id='NTPC|cbt2',questionCount=120,duration=90,manualSubmit=True))
 browser.close()
print(json.dumps(out,indent=2))
