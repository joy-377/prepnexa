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

def svg(s):
 if not s:return ''
 # Existing original diagrams; reject executable or external content rather than inject it.
 root=ET.fromstring(s);allowed={'div','span','svg','g','rect','circle','ellipse','line','polyline','polygon','path','text','tspan','defs','marker','title','desc','linearGradient','stop','clipPath','use'}
 for x in root.iter():
  assert x.tag.split('}')[-1] in allowed,(x.tag,)
  for k,v in x.attrib.items():
   assert not k.split('}')[-1].lower().startswith('on') and not re.search(r'javascript:|https?://|data:',v,re.I),(k,v)
 return s

def question(q,n,locale=None):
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
 vs=[(locale,q["content"][locale])] if locale else variants(q)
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
