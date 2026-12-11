from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.request import urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit
from concurrent.futures import ThreadPoolExecutor
from threading import Thread
import xml.etree.ElementTree as ET, hashlib,json
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory='site',**k)
 def log_message(self,*args):pass
class Server(ThreadingHTTPServer): request_queue_size=64
s=Server(('127.0.0.1',0),H);Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_address[1])
urls=[u.text for u in ET.parse('site/sitemap.xml').findall('.//{*}loc')]
def check(url):
 p=urlsplit(url).path
 with urlopen(base+p, timeout=12) as q:
  data=q.read();f=Path('site')/p.lstrip('/')/'index.html'
  return q.status==200 and q.geturl()==base+p and q.headers.get_content_type()=='text/html' and data==f.read_bytes()
with ThreadPoolExecutor(max_workers=12) as e:
 fail=[u for u,ok in zip(urls,e.map(check,urls)) if not ok]
try:urlopen(base+'/__examheal-qa-missing-404__/',timeout=12);code=200
except HTTPError as e: code=e.code
assert not fail and code==404,(fail,code)
result={'urls':len(urls),'without_redirect_and_html_parity':len(urls)-len(fail),'local_missing_status':code,'limitations':'Local ordinary HTTP, neither Cloudflare preview nor Search Console. Header policy separately configured in _headers.'}
Path('site/qa/v3-local-http.json').write_text(json.dumps(result,indent=2));print(result)
