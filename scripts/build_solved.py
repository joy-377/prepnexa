"""Append-only static MCQ generation. Run from any directory. --check never writes."""
import argparse, collections, hashlib, json, re, sys, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote
import static_mcq_render as render
from language_policy import allowed, LANGS
R=Path(__file__).resolve().parents[1]; S=R/'scripts/static-mcq'; BASE=render.BASE; E=render.E

def dump(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def readbank():
 bank={}
 for f in sorted((R/'data').glob('*.js')):
  if f.stem in ('catalog','patterns'):continue
  for q in json.JSONDecoder().raw_decode(f.read_text(encoding='utf-8').split('QUESTIONS=',1)[1] if f.stem=='gk-states' else f.read_text(encoding='utf-8').split(']=',1)[1])[0]:
   if q['id'] in bank:raise ValueError('Duplicate ID: '+q['id'])
   bank[q['id']]=q
 return bank

def group(q):return (q['subject'],q['topic'],q['subtopic'],q.get('practiceSetId') or q.get('microtopicId') or q['subtopic'])
def gp_path(g):return '/subjects/'+g[0]+'/'+g[1]+'/practice/'+quote(g[3],safe='-_.')+'/'
def fingerprint(q,l):return hashlib.sha256(dump({'content':q['content'][l],'correctOption':q['correctOption'],'group':group(q)}).encode()).hexdigest()
def eligible(q,l,approvals):
 if l not in allowed(q) or l not in q['content']:return False
 if q.get('sourceStatus')=='topic_reference_only_editorial_review_needed':return False
 c=q['content'][l];k=q['correctOption']
 if not c.get('question') or set(c.get('options',{}))!=set('ABCD') or not all(c['options'].values()) or k not in c['options']:return False
 fields=('quickExplanation','detailedExplanation','shortcut','mnemonic','whyOthersIncorrect')
 if any(any(v.get(f) for v in q['content'].values()) and not c.get(f) for f in fields):return False
 return approvals.get(q['id'],{}).get(l)==fingerprint(q,l)

def allocate(reg,bank):
 pages=reg['pages']; assigned={}; high=collections.defaultdict(int)
 for p,r in pages.items():
  if len(r['ids'])!=len(r['numbers']) or len(r['ids'])!=len(r['subtopics']):raise ValueError('Registry length mismatch '+p)
  m=re.fullmatch(r'(/subjects/[^/]+/[^/]+/)set-(\d+)/',p)
  if not m:raise ValueError('Invalid canonical route '+p)
  high[m[1]]=max(high[m[1]],int(m[2]))
  for i,sub in zip(r['ids'],r['subtopics']):
   if i in assigned or i not in bank:raise ValueError('Duplicate or missing registered ID: '+i)
   q=bank[i]
   if (q['subject'],q['topic'],q['subtopic'])!=(r['subject'],r['topic'],sub):raise ValueError('Registered group moved: '+i)
   if 'groups' in r and r['groups'][r['ids'].index(i)]!=group(q)[3]:raise ValueError('Registered microtopic moved: '+i)
   assigned[i]=p
  r.setdefault('groups',[group(bank[i])[3] for i in r['ids']])
 new=collections.defaultdict(list)
 for i in sorted(set(bank)-set(assigned)):new[group(bank[i])].append(i)
 for g,ids in sorted(new.items()):
  tp=f'/subjects/{g[0]}/{g[1]}/'
  for pos in range(0,len(ids),50):
   batch=ids[pos:pos+50];high[tp]+=1;p=tp+f'set-{high[tp]:03}/';q=bank[batch[0]];name=q.get('microtopic') or q.get('subtopicName') or g[3]
   if p in pages:raise ValueError('Route collision '+p)
   pages[p]={'ids':batch,'numbers':list(range(1,len(batch)+1)),'subject':g[0],'topic':g[1],'subtopics':[g[2]]*len(batch),'groups':[g[3]]*len(batch),'kind':'new','title':name+' — MCQ Practice '+str(high[tp]),'description':name+' · '+str(len(batch))+' MCQs'}
   assigned.update({i:p for i in batch})
 # Dedicated non-indexed exact practice groups only when not equivalent to a canonical page.
 gs=collections.defaultdict(list)
 for p,r in pages.items():
  for i in r['ids']:gs[group(bank[i])].append(i)
 exact={tuple(r['ids']):p for p,r in pages.items()};stored=reg.setdefault('practice_groups',{});group_routes={};extras={}
 for g,ids in sorted(gs.items()):
  k='|'.join(g);prev=stored.get(k)
  if prev:
   if not set(prev['ids'])<=set(ids):raise ValueError('Practice group membership removed '+k)
   ids=prev['ids']+[i for i in ids if i not in prev['ids']]
  p=exact.get(tuple(ids)) if not prev else prev['path']
  if not p:p=gp_path(g)
  if p in pages and tuple(pages[p]['ids'])!=tuple(ids):
   # A previously exact group has grown; keep old canonical and allocate separate full group view.
   p=gp_path(g)
  if p in group_routes.values():raise ValueError('Group route collision '+p)
  stored[k]={'path':p,'ids':ids};group_routes[g]=p
  if p not in pages:
   q=bank[ids[0]];name=q.get('microtopic') or q.get('subtopicName') or g[3]
   extras[p]={'ids':ids,'numbers':list(range(1,len(ids)+1)),'subject':g[0],'topic':g[1],'subtopics':[g[2]]*len(ids),'groups':[g[3]]*len(ids),'kind':'practice','title':name+' — Practice','description':name+' · '+str(len(ids))+' MCQs'}
 return assigned,group_routes,extras

IC=json.loads((S/'icons.json').read_text());T=(S/'template.html').read_text(encoding='utf-8');HEAD=(S/'head.html').read_text(encoding='utf-8')
def ico(n):return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+IC[n]+'</svg>'
def app_link(route):return '/#'+quote(route,safe='') if route else '/'
MENU=[('','home','Home'),('dailyview','bolt','Daily'),('custom','book','Custom'),('tests','target','Tests'),('progress','chart','Insights')]
NAV=''.join(f'<a href="{app_link(r)}" class="{"active" if not r else ""}"><span>{ico(i)}</span>{t}</a>' for r,i,t in MENU)
CARDS=''.join(f'<a class="tool" style="--tone:{tone};--pastel:{pastel}" href="{app_link(route)}">{ico(icon)}<span>{label}</span>{ico("arrow")}</a>' for label,icon,route,tone,pastel in [('Daily Dose','bolt','dailyview','#315fd1','#f0f4fc'),('Mock Tests','target','tests','#8055b5','#f4f0fa'),('Custom QBank','book','custom','#138c70','#f0f7f4'),('All Subjects','grid','practice','#b58a26','#faf7ee'),('Saved Library','bookmark','pool:saved','#315fd1','#f0f4fc'),('Smart Revision','clock','revision','#8055b5','#f4f0fa')])

def make_page(p,r,bank,group_routes,canonical,alternates,locale=None):
 ids=r['ids'];q=bank[ids[0]];tp=f'/subjects/{r["subject"]}/{r["topic"]}/';title=r['title'];desc=r['description'];lang=locale or 'bn';u=BASE+p
 if locale:
  local_title={'hi':'बहुविकल्पीय प्रश्न अभ्यास','en':'MCQ Practice','bn':'MCQ অনুশীলন'}[locale];title=f'{local_title} — {r["topic"]} · {p.split("/")[-2]}';desc={'hi':f'{len(ids)} प्रश्न, विकल्प, उत्तर और व्याख्या।','en':f'{len(ids)} practice questions, options, answers and explanations.','bn':f'{len(ids)}টি প্রশ্ন, উত্তর ও ব্যাখ্যা।'}[locale]
 alts=''.join(f'<link rel="alternate" hreflang="{l}" href="{BASE+v}">' for l,v in alternates.items());h=HEAD.replace('@@ALTERNATES@@',alts)
 h=re.sub(r'<html lang="[^"]+"',f'<html lang="{lang}"',h);h=re.sub(r'<title>.*?</title>',lambda _:f'<title>{E(title)} | ExamHeal</title>',h);h=re.sub(r'<meta name="description" content="[^"]*">',lambda _:f'<meta name="description" content="{E(desc)}">',h);h=re.sub(r'<meta property="og:title" content="[^"]*">',lambda _:f'<meta property="og:title" content="{E(title)} | ExamHeal">',h);h=re.sub(r'<meta property="og:description" content="[^"]*">',lambda _:f'<meta property="og:description" content="{E(desc)}">',h);h=re.sub(r'(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+',lambda m:m[1]+u,h)
 if r['kind']=='practice':h=h.replace('content="index,follow"','content="noindex,follow"')
 render.seen.clear();questions=''.join(render.question(bank[i],n,locale) for i,n in zip(ids,r['numbers']))
 # Per-question exact group/primary route in separate metadata; raw article remains original.
 meta={i:{'group':group_routes[group(bank[i])],'canonical':canonical[i],'difficulty':bank[i].get('difficulty',''),'subtopic':bank[i].get('subtopicName') or bank[i]['subtopic'],'pyq':bank[i].get('pyqReferences',[]),'similar':bank[i].get('similarPyqReferences',[]),'sources':bank[i].get('factualSources',[]),'asOf':bank[i].get('asOf','')} for i in ids}
 group_links=[]
 for g in dict.fromkeys(group(bank[i]) for i in ids):
  b=next(bank[i] for i in ids if group(bank[i])==g);path=group_routes[g];name=b.get('microtopic') or b.get('subtopicName') or g[3]
  if path!=p:group_links.append(f'<p><a href="{E(path)}">{E(name)} →</a></p>')
  else:group_links.append(f'<p><a href="{app_link("subtopic:"+"|".join(g[:3]))}">{E(b.get("subtopicName") or g[2])} · App practice →</a></p>')
 if r['kind']=='practice':group_links.append(f'<p><a href="{canonical[ids[0]]}#{E(ids[0])}">Original solved set →</a></p>')
 pager=f'<nav class="solved-pagination" aria-label="Practice set navigation"><a href="{tp}">All sets</a></nav>'
 if r['kind']!='practice' and not locale:
  m=re.search(r'set-(\d+)/$',p);n=int(m[1]);prev=tp+f'set-{n-1:03}/';nxt=tp+f'set-{n+1:03}/'
  pager=f'<nav class="solved-pagination" aria-label="Practice set navigation">'+(f'<a class="btn secondary" href="{prev}">← Previous set</a>' if prev in canonical.values() else '')+f'<a href="{tp}">All sets</a>'+(f'<a class="btn" href="{nxt}">Next set →</a>' if nxt in canonical.values() else '')+'</nav>'
 lang_links=''
 if alternates:lang_links='<p class="eh-locales">'+ ' · '.join(f'<a data-locale-link href="{v}">{LANGS[l]}</a>' for l,v in alternates.items())+'</p>'
 words={'bn':('আরও প্রশ্ন প্র্যাকটিস করো','Daily Dose, Mock Tests ও Custom QBank','আরও প্রস্তুতি নাও'),'hi':('और प्रश्नों का अभ्यास करें','Daily Dose, Mock Tests और Custom QBank','अभ्यास जारी रखें'),'en':('Practise more questions','Daily Dose, Mock Tests and Custom QBank','Continue learning')}[lang]
 vals={'HEAD':h,'NAV':NAV,'LOCALE':locale or '', 'TITLE':E(title),'BREADCRUMB':f'<a href="/subjects/{r["subject"]}/">{E(next((s["name"] for s in render.subjects if s["id"]==r["subject"]),r["subject"]))}</a> · <a href="{tp}">{E(q.get("topicName") or r["topic"])}</a>','SUMMARY':f'{len(ids)} MCQs · '+('Exact practice group' if r['kind']=='practice' else 'Practice set') ,'HOOK':words[0],'HOOK_SUB':words[1],'EXPLORE':words[2],'COUNT':str(len(ids)),'QUESTIONS':questions+'<script type="application/json" id="eh-meta">'+dump(meta).replace('<','\\u003c')+'</script>','GROUP_LINKS':''.join(group_links),'TOPIC':tp,'PAGER':pager,'CARDS':CARDS,'LANG_LINKS':lang_links}
 for k in ('menu','bell','settings','book','grid','bookmark','search','close'):vals[k.upper()+'_ICON']=ico(k)
 return re.sub(r'@@([A-Z_]+)@@',lambda m:vals[m[1]],T)

def dest(p):return R/p.strip('/')/'index.html'
def run(check=False):
 bank=readbank();reg=json.loads((S/'registry.json').read_text(encoding='utf-8'));approvals=json.loads((S/'locale-approvals.json').read_text());oldmap=json.loads((R/'qa/v4-question-url-map.json').read_text());oldmapping={i:BASE+p+'#'+i for p,r in reg['pages'].items() for i in r['ids']};
 if any(oldmapping.get(i)!=u for i,u in oldmap.items()):raise ValueError('V4 baseline URL/anchor mapping mismatch')
 canonical,groups,extra=allocate(reg,bank);pages=reg['pages'];out={};locale_report={};urls=set(reg['baseline_urls']);new_routes=set();
 for p,r in pages.items():
  possible=[l for l in LANGS if all(eligible(bank[i],l,approvals) for i in r['ids'])];alts={}
  # Bengali unprefixed only if genuinely single-locale and approved. Legacy mixed content stays protected.
  if 'bn' in possible and all(list(bank[i]['content'])==['bn'] for i in r['ids']):alts['bn']=p
  for l in ('hi','en'):
   if l in possible:alts[l]='/'+l+p
  # Freeze previously published locale routes. Never silently remove an eligible URL.
  previous=reg.setdefault('locale_routes',{}).get(p,{})
  for l,v in previous.items():
   if alts.get(l)!=v:raise ValueError('Previously allocated locale no longer eligible: '+v+'; resolve approval/content review before publishing')
  if alts:reg['locale_routes'][p]=alts
  # Keep base variant content intact; no duplicate bn route. No false alternates on mixed base.
  out[p]=make_page(p,r,bank,groups,canonical,alts if alts.get('bn')==p else {})
  urls.add(BASE+p)
  for l,v in alts.items():
   if v==p:continue
   if v in out or v in pages or v in extra:raise ValueError('Locale collision '+v)
   out[v]=make_page(v,r,bank,groups,canonical,alts,l);urls.add(BASE+v);new_routes.add(v)
  locale_report[p]={'approved_languages':possible,'alternate_routes':alts}
 for p,r in extra.items():
  if p in out:raise ValueError('Practice collision '+p)
  out[p]=make_page(p,r,bank,groups,canonical,{})
 # Crawlable future canonical routes via existing topic hubs; create a minimal new hub only for real source taxonomy.
 for tp in sorted({f'/subjects/{r["subject"]}/{r["topic"]}/' for r in pages.values()}):
  additions=[p for p,r in pages.items() if p.startswith(tp) and r['kind']=='new']
  if not additions:continue
  f=dest(tp);sid=tp.split('/')[2];sp=f'/subjects/{sid}/'
  if not f.exists():raise ValueError('New topic requires catalog/hub registration before generation: '+tp)
  text=f.read_text(encoding='utf-8');text=re.sub(r'<!-- V5 additions -->.*?<!-- /V5 additions -->','',text,flags=re.S)
  block='<!-- V5 additions --><h2>Additional practice sets</h2><ul>'+''.join(f'<li><a href="{p}">{E(pages[p]["title"])}</a></li>' for p in additions)+'</ul><!-- /V5 additions -->';out[tp]=text.replace('</main>',block+'</main>')
 # For locale-only alternates with a mixed legacy page, add real links without falsely asserting hreflang equivalence.
 for p,r in pages.items():
  alts=locale_report[p]['alternate_routes'];links={l:v for l,v in alts.items() if v!=p}
  if links and 'bn' not in alts:
   block='<p class="eh-locales">'+' · '.join(f'<a data-locale-link href="{v}">{LANGS[l]}</a>' for l,v in links.items())+'</p>';out[p]=out[p].replace('<div class="eh-layout">',block+'<div class="eh-layout">',1)
 # Validate complete allocation and path collisions before writes.
 assert set(canonical)==set(bank);assert set(reg['baseline_urls'])<=urls
 sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{E(u)}</loc></url>\n' for u in sorted(urls))+'</urlset>\n'
 report={'source_ids':len(bank),'canonical_sets':len(pages),'practice_groups':len(groups),'additional_noindex_practice_pages':len(extra),'new_locale_pages':len(new_routes),'sitemap_urls':len(urls),'locale_approval_policy':'Explicit per-question per-language content fingerprint; no inferred editorial approval','locale_routes':locale_report}
 if not check:
  for p,t in out.items():
   f=dest(p);f.parent.mkdir(parents=True,exist_ok=True);f.write_text(t,encoding='utf-8')
  (R/'sitemap.xml').write_text(sitemap,encoding='utf-8');(S/'registry.json').write_text(dump(reg),encoding='utf-8');(R/'qa/v5-generation.json').write_text(dump(report),encoding='utf-8')
 print({k:v for k,v in report.items() if k!='locale_routes'});return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');run(p.parse_args().check)
