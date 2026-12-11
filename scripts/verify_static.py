"""Exact static question parity, without running JavaScript. pip install beautifulsoup4."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, urljoin
from bs4 import BeautifulSoup
import collections, json, re, xml.etree.ElementTree as ET, hashlib
from language_policy import variants as expected_variants
R=Path(__file__).resolve().parent.parent
BASE='https://examheal.pages.dev'
def parse(f): return json.loads(f.read_text().split(']=',1)[1].strip().rstrip(';'))
bank={}
for f in (R/'data').glob('*.js'):
 if f.stem in ('catalog','patterns','gk-states'):continue
 for q in parse(f):
  assert q['id'] not in bank,q['id']
  bank[q['id']]=q
alt=R/'data/gk-states.js'
for q in json.JSONDecoder().raw_decode(alt.read_text().split('window.EXAMHEAL_STATE_QUESTIONS=',1)[1].lstrip())[0] if alt.exists() else []:
 assert q['id'] not in bank,q['id']
 bank[q['id']]=q
ids={};bad=[]; maxbytes=pages=links=visual=option_visual=alternates=0
sitemap=[n.text for n in ET.parse(R/'sitemap.xml').findall('.//{*}loc')]
assert len(sitemap)==len(set(sitemap))
def path_for(url):
 p=unquote(urlsplit(url).path).lstrip('/')
 assert '..' not in p.split('/'),p
 f=R/p
 return f/'index.html' if f.is_dir() else f
def norm(x):return ' '.join(str(x).split())
def svg_repr(raw):
 doc=BeautifulSoup(raw,'html.parser');out=[]
 for n in doc.select('svg'):
  def serialize(tag):
   return (tag.name,dict(tag.attrs),[serialize(i) if getattr(i,'name',None) else str(i) for i in tag.children])
  out.append(serialize(n))
 return out
adj={}
for url in sitemap:
 assert url.startswith(BASE+'/') and not urlsplit(url).query and not urlsplit(url).fragment and not urlsplit(url).path.startswith('/qa/'),url
 f=path_for(url);assert f.is_file(),url
 doc=BeautifulSoup(f.read_text(),'html.parser')
 canonical=doc.select('link[rel=canonical]')
 assert len(canonical)==1 and canonical[0].get('href')==url,(url,canonical)
 assert doc.title and doc.select_one('h1'),url
 assert not any('noindex' in t.get('content','').lower() for t in doc.select('meta[name=robots],meta[name=googlebot]')),url
 maxbytes=max(maxbytes,f.stat().st_size); outgoing=set()
 for a in doc.select('a[href]'):
  href=urljoin(url,a['href']);u=urlsplit(href)
  if u.scheme=='https' and u.netloc==urlsplit(BASE).netloc:
   links+=1
   if not path_for(href).is_file():bad.append((url,href))
   outgoing.add(BASE+u.path)
 adj[url]=outgoing
 articles=doc.select('article[data-question-id]'); pages+=bool(articles)
 for a in articles:
  i=a['data-question-id']
  assert i not in ids and i in bank and a.get('id')==i and not a.has_attr('hidden') and a.get('aria-hidden')!='true',(url,i)
  ids[i]=url+'#'+i; q=bank[i]
  variants=a.select(':scope > .question-content')
  expected=expected_variants(q)
  assert len(variants)==len(expected),(url,i)
  for c_node,(lang,c) in zip(variants,expected,strict=True):
   assert c_node['data-variant']==lang,(i,lang)
   assert c and norm(c_node.select_one('.question-stem').get_text())==norm(c['question']),(i,'stem')
   opts={x['data-option']:norm(x.select_one('.option-text').get_text()) for x in c_node.select('.solved-options > li')}
   assert opts=={k:norm(v) for k,v in c['options'].items()} and len(opts)==4,(i,'options')
   answer=c_node.select_one('.solved-answer')
   assert answer['data-answer-key']==q['correctOption'] and norm(answer.select_one('.answer-text').get_text())==opts[q['correctOption']],(i,'answer')
   for field in ('quickExplanation','detailedExplanation','shortcut','mnemonic'):
    nodes=c_node.select(f'p[data-field={field}]')
    assert len(nodes)==bool(c.get(field)) and (not nodes or norm(nodes[0].get_text())==norm(c[field])),(i,field)
   why={x['data-option']:norm(x.select_one('span').get_text()) for x in c_node.select('[data-field=whyOthersIncorrect] > li')}
   assert why=={k:norm(v) for k,v in (c.get('whyOthersIncorrect') or {}).items() if v},(i,'why')
  primary=variants[0]
  if q.get('figureSvg'):
   node=primary.select_one(':scope > .solved-figure')
   assert node and svg_repr(str(node))==svg_repr(q['figureSvg']),(i,'figure')
   visual+=1
  for option,image in (q.get('optionFigures') or {}).items():
   if image:
    node=primary.select_one(f'.solved-options [data-option={option}] .solved-figure')
    assert node and svg_repr(str(node))==svg_repr(image),(i,option)
    option_visual+=1
  alternates+=max(0,len(variants)-1)
assert set(ids)==set(bank),(len(ids),len(bank),list(set(bank)-set(ids))[:8])
assert not bad,bad[:20]
visited=set();todo=[BASE+'/']
while todo:
 u=todo.pop()
 if u in visited:continue
 visited.add(u);todo.extend(adj.get(u,()))
missing=set(sitemap)-visited;assert not missing,sorted(missing)[:25]
report={'bank_questions':len(bank),'static_unique_ids':len(ids),'static_solved_pages':pages,'visual_stems':visual,'visual_options':option_visual,'additional_language_variants':alternates,'sitemap_urls':len(sitemap),'static_link_checks':links,'sitemap_urls_reachable_from_home_without_javascript':len(set(sitemap)&visited),'missing_or_broken_internal_links':len(bad),'max_html_bytes':maxbytes,'coverage_percent':100,'held_by_this_build':0,'limitations':'Verifies local source-to-HTML parity and links, not editorial correctness, Google indexing, or V3 live production.'}
(R/'qa/v3-static-verification.json').write_text(json.dumps(report,indent=2));(R/'qa/v3-question-url-map.json').write_text(json.dumps(ids,ensure_ascii=False));print(report)
