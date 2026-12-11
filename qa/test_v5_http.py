from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen,Request
from urllib.parse import urlsplit
import json,time
R=Path(__file__).resolve().parents[1];reg=json.loads((R/'scripts/static-mcq/registry.json').read_text());paths={urlsplit(x).path for x in reg['baseline_urls']}|{g['path'] for g in reg['practice_groups'].values()}
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
try:
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(R)));s.request_queue_size=128;Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
 def test(p):
  try:
   with urlopen(Request(base+p,method='HEAD'),timeout=10) as r:return p,r.status
  except Exception as e:return p,str(e)
 with ThreadPoolExecutor(max_workers=12) as pool:results=list(pool.map(test,sorted(paths)))
 fail=[x for x in results if x[1]!=200];report={'scope':'Python local HTTP HEAD, not Chromium/live Cloudflare','routes_checked':len(results),'http_200':len(results)-len(fail),'failures':fail};s.shutdown()
except Exception as e:report={'scope':'local HTTP','blocked':str(e)}
(R/'qa/v5-http-results.json').write_text(json.dumps(report,indent=2));print(str(report)[:2500])
