"""Full static preservation, route, and isolated future-allocation checks. No source edits."""
from pathlib import Path
import sys,json,hashlib,re,collections,copy,xml.etree.ElementTree as ET
from urllib.parse import urlsplit,urljoin,unquote
from lxml import html
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));import build_solved as gen
H=lambda b:hashlib.sha256(b).hexdigest();read=lambda p:json.loads(p.read_text(encoding='utf-8'));base=read(R/'qa/v5-baseline.json');reg=read(R/'scripts/static-mcq/registry.json');bank=gen.readbank();old=read(R/'qa/v4-question-url-map.json');m=copy.deepcopy(reg);canonical,groups,extra=gen.allocate(m,bank)
assert len(bank)==20197 and len(reg['pages'])==742 and len(groups)==1535
assert all(H((R/p).read_bytes())==v for p,v in base['protected'].items())
assert all(gen.BASE+canonical[i]+'#'+i==u for i,u in old.items())
urls=[x.text for x in ET.parse(R/'sitemap.xml').findall('.//{*}loc')];assert len(urls)==len(set(urls)) and set(reg['baseline_urls'])<=set(urls)
paths={urlsplit(u).path for u in urls};links=0;all_files=set(paths)|set(extra);occ=0;article_count=0;canon_seen=set();group_seen=set();link_adj=collections.defaultdict(set)
def dest(p):
 f=R/unquote(p).lstrip('/');return f/'index.html' if f.is_dir() else f
for p in sorted(all_files):
 f=dest(p);assert f.is_file(),p;t=f.read_text(encoding='utf-8');doc=html.fromstring(t);assert doc.xpath('//link[@rel="canonical"]/@href')==[gen.BASE+p],p
 aa=doc.xpath('//article[@data-question-id]');expected=reg['pages'].get(p) or extra.get(p)
 if expected:
  ids=[a.get('data-question-id') for a in aa];assert ids==expected['ids'],p;assert all(a.get('id')==i and a.get('hidden') is None for a,i in zip(aa,ids)),p
  # Canonical article markup must match the original static bytes. Exact group copy compares all original article content with renderer.
  snippets=re.findall(r'<article class="card solved-question".*?</article>',t,re.S)
  if p in base['articles_sha256']:assert H(''.join(snippets).encode())==base['articles_sha256'][p],p
  else:
   gen.render.seen.clear();assert snippets==[gen.render.question(bank[i],n) for i,n in zip(ids,expected['numbers'])],p
  if p in extra:assert doc.xpath('//meta[@name="robots"]/@content')==['noindex,follow'] and p not in paths;group_seen.update(ids)
  else:assert p in paths;assert not (canon_seen&set(ids));canon_seen.update(ids)
  article_count+=len(aa);occ+=1
  assert doc.xpath('//script[@src="/assets/static-mcq.js"]') and doc.xpath('//link[@href="/assets/static-mcq.css"]')
 for h in doc.xpath('//a/@href | //link[@rel="stylesheet"]/@href | //script[@src]/@src | //img/@src'):
  u=urlsplit(urljoin(gen.BASE+p,h));
  if u.netloc!='examheal.pages.dev':continue
  links+=1;assert dest(u.path).is_file(),(p,h);link_adj[p].add(u.path)
assert canon_seen==set(bank)
visited=set();pending=['/']
while pending:
 p=pending.pop()
 if p in visited:continue
 visited.add(p);pending.extend(link_adj.get(p,()))
assert all_files<=visited,(len(all_files-visited),list(all_files-visited)[:5])
# Future allocation fixtures use a copy of real registry and records, no data files modified.
orig=dict(canonical);b=copy.deepcopy(bank);fixture=copy.deepcopy(next(iter(bank.values())));fixture['id']='AAA-FIXTURE-NEW-0001';b={fixture['id']:fixture,**b};new_micro=copy.deepcopy(fixture);new_micro['id']='AAA-FIXTURE-NEW-0002';new_micro['practiceSetId']=new_micro['microtopicId']='fixture-new-microtopic';b[new_micro['id']]=new_micro
m1=copy.deepcopy(reg);c1,g1,e1=gen.allocate(m1,b);assert all(c1[k]==v for k,v in orig.items()) and len(c1)==len(orig)+2 and c1[fixture['id']]!=c1[new_micro['id']]
m2=copy.deepcopy(m1);c2,g2,e2=gen.allocate(m2,dict(reversed(list(b.items()))));assert c1==c2 and g1==g2 and m1==m2
# Simulate a reviewed permitted bilingual fixture, explicitly not approval of real content.
q=next(q for q in bank.values() if q.get('topic')=='gk-up' and {'hi','en'}<=set(q['content']) and q.get('sourceStatus')!='topic_reference_only_editorial_review_needed');q=copy.deepcopy(q);i=q['id'];approval={i:{l:gen.fingerprint(q,l) for l in ['hi','en']}}
# If a field differs by variant, use a deliberately minimal synthetic completeness fixture.
for l in ['hi','en']:
 for f in ('quickExplanation','detailedExplanation','shortcut','mnemonic','whyOthersIncorrect'):
  if any(v.get(f) for v in q['content'].values()) and not q['content'][l].get(f):
   for v in q['content'].values():v.pop(f,None)
approval={i:{l:gen.fingerprint(q,l) for l in ['hi','en']}};assert all(gen.eligible(q,l,approval) for l in ['hi','en']);assert not gen.eligible(q,'bn',approval) and not gen.eligible(q,'en',{})
r={'ids':[i],'numbers':[1],'subject':q['subject'],'topic':q['topic'],'subtopics':[q['subtopic']],'kind':'new','title':'Fixture','description':'Fixture'};p='/subjects/gk/gk-up/set-9999/';alts={'hi':'/hi'+p,'en':'/en'+p}
for l,v in alts.items():
 t=gen.make_page(v,r,{i:q},{gen.group(q):p},{i:p},alts,l);d=html.fromstring(t);assert d.get('lang')==l and d.xpath('//article/@id')==[i] and d.xpath('//section[@data-variant]/@data-variant')==[l] and d.xpath('//link[@rel="canonical"]/@href')==[gen.BASE+v] and set(d.xpath('//link[@rel="alternate"]/@hreflang'))=={'hi','en'}
flag=copy.deepcopy(q);flag['sourceStatus']='topic_reference_only_editorial_review_needed';assert not gen.eligible(flag,'en',approval)
missing=copy.deepcopy(q);del missing['content']['en'];assert not gen.eligible(missing,'en',approval)
collision=copy.deepcopy(reg);first=next(iter(collision['pages'].values()));first['ids'][1]=first['ids'][0]
try:gen.allocate(collision,bank);raise AssertionError('Duplicate not rejected')
except ValueError:pass
report={'source_ids':len(bank),'canonical_sets':len(reg['pages']),'canonical_static_occurrences':len(canon_seen),'practice_groups':len(groups),'additional_noindex_practice_pages':len(extra),'total_practice_html_pages':occ,'all_mcq_occurrences_including_noindex_views':article_count,'old_sitemap_urls_preserved':len(reg['baseline_urls']),'sitemap_urls':len(urls),'old_article_payload_hash_matches':len(base['articles_sha256']),'protected_hash_matches':len(base['protected']),'old_anchor_matches':len(old),'mixed_legacy_sets':base['mixed_subtopic_sets'],'all_html_and_asset_link_checks':links,'all_pages_reachable':len(all_files),'future_insertion_append_new_microtopic_reorder_fixture':'PASS','locale_approval_and_real_html_render_fixture':'PASS','incomplete_or_flagged_locale_withheld':'PASS','duplicate_registry_collision_rejected':'PASS','actual_new_locale_pages':0,'editorial_flags':sum(q.get('sourceStatus')=='topic_reference_only_editorial_review_needed' for q in bank.values()),'scope':'Exact local archive and static parse, no live Google or browser-origin verification. Baseline-specific assertions.'}
(R/'qa/v5-preservation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2))
