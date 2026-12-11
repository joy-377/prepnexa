from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
# Offline fixture: browser requests are fulfilled from candidate files, not a live server.
from urllib.parse import urlsplit
import mimetypes
base='https://examheal.pages.dev'
def fixture(route):
 url=route.request.url
 if not url.startswith(base+'/'):return route.abort()
 p=ROOT/urlsplit(url).path.lstrip('/')
 if p.is_dir():p=p/'index.html'
 if not p.is_file():return route.fulfill(status=404,body='Missing')
 return route.fulfill(status=200,content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream',body=p.read_bytes())
results={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':390,'height':844},service_workers='block');p=c.new_page();p.set_default_timeout(10000);p.route('**/*',fixture);p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base,wait_until='domcontentloaded');expect(p.locator('#preference-card')).to_be_visible();p.locator('#study-language').select_option('hi');p.locator('#study-region').select_option('br');p.locator('#study-exam').select_option('BSSC_INTER_PRELIMS');p.locator('[data-act=savepreferences]').click();expect(p.locator('#preference-card')).to_have_count(0)
 state=lambda:p.evaluate('JSON.parse(localStorage.getItem("prepnexa-v2"))')
 assert state()['settings']['targetExam']=='BSSC_INTER_PRELIMS' and state()['settings']['language']=='hi';results['onboarding']='pass'
 p.reload(wait_until='domcontentloaded');expect(p.locator('#preference-card')).to_have_count(0);assert state()['settings']['language']=='hi';results['preference_reload']='pass'
 p.locator('[data-act=go][data-arg="exampractice:BSSC_INTER_PRELIMS"]').click();expect(p.locator('h1')).to_contain_text('BSSC');expect(p.locator('.notice').first).to_contain_text('850');p.locator('[data-act=examstart]').first.click();expect(p.locator('.question')).to_be_visible();assert p.locator('.question').get_attribute('lang')=='hi';assert state()['active']['language']=='hi';results['bihar_hindi_practice']='pass'
 # Verify actual mixed question loading, answer selection and persistence.
 key=p.evaluate('byId[state.active.ids[state.active.index]].correctOption');p.locator('[data-act=answer][data-arg="'+key+'"]').click();expect(p.locator('.answerbox')).to_be_visible();qid=state()['active']['ids'][0];assert state()['records'][qid]['correct'];results['answer_progress']='pass'
 # Direct settings via application router, preserving old session and progress.
 p.evaluate('go("settings")');expect(p.locator('#study-language')).to_be_visible();p.locator('#study-language').select_option('en');p.locator('#study-region').select_option('up');p.locator('#study-exam').select_option('UP_PET');p.locator('[data-act=savepreferences]').click();expect(p.locator('#study-language')).to_have_value('en');assert state()['records'][qid]['correct'];assert state()['active']['ids'][0]==qid;results['settings_preserve_progress']='pass'
 p.evaluate('''async()=>{await load('gk');window.__newQuestion=byId['GK-UP-B2-000001'];}''');assert p.evaluate('resolveQuestion(window.__newQuestion,"en").lang')=='en';assert p.evaluate('resolveQuestion(window.__newQuestion,"bn").lang')=='hi';assert p.evaluate('resolveQuestion(window.__newQuestion,"en").value.question')==p.evaluate('window.__newQuestion.content.en.question');results['new_up_language_policy']='pass'
 p.evaluate('''async()=>{await load('math');await load('wb');await load('english');await load('bengali');}''');assert p.evaluate('resolveQuestion(window.BANK.math[0],"hi").missing') is True;assert p.evaluate('resolveQuestion(window.BANK.wb[0],"hi").lang')=='bn';assert p.evaluate('resolveQuestion(window.BANK.english[0],"hi").lang')=='en';assert p.evaluate('resolveQuestion(window.BANK.bengali[0],"en").lang')=='bn';results['legacy_language_rules']='pass'
 # Check exam filter and existing mock pools programmatically in browser.
 data=p.evaluate('''async()=>{const qs=await all();const counts=Object.fromEntries(E.map(e=>[e.id,mockVariants(e.id).reduce((n,v)=>n+(mockPattern(v[1])?actualMockSets(qs,v[1]).length:0),0)]));return {total:qs.length,ids:new Set(qs.map(q=>q.id)).size,bihar:examQuestions(qs,'BSSC_INTER_PRELIMS').length,up:examQuestions(qs,'UP_PET').length,mockCounts:counts,centralRegionalLeak:examQuestions(qs,'MTS').filter(q=>['gk-up','gk-bihar'].includes(q.topic)).length}}''');assert data['total']==data['ids']==20197 and data['bihar']==850 and data['up']==881 and data['centralRegionalLeak']==0;results['bank_and_exam_pools']=data
 c.close();c=b.new_context(java_script_enabled=False,viewport={'width':390,'height':844});p=c.new_page();p.route('**/*',fixture);r=p.goto(base+'/subjects/gk/gk-up/set-006/',wait_until='domcontentloaded');assert r.status==200;assert p.locator('article[data-question-id]').count()==30;assert p.locator('section[data-variant=en]').count()==30 and p.locator('section[data-variant=hi]').count()==30;assert p.locator('.solved-answer').count()==60;results['no_js_bilingual_static_page']='pass';c.close();b.close()
assert not errors,errors
results['page_errors']=errors;results['scope']='Offline Chromium request-fulfillment fixture; no live deployment or actual HTTP test, not full regression or editorial translation audit.'
(ROOT/'qa/v4-browser-verification.json').write_text(json.dumps(results,indent=2,ensure_ascii=False));print(json.dumps(results,ensure_ascii=False))
