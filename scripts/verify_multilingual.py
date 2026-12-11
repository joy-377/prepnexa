from pathlib import Path
from lxml import html
from urllib.parse import urlsplit,urljoin
from collections import Counter,defaultdict
import json,re,hashlib,xml.etree.ElementTree as ET
from language_policy import variants,allowed
R=Path(__file__).resolve().parents[1];BASE='https://examheal.pages.dev'
parse=lambda p:json.JSONDecoder().raw_decode(p.read_text().split('QUESTIONS=',1)[1] if p.name=='gk-states.js' else p.read_text().split(']=',1)[1])[0]
bank={}; counts=Counter(); incomplete=Counter(); missing=Counter(); pairs=Counter(); langcounts=Counter(); mixed=Counter()
for f in sorted((R/'data').glob('*.js')):
 if f.stem in ('catalog','patterns'):continue
 for q in parse(f):
  i=q['id'];assert i not in bank;i2=q['topic'] if q.get('topic') in ('gk-bihar','gk-up') else q['subject'];bank[i]=q;counts[i2]+=1
  required=allowed(q); av=q['content']; gaps=[l for l in required if l not in av];
  if gaps:incomplete[i2]+=1
  for l in gaps:missing[(i2,l)]+=1
  for l,c in variants(q):
   langcounts[l]+=1;assert set(c['options'])==set('ABCD') and q['correctOption'] in c['options']
   if l!='bn' and re.search('[\u0980-\u09ff]',json.dumps(c,ensure_ascii=False)):mixed[(i2,l)]+=1
  pairs[i2]+=len(required)-len(gaps)
urls=[x.text for x in ET.parse(R/'sitemap.xml').findall('.//{*}loc')];assert len(urls)==len(set(urls));ids={};links=0;pages=0;visual=0;optionvisual=0;adj={};maxsize=0
norm=lambda s:' '.join(str(s).split())
def one(el,x):
 a=el.xpath(x);assert len(a)==1,(x,len(a));return a[0]
def tx(el):return norm(el.text_content())
def path(u):
 p=R/urlsplit(u).path.lstrip('/');return p/'index.html' if p.is_dir() else p
def svg_signature(t):
 root=html.fragment_fromstring(t,create_parent=True) if isinstance(t,str) else t
 return [ET.tostring(ET.fromstring(html.tostring(s,encoding='unicode',method='xml')),encoding='unicode') for s in root.xpath('.//svg')]
for u in urls:
 f=path(u);assert f.is_file(),u;doc=html.parse(str(f));maxsize=max(maxsize,f.stat().st_size);assert one(doc,'//link[@rel="canonical"]/@href')==u
 assert doc.xpath('//h1') and doc.xpath('//title');out=set()
 for h in doc.xpath('//a/@href'):
  dest=urljoin(u,h);p=urlsplit(dest)
  if p.netloc==urlsplit(BASE).netloc:
   links+=1;assert path(dest).is_file(),(u,dest);out.add(BASE+p.path)
 adj[u]=out
 aa=doc.xpath('//article[@data-question-id]');pages+=bool(aa)
 for a in aa:
  i=a.get('data-question-id');assert i not in ids and i in bank and a.get('id')==i and a.get('hidden') is None,(u,i);ids[i]=u+'#'+i;q=bank[i]
  nodes=a.xpath('./section[@data-variant]');vs=variants(q);assert len(nodes)==len(vs),(i,len(nodes),len(vs))
  for n,(l,c) in zip(nodes,vs):
   assert n.get('data-variant')==l and tx(one(n,'./*[contains(concat(" ",normalize-space(@class)," ")," question-stem ")]'))==norm(c['question']),(i,l,'stem')
   opts={li.get('data-option'):tx(one(li,'./span[@class="option-text"]')) for li in n.xpath('./ol[@class="solved-options"]/li')};assert opts=={k:norm(v) for k,v in c['options'].items()},(i,l,'options')
   ans=one(n,'./p[@class="solved-answer"]');assert ans.get('data-answer-key')==q['correctOption'] and tx(one(ans,'.//span[@class="answer-text"]'))==opts[q['correctOption']],(i,l,'key')
   for field in ('quickExplanation','detailedExplanation','shortcut','mnemonic'):
    v=n.xpath('./p[@data-field="'+field+'"]');assert len(v)==bool(c.get(field)) and (not v or tx(v[0])==norm(c[field])),(i,l,field)
   why={li.get('data-option'):tx(one(li,'./span')) for li in n.xpath('./ul[@data-field="whyOthersIncorrect"]/li')};assert why=={k:norm(v) for k,v in (c.get('whyOthersIncorrect') or {}).items() if v},(i,l,'why')
  primary=nodes[0]
  if q.get('figureSvg'):
   fig=one(primary,'./div[@class="solved-figure"]');assert svg_signature(fig)==svg_signature(q['figureSvg']),(i,'figure');visual+=1
  for k,v in (q.get('optionFigures') or {}).items():
   if v:
    fig=one(primary,f'./ol/li[@data-option="{k}"]/div[@class="solved-figure"]');assert svg_signature(fig)==svg_signature(v),(i,'option figure');optionvisual+=1
assert set(ids)==set(bank);visited=set();todo=[BASE+'/']
while todo:
 u=todo.pop()
 if u in visited:continue
 visited.add(u);todo.extend(adj.get(u,()))
assert not set(urls)-visited
report={'source_questions':len(bank),'static_unique_ids':len(ids),'static_solved_pages':pages,'sitemap_urls':len(urls),'reachable_sitemap_urls':len(set(urls)&visited),'internal_link_checks':links,'visual_stems':visual,'visual_options':optionvisual,'max_html_bytes':maxsize,'source_to_html_id_coverage_percent':100,'subject_counts':dict(counts),'missing_language_versions':sum(missing.values()),'questions_missing_at_least_one_required_content_key':sum(incomplete.values()),'missing_by_subject_and_language':{f'{s}:{l}':n for (s,l),n in missing.items()},'legacy_mixed_language_versions':{f'{s}:{l}':n for (s,l),n in mixed.items()},'static_display_variants':dict(langcounts),'limitations':'Local structural/field parity only; translations, editorial accuracy and live indexing are not verified.'}
(R/'qa/v4-static-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(R/'qa/v4-question-url-map.json').write_text(json.dumps(ids,ensure_ascii=False));print(json.dumps(report,ensure_ascii=False))
