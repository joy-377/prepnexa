from pathlib import Path
from urllib.parse import urlsplit,unquote
from bs4 import BeautifulSoup
import json,collections,xml.etree.ElementTree as ET,hashlib
R=Path(__file__).resolve().parent.parent
bank={}
for f in (R/'data').glob('*.js'):
 if f.stem in ('catalog','patterns'):continue
 for q in json.loads(f.read_text().split(']=',1)[1].strip().rstrip(';')):assert q['id'] not in bank;bank[q['id']]=q
ids={}; bad=[];maxbytes=0;pages=0;linkcount=0;vis=0
sitemap=[n.text for n in ET.parse(R/'sitemap.xml').findall('.//{*}loc')];assert len(sitemap)==len(set(sitemap))
def path_for(url):
 p=unquote(urlsplit(url).path).lstrip('/'); p=R/p
 return p/'index.html' if p.is_dir() else p
for url in sitemap:
 f=path_for(url);assert f.is_file(),url
 doc=BeautifulSoup(f.read_text(),'html.parser');canonical=doc.select_one('link[rel=canonical]');assert canonical and canonical.get('href')==url,(url,canonical)
 maxbytes=max(maxbytes,f.stat().st_size)
 for a in doc.select('a[href]'):
  href=a['href'];
  if href.startswith('/') and not href.startswith('//'):
   linkcount+=1
   if not path_for(href).exists():bad.append((url,href))
 articles=doc.select('article[data-question-id]')
 if articles:pages+=1
 for article in articles:
  i=article['data-question-id'];assert i not in ids and i in bank,(url,i);ids[i]=url+'#'+i;q=bank[i];c=q['content']['bn'];assert article.select_one('h2').get_text()==str(c['question']),i
  options=article.select('.solved-options > li');assert len(options)==4,i
  for opt,li in zip(c['options'].items(),options):
   assert str(opt[1]) in li.get_text(),(i,opt)
  assert str(c['options'][q['correctOption']]) in article.select_one('.solved-answer').get_text(),i
  for key in ['quickExplanation','detailedExplanation','shortcut','mnemonic']:
   if c.get(key):assert str(c[key]) in article.get_text(),(i,key)
  if q.get('figureSvg'):assert article.select_one('.solved-figure svg'),i;vis+=1
assert set(ids)==set(bank);assert not bad,bad[:20]
# crawl using only static links, no JS
visited=set();todo=['https://examheal.pages.dev/'];base='https://examheal.pages.dev'
while todo:
 u=todo.pop();path=urlsplit(u).path;u=base+path
 if u in visited:continue
 visited.add(u);f=path_for(u)
 if not f.is_file() or f.suffix!='.html':continue
 d=BeautifulSoup(f.read_text(),'html.parser')
 for a in d.select('a[href]'):
  h=a['href'];
  if h.startswith('/') and not h.startswith('//') and urlsplit(h).path!=path:todo.append(base+urlsplit(h).path)
missing=set(sitemap)-visited;assert not missing,missing
report={'bank_questions':len(bank),'static_unique_ids':len(ids),'static_solved_pages':pages,'visual_question_count':vis,'sitemap_urls':len(sitemap),'static_link_checks':linkcount,'sitemap_urls_reachable_from_home_without_javascript':len(set(sitemap)&visited),'missing_or_broken_internal_links':len(bad),'max_html_bytes':maxbytes,'coverage_percent':100,'limitations':'Local file checks, not real Googlebot or live Cloudflare.'}
(R/'qa/v2-static-verification.json').write_text(json.dumps(report,indent=2));(R/'qa/v2-question-url-map.json').write_text(json.dumps(ids,ensure_ascii=False));print(report)
