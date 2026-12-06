const CACHE='prepnexa-bank-v2-20261206';
const core=['./','./index.html','./style.css','./app.js','./data/catalog.js','./data/patterns.js','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png'];
const scope=new URL(self.registration.scope);const banks=['math','reason','science','history','geo','english','gk','polity','wb','bengali','economy','computer','current'].map(x=>new URL('data/'+x+'.js',scope).href);
const cacheable=new Set([...core.map(x=>new URL(x,scope).href),...banks]);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(core)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('prepnexa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href))return;const isNav=e.request.mode==='navigate';if(!isNav&&!cacheable.has(u.href))return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok){await c.put(e.request,r.clone());return r;}const old=await c.match(e.request);return old||r;}catch(err){return await c.match(e.request)||(isNav?await c.match('./index.html'):null)||Response.error();}})());});
