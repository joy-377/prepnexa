"""Resumable schema audit and independent arithmetic key recomputation; not a full editorial pass."""
from pathlib import Path
from collections import Counter,defaultdict
from fractions import Fraction as F
import json,re,unicodedata,math
ROOT=Path(__file__).resolve().parents[1]
def records():
 for file in sorted((ROOT/'data').glob('*.js')):
  if file.stem in ('catalog','patterns'): continue
  raw=file.read_text()
  payload=raw.split('window.EXAMHEAL_STATE_QUESTIONS=',1)[1] if file.stem=='gk-states' else raw.split(']=',1)[1]
  yield from json.JSONDecoder().raw_decode(payload.lstrip())[0]
def norm(s, *, case_sensitive=False):
 value=re.sub(r'\s+',' ',unicodedata.normalize('NFKC',s)).strip()
 return value if case_sensitive else value.casefold()
num=re.compile(r'[0-9]+(?:\.[0-9]+)?')
rules=[
(' থেকে N পর্যন্ত (উভয়সহ) সব পূর্ণসংখ্যার যোগফল',lambda a,b:(a+b)*(b-a+1)/2),
('পরপর পাঁচটি পূর্ণসংখ্যার যোগফল N হলে মাঝের',lambda a:a/5),
('প্রথম Nটি ধনাত্মক জোড় সংখ্যার যোগফল',lambda a:a*(a+1)),
('চার অঙ্কের সংখ্যার হাজারের অঙ্ক N, শতকের অঙ্ক N, দশকের অঙ্ক অজানা',lambda a,b,c,d:[F(x) for x in range(10) if (1000*a+100*b+10*x+c)%d==0]),
('হাজারের ঘরের অঙ্কের স্থানীয় মান থেকে শতকের ঘরের অঙ্কের',lambda a:(a//1000%10)*1000-(a//100%10)*100),
('ভগ্নাংশ দুটির মধ্যে বৃহত্তর ভগ্নাংশটির লব ও হরের যোগ',lambda a,b,c,d:[a+b] if a/b>c/d else [c+d] if a/b<c/d else []),
('কলম ও Nটি পেন্সিল দিয়ে সর্বাধিক',lambda a,b: F(math.gcd(int(a),int(b)))),
('গসাগু N এবং অনুপাত N:N। বড় সংখ্যাটি',lambda a,b,c:a*max(b,c)/math.gcd(int(b),int(c))),
('দুটি সংকেত যথাক্রমে N ও N মিনিট অন্তর',lambda a,b,c: F(c//math.lcm(int(a),int(b)))),
('N − (N × N) ÷ N = কত?',lambda a,b,c,d:a-b*c/d),
('N/N + N/N = কত?',lambda a,b,c,d:a/b+c/d),
('কে N দিয়ে ভাগ করলে কত? (সঠিক ভগ্নাংশে)',lambda a,b:a/b),
('বর্গের মধ্যে কতটি পূর্ণসংখ্যা আছে? দুই প্রান্ত',lambda a: 2*a),
('N সেকেন্ড এক ঘণ্টার কত শতাংশ?',lambda a:a/36),
('নম্বর পাওয়া গেছে, পূর্ণমান N। প্রাপ্ত নম্বরের শতাংশ',lambda a,b:a*100/b),
('দাম N% কমে N টাকা হয়েছে। আগের দাম',lambda a,b:b/(1-a/100)),
('খ-এর আয় ক-এর তুলনায় কত শতাংশ কম',lambda a:100*a/(100+a)),
('জনসংখ্যা N। প্রথম বছরে N% বাড়ে ও পরের বছরে N% কমে',lambda a,b,c:a*(1+b/100)*(1-c/100)),
('ভোট পড়ে। N% ভোট বাতিল। বিজয়ী বৈধ ভোটের',lambda a,b,c:a*(1-b/100)*c/100),
('নম্বরের জন্য অনুত্তীর্ণ হলেন। পূর্ণমান কত?',lambda a,b,c:(b+c)*100/a),
('বড় ও ছোট সংখ্যার অনুপাত ভগ্নাংশে',lambda a,b:(a+b)/(a-b)),
('অনুপাতের সরলতম আকারের পূর্বপদ',lambda a,b:a/math.gcd(int(a),int(b))),
('টাকা বেশি পেয়েছে। মোট কত টাকা বণ্টিত হয়েছে?',lambda a,b,c:c*(a+b)/(b-a)),
('অনুপাতের যৌগিক অনুপাতকে ভগ্নাংশে',lambda a,b,c,d:a*c/(b*d)),
('কেজি চালের দাম N টাকা হলে একই দরে',lambda a,b,c:b*c/a),
('মাসিক সঞ্চয় N টাকা হলে মাসিক আয়',lambda a,b,c:c*a/(a-b)),
('চলে যাওয়া ব্যক্তির ওজন কত?',lambda a,b,c:a*b-(a-1)*c),
('পারেন। ক খ-এর চেয়ে N% বেশি দক্ষ',lambda a,b:a*100/(100+b)),
('ভুল মানটি কত ছিল?',lambda a,b,c,d:(b-d)*a+c),
('দ্বিতীয় দলের গড় কত?',lambda a,b,c,d:((a+c)*d-a*b)/c),
('ধনাত্মক বিজোড় সংখ্যার গড় N। বৃহত্তম',lambda a,b:a+b-1),
('মিশিয়ে গড় ক্রয়দর কত?',lambda a,b,c,d:(a*b+c*d)/(a+c)),
('পরের ইনিংসে কত রান করেছেন?',lambda a,b,c:(a+1)*c-a*b),
('ঠিক তত টাকা ক্ষতি হয়। ক্রয়মূল্য',lambda a,b:(a+b)/2),
('ক্ষতি হয়। N% লাভ করতে কত টাকায়',lambda a,b,c:a*(100+c)/(100-b)),
('সমান। লাভ কত শতাংশ?',lambda a,b:100*(a/b-1)),
('ছাড়ে একটি পণ্য N টাকায় বিক্রি হল। চিহ্নিত মূল্য',lambda a,b:b*100/(100-a)),
('সরল সুদের হারে N মাসের সুদ',lambda a,b,c:a*b*c/1200),
('সরল সুদে মোট N টাকা হল। বার্ষিক সুদের হার',lambda a,b,c:100*(b-a)/(a*c)),
('চক্রবৃদ্ধি সুদে বিনিয়োগ করা হল। শুধু তৃতীয় বছরের সুদ',lambda a,b:a*(1+b/100)**2*b/100),
('ত্রৈমাসিক চক্রবৃদ্ধিতে ছয় মাসে কত সুদ',lambda a,b:a*((1+b/400)**2-1)),
('সুদের পার্থক্য N টাকা। বার্ষিক হার N% হলে মূলধন',lambda a,b:a/(b/100)**2),
('ঠিক এক বছর পরে ঋণ পুরো শোধ করতে',lambda a,b,c:(a-b)*(1+c/100)),
('মূল্যের N% অবচয় হলে N বছর পরে মূল্য',lambda a,b,c:a*(1-b/100)**int(c)),
('কিলোমিটার/ঘণ্টায় বেগ কত?',lambda a:a*F(18,5)),
('সমগ্র যাত্রায় গড় বেগ কত?',lambda a,b,c,d:(a+c)/(a/b+c/d)),
('আরোহীর দৈর্ঘ্য উপেক্ষা করো',lambda a,b,c:c*F(18,5)/(a-b)),
('খুঁটি N সেকেন্ডে এবং একটি প্ল্যাটফর্ম N সেকেন্ডে',lambda a,b,c:a*(c-b)*F(5,18)),
('দীর্ঘ সেতু N সেকেন্ডে সম্পূর্ণ অতিক্রম',lambda a,b,c:(a+b)*F(18,5)/c),
('দুটি তরলের আয়তনের অনুপাত N:N। প্রথম তরল',lambda a,b,c:a*b/(b+c)),
('আয়তন যোগযোগ্য ধরে নতুন মিশ্রণে ফলের রসের শতাংশ',lambda a,b,c:a*b/(a+c)),
('আয়তন যোগযোগ্য ধরে মিশ্রণের অ্যালকোহলের শতাংশ',lambda a,b,c,d:(a*b+c*d)/(a+c)),
('ব্যবসায় রাখলেন। মোট লাভ N টাকা। মূলধন ও সময় অনুযায়ী',lambda a,b,c,d,e:e*a*b/(a*b+c*d)),
('ক, খ ও গ-এর লাভের অনুপাত N:N:N। মোট লাভ',lambda a,b,c,d:d*b/(a+b+c)),
('বড়জন ছোটজনের চেয়ে N বছরের বড়। ছোটজনের বয়স',lambda a,b,c:c*min(a,b)/abs(a-b)),
('বছরের একটি শিশু পরিবারে যোগ হলে নতুন গড় বয়স',lambda a,b,c:(a*b+c)/(a+1)),
('বাবার বয়স ছেলের বয়সের N গুণ এবং দুজনের বয়সের যোগ',lambda a,b,c:a*b/(1+a)+c),
('দুটি ধনাত্মক সংখ্যার যোগফল N এবং পার্থক্য N। তাদের গুণফল কত?',lambda a,b:(a+b)*(a-b)/4),
('বিস্তৃত করলে x-এর সহগ কত?',lambda a,b:a+b),
]
def parse_opt(s):
 s=re.sub(r'\s*(?:%|°|টাকা/কেজি|কিমি/ঘণ্টা|মি/সে|বর্গসেমি|ঘনসেমি|বর্গমিটার|সেকেন্ড|মিনিট|ঘণ্টা|মিটার|কিমি|লিটার|কেজি|নম্বর|টাকা|বছর|সেমি|ভোট|দিন|জন|টি|রান|একক)$','',s.strip()).replace(',','').replace('−','-')
 if not re.fullmatch(r'-?\d+(?:[./]\d+)?',s):return None
 try:return F(s)
 except ValueError:return None
def math_audit(q,c):
 s=c['question']; sig=num.sub('N',s)
 for fragment,calc in rules:
  if fragment not in sig:continue
  vals=[parse_opt(x) for x in c['options'].values()]
  if None in vals:return None
  try:
   args=[F(n) for n in num.findall(s)]; result=calc(*args)
  except (TypeError,ZeroDivisionError,ValueError):return None
  possible=result if isinstance(result,list) else [result]
  if len(possible)!=1:return dict(status='needs_editorial_review',check=fragment,expected=[str(x) for x in possible],reason='zero or multiple intrinsic solutions')
  expected=possible[0]
  match=[k for k,v in zip(c['options'],vals) if v==expected]
  if not match:
   # Do not treat rounded options as a contradiction until individually checked.
   near=[k for k,v in zip(c['options'],vals) if abs(v-expected)<=F(1,2000)]
   if near:return dict(status='needs_editorial_review',check=fragment,expected=str(expected),reason='near match; inspect rounding precision')
  return dict(status='key_recomputed_pass' if match==[q['correctOption']] else 'needs_editorial_review',check=fragment,expected=str(expected),matching_keys=match)
 return None

rows=list(records()); seen=set(); structural={}; arithmetic={};groups=defaultdict(list); country=Counter(); subjects=Counter()
for q in rows:
 ident=q['id']; assert ident not in seen,ident;seen.add(ident);issues=[]
 subjects[q['subject']]+=1
 if q['topic'].endswith(('t-bihar','t-up')) or ident.startswith(('BHGK-','UPGK-')):country[q['topic']]+=1
 for f in ('subject','topic','subtopic'):
  if not q.get(f):issues.append(f'missing-{f}')
 for lang,c in q['content'].items():
  if not isinstance(c,dict):continue
  opts=c.get('options',{})
  if set(opts)!=set('ABCD') or q['correctOption'] not in opts:issues.append(f'invalid-options-{lang}')
  elif len({norm(v,case_sensitive=True) for v in opts.values()})<4:issues.append(f'same-option-wording-{lang}')
  if not c.get('question') or not c.get('quickExplanation'):issues.append(f'missing-stem-or-explanation-{lang}')
 if issues:structural[ident]=issues
 c=q['content']['bn']
 groups[(q['subject'],norm(c['question']))].append(ident)
 if q['subject']=='math':
  a=math_audit(q,c)
  if a:arithmetic[ident]=a
dup=[v for v in groups.values() if len(v)>1]
report={'structurally_screened':len(rows),'subjects':subjects,'flags_by_id':structural,'normalized_same_stem_groups':dup,'same_stem_ids':sum(map(len,dup)),'arithmetic_counts':Counter(x['status'] for x in arithmetic.values()),'state_ids':{k:sum(1 for q in rows if q['topic']==k) for k in ('gk-bihar','gk-up')},'scope':'Recomputed arithmetic answers only; not a manual explanation, factual, imagery or rights review. Duplicate stem groups are triage only; identical stems can use distinct answer options or figures. Other question IDs are not marked editorially reviewed.'}
(ROOT/'qa/v3-resume-bank-structural-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(ROOT/'qa/v3-resume-arithmetic-ledger.json').write_text(json.dumps(arithmetic,ensure_ascii=False,indent=2))
print({k:v for k,v in report.items() if k!='normalized_same_stem_groups'})
