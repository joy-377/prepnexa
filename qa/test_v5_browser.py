"""Representative real-browser HTTP checks. Run: python qa/test_v5_browser.py"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json,os,shutil,traceback
R=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
report={};errors=[]; screenshots=R/'qa/v5-screenshots';screenshots.mkdir(exist_ok=True)
try:
 srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
 path='/subjects/math/math-t01/set-001/';reg=json.loads((R/'scripts/static-mcq/registry.json').read_text());ids=reg['pages'][path]['ids'];anchor=ids[17]
 with sync_playwright() as pw:
  args=['--no-sandbox','--disable-dev-shm-usage'];ex=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium');b=pw.chromium.launch(executable_path=ex,args=args) if ex else pw.chromium.launch(args=args)
  c=b.new_context(viewport={'width':390,'height':844},service_workers='block');p=c.new_page();p.set_default_timeout(8000);p.route('https://**/*',lambda r:r.abort());p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+path+'#'+anchor,wait_until='domcontentloaded');expect(p.locator('#eh-counter')).to_have_text('Question 18/30');expect(p.locator('article:visible')).to_have_count(1);assert p.locator('article:visible').get_attribute('id')==anchor;assert p.evaluate('localStorage.getItem("prepnexa-v2")') is None;expect(p.locator('article:visible .eh-feedback')).not_to_be_visible();report['deep_link']='PASS';p.screenshot(path=str(screenshots/'mobile.png'),full_page=False)
  key=p.locator('article:visible .solved-answer').get_attribute('data-answer-key');wrong=next(k for k in 'ABCD' if k!=key);p.locator(f'article:visible button[data-key="{wrong}"]').click();expect(p.locator('article:visible .eh-feedback')).to_be_visible();expect(p.locator('article:visible .eh-selected-message')).to_contain_text('Incorrect');expect(p.locator('article:visible [data-field=detailedExplanation]')).to_be_visible();assert p.evaluate(f'JSON.parse(localStorage.getItem("prepnexa-v2")).records["{anchor}"].attempts')==1;report['incorrect_detail_progress']='PASS';p.screenshot(path=str(screenshots/'mobile-answer.png'),full_page=True)
  p.locator('#eh-save').click();assert p.evaluate(f'JSON.parse(localStorage.getItem("prepnexa-v2")).saved.includes("{anchor}")');p.locator('#eh-palette').click();expect(p.locator('#eh-dialog')).to_be_visible();expect(p.locator('.palette button')).to_have_count(30);assert p.locator('#eh-dialog').bounding_box()['width']<=390;p.screenshot(path=str(screenshots/'palette.png'));p.locator('.palette button').nth(0).click();expect(p.locator('#eh-counter')).to_have_text('Question 1/30');p.locator('#eh-find').click();p.locator('.eh-search-input').fill(anchor);expect(p.locator('.eh-search-results button')).to_have_count(1);p.locator('.eh-search-results button').click();expect(p.locator('#eh-counter')).to_have_text('Question 18/30');expect(p.locator('article:visible .eh-feedback')).to_be_visible();p.reload(wait_until='domcontentloaded');expect(p.locator('#eh-counter')).to_have_text('Question 18/30');expect(p.locator('article:visible .eh-feedback')).to_be_visible();assert p.evaluate(f'JSON.parse(localStorage.getItem("prepnexa-v2")).records["{anchor}"].attempts')==1;report['palette_search_saved_reload']='PASS'
  p.locator('#eh-read').click();expect(p.locator('article:visible')).to_have_count(30);p.locator('#eh-read').click();expect(p.locator('article:visible')).to_have_count(1);p.locator('#eh-finish').click();expect(p.locator('#eh-result')).to_contain_text('29 unattempted');report['reading_and_completion']='PASS'
  p.goto(base+path,wait_until='domcontentloaded');expect(p.locator('#eh-counter')).to_have_text('Question 1/30');p.locator('#eh-next').click();expect(p.locator('#eh-counter')).to_have_text('Question 2/30');p.go_back();expect(p.locator('#eh-counter')).to_have_text('Question 1/30');p.go_forward();expect(p.locator('#eh-counter')).to_have_text('Question 2/30');report['back_forward']='PASS'
  # Real destinations and shared state in the existing application, same origin.
  for label,expected in [('Home',''),('Daily','dailyview'),('Custom','custom'),('Tests','tests'),('Insights','progress')]:
   p.goto(base+path,wait_until='domcontentloaded');p.locator('#nav a',has_text=label).click();expect(p.locator('#app h1').first).to_be_visible();assert p.url.endswith('#'+expected) if expected else p.url==base+'/'
  p.goto(base+'/#pool%3Asaved',wait_until='domcontentloaded');expect(p.locator('#app h1').first).to_be_visible();assert p.evaluate(f'JSON.parse(localStorage.getItem("prepnexa-v2")).saved.includes("{anchor}")');report['mobile_nav_and_shared_storage']='PASS'
  p.goto(base+path,wait_until='domcontentloaded');p.locator('a[aria-label=Settings]').click();expect(p.locator('#study-language')).to_be_visible();report['settings']='PASS'
  for w,h,n in [(768,1024,'tablet'),(1440,900,'desktop')]:
   p.set_viewport_size({'width':w,'height':h});p.goto(base+path+'#'+anchor,wait_until='domcontentloaded');expect(p.locator('.topnav')).to_be_visible();expect(p.locator('#nav')).not_to_be_visible();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');p.screenshot(path=str(screenshots/(n+'.png')));p.locator('#eh-palette').click();expect(p.locator('#eh-dialog')).to_be_visible();p.keyboard.press('Escape');expect(p.locator('#eh-dialog')).not_to_be_visible();report[n+'_layout']='PASS'
  p.set_viewport_size({'width':390,'height':844});p.goto(base+'/subjects/gk/gk-up/set-006/',wait_until='domcontentloaded');expect(p.locator('article:visible')).to_have_count(1);select=p.locator('article:visible select');expect(select).to_be_visible();select.select_option('en');expect(p.locator('article:visible section[data-variant=en]')).to_be_visible();select.select_option('hi');expect(p.locator('article:visible section[data-variant=hi]')).to_be_visible();report['existing_bilingual_switch']='PASS'
  c.close();c=b.new_context(java_script_enabled=False,viewport={'width':390,'height':844});p=c.new_page();p.route('https://**/*',lambda r:r.abort());resp=p.goto(base+path+'#'+anchor,wait_until='domcontentloaded');assert resp.status==200;expect(p.locator('article:visible')).to_have_count(30);expect(p.locator('.solved-answer:visible')).to_have_count(30);report['no_js']='PASS';c.close();b.close()
 assert not errors,errors
except Exception as e:
 report['failure']=str(e);report['traceback']=traceback.format_exc();print(report['traceback'])
finally:
 report['page_errors']=errors;(R/'qa/v5-browser-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2))
 if 'srv' in locals():srv.shutdown()
