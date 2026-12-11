const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const cp=require('node:child_process'), fs=require('node:fs');
const {join}=require('node:path');
const folder=join(__dirname,'..'), base='http://127.0.0.1:6550';
const srv=cp.spawn('python',['-m','http.server','6550','--bind','127.0.0.1','--directory',folder],{stdio:'ignore'});
(async()=>{let b;try{
 for(let i=0;i<35;i++){try{if((await fetch(base)).ok)break;}catch(e){}await new Promise(r=>setTimeout(r,100));}
 b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const urls=fs.readFileSync(join(folder,'sitemap.xml'),'utf8').match(/<loc>([^<]+)<\/loc>/g).map(n=>new URL(n.slice(5,-6)).pathname);
 const test=new Map();
 for(const p of urls.filter(n=>/\/set-001\/$/.test(n))){
   const s=p.split('/')[2]; if(!test.has(s)) test.set(s,p);
 }
 const paths=[...test.values(),...urls.filter(u=>/\/(gk-bihar|gk-up)\/set-\d+\/$/.test(u)),...urls.filter(u=>/\/hindi-t0[456]\/set-001\/$/.test(u))];
 const results=[];
 for(const width of [390,820,1440]){
  const page=await b.newPage({viewport:{width,height:850},javaScriptEnabled:false});
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  for(const path of new Set(paths)){
   const r=await page.goto(base+path,{waitUntil:'domcontentloaded'});
   const ids=await page.locator('article[data-question-id]').evaluateAll(xs=>xs.map(x=>x.id));
   const hi=await page.locator('section[data-variant=hi] h3.question-stem,p[data-hindi-field=quickExplanation]').count();
   const exact=await page.locator('link[rel=canonical]').getAttribute('href');
   const w=await page.evaluate(()=>document.documentElement.scrollWidth);
   const expectHi=/\/(gk-bihar|gk-up|hindi-t0[456])\//.test(path);
   if(r.status()!==200||exact!=='https://examheal.pages.dev'+path||!ids.length||ids.length!==new Set(ids).size||w>width+1||(expectHi&&hi!==ids.length))throw Error(JSON.stringify({path,width,ids,hi,w,exact}));
   results.push({path,width,articles:ids.length,additional_hindi:hi,status:r.status()});
  }
  await page.close();
 }
 fs.writeFileSync(join(folder,'qa','v3-resume-static-browser.json'),JSON.stringify({javascriptEnabled:false,scope:'Local candidate',subjects:test.size,results},null,2));
 console.log(results.length+' browser views '+test.size+' subjects');
 }finally{if(b)await b.close();srv.kill();}})().catch(e=>{console.error(e);process.exitCode=1});
