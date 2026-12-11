import re
LANGS={'bn':'বাংলা','hi':'हिन्दी','en':'English'}
def allowed(q):
 if q['subject']=='bengali':return ['bn']
 if q['subject']=='english':return ['en']
 if q['subject']=='hindi':return ['hi']
 if q['subject']=='wb':return ['bn','en']
 if q.get('topic') in ('gk-bihar','gk-up'):return ['hi','en']
 return ['bn','hi','en']
def variants(q):
 c=q['content'];out=[]
 for l in allowed(q):
  if l in c:out.append((l,c[l]))
 # Historical language-subject bank stored target-language stems and Bengali explanations in bn.
 # Keep it visible, explicitly mixed; do not claim it as a completed translation.
 if not out and q['subject'] in ('english','hindi') and 'bn' in c:out.append((allowed(q)[0],c['bn']))
 if not out:raise ValueError(q['id'])
 return out
def field_lang(l,text):
 return 'bn' if re.search(r'[\u0980-\u09ff]',str(text)) and l!='bn' else l
