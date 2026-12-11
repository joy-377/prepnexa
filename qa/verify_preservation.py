from pathlib import Path
import json, hashlib
base=Path('baseline'); st=Path('site')
parse=lambda f:json.loads(f.read_text().split(']=',1)[1].strip().rstrip(';'))
old_files=[p for p in (base/'data').glob('*.js') if p.stem not in ('catalog','patterns','hindi')]
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert len(old_files)==13
files={p.name:h(p) for p in old_files}
assert all(h(st/'data'/n)==v for n,v in files.items())
oldh=parse(base/'data/hindi.js');newh=parse(st/'data/hindi.js');assert oldh==newh[:len(oldh)]
prev=json.loads((base/'qa/v2-question-url-map.json').read_text())
now=json.loads((st/'qa/v3-question-url-map.json').read_text())
assert all(now.get(k)==v for k,v in prev.items())
for owned in [r'ca-pub-5839775677116272',r'AU2OMpbmAal8yXSybfWvgNh-gRY1gOkaKTUAYwRleQU']:
 assert owned in (base/'index.html').read_text() and owned in (st/'index.html').read_text()
assert (base/'ads.txt').read_bytes()==(st/'ads.txt').read_bytes()
assert 'prepnexa-v2' in (st/'app.js').read_text()
report={'original_13_banks_byte_identical':files,'original_hindi_records_preserved':len(oldh),'stable_original_public_question_anchors':len(prev),'new_question_anchors':len(now)-len(prev),'ads_txt_preserved':True,'adsense_and_site_verification_metadata_preserved':True,'original_localstorage_key_preserved':'prepnexa-v2'}
(st/'qa/v3-preservation.json').write_text(json.dumps(report,indent=2));print(report)
