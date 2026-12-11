from pathlib import Path
import json,re,html,collections,xml.etree.ElementTree as ET,shutil
from language_policy import variants,field_lang,LANGS,allowed
ROOT=Path(__file__).resolve().parent.parent
E=lambda x:html.escape('' if x is None else str(x),quote=True)
BASE='https://examheal.pages.dev'; subjectdir=ROOT/'subjects'; urls=[]; audit={}; seen=set()
# Use the already approved static template, preserving its navigation/footer and AdSense metadata.
template=(subjectdir/'math/math-t01/index.html').read_text()
head=template.split('<body>',1)[0]; header=template.split('<body>',1)[1].split('<main',1)[0]; footer=template[template.index('<footer'):template.index('</main>')]
cat=(ROOT/'data/catalog.js').read_text(); subjects=json.loads(cat.split('window.SUBJECTS=',1)[1].split(';\n',1)[0]); blueprint=json.loads(cat.split('window.BLUEPRINT=',1)[1].split(';\n',1)[0]);
# The current catalog includes separately appended Hindi registration.
if 'window.SUBJECTS.push(' in cat:
 subjects.append(json.loads(cat.split('window.SUBJECTS.push(',1)[1].split(');',1)[0]));blueprint['hindi']=json.loads(cat.split('window.BLUEPRINT.hindi=',1)[1].split(';',1)[0])

additions=ROOT/'data/gk-states.js'
state_rows=json.JSONDecoder().raw_decode(additions.read_text().split('window.EXAMHEAL_STATE_QUESTIONS=',1)[1].lstrip())[0] if additions.exists() else []
if state_rows:
 state_meta=json.loads((ROOT/'data/state-topics.json').read_text())
 next(s for s in subjects if s['id']=='gk')['count']+=len(state_rows)
 blueprint['gk'].extend(state_meta)

def page(path,title,desc,body):
 url=BASE+path; h=re.sub(r'<title>.*?</title>',f'<title>{E(title)} | ExamHeal</title>',head);h=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{E(desc)}">',h);h=re.sub(r'<meta property="og:title" content="[^"]*">',f'<meta property="og:title" content="{E(title)} | ExamHeal">',h);h=re.sub(r'<meta property="og:description" content="[^"]*">',f'<meta property="og:description" content="{E(desc)}">',h);h=re.sub(r'(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+',lambda m:m[1]+url,h)
 target=ROOT/path.strip('/')/'index.html';target.parent.mkdir(parents=True,exist_ok=True);target.write_text(h+'<body>'+header+'<main class="subject-landing solved-library">'+body+footer+'</main></body></html>');urls.append(url)

def svg(s):
 if not s:return ''
 # Existing original diagrams; reject executable or external content rather than inject it.
 root=ET.fromstring(s);allowed={'div','span','svg','g','rect','circle','ellipse','line','polyline','polygon','path','text','tspan','defs','marker','title','desc','linearGradient','stop','clipPath','use'}
 for x in root.iter():
  assert x.tag.split('}')[-1] in allowed,(x.tag,)
  for k,v in x.attrib.items():
   assert not k.split('}')[-1].lower().startswith('on') and not re.search(r'javascript:|https?://|data:',v,re.I),(k,v)
 return s

def question(q,n):
 k=q['correctOption']; ident=q['id'];assert ident not in seen;seen.add(ident)
 fig=svg(q.get('figureSvg')); optionfig=q.get('optionFigures') or {}
 labels={'bn':['সঠিক উত্তর','সংক্ষিপ্ত ব্যাখ্যা','বিস্তারিত ব্যাখ্যা','Shortcut','মনে রাখার কৌশল','অন্য উত্তরগুলি কেন নয়'],'hi':['सही उत्तर','संक्षिप्त व्याख्या','विस्तृत व्याख्या','त्वरित विधि','स्मरण युक्ति','अन्य विकल्प क्यों नहीं'],'en':['Correct answer','Quick explanation','Detailed explanation','Shortcut','Mnemonic','Why other options are incorrect']}
 def content_block(c,lang,primary=False):
  assert k in c['options'] and len(c['options'])==4
  opts=''.join(f'<li data-option="{E(letter)}"><b>{E(letter)}.</b> <span class="option-text">{E(val)}</span>'+((f'<div class="solved-figure">{svg(optionfig.get(letter))}</div>') if primary and optionfig.get(letter) else '')+'</li>' for letter,val in c['options'].items())
  heading='h2' if primary else 'h3'; l=labels[lang]
  out=f'<section class="question-content" data-variant="{lang}"><p class="tiny">{LANGS[lang]}</p><{heading} class="question-stem" lang="{field_lang(lang,c["question"])}">{E(c["question"])}</{heading}>'+(f'<div class="solved-figure">{fig}</div>' if primary and fig else '')+f'<ol class="solved-options" lang="{lang}">{opts}</ol><p class="solved-answer" data-answer-key="{E(k)}"><strong>{l[0]}: {E(k)}. <span class="answer-text" lang="{lang}">{E(c["options"][k])}</span></strong></p>'
  for i,field in enumerate(('quickExplanation','detailedExplanation','shortcut','mnemonic'),1):
   if c.get(field):out+=f'<h3>{l[i]}</h3><p class="explanation-text" data-field="{field}" lang="{field_lang(lang,c[field])}">{E(c[field])}</p>'
  why=c.get('whyOthersIncorrect')
  if isinstance(why,dict) and any(why.values()):out+=f'<h3>{l[5]}</h3><ul data-field="whyOthersIncorrect">'+''.join(f'<li data-option="{E(a)}"><b>{E(a)}.</b> <span lang="{field_lang(lang,v)}">{E(v)}</span></li>' for a,v in why.items() if v)+'</ul>'
  return out+'</section>'
 vs=variants(q)
 out=f'<article class="card solved-question" id="{E(ident)}" data-question-id="{E(ident)}"><p class="tiny"><a href="#{E(ident)}">Question {n}</a> · {E(ident)} · {E(q.get("subtopicName",q.get("subtopic")))}</p>'
 missing=[LANGS[l] for l in allowed(q) if l not in q['content']]
 if missing:out+='<p class="tiny">Complete language version pending: '+E(', '.join(missing))+'. Original content retained.</p>'
 if q.get('sourceStatus')=='topic_reference_only_editorial_review_needed':out+='<p class="tiny">Original practice · independent source review pending.</p>'
 out+=''.join(content_block(c,l,i==0) for i,(l,c) in enumerate(vs))
 if q.get('asOf'):out+=f'<p class="tiny">As of: {E(q["asOf"])}</p>'
 references=[]
 for ref in q.get('factualSources') or []:
  if isinstance(ref,str): url,label=ref,ref
  elif isinstance(ref,dict): url=ref.get('url');label=ref.get('title') or ref.get('name') or url
  else:continue
  if isinstance(url,str) and url.startswith('https://'):references.append(f'<a href="{E(url)}" rel="noopener">{E(label)}</a>')
 if references and (q.get('topic') in ('gk-bihar','gk-up') or q.get('sourceBatch')=='ExamHeal-V3-Hindi-Original'):out+='<p class="tiny">Source: '+' · '.join(references)+'</p>'
 return out+'</article>'

for s in subjects:
 sid=s['id'];bank=json.loads((ROOT/'data'/f'{sid}.js').read_text().split(']=',1)[1].strip().rstrip(';'))
 if sid=='gk':bank+=state_rows
 assert len(bank)==s['count'];tset=collections.defaultdict(list)
 for q in bank:tset[q['topic']].append(q)
 assert set(tset)<=set(t['id'] for t in blueprint[sid]); audit[sid]={'questions':len(bank),'pages':0,'visual':sum(bool(q.get('figureSvg')) for q in bank)}
 subjectlinks=[]
 for t in blueprint[sid]:
  tid=t['id'];name=t['name'];qs=tset[tid];tp=f'/subjects/{sid}/{tid}/';sets=[];chunk=30
  # Stable order by input bank, preserve IDs and every question field.
  for start in range(0,len(qs),chunk):
   batch=qs[start:start+chunk];i=start//chunk+1;path=tp+f'set-{i:03}/';sets.append((path,len(batch),i));audit[sid]['pages']+=1
   nav=f'<p><a href="{tp}">← {E(name)}</a> · <a href="/subjects/{sid}/">{E(s["name"])}</a></p>'; prev=f'<a class="btn secondary" href="{tp}set-{i-1:03}/">← Previous set</a>' if i>1 else ''; nxt=f'<a class="btn" href="{tp}set-{i+1:03}/">Next set →</a>' if start+chunk<len(qs) else ''; pager=f'<nav class="solved-pagination" aria-label="Practice set navigation">{prev}<a href="{tp}">All sets</a>{nxt}</nav>'
   body=nav+f'<h1>{E(name)} — Solved MCQ Set {i}</h1><p>{E(s["name"])} · {len(batch)} প্রশ্ন · উত্তর ও ব্যাখ্যাসহ</p><p><a class="btn" href="/?subject={sid}&amp;topic={tid}">Interactive practice</a></p>'+pager+''.join(question(q,start+j+1) for j,q in enumerate(batch))+pager
   page(path,f'{name} — Solved MCQ Set {i}',f'{name} অধ্যায়ের {len(batch)}টি প্রশ্ন, চারটি উত্তর ও ব্যাখ্যা। Set {i}.',body)
  links=''.join(f'<li><a href="{p}">Solved MCQ Set {i} — {n} প্রশ্ন</a></li>' for p,n,i in sets)
  subcounts=collections.Counter(q['subtopic'] for q in qs); subs=''.join(f'<li>{E(x["name"])} — {subcounts[x["id"]]} MCQs</li>' for x in t['subtopics']);body=f'<p><a href="/subjects/{sid}/">← {E(s["name"])}</a></p><h1>{E(name)} — MCQ Practice</h1><p>{len(qs)}টি প্রশ্ন। নিচের practice set-এ সমস্ত প্রশ্ন, উত্তর ও ব্যাখ্যা সরাসরি পড়ুন।</p><a class="btn" href="/?subject={sid}&amp;topic={tid}">Interactive practice</a><h2>Solved MCQ sets</h2><ul class="static-list">{links}</ul><h2>Subtopic coverage</h2><ul>{subs}</ul>'
  if qs:page(tp,name+' MCQ Practice',f'{name}: {len(qs)}টি অনুশীলনী ও solved MCQ sets।',body);subjectlinks.append(f'<li><a href="{tp}"><strong>{E(name)}</strong></a><br><small>{len(qs)} MCQs · {len(sets)} sets</small></li>')
  else:subjectlinks.append(f'<li>{E(name)} — প্রশ্ন এখনও যোগ হয়নি</li>')
 sp=f'/subjects/{sid}/';page(sp,s['name']+' MCQ',f'{s["name"]} বিষয়ে {len(bank)}টি প্রশ্ন ও ব্যাখ্যা।',f'<p><a href="/subjects/">← সব বিষয়</a></p><h1>{E(s["name"])} — {E(s["en"])}</h1><p>{len(bank):,}টি MCQ · {len(blueprint[sid])} topics। প্রশ্ন ও ব্যাখ্যা পড়তে অধ্যায় বেছে নিন।</p><a class="btn" href="/?subject={sid}">Interactive practice</a><h2>অধ্যায় তালিকা</h2><ul class="static-list">'+''.join(subjectlinks)+'</ul>')
count=sum(x['questions'] for x in audit.values());assert count==len(seen); page('/subjects/','Subject-wise solved MCQ',f'{count:,}টি solved MCQ',f'<h1>বিষয়ভিত্তিক Solved MCQ Library</h1><p>{len(subjects)}টি বিষয় · {count:,}টি প্রশ্ন ও উত্তর সরাসরি HTML-এ পড়ুন।</p><ul class="static-list">'+''.join(f'<li><a href="/subjects/{s["id"]}/"><strong>{E(s["name"])}</strong></a><br><small>{s["count"]:,} MCQs</small></li>' for s in subjects)+'</ul>')
old=ET.parse(ROOT/'sitemap.xml');others=[x.text for x in old.findall('.//{*}loc') if not x.text.startswith(BASE+'/subjects/')];allurls=sorted(set(others+urls));(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{E(u)}</loc></url>\n' for u in allurls)+'</urlset>\n')
report={'questions':count,'unique_static_question_ids':len(seen),'solved_pages':sum(x['pages'] for x in audit.values()),'sitemap_urls':len(allurls),'subjects':audit,'validation':'Local static coverage only; Googlebot actual fetch/index and editorial accuracy not verified.'};(ROOT/'qa/static-coverage-v3.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(report)
