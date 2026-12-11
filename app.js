'use strict';
const $=s=>document.querySelector(s), app=$('#app'), nav=$('#nav'), modal=$('#modal');
const BP=window.BLUEPRINT, subjectFor=id=>window.ID_SUBJECT_PREFIX[String(id).split('-')[0]];
const names=Object.fromEntries(Object.values(BP).flatMap(ts=>ts.flatMap(t=>[[t.id,t.name],...t.subtopics.map(x=>[x.id,x.name])])));
const label=id=>names[id]||id;
const S=window.SUBJECTS,E=window.EXAMS,P=window.PATTERNS, keys=S.map(s=>s.id), lookup=Object.fromEntries(S.map(s=>[s.id,s])), en=id=>E.find(e=>e.id===id)?.name||id;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const safeURL=u=>/^https:\/\//i.test(u||'')?esc(u):'#';const today=()=>new Date().toLocaleDateString('en-CA');
const paths={home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',book:'<path d="M12 5v16M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z"/>',test:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',chart:'<path d="M4 20h16M6 16v-5M12 16V4M18 16V8"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3m0-14-3 3M8 16l-3 3"/>',arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m14 5-7 7 7 7M7 12h14"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M9 2h6m-3 3V2m0 7v5l3 2"/>',sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',refresh:'<path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6h4"/>',flame:'<path d="M12 2c3 5 1 6 4 8 1-1 2-2 2-3 6 10 0 15-6 15-8 0-11-8-5-14 0 4 3 4 3 2 1-3 2-5 2-8Z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',check:'<path d="m5 12 4 4 10-10"/>',flag:'<path d="M5 22V3m0 1c6-5 8 4 14 0v11c-6 4-8-5-14 0"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
Object.assign(paths,{menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 6-3 8-3 9h18c0-1-3-3-3-9m-9 12a3 3 0 0 0 6 0"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',mistake:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6m-6 4 6 6m0-6-6 6"/>',layers:'<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="4" rx="1"/><path d="M8 13h2m4 0h2m-8 4h2m4 0h2"/>',brain:'<path d="M12 5a4 4 0 0 0-7-2 5 5 0 0 0-2 8 5 5 0 0 0 3 8 4 4 0 0 0 6-2V5Zm0 0a4 4 0 0 1 7-2 5 5 0 0 1 2 8 5 5 0 0 1-3 8 4 4 0 0 1-6-2M5 9c3 0 4 2 4 4m10-4c-3 0-4 2-4 4"/>',science:'<path d="M9 3h6m-5 0v7L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3M7 15h10"/>',map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',lang:'<path d="M3 5h12M9 2v3M5 5c0 5 4 9 9 11M13 5c0 5-5 10-10 12m11 4 4-11 4 11m-7-3h6"/>',history:'<path d="m2 8 10-6 10 6zM4 21h16M6 10v8m6-8v8m6-8v8M3 18h18"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',scale:'<path d="M12 3v18m-6 0h12M3 7h18M6 7l-4 8h8zM18 7l-4 8h8z"/>',pc:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',bulb:'<path d="M9 18h6m-6 3h6M8 15a7 7 0 1 1 8 0l-1 3H9z"/>',news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 6h10M7 10h4v5H7zM14 10h3m-3 4h3M7 18h10"/>'});
const subjectStyle={math:['calc','#5279a2','#e0ebf8'],reason:['brain','#826d9d','#ebe4f2'],science:['science','#4b8b80','#e1efea'],wb:['map','#aa884a','#fcf0d9'],bengali:['lang','#a36b84','#f5e6ec'],english:['book','#6e79a5','#e5e8f6'],history:['history','#a47c5d','#f6e8de'],geo:['globe','#568b94','#e1edf0'],polity:['scale','#6f789c','#e9e8f5'],economy:['chart','#5e8e70','#e3efe3'],computer:['pc','#688caa','#e4edf6'],gk:['bulb','#a98b47','#faf1dc'],current:['news','#ab7473','#f9e6e4']};
subjectStyle.hindi=['lang','#a08262','#f6eee4'];
const examTones=[['#3864a0','#e8f0fb'],['#76549b','#f1eaf8'],['#3b806b','#e5f3ec'],['#a47729','#fbf1df'],['#a85656','#fbe9e8'],['#367e90','#e4f2f5'],['#8b6084','#f6eaf3'],['#647b3c','#eef4e4'],['#9a6340','#f8eee5'],['#4b6998','#e9eff9'],['#5969aa','#eceefa'],['#8c7434','#f6f0df'],['#377c74','#e6f3ef'],['#9063b0','#f1eafa'],['#ae646d','#faebee'],['#577c5e','#eaf3e8'],['#72727e','#efeff3'],['#526d83','#e7eff5']];
const ordered=['math','reason','science','wb','bengali','hindi','english','history','geo','polity','economy','computer','gk','current'];
const menuItems=[['home','home','Home'],['dailyview','bolt','Daily'],['custom','book','Custom'],['tests','target','Tests'],['progress','chart','Insights']];
const footerLinks='<a href="/subjects/">Solved MCQ Library</a> · <a href="/guides/">Study guides</a> · <a href="/about/">About</a> · <a href="/privacy-policy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/contact/">Contact</a> · <a href="/editorial-policy/">Editorial policy</a> · <a href="/image-credits/">Image credits</a>';
const ico=n=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${paths[n]||paths.book}</svg>`;
const btn=(label,act,cls='btn',arg='',disabled=false)=>`<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}" ${disabled?'disabled':''}>${label}</button>`;
const iconbtn=(name,act,label,arg='')=>`<button class="iconbtn" aria-label="${esc(label)}" title="${esc(label)}" data-act="${act}" data-arg="${esc(arg)}">${ico(name)}</button>`;
const section=(a,b='')=>`<div class="section"><h2>${a}</h2>${b}</div>`;
const progress=(n,d)=>`<div class="bar" role="progressbar" aria-valuenow="${n}" aria-valuemax="${d||1}"><i style="width:${d?Math.min(100,n/d*100):0}%"></i></div>`;
const empty=(a,b)=>`<div class="empty"><div class="symbol">○</div><h2>${a}</h2><p>${b}</p></div>`;
const tile=(title,sub,icon,act,arg='',color='')=>`<button class="tile" data-act="${act}" data-arg="${esc(arg)}"><span class="symbol ${color}">${paths[icon]?ico(icon):esc(icon)}</span><strong>${title}</strong><small>${sub}</small></button>`;
const row=(title,sub,icon,act,arg='',end='')=>`<button class="listitem" data-act="${act}" data-arg="${esc(arg)}"><span class="symbol">${paths[icon]?ico(icon):esc(icon)}</span><span class="grow"><strong>${title}</strong><br><small>${sub}</small></span>${end}${ico('arrow')}</button>`;
const base=()=>({records:{},saved:[],reports:[],history:[],active:null,daily:{},settings:{dark:false,scale:1,shuffle:true,goal:25,sound:false,language:'bn',region:'all',targetExam:'all',preferencesSet:false},profile:{name:'',avatar:'🏆'},notifications:[{id:"welcome",title:"Welcome to ExamHeal",text:"আজকের Daily Dose দিয়ে শুরু করুন। অগ্রগতি এই ডিভাইসে সংরক্ষিত হয়।",read:false}],days:[]});
let state=base();try{let x=JSON.parse(localStorage.getItem('prepnexa-v2'));if(x&&typeof x.records==='object')state={...base(),...x,settings:{...base().settings,...x.settings}}}catch(e){};
state.profile={...base().profile,...state.profile};state.notifications=Array.isArray(state.notifications)?state.notifications:base().notifications;let questionOpened=Date.now();let page='home',arg='',backPage='practice',review=null,practiceTab='subjects',custom={mode:'manual',testMode:'exam',exam:state.settings.targetExam||'all',source:'all',status:'all',difficulty:'all',counts:{},topics:{},total:10,time:15,positive:1,negative:.25,shuffle:true},installEvent=null,token=0;
const loaded={},byId={};
function loadScript(src){return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=()=>{sc.remove();rej(Error('প্রশ্ন ফাইল লোড হয়নি: '+src))};document.head.append(sc)});}
async function load(s){
  if(!loaded[s])loaded[s]=(async()=>{
    if(!window.BANK?.[s])await loadScript('/data/'+s+'.js');
    if(s==='gk')try{await loadScript('/data/gk-states.js')}catch(e){console.error(e.message);}
    const data=window.BANK?.[s]||[];data.forEach(q=>byId[q.id]=q);return data;
  })().catch(err=>{delete loaded[s];throw err;});
  return loaded[s];
}
async function all(){return (await Promise.all(keys.map(load))).flat()}
function persist(){try{localStorage.setItem('prepnexa-v2',JSON.stringify(state))}catch(e){toast('Progress save হয়নি — storage পরীক্ষা করুন।')}}
function theme(){document.body.classList.toggle('dark',!!state.settings.dark);document.documentElement.style.setProperty('--scale',state.settings.scale||1)}theme();
function toast(msg){let t=$('#toast');t.textContent=msg;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',3200)}
function ask(title,text,yes,action){modal.innerHTML=`<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><div class="row" style="margin-top:18px">${btn('বাতিল','close','btn secondary full')}${btn(esc(yes),'confirm','btn full')}</div>`;showDialog('modal',modal.innerHTML,action)}
function showModal(html){showDialog('modal',html)}
const unique=a=>[...new Set(a)], shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const match=(q,exam)=>exam==='all'||q.examTags.includes(exam)||(q.universal&&q.subject!=='english'&&q.subject!=='bengali'&&q.subject!=='hindi');
const total=S.reduce((a,s)=>a+s.count,0);const rec=q=>state.records[q.id];const completed=qs=>qs.filter(q=>rec(q)).length;const countSubject=s=>Object.keys(state.records).filter(id=>subjectFor(id)===s).length;
const stats=()=>{let a=Object.values(state.records),correct=a.filter(r=>r.correct).length;return {n:a.length,correct,wrong:a.length-correct,accuracy:a.length?Math.round(correct/a.length*100):0}};
function updateRecord(q,letter){let r=state.records[q.id]||{attempts:0,correctAttempts:0};const good=letter===q.correctOption;state.records[q.id]={...r,attempts:r.attempts+1,correctAttempts:r.correctAttempts+Number(good),correct:good,last:Date.now()};if(!state.days.includes(today()))state.days.push(today())}
function streak(){let d=new Date(),n=0;const local=x=>x.toLocaleDateString('en-CA');if(!state.days.includes(local(d)))d.setDate(d.getDate()-1);while(state.days.includes(local(d))){n++;d.setDate(d.getDate()-1)}return n}
function chrome(){let inQ=page==='session'||page==='review';$('#header').style.display=inQ?'none':'';$('#header').innerHTML=`<div class="row brandrow">${iconbtn('menu','menu','Open sidebar')}<button class="brand" data-act="go" data-arg="home"><img src="/icons/icon.svg" alt=""><b>ExamHeal</b></button></div><div class="topnav">${navItems()}</div><div class="header-actions"><button class="iconbtn bellbtn" data-act="go" data-arg="notifications" aria-label="Notifications">${ico('bell')}${state.notifications.some(x=>!x.read)?'<i class="unread-dot"></i>':''}</button><button class="iconbtn avatarbtn" aria-label="Profile & Settings" title="Profile & Settings" data-act="go" data-arg="settings"><span>${esc(state.profile.avatar||'🎯')}</span></button></div>`;nav.classList.toggle('hidden',inQ);nav.innerHTML=navItems();}
function navItems(){let group=['subject','topic','subtopic','exampractice','examSubject','examTopic','examSubtopic','pyq','practice','search','image','revision','pool','tricks','settings','notifications','notes'].includes(page)?'home':['mocks','mockinfo','history','result'].includes(page)?'tests':page;return menuItems.map(([id,i,l])=>`<button data-act="go" data-arg="${id}" class="${group===id?'active':''}" ${group===id?'aria-current="page"':''}><span>${ico(i)}</span>${l}</button>`).join('')}
function openMenu(){const html=`<div class="drawer-panel"><div class="row between"><button class="brand" data-act="go" data-arg="home"><img src="/icons/icon.svg" alt=""><b>ExamHeal</b></button>${iconbtn('close','menuchide','Close sidebar')}</div><div class="card row"><span class="avatar-big">${esc(state.profile.avatar)}</span><div><b>${esc(state.profile.name||'Aspirant')}</b><br><small>Guest profile</small></div>${btn('Edit','go','textbtn','settings')}</div>${[['LEARNING',[['Home','home','home'],['Daily Dose','bolt','dailyview'],['Subject Practice','grid','practice'],['Custom QBank','book','custom'],['Mock Tests','target','tests'],['PYQ Collections','test','pyq'],['Visual Reasoning','search','image']]],['REVISION',[['Saved Library','bookmark','pool:saved'],['Mistake Vault','mistake','pool:wrong'],['Smart Revision','clock','revision'],['Flashcards','layers','tricks:|0'],['Study Notes','book','notes'],['Study Guides','book','guides']]],['MY WORKSPACE',[['My Profile & Settings','user','settings'],['My Insights','chart','progress'],['Notifications','bell','notifications'],['Search','search','search']]]].map(([g,items])=>`<div class="eyebrow drawer-group">${g}</div>${items.map(([t,i,a])=>`<button class="drawer-link" data-act="go" data-arg="${a}">${ico(i)}${t}${ico('arrow')}</button>`).join('')}`).join('')}${btn(ico('download')+' Install ExamHeal','install','btn full')}<div class="site-links">${footerLinks}</div></div>`;showDialog('menu',html)}

// Each history entry is one view. UI choices belong to that entry, not extra steps.
const EH_ROUTE=3, overlays=new Map();
let routeEntry=null, routeSerial=0, overlaySerial=0, afterOverlay=null, pendingBack=false;
let openMockExam='', customAllOpen=false, customTopicOpen={};
const routePages=new Set(['home','practice','subject','topic','subtopic','exampractice','examSubject','examTopic','examSubtopic','custom','tests','mocks','mockinfo','history','result','review','session','settings','notifications','search','revision','pool','tricks','pyq','guides','notes','image','progress','dailyview']);
if('scrollRestoration' in history)history.scrollRestoration='manual';
function routeLink(p,a){
  const url=new URL(location.href); url.searchParams.delete('subject');url.searchParams.delete('topic');
  url.hash=p==='home'?'':encodeURIComponent(p+(a?':'+a:'')); return url.pathname+url.search+url.hash;
}
function snapshot(){
  if(!routeEntry||routeEntry.overlay)return;
  const focus=document.activeElement;
  const selector=focus?.dataset?.act==='mocktoggle'?focus.dataset.arg:(openMockExam||null);
  routeEntry={...routeEntry,y:window.scrollY,ui:{openMockExam,customAllOpen,customTopicOpen:{...customTopicOpen},customConfig:page==='custom'?structuredClone(custom):null,practiceTab,review:review?{...review}:null,focusMock:selector}};
  history.replaceState(routeEntry,'',routeLink(page,arg));
}
function routeParent(p,a){
  const b=a.split('|');
  if(p==='examSubject')return ['exampractice',b[0]];
  if(p==='examTopic')return ['examSubject',b.slice(0,2).join('|')];
  if(p==='examSubtopic')return ['examTopic',b.slice(0,3).join('|')];
  if(p==='topic')return ['subject',b[0]];
  if(p==='subtopic')return ['topic',b.slice(0,2).join('|')];
  if(p==='subject'||p==='exampractice'||p==='pyq')return ['practice',''];
  if(p==='mockinfo'||p==='mocks'||p==='result'||p==='history')return ['tests',''];
  if(p==='review'&&a)return ['result',a];
  if(p==='session')return state.active?.origin||['home',''];
  if(p==='pool'||p==='tricks')return ['revision',''];
  return ['home',''];
}
function safeRoute(p,a){
  if(!routePages.has(p))return ['home',''];
  if(p==='subject'&&!lookup[a])return ['practice',''];
  if((p==='topic'||p==='subtopic')&&!BP[a.split('|')[0]]?.some(t=>t.id===a.split('|')[1]))return routeParent(p,a);
  if((p==='exampractice'||p.startsWith('examS')||p.startsWith('examT'))&&!E.some(e=>e.id===a.split('|')[0]))return ['practice',''];
  if(p==='session'&&!state.active)return ['home',''];
  if((p==='result'||p==='review')&&!state.history.some(h=>h.id===a))return ['tests',''];
  return [p,a];
}
function newEntry(p,a,depth){
  return {eh:EH_ROUTE,key:Date.now().toString(36)+'-'+(++routeSerial),p,a,depth,y:0,ui:{openMockExam,customAllOpen,customTopicOpen:{...customTopicOpen},customConfig:page==='custom'?structuredClone(custom):null,practiceTab,review:review?{...review}:null}};
}
function back(fallback=''){
  if(pendingBack)return;
  if(routeEntry?.depth>0){pendingBack=true;history.back();return;}
  const i=fallback.indexOf(':');
  const target=fallback?(i<0?[fallback,'']:[fallback.slice(0,i),fallback.slice(i+1)]):routeParent(page,arg);
  if(target[0]===page&&target[1]===arg)return;
  return go(...target,true,true);
}
function showDialog(kind,html,confirm){
  const box=kind==='menu'?$('#sidebar'):modal;
  if(routeEntry?.overlay){overlays.delete(routeEntry.overlay.id);dismissDialogs();}
  else snapshot();
  const id=Date.now().toString(36)+'-'+(++overlaySerial);
  overlays.set(id,{kind,html,confirm});if(overlays.size>32)overlays.delete(overlays.keys().next().value);
  const next={...routeEntry,key:id,depth:routeEntry.depth+(routeEntry.overlay?0:1),overlay:{id,kind}};
  history[routeEntry.overlay?'replaceState':'pushState'](next,'',routeLink(page,arg));
  routeEntry=next;
  box.innerHTML=html;box._confirm=confirm;box.showModal();
}
function dismissDialogs(){
  for(const node of [$('#sidebar'),modal])if(node.open)node.close();
}
function closeOverlay(after){
  if(routeEntry?.overlay){
    if(pendingBack)return;
    if(after)overlays.delete(routeEntry.overlay.id);
    afterOverlay=after||null;pendingBack=true;history.back();
  }else{dismissDialogs();return after?.();}
}
async function restoreRoute(target){
  const previous=routeEntry, callback=afterOverlay;
  afterOverlay=null;pendingBack=false;
  const overlay=target?.overlay&&overlays.get(target.overlay.id);
  if(target?.overlay&&!overlay){pendingBack=true;history.back();return;}
  if(!target||target.eh!==EH_ROUTE){dismissDialogs();return go('home','',true,true);}
  if(overlay){
    routeEntry=target;const box=overlay.kind==='menu'?$('#sidebar'):modal;
    if(!box.open){dismissDialogs(); box.innerHTML=overlay.html;box._confirm=overlay.confirm;box.showModal();}
    return;
  }
  dismissDialogs();
  if(target.overlay){target={...target,overlay:null};history.replaceState(target,'',routeLink(target.p,target.a));}
  routeEntry=target;
  if(previous?.overlay&&previous.p===target.p&&previous.a===target.a){
    callback?.();return;
  }
  let [p,a]=safeRoute(target.p,target.a);
  if(p!==target.p||a!==target.a){
    routeEntry={...target,p,a,ui:{},y:0};history.replaceState(routeEntry,'',routeLink(p,a));
  }
  const ui=routeEntry.ui||{};
  openMockExam=ui.openMockExam||'';customAllOpen=!!ui.customAllOpen;customTopicOpen={...(ui.customTopicOpen||{})};practiceTab=ui.practiceTab||'subjects';
  if(p==='custom'&&ui.customConfig)custom=structuredClone(ui.customConfig);
  else if(p==='custom'&&a&&E.some(e=>e.id===a))custom.exam=a;
  if(p==='review')review={id:a,index:ui.review?.id===a?ui.review.index:0};
  await drawRoute(p,a,routeEntry.y||0);
  if(p==='tests'&&ui.focusMock)document.querySelectorAll('[data-act="mocktoggle"]').forEach(el=>{if(el.dataset.arg===ui.focusMock)el.focus({preventScroll:true});});
  callback?.();
}
window.addEventListener('popstate',e=>{restoreRoute(e.state).catch(err=>toast(err.message));});
function go(p,a='',scroll=true,replace=false){
  [p,a]=safeRoute(p,a);
  const different=p!==page||a!==arg, previous=routeEntry;
  if(different||!previous||replace){
    if(previous&&!previous.overlay)snapshot();
    if(p==='tests'&&page!=='tests')openMockExam='';
    if(p==='custom'&&a&&E.some(e=>e.id===a))custom.exam=a;
    const swap=replace||!previous||Boolean(previous.overlay);
    routeEntry=newEntry(p,a,previous?previous.depth+(swap?0:1):0);
    history[swap?'replaceState':'pushState'](routeEntry,'',routeLink(p,a));
    dismissDialogs();
  }
  return drawRoute(p,a,scroll?0:window.scrollY);
}
async function drawRoute(p,a,y){
  page=p;arg=a;let t=++token;chrome();app.innerHTML='<div class="empty">লোড হচ্ছে…</div>';
  try{
    let h=await render(p,a);if(t!==token)return;
    app.innerHTML=(!state.settings.preferencesSet&&!['settings','session','review'].includes(p)?preferencesCard(true):'')+h+(!['session','review'].includes(p)?`<footer class="site-links">${footerLinks}<p>ExamHeal · স্বাধীন শিক্ষামূলক অনুশীলন প্ল্যাটফর্ম</p></footer>`:'');
    if(p==='custom')updateCustom();
    if(p==='session'){tick();if(y===0)questionOpened=Date.now();}
    if(p==='search')$('#searchbox')?.focus({preventScroll:true});
    window.scrollTo(0,y);
    if(p==='review'||p==='custom')snapshot();
  }catch(e){if(t!==token)return;app.innerHTML=empty('লোড করা যায়নি',esc(e.message))+btn('আবার চেষ্টা করুন','rerender','btn full')}
}
let scrollSave;
window.addEventListener('scroll',()=>{clearTimeout(scrollSave);const key=routeEntry?.key;scrollSave=setTimeout(()=>{if(routeEntry?.key===key)snapshot();},90);},{passive:true});

const head=(a,b='',back='')=>`${back?btn(ico('back')+' ফিরে যান','back','back',back):''}<div class="eyebrow">${b}</div><h1>${a}</h1>`;
function subjectTiles(){return `<div class="grid subjects">${ordered.map(id=>{let sub=lookup[id],n=countSubject(id),[ic,tone,pastel]=subjectStyle[id];return `<a class="subject-card" href="/subjects/${id}/" data-act="go" data-arg="subject:${id}" style="--tone:${tone};--pastel:${pastel}"><h3>${esc(sub.name)}</h3><span class="subject-art" aria-hidden="true">${ico(ic)}</span><div><strong>${sub.count.toLocaleString('en-IN')} <small>MCQs</small></strong><span class="subject-meta">${BP[id].length} topics · ${n} solved</span></div></a>`}).join('')}</div>`}
function toolkit(){let list=[['Mock Tests','target','tests'],['Image MCQs','search','image'],['Saved Library','bookmark','pool:saved'],['Mistake Vault','mistake','pool:wrong'],['Smart Revision','clock','revision'],['Insights','chart','progress'],['Flashcards','layers','tricks:|0'],['Study Notes','book','notes'],['PYQ Collections','test','pyq']];let c=[['#315fd1','#f0f4fc'],['#8055b5','#f4f0fa'],['#138c70','#f0f7f4'],['#b58a26','#faf7ee']];return `<div class="toolkit">${list.map(([t,i,a],n)=>`<button class="tool" style="--tone:${c[n%4][0]};--pastel:${c[n%4][1]}" data-act="go" data-arg="${a}">${ico(i)}<span>${t}</span>${ico('arrow')}</button>`).join('')}</div>`}
function home(){let d=state.daily[today()],dn=d?.done||0;return `<div class="welcome row between"><div><small>WELCOME TO EXAMHEAL</small><h1>স্বাগতম, ${esc(state.profile.name||'Aspirant')}!</h1></div><button class="streak" data-act="go" data-arg="progress">${ico('flame')} <b>${streak()}</b> <small>Day streak</small></button></div><div class="hero homehero"><div class="row between hero-kicker"><span class="eyebrow">PREPARE · PRACTISE · SUCCEED</span>${btn(ico('download')+' Install','install','hero-install')}</div><h2>স্বপ্ন তোমার, সাফল্যও তোমার।</h2><p>প্রতিদিন এক ধাপ এগিয়ে যাও।</p><div class="hero-actions">${btn(ico('bolt')+' আজকের MCQ','daily','btn')}${btn(ico('book')+' Explore QBank','go','btn secondary','custom')}</div></div>${state.active?`<div class="card row resume-card"><span class="symbol">${ico('clock')}</span><div class="grow"><strong>Continue Practice / Test</strong><br><small>${esc(state.active.title)} · ${Object.keys(state.active.answers).length}/${state.active.ids.length}</small></div>${btn('Resume','resume','btn subtle')}</div>`:''}${section('Explore Subjects',`<small>${S.length} Subjects · ${total.toLocaleString('en-IN')} MCQs</small>`)}${subjectTiles()}<p class="library-link"><a href="/subjects/">সমস্ত প্রশ্ন ও ব্যাখ্যা পড়ুন · Solved MCQ Library →</a></p>${section('Study Toolkit')}${toolkit()}${section('Daily Progress')}<div class="grid"><div class="card"><div class="row between"><h3>Daily Goal</h3><b>${dailyAttempted()}/${state.settings.goal||25}</b></div>${progress(dailyAttempted(),state.settings.goal||25)}${btn('Continue','daily','btn secondary full')}</div><div class="card"><h3>Continue Learning</h3><p class="muted">নিজের লক্ষ্য অনুযায়ী অনুশীলন করুন।</p>${btn('Explore Tests','go','btn secondary full','tests')}</div></div><div class="card install-card row wrap"><span class="symbol">${ico('download')}</span><div class="grow"><h3>Install ExamHeal</h3><p class="muted">Home screen থেকে সহজে অনুশীলন করুন।</p></div>${btn('Install App','install','btn')}</div>${section('Study Articles & Tips','<a href="/guides/">All articles →</a>')}<div class="toolkit"><a class="tool" style="--tone:#315fd1;--pastel:#f0f4fc" href="/guides/daily-routine/">Daily study routine</a><a class="tool" style="--tone:#138c70;--pastel:#f0f7f4" href="/guides/math-speed/">Math speed & accuracy</a><a class="tool" style="--tone:#8055b5;--pastel:#f4f0fa" href="/guides/revision/">Smart revision strategy</a></div>${section('Target Your Exam')}<div class="toolkit">${targetExamList().map((e,i)=>`<button class="tool" style="--tone:${examTones[i%examTones.length][0]};--pastel:${examTones[i%examTones.length][1]}" data-act="go" data-arg="exampractice:${e.id}">${ico('target')}<span>${esc(e.name)}</span>${ico('arrow')}</button>`).join('')}</div><div class="notice">স্বাধীন exam-style practice bank। প্রশ্নের সম্পূর্ণ তথ্যগত audit এখনও শেষ হয়নি। Official PYQ শুধু যাচাইকৃত রেফারেন্স থাকলে চিহ্নিত করা হয়।</div>`}
let examLanguages=state.examLanguages||{};
function examQuestions(qs,id){
  const pattern=P[id], supported=pattern?new Set(pattern.sections.flatMap(x=>x[2])):null;
  if(id==='GD')supported?.add('hindi');
  return qs.filter(q=>{
    if(supported&&!supported.has(q.subject))return false;
    if(!pattern)return q.examTags?.includes(id)||false;
    return pattern?(q.subject==='hindi'&&id==='GD'?Boolean(q.examTags?.includes('GD')):pattern.sections.some(s=>mockPool([q],id,pattern,s).length)):false;
  });
}
async function examPracticeScreen(p,a){
  const [id,sid,tid,sub]=a.split('|'), profile=window.STATE_EXAM_GUIDES?.[id]||null;
  if(!E.some(e=>e.id===id))return empty('পরীক্ষা পাওয়া যায়নি','পরীক্ষার তালিকায় ফিরে যান।');
  const pool=examQuestions(await all(),id), sample=items=>shuffle(items).slice(0,25).map(q=>q.id).join(',');
  const choices=items=>btn('মিশ্র ২৫টি পর্যন্ত প্রশ্ন','examstart','btn',id+'|'+sample(items),!items.length);
  if(p==='exampractice'){
    const subjects=S.filter(s=>pool.some(q=>q.subject===s.id));
    return head(esc(en(id)),'EXAM-WISE PRACTICE','practice')+`<div class="card stack">
      <div class="notice">${pool.length.toLocaleString('en-IN')} উপযোগী প্রশ্ন। Shared practice এবং মিল থাকা syllabus item অন্তর্ভুক্ত; এগুলোকে আসল PYQ বলা হচ্ছে না।</div>
      ${profile?.source?`<p><a href="${safeURL(profile.source)}" target="_blank" rel="noopener noreferrer">Official syllabus / notice ↗</a></p>`:''}
      <div class="field"><label for="exam-language">Reading language</label><select data-exam-lang="${esc(id)}" id="exam-language">${opt(Object.entries(languageNames),examLanguages[id]||state.settings.language)}</select></div>
      <div class="row wrap">${choices(pool)}${btn('Custom QBank','go','btn secondary','custom:'+id)}${btn('Mock Tests','go','btn secondary','mocks:'+id)}</div>
      </div>${section('Subjects in this exam')}${subjects.map(s=>row(s.name,`${pool.filter(q=>q.subject===s.id).length} eligible MCQs`,s.icon,'go','examSubject:'+id+'|'+s.id)).join('')||empty('যাচাইকৃত প্রশ্নের pool নেই','এই পরীক্ষার উপযোগী প্রশ্ন যোগ হলে এখানে দেখা যাবে।')}`;
  }
  const scoped=pool.filter(q=>q.subject===sid&&(!tid||q.topic===tid)&&(!sub||q.subtopic===sub));
  if(!lookup[sid])return empty('বিষয় পাওয়া যায়নি','পরীক্ষার পাতা থেকে আবার বেছে নিন।');
  if(p==='examSubject')return head(lookup[sid].name,esc(en(id)),'exampractice:'+id)+section('Topics')+
    (BP[sid]||[]).map(t=>{const n=scoped.filter(q=>q.topic===t.id).length;return n?row(esc(t.name),n+' eligible MCQs','book','go','examTopic:'+id+'|'+sid+'|'+t.id):'';}).join('');
  if(p==='examTopic'){
    const topic=BP[sid]?.find(t=>t.id===tid);
    if(!topic)return empty('Topic নেই','পরীক্ষার বিষয় থেকে আবার বেছে নিন।');
    return head(esc(topic.name),esc(en(id)),'examSubject:'+id+'|'+sid)+`<div class="card">${choices(scoped)}</div>`+section('Subtopics')+
      topic.subtopics.map(t=>{const n=scoped.filter(q=>q.subtopic===t.id).length;return n?row(esc(t.name),n+' eligible MCQs','book','go','examSubtopic:'+id+'|'+sid+'|'+tid+'|'+t.id):'';}).join('');
  }
  return head(esc(label(sub)),esc(en(id)),'examTopic:'+id+'|'+sid+'|'+tid)+
    (scoped.length?`<div class="card"><p>${scoped.length} eligible MCQs</p>${choices(scoped)}</div>`:empty('উপযোগী প্রশ্ন নেই','এই topic-এ অন্য পরীক্ষা বা syllabus দেখুন।'));
}
// Keep one canonical ID and all original content. Select only an actual available variant.
const languageNames={bn:'বাংলা',hi:'हिन्दी',en:'English'};
const regionNames={all:'All India / Central',wb:'West Bengal',br:'Bihar',up:'Uttar Pradesh',rj:'Rajasthan',mp:'Madhya Pradesh',jh:'Jharkhand',hr:'Haryana',cg:'Chhattisgarh',uk:'Uttarakhand',hp:'Himachal Pradesh',dl:'Delhi',other:'Other state'};
const wbExams=new Set(['WBSSC_C','WBSSC_D','CLERK','FOOD','WBP','KP','WB_TET']);
function examRegion(id){return wbExams.has(id)?'wb':id.startsWith('BSSC_')||id.startsWith('CSBC_')?'br':id.startsWith('UP_')?'up':'all'}
function eligibleExams(region){return E.filter(e=>examRegion(e.id)==='all'||examRegion(e.id)===region)}
function allowedLanguages(q){return q.subject==='bengali'?['bn']:q.subject==='english'?['en']:q.subject==='hindi'?['hi']:q.subject==='wb'?['bn','en']:['gk-bihar','gk-up'].includes(q.topic)?['hi','en']:['bn','hi','en']}
function resolveQuestion(q,requested=state.settings.language||'bn'){
 const allowed=allowedLanguages(q),c=q.content||{};
 const available=allowed.filter(l=>c[l]?.question&&Object.keys(c[l].options||{}).length===4);
 const chosen=available.includes(requested)?requested:available[0];
 if(chosen)return {value:c[chosen],lang:chosen,requested,missing:allowed.includes(requested)&&requested!==chosen,legacy:false};
 // Language subjects in the legacy bank use bn as a storage key for target-language stems,
 // with Bengali explanations. Preserve this accurately labelled original, not a fake translation.
 return {value:c.bn||Object.values(c)[0],lang:allowed[0],requested,missing:true,legacy:true};
}
function examWorded(q,lang){return {...q,reading:resolveQuestion(q,lang||state.settings.language)}}
function questionContent(q){return q.reading?.value||resolveQuestion(q).value}
function questionLanguageNotice(q){const r=q.reading||resolveQuestion(q);return `<p class="tiny" lang="${r.lang}">${esc(languageNames[r.lang])}${r.legacy?' · Original question; complete target-language explanation pending.':r.missing?' · Selected translation unavailable; original shown.':''}</p>`}
function preferencesCard(first=false){const p=state.settings,reg=regionNames[p.region]?p.region:'all',lang=languageNames[p.language]?p.language:'bn';const exams=eligibleExams(reg);return `<div class="card stack" id="preference-card"><h2>${first?'Choose your study preferences':'Study preferences'}</h2><div class="field"><label for="study-language">Language · ভাষা · भाषा</label><select id="study-language">${opt(Object.entries(languageNames),lang)}</select></div><div class="field"><label for="study-region">State / Region · রাজ্য · राज्य</label><select id="study-region">${opt(Object.entries(regionNames),reg)}</select></div><div class="field"><label for="study-exam">Target exam · পরীক্ষা · परीक्षा</label><select id="study-exam">${opt([['all','All eligible exams / Not decided'],...exams.map(e=>[e.id,e.name])],exams.some(e=>e.id===p.targetExam)?p.targetExam:'all')}</select></div><p class="tiny" id="region-coverage">${regionCoverage(reg)}</p><p class="tiny">Existing questions remain available. If a translation is not yet available, the original language is identified. Language subjects retain their own language.</p>${btn(first?'Continue':'Save preferences','savepreferences','btn full')}</div>`}
function regionCoverage(reg){return ['all','wb','br','up'].includes(reg)?'Central exams are available in every region. Bihar/UP state exam pools are practice-only where full mocks are not yet verified.':'State-specific question bank is not yet available for this region. Central exams remain available.'}
function targetExamList(){const p=state.settings;return [...E].sort((a,b)=>Number(b.id===p.targetExam)-Number(a.id===p.targetExam)||Number(eligibleExams(p.region).includes(b))-Number(eligibleExams(p.region).includes(a)));}

function dailyAttempted(){return Object.values(state.records).filter(r=>new Date(r.last).toLocaleDateString('en-CA')===today()).length}

function filters(qs,source='all',status='all',difficulty='all',exam='all'){return qs.filter(q=>match(q,exam)&&(source==='all'||(source==='similar'?q.similarPyqReferences?.length:source==='pyq'?q.type==='pyq'&&q.pyqReferences?.length:source==='practice'?q.type==='original_exam_style':q.type===source))&&(difficulty==='all'||q.difficulty===difficulty)&&(status==='all'||status==='new'&&!rec(q)||status==='wrong'&&rec(q)&&!rec(q).correct||status==='saved'&&state.saved.includes(q.id)||status==='attempted'&&rec(q)))}
function setRows(qs,title,mode='practice'){if(!qs.length)return empty('এখনও প্রশ্ন নেই','নতুন প্রশ্নব্যাংক যুক্ত হলে এখানে দেখা যাবে।');let chunks=[];for(let i=0;i<qs.length;i+=50)chunks.push(qs.slice(i,i+50));return chunks.map((ch,i)=>`<div class="card"><div class="row between"><div><strong>${chunks.length>1?'Set '+String(i+1).padStart(2,'0'):esc(title)}</strong><br><small>${completed(ch)}/${ch.length} completed · ${ch.length} MCQs</small></div>${btn('Practice →','startset','btn subtle',ch.map(q=>q.id).join(','))}</div>${progress(completed(ch),ch.length)}</div>`).join('')}
function refHTML(q){let refs=[...(q.pyqReferences||[]),...(q.similarPyqReferences||[])];if(!refs.length)return '<small>Original practice · যাচাইকৃত PYQ reference নেই।</small>';return refs.map(r=>`<div><b>${esc(en(r.examId))} · ${esc(r.year||r.cycle||'')} ${esc(r.shift||'')}</b> · ${esc(r.locator||'')} · ${r.match==='pattern'?'অনুরূপ পদ্ধতি/বিষয় · স্বাধীন যাচাই বাকি':'প্রকৃত PYQ'} <a target="_blank" rel="noopener noreferrer" href="${safeURL(r.url)}">Source ↗</a></div>`).join('')}
async function render(p,a){if(p==='home')return home();if(p==='dailyview')return dailyView();if(p==='notifications')return notificationView();if(p==='image')return imageView();if(p==='notes')return notesView(a);if(p==='guides')return head('Study Articles & Tips','STUDY GUIDES','home')+`<div class="grid"><a class="card" href="/guides/daily-routine/">সরকারি চাকরির প্রস্তুতির দৈনিক রুটিন</a><a class="card" href="/guides/math-speed/">গণিতে সঠিকতা বজায় রেখে গতি বাড়ানো</a><a class="card" href="/guides/revision/">ভুল প্রশ্ন থেকে কার্যকর Revision</a></div>`;if(p==='practice'){return head('অনুশীলন','PRACTICE')+`<div class="chips">${['subjects','exams','pyq'].map((x,i)=>btn(['বিষয়ভিত্তিক','Exam-wise','Previous Year'][i],'practicetab','chip '+(practiceTab===x?'active':''),x)).join('')}</div>`+(practiceTab==='subjects'?subjectTiles():practiceTab==='exams'?E.map(e=>row(e.name,'পরীক্ষার উপযোগী প্রশ্ন','book','go','exampractice:'+e.id)).join(''):await pyq())}
if(p==='subject'){let qs=await load(a),sub=lookup[a];return head(sub.name,sub.en,'practice')+`<div class="card"><strong>${completed(qs)} / ${qs.length} completed</strong>${progress(completed(qs),qs.length)}${btn('মিশ্র ৫০টি পর্যন্ত অনুশীলন','startset','btn full',shuffle(qs).slice(0,50).map(q=>q.id).join(','))}</div>`+`<p><a href="/subjects/${a}/">Solved MCQ Library →</a></p>`+section('Topics')+(BP[a]||[]).map(t=>{let l=qs.filter(q=>q.topic===t.id);return row(esc(t.name),`${unique(l.map(q=>q.subtopic)).length}/${t.subtopics.length} subtopics · ${l.length} MCQs · ${completed(l)} done`,'book','go','topic:'+a+'|'+t.id)}).join('')}
if(p==='topic'){let [sid,tid]=a.split('|'),qs=(await load(sid)).filter(q=>q.topic===tid),t=BP[sid].find(x=>x.id===tid);if(!t)return empty('Topic নেই','আবার বিষয় বেছে নিন।');return head(esc(t.name),lookup[sid].name,'subject:'+sid)+`<p><a href="/subjects/${sid}/${tid}/">সমস্ত প্রশ্ন ও ব্যাখ্যা পড়ুন →</a></p>`+section('Subtopics')+t.subtopics.map(sub=>{let l=qs.filter(q=>q.subtopic===sub.id);return row(esc(sub.name),`${l.length} MCQs · ${completed(l)} done · ${unique(l.map(q=>q.microtopicId)).length} micro-topics${l.length?'':' · প্রশ্ন এখনও যোগ হয়নি'}`,'book','go','subtopic:'+sid+'|'+tid+'|'+sub.id)}).join('')}
if(p==='subtopic'){let [sid,tid,sub]=a.split('|'),qs=(await load(sid)).filter(q=>q.subtopic===sub);return head(esc(label(sub)),esc(label(tid)),'topic:'+sid+'|'+tid)+(!qs.length?empty('এই অধ্যায়ের প্রশ্ন এখনও যোগ হয়নি','পরবর্তী প্রশ্নব্যাংক আপডেটে যুক্ত হবে।'):section('Micro-topics')+unique(qs.map(q=>q.microtopicId)).map(mid=>{let l=qs.filter(q=>q.microtopicId===mid);return `<h3 style="margin-top:15px">${esc(l[0].microtopic)}</h3>${setRows(l,l[0].microtopic)}`}).join(''))}
if(['exampractice','examSubject','examTopic','examSubtopic'].includes(p))return await examPracticeScreen(p,a);
if(p==='pyq')return head('বিগত বছরের প্রশ্ন','PREVIOUS YEAR','practice')+await pyq();
if(p==='tests')return await mockScreen('');
if(p==='mockinfo')return await mockInstructions(a);if(p==='custom')return await customScreen();if(p==='mocks')return await mockScreen(a);if(p==='history')return head('Test History','YOUR TESTS','tests')+historyList();if(p==='revision')return head('রিভিশন','REVISION HUB')+await revisionScreen();if(p==='pool')return await poolScreen(a);if(p==='tricks'){let [sid,pg]=a.split('|'),idx=Math.max(0,Number(pg)||0),qs=(sid&&keys.includes(sid)?await load(sid):await all()).filter(q=>questionContent(q).shortcut||questionContent(q).mnemonic),max=Math.max(0,Math.ceil(qs.length/40)-1);idx=Math.min(idx,max);return head('মনে রাখার কৌশল','MEMORY TRICKS','revision')+`<div class="chips">${btn('সব','go','chip '+(!sid?'active':''),'tricks:|0')}${S.map(x=>btn(x.name,'go','chip '+(sid===x.id?'active':''),'tricks:'+x.id+'|0')).join('')}</div><p class="muted">${qs.length} recall cues · Page ${idx+1}/${max+1}</p>`+qs.slice(idx*40,idx*40+40).map(q=>`<div class="card"><small>${lookup[q.subject].name}</small><h3>${esc(questionContent(q).shortcut||questionContent(q).mnemonic)}</h3>${btn('প্রশ্ন অনুশীলন','startset','textbtn',q.id)}</div>`).join('')+`<div class="row">${btn('← Previous','go','btn secondary','tricks:'+sid+'|'+(idx-1),idx===0)}${btn('Next →','go','btn','tricks:'+sid+'|'+(idx+1),idx>=max)}</div>`;}if(p==='progress'){await all();return progressScreen();}if(p==='settings')return settingsScreen();if(p==='search')return head('প্রশ্ন খুঁজুন','SEARCH','home')+`<div class="field"><label for="searchbox">শব্দ, বিষয় বা Question ID</label><input id="searchbox" placeholder="যেমন: শতকরা, সংবিধান…" autocomplete="off"></div><div id="searchresults">${empty('খুঁজতে শুরু করুন','প্রশ্ন ও বিষয়ের নাম লিখুন।')}</div>`;if(p==='session'){await Promise.all(unique((state.active?.ids||[]).map(id=>subjectFor(id)).filter(Boolean)).map(load));return sessionScreen()}if(p==='result'){let h=state.history.find(x=>x.id===a);if(h)await idsToQs(h.ids);return resultScreen(a);}if(p==='review'){await all();return reviewScreen()}return home()}
async function pyq(){let qs=await all(),exact=qs.filter(q=>q.type==='pyq'&&q.pyqReferences.length),sim=qs.filter(q=>q.similarPyqReferences.length);return `<div class="notice">${exact.length}টি আসল PYQ; ${sim.length}টি পূর্ববর্তী প্রশ্নের ধরনের অনুশীলনী (পুরনো রেফারেন্স, স্বাধীনভাবে পুনরায় যাচাই করা হয়নি)। এগুলি আসল PYQ নয়।</div>${section('প্রকৃত PYQ')}${exact.length?setRows(exact,'PYQ'):empty('আসল PYQ এখনও যুক্ত হয়নি','অনুমতি ও উৎস যাচাইয়ের পরে যোগ করা হবে।')}${section('একই ধরনের PYQ Pattern')}${sim.length?setRows(sim,'PYQ Pattern Practice'):''}<div class="card"><h3>পরীক্ষা অনুযায়ী PYQ</h3>${E.map(e=>{let n=qs.filter(q=>q.pyqReferences.some(r=>r.examId===e.id)).length;return `<div class="row between" style="padding:6px 0"><small>${esc(e.name)}</small><small>${n} PYQ</small></div>`}).join('')}</div>`}
function opt(arr,v){return arr.map(([x,l])=>`<option value="${esc(x)}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}
function field(label,id,options,value){return `<div class="field"><label for="${id}">${label}</label><select id="${id}" data-cfg="${id}">${opt(options,value)}</select></div>`}
let cachedAll=[];
const customCard=(title,style,icon,body)=>`<section class="card custom-card custom-${style}"><h2>${ico(icon)} ${title}</h2>${body}</section>`;
async function customScreen(){
  cachedAll=await all();
  return head('Custom QBank','CREATE YOUR OWN','home')+`<div class="custom-layout">
    <section class="card custom-subjects custom-card custom-subject-list"><h2>${ico('grid')} Subjects & topics</h2>
      <button type="button" id="custom-all-subjects" class="custom-subject-toggle btn secondary" data-act="customall" aria-expanded="${customAllOpen}" aria-controls="distarea-extra">${customAllOpen?'Fewer subjects':'All Subjects'} · ${S.length} বিষয় ${ico('arrow')}</button>
      <div id="distarea"></div>
    </section><div class="custom-config">
    ${customCard('Test & selection mode','mode','sliders',`<div class="chips">${btn('Manual division','custommode','chip '+(custom.mode==='manual'?'active':''),'manual')}${btn('Random','custommode','chip '+(custom.mode==='random'?'active':''),'random')}</div>
      ${field('Test mode','testMode',[['exam','Exam mode — পরে উত্তর'],['practice','Practice mode — সঙ্গে সঙ্গে উত্তর']],custom.testMode)}`)}
    ${customCard('Question filters','filters','search',`${field('Exam filter','exam',[['all','সব পরীক্ষা'],...E.map(e=>[e.id,e.name])],custom.exam)}
      ${field('প্রশ্নের উৎস','source',[['all','সব প্রশ্ন'],['pyq','প্রকৃত PYQ'],['similar','PYQ Pattern'],['practice','Original practice']],custom.source)}
      ${field('অনুশীলনের অবস্থা','status',[['all','সব'],['new','Unattempted'],['wrong','ভুল প্রশ্ন'],['saved','Saved']],custom.status)}
      ${field('Difficulty','difficulty',[['all','সব'],['easy','Easy'],['moderate','Moderate'],['difficult','Difficult']],custom.difficulty)}`)}
    ${customCard('Time & scoring','time','timer',`<div class="grid">${field('সময় (মিনিট)','time',[[0,'Unlimited'],[5,'5'],[10,'10'],[15,'15'],[30,'30'],[45,'45'],[60,'60'],[90,'90'],[120,'120']],custom.time)}
      ${field('সঠিক উত্তরে মার্কস','positive',[[1,'+1'],[2,'+2'],[3,'+3']],custom.positive)}
      ${field('ভুল উত্তরে কাটবে','negative',[[0,'No negative'],[.25,'−¼'],[1/3,'−⅓'],[.5,'−½'],[1,'−1']],custom.negative)}</div>`)}
    ${customCard('Ready to begin','summary','bolt',`<label class="check"><input type="checkbox" id="shuffle" ${custom.shuffle?'checked':''}> প্রশ্ন ও অপশন Shuffle</label>
      <div id="customsummary" aria-live="polite"></div>${btn('Start Custom Test','customstart','btn full')}`)}
    </div></div>`;
}
function customPool(){return filters(custom.exam==='all'?cachedAll:examQuestions(cachedAll,custom.exam),custom.source,custom.status,custom.difficulty)}
function avail(s){return customPool().filter(q=>q.subject===s&&(!custom.topics[s]?.length||custom.topics[s].includes(q.topic+'|'+q.subtopic)))}
function updateCustom(rebuild=true){
  if(page!=='custom'||!$('#distarea'))return;
  const poolBy=Map.groupBy?Map.groupBy(customPool(),q=>q.subject):customPool().reduce((m,q)=>{if(!m.has(q.subject))m.set(q.subject,[]);m.get(q.subject).push(q);return m;},new Map());
  const visibleBy=new Map(S.map(s=>[s.id,(poolBy.get(s.id)||[]).filter(q=>!custom.topics[s.id]?.length||custom.topics[s.id].includes(q.topic+'|'+q.subtopic))]));
  const el=$('#distarea');
  if(rebuild){
    const y=scrollY, focus=document.activeElement;
    const retained=focus?.dataset?.topic?[focus.dataset.topic,focus.value]:null;
    const primary=['math','reason','science','gk'];const listed=[...S].sort((a,b)=>(primary.includes(a.id)?primary.indexOf(a.id):99)-(primary.includes(b.id)?primary.indexOf(b.id):99));
    const parts=listed.map(s=>{
      const a=visibleBy.get(s.id),sub=unique((poolBy.get(s.id)||[]).map(q=>q.topic+'|'+q.subtopic)),selected=custom.counts[s.id]||0;
      return `<div class="subject-choice"><div class="dist"><div><strong>${s.name}</strong><small>${a.length} available</small></div>
      ${custom.mode==='manual'?`<input aria-label="${esc(s.name)} question count" data-count="${s.id}" type="number" min="0" max="${a.length}" value="${selected}">`:
      `<label class="check"><input type="checkbox" data-random="${s.id}" ${selected?'checked':''}> Select</label>`}</div>
      <details data-topic-panel="${s.id}" ${(customTopicOpen[s.id]??Boolean(custom.topics[s.id]?.length))?'open':''}><summary class="tiny">টপিক / সাবটপিক ${custom.topics[s.id]?.length?'('+custom.topics[s.id].length+')':''}</summary>
      ${sub.map(t=>`<label class="check tiny"><input type="checkbox" data-topic="${s.id}" value="${esc(t)}" ${custom.topics[s.id]?.includes(t)?'checked':''}>${esc(t.split('|').map(label).join(' › '))}</label>`).join('')||'<small>কোনো প্রশ্ন নেই</small>'}</details></div>`;
    });
    el.innerHTML=`<small>কোনো topic না বাছলে বিষয়ের সব প্রশ্ন ধরা হবে।</small>${parts.slice(0,4).join('')}
    <div id="distarea-extra" class="custom-extra ${customAllOpen?'is-open':''}">${parts.slice(4).join('')}</div>
    ${custom.mode==='random'? `<div class="field"><label for="randomtotal">মোট প্রশ্ন</label><input id="randomtotal" type="number" min="1" max="${total}" value="${custom.total}"></div>`:''}`;
    if(retained)el.querySelectorAll('[data-topic]').forEach(x=>{if(x.dataset.topic===retained[0]&&x.value===retained[1])x.focus({preventScroll:true});});
    window.scrollTo(0,y);
  }
  const selected=S.filter(s=>custom.counts[s.id]>0),max=selected.reduce((a,s)=>a+visibleBy.get(s.id).length,0);
  const n=custom.mode==='manual'?selected.reduce((t,s)=>t+custom.counts[s.id],0):Number(custom.total);
  const invalid=custom.mode==='manual'?selected.some(s=>custom.counts[s.id]>visibleBy.get(s.id).length):n>max;
  const button=$('[data-act="customstart"]'); button.disabled=!n||invalid||!max;
  $('#customsummary').innerHTML=`<div class="notice"><strong>${n} প্রশ্ন</strong> নির্বাচিত · ${max} available।
    ${invalid?' নির্বাচিত বিষয়ে পর্যাপ্ত প্রশ্ন নেই; সংখ্যা বা filter পরিবর্তন করুন।':!selected.length?' অন্তত একটি বিষয় বেছে নিন।':''}</div>`;
}
function toggleCustomAll(){
  customAllOpen=!customAllOpen;
  const b=$('#custom-all-subjects');
  b.setAttribute('aria-expanded',String(customAllOpen)); b.innerHTML=`${customAllOpen?'Fewer subjects':'All Subjects'} · ${S.length} বিষয় ${ico('arrow')}`;
  $('#distarea-extra').classList.toggle('is-open',customAllOpen);snapshot();
}

function mockPool(qs,exam,p,section){
  const cfg=section[3]||{};
  return qs.filter(q=>(!['gk-bihar','gk-up'].includes(q.topic)||q.examTags?.includes(exam))&&section[2].includes(q.subject)&&(!cfg.topics||cfg.topics.includes(q.topic))&&(!cfg.excludeTopics||!cfg.excludeTopics.includes(q.topic))&&
    (!cfg.subtopics||cfg.subtopics.includes(q.subtopic))&&(!cfg.excludeSubtopics||!cfg.excludeSubtopics.includes(q.subtopic))&&
    (!cfg.difficulty||cfg.difficulty.includes(q.difficulty))&&
    (match(q,exam)||cfg.allowSyllabusPool||(exam==='WBP'&&q.subject==='english')||(exam==='ALP'&&q.subject==='reason')||
    (exam==='ALP'&&['history','geo','polity','economy','current','gk'].includes(q.subject))));
}
function stableMix(a,seed){let r=2166136261;for(const c of seed)r=Math.imul(r^c.charCodeAt(0),16777619)>>>0;let out=[...a];for(let i=out.length-1;i>0;i--){r=(Math.imul(r,1664525)+1013904223)>>>0;const j=r%(i+1);[out[i],out[j]]=[out[j],out[i]]}return out}
function mockPattern(exam){let [id,lang]=exam.split('|'),p=window.PATTERN_BY_VARIANT?.[exam]||P[id];if(!p)return null;if(id==='GD'&&lang==='hi')return {...p,sections:p.sections.map(x=>x[2].includes('english')?['Hindi',x[1],['hindi']]:x)};return p}
function mockSet(qs,exam,index){let [id]=exam.split('|'),p=mockPattern(exam);if(!p)return null;let out=[],used=new Set();for(let section of p.sections){let pool=stableMix(mockPool(qs,id,p,section),id+'|'+section[0]);if(pool.length<section[1])return null;let start=(index-1+(p.formOffset||0))*section[1]%pool.length;let batch=[...pool.slice(start),...pool.slice(0,start)].filter(q=>!used.has(q.id)).slice(0,section[1]);if(batch.length<section[1])return null;for(let q of batch){used.add(q.id);out.push(q)}}return out}
const mockVariants=id=>window.MOCK_PATTERN_VARIANTS?.[id]||(id==='GD'?[['English',id],['Hindi',id+'|hi']]:[['',id]]);
const mockCache=new Map();
function actualMockSets(qs,id){
  if(!mockCache.has(id)){
    const count=Math.min(40,Math.max(1,mockPattern(id)?.setCount||5));
    const uniqueSets=new Set();mockCache.set(id,Array.from({length:count},(_,i)=>({index:i+1,list:mockSet(qs,id,i+1)})).filter(s=>{if(!s.list)return false;const key=s.list.map(q=>q.id).sort().join('|');if(uniqueSets.has(key))return false;uniqueSets.add(key);return true;}));
  }
  return mockCache.get(id);
}
function mockCardPanel(e,qs){
  const variants=mockVariants(e.id).map(([label,id])=>[label,id,actualMockSets(qs,id)]);
  const ready=variants.some(([,,sets])=>sets.length), hold=window.PATTERN_HOLDS?.[e.id];
  return ready?variants.map(([label,id,sets])=>
    (label?`<h3 class="mock-variant">${label}</h3>`:'')+
    (sets.length?`<div class="mock-set-buttons">${sets.map(({index})=>btn('Mock '+index,'go','btn secondary','mockinfo:'+id+'|'+index)).join('')}</div>`:'<p class="tiny">এই format-এর পূর্ণ mock এখনও প্রস্তুত নয়।</p>')).join('')+(hold?.reason?'<p class="tiny">'+esc(hold.reason)+'</p>':''):
    ('<p class="muted">'+esc(hold?.reason||'পূর্ণ mock এখনো প্রস্তুত নয়। উপযোগী প্রশ্ন আলাদাভাবে অনুশীলন করা যাবে।')+'</p>'+(hold?.source?'<p><a href="'+safeURL(hold.source)+'" target="_blank" rel="noopener noreferrer">Official notice ↗</a></p>':''))+btn('Exam-wise practice','go','btn secondary full','exampractice:'+e.id);
}
function syncMockCards(id){
  openMockExam=openMockExam===id?'':id;
  for(const el of document.querySelectorAll('[data-act="mocktoggle"]')){
    const shown=el.dataset.arg===openMockExam;
    el.setAttribute('aria-expanded',String(shown));document.getElementById(el.getAttribute('aria-controls')).hidden=!shown;
  }
  snapshot();
}
async function mockScreen(a){
  const qs=await all();
  if(a){
    const id=a.split('|')[0];
    return head(esc(en(id)),'MOCK TESTS','tests')+`<div class="card exam-detail">${mockCardPanel({id},qs)}</div>`;
  }
  return head('Mock Tests','EXAM-WISE MOCK TESTS','home')+`<div class="mock-grid exam-grid">${E.map((e,i)=>{
    const p=mockPattern(mockVariants(e.id)[0][1]), hold=window.PATTERN_HOLDS?.[e.id], ready=mockVariants(e.id).reduce((n,[,id])=>n+actualMockSets(qs,id).length,0),
          panel='exam-mock-panel-'+e.id,expanded=openMockExam===e.id;
    return `<section class="card exam-card" style="--tone:${examTones[i%examTones.length][0]};--pastel:${examTones[i%examTones.length][1]}">
      <h2 class="exam-card-label"><button type="button" class="exam-expand" data-act="mocktoggle" data-arg="${esc(e.id)}" aria-expanded="${expanded}" aria-controls="${esc(panel)}" id="${esc(panel)}-label">
      <span class="exam-mark">${e.icon?esc(e.icon):ico('target')}</span><span class="exam-title"><strong>${esc(e.name)}</strong><small>${ready} playable ${ready===1?'mock':'mocks'}${!ready?' · Practice available':''}</small></span>
      <span class="exam-chevron">${ico('arrow')}</span></button></h2>
      <div class="exam-body" id="${esc(panel)}" role="region" aria-labelledby="${esc(panel)}-label" ${expanded?'':'hidden'}>
      <p class="tiny">${p?esc(p.cycle):(hold?esc(hold.cycle)+' · Full mock not available':'Official pattern verification pending')}${p?.indicative?' · Section allocation is indicative.':''}</p>
      ${mockCardPanel(e,qs)}</div></section>`;
  }).join('')}</div>`;
}
async function mockInstructions(arg){
  const bits=arg.split('|'),index=Number(bits.pop()),exam=bits.join('|'),id=bits[0];
  const p=mockPattern(exam),qs=await all(),set=actualMockSets(qs,exam).find(s=>s.index===index);
  if(!p||!set)return head(esc(en(id)),'MOCK UNAVAILABLE','tests')+empty('এই mock প্রস্তুত নেই','উপলব্ধ mock-এর জন্য তালিকায় ফিরে যান।');
  const resume=state.active?.mockExam===exam&&state.active?.mockIndex===index;
  return head(esc(en(id))+' · Mock '+index,'MOCK INSTRUCTIONS','tests')+`<div class="card mock-instructions">
    <span class="pill">${esc(p.cycle)}</span><h2>${set.list.length} MCQs · ${p.time} মিনিট</h2>
    ${id==='GD'?'<p>Language section: '+(bits[1]==='hi'?'Hindi':'English')+'</p>':''}
    ${p.stages?'<p>প্রতিটি অংশ নির্দিষ্ট সময়ে বন্ধ হবে। আগের অংশে ফেরা বা পরের অংশ আগেই খোলা যাবে না।</p><dl class="mock-sections">'+p.stages.map(x=>`<div><dt>${esc(x.label)} · ${x.minutes} মিনিট</dt><dd>+${x.positive??p.positive} / −${x.negative??p.negative}</dd></div>`).join('')+'</dl>':''}
    ${p.scoring==='separate'?'<p>দুই সেশনের raw score আলাদা। SSC-এর merit-এর জন্য Session II গণ্য হয়, Session I-এ যোগ্যতা অর্জন সাপেক্ষে। এই mock official cutoff বা normalized merit দেখায় না।</p>':!p.stages?`<p>সঠিক +${p.positive} · ভুল −${p.negative===1/3?'⅓':p.negative} · উত্তর না দিলে ০</p>`:''}
    ${p.stages?'<p class="tiny">বাংলা-প্রধান ExamHeal অনুশীলন; প্রয়োজনে বাংলা শব্দার্থও রয়েছে। এই ভাষার উপস্থাপনাকে সরকারি পরীক্ষার মাধ্যম হিসেবে ধরে নেবেন না।</p>':''}
    ${p.indicative?'<p class="tiny">Section distribution is indicative or an ExamHeal practice allocation, not a fixed official section count.</p>':''}
    <dl class="mock-sections">${p.sections.map(x=>`<div><dt>${esc(x[0])}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>
    <p><a href="${safeURL(p.source)}" target="_blank" rel="noopener noreferrer">Official notification ↗</a></p>
    <p>Start করলে timer শুরু হবে। উত্তর জমা দেওয়ার পরে ফলাফল ও ব্যাখ্যা দেখা যাবে।</p>
    ${btn(resume?'Resume Mock':'Start Mock',resume?'resume':'mockstart','btn full',arg)}
  </div>`;
}

function revisionScreen(){let s=stats();return `<div class="grid">${tile('Saved Questions',state.saved.length+' questions','bookmark','go','pool:saved','blue')}${tile('ভুল প্রশ্ন',s.wrong+' questions','close','go','pool:wrong','rose')}${tile('Unattempted',Math.max(0,total-s.n)+' questions','book','go','pool:new','gold')}${tile('Repeated PYQs','যাচাইকৃত পুনরাবৃত্তি','refresh','go','pool:repeated','purple')}${tile('Weak Topics','ভুল বেশি হচ্ছে','chart','go','pool:weak')}${tile('Memory Tricks','Shortcut ও মনে রাখার কৌশল','flame','go','tricks')}</div>${section('Recent activity')}${historyList(3)}`}
async function poolScreen(a){let qs=await all(),labels={saved:'Saved Questions',wrong:'ভুল প্রশ্ন',new:'Unattempted Questions',repeated:'Repeated PYQs',weak:'Weak Topics'},pool=a==='repeated'?qs.filter(q=>q.repeatsCount>=2):a==='weak'?qs.filter(q=>rec(q)&&!rec(q).correct):filters(qs,'all',a);return head(labels[a]||'Revision','REVISION','revision')+`<div class="card"><strong>${pool.length} questions</strong><p class="muted">${a==='weak'?'বর্তমানে ভুল হওয়া প্রশ্নের টপিক অনুযায়ী সাজানো।':'একসঙ্গে সর্বোচ্চ ৫০টি প্রশ্ন অনুশীলন করুন।'}</p>${btn('Start Practice','startset','btn full',pool.slice(0,50).map(q=>q.id).join(','),!pool.length)}</div>`+(pool.length?S.filter(s=>pool.some(q=>q.subject===s.id)).map(s=>`<h3>${s.name}</h3>${setRows(pool.filter(q=>q.subject===s.id),s.name)}`).join(''):empty('এখনও প্রশ্ন নেই','অনুশীলন করলে এখানে প্রশ্ন জমা হবে।'))}
function progressScreen(){let st=stats(),timed=Object.values(state.records).filter(r=>Number.isFinite(r.seconds)&&r.seconds>0),avg=timed.length?Math.round(timed.reduce((n,r)=>n+r.seconds,0)/timed.length):0;return head('My Insights','YOUR PROGRESS')+`<div class="statgrid insight-metrics">${[[st.n,'Questions Solved','check'],[st.accuracy+'%','Accuracy','target'],[avg?avg+' sec':'—','Average Speed','clock'],[dailyAttempted()+'/'+(state.settings.goal||25),'Daily Goal','bolt']].map(([v,l,i])=>`<div class="stat">${ico(i)}<b>${v}</b><small>${l}</small></div>`).join('')}</div>${section('Subject-wise Mastery')}<div class="mastery-grid">${ordered.map(id=>{let s=lookup[id],rs=Object.entries(state.records).filter(([qid])=>subjectFor(qid)===id).map(([,r])=>r),c=rs.filter(r=>r.correct).length;return `<div class="card mastery" style="--tone:${subjectStyle[id][1]}"><div class="row between"><strong>${ico(subjectStyle[id][0])} ${esc(s.name)}</strong><small>${rs.length}/${s.count}</small></div><div class="grid"><div><small>Completion · ${(rs.length/s.count*100).toFixed(1)}%</small>${progress(rs.length,s.count)}</div><div><small>Accuracy · ${rs.length?Math.round(c/rs.length*100)+'%':'—'}</small>${progress(c,rs.length)}</div></div></div>`}).join('')}</div>${section('Last 7 Days · Study Consistency')}<div class="card consistency">${Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);let date=d.toLocaleDateString('en-CA'),active=state.days.includes(date);return `<div><i class="${active?'done':''}"></i><small>${d.toLocaleDateString('en',{weekday:'short'})}</small></div>`}).join('')}</div>${section('Average Answer Speed')}<div class="card"><b>${avg?avg+' seconds':'No timed practice yet'}</b><p class="muted">Based on ${timed.length} most recent timed practice answers; exam timing excluded.</p></div>${section('Weak topics')}${weakTopics()}${section('Test history')}${historyList(3)}`}

function weakTopics(){let groups={};for(let [id,r] of Object.entries(state.records)){let q=byId[id];if(!q)continue;let key=q.subject+'|'+q.topic;let g=groups[key]||={name:lookup[q.subject].name+' · '+label(q.topic),n:0,c:0,ids:[]};g.n++;g.c+=Number(r.correct);if(!r.correct)g.ids.push(id)}let a=Object.values(groups).filter(g=>g.ids.length).sort((a,b)=>a.c/a.n-b.c/b.n).slice(0,5);return a.length?a.map(g=>row(esc(g.name),Math.round(g.c/g.n*100)+'% accuracy · '+g.ids.length+' ভুল','chart','startset',g.ids.slice(0,50).join(','))).join(''):empty('এখনও weak topic নেই','ভুল উত্তর দিলে টপিক এখানে দেখা যাবে।')}
function settingsScreen(){return head('My Profile & Settings','PERSONAL WORKSPACE','home')+`<div class="profile-layout">${preferencesCard()}<div class="card"><div class="row"><span class="avatar-big">${esc(state.profile.avatar)}</span><div><h2>${esc(state.profile.name||'Aspirant')}</h2><small>Guest · local progress</small></div></div><div class="field"><label for="displayname">Display name</label><input id="displayname" maxlength="40" value="${esc(state.profile.name)}" placeholder="Your name"></div><h3>Profile emoji</h3><div class="chips avatar-picker">${['🎯','📚','🎓','⭐','🧠','🚀','🦉','🌱','💪','🏆'].map(x=>btn(x,'avatar','chip '+(state.profile.avatar===x?'active':''),x)).join('')}</div>${btn('Save Profile','saveprofile','btn full')}<div class="statgrid profile-summary" style="margin-top:14px"><div class="stat"><b>${stats().n}</b><small>Questions solved</small></div><div class="stat"><b>${stats().accuracy}%</b><small>Accuracy</small></div><div class="stat"><b>${streak()}</b><small>Day streak</small></div></div><div class="row wrap" style="margin-top:10px">${btn('My Insights','go','btn secondary','progress')}${btn('Test History','go','btn secondary','history')}</div></div><div class="card"><div class="field"><label for="dailygoal">Daily personal goal</label><select id="dailygoal">${opt([[10,'10'],[25,'25'],[50,'50'],[100,'100']],state.settings.goal||25)}</select></div><label class="check"><input type="checkbox" id="dark" ${state.settings.dark?'checked':''}> Dark mode</label><div class="field"><label for="scale">বাংলা লেখার আকার</label><select id="scale">${opt([[1,'Normal'],[1.12,'Large'],[1.25,'Extra large']],state.settings.scale)}</select></div><label class="check"><input type="checkbox" id="prefshuffle" ${state.settings.shuffle?'checked':''}> Practice-এ options shuffle</label></div><div class="card stack">${btn('Install App','install','btn full')}${btn('Offline question bank download','offline','btn secondary full')}<small>HTTPS বা localhost-এ offline/PWA চলে। একবার ডাউনলোড করলে ইন্টারনেট ছাড়াও অনুশীলন করা যাবে।</small></div><div class="card stack"><h3>Progress backup</h3>${btn('Export progress','export','btn secondary full')}${btn('Import progress','import','btn secondary full')}<input type="file" id="importfile" accept="application/json" hidden>${btn('Reset all progress','reset','btn danger full')}</div><div class="notice">ExamHeal · Question Bank · Multilingual preview · ডেটা এই ডিভাইসেই সংরক্ষিত হয়। কোনো AI chat, server login বা cloud sync নেই।</div></div>`}
function dailyView(){let d=state.daily[today()];return head('Daily Dose','DAILY PRACTICE','home')+`<div class="card"><div class="row between"><h2>আজকের ২৫টি MCQ</h2><span class="pill">${streak()} day streak</span></div>${progress(d?.done||0,25)}<p>${d?.done||0}/25 completed</p>${btn(d?.finished?'View result':'Start / Continue','daily','btn full')}</div><div class="card"><h3>Personal Daily Goal</h3>${progress(dailyAttempted(),state.settings.goal||25)}<p>${dailyAttempted()} / ${state.settings.goal||25}</p></div>`}
function notifyLocal(id,title,text){if(state.notifications.some(x=>x.id===id))return;state.notifications.unshift({id,title,text,date:today(),read:false});state.notifications=state.notifications.slice(0,50);persist()}
function notificationView(){const n=state.notifications||[];return head('Notifications','YOUR INBOX','home')+`<div class="row between"><small>${n.filter(x=>!x.read).length} unread</small>${btn('Mark all as read','readall','textbtn')}</div>${n.length?n.map(x=>`<div class="card" style="border-left:3px solid ${x.read?'var(--line)':'var(--accent)'}"><div class="row between"><h3>${ico('bell')} ${esc(x.title)}</h3>${x.read?'':btn('Mark read','readnote','textbtn',x.id)}</div><p>${esc(x.text)}</p><small>${esc(x.date||'')}</small></div>`).join(''):empty('No notifications','Local study updates will appear here.')}${btn('Open Daily Dose','go','btn secondary','dailyview')}<p class="muted">Local inbox only. Scheduled push notifications are not configured.</p>`}
async function imageView(){const qs=(await load('reason')).filter(q=>q.figureSvg||q.optionFigures||q.figure||q.image||q.content?.bn?.figure||q.content?.bn?.image||JSON.stringify(q.content?.bn).includes('<svg'));return head('Image MCQs','VISUAL REASONING','home')+`<div class="card"><h3>${qs.length} diagram-based questions</h3><p class="muted">Original visual reasoning diagrams from the question bank.</p>${btn('Start Visual Practice','startset','btn full',shuffle(qs).slice(0,50).map(q=>q.id).join(','),!qs.length)}</div>`+setRows(qs,'Visual Reasoning')}
async function notesView(a){if(a&&keys.includes(a)){const qs=(await load(a)).filter(q=>questionContent(q).mnemonic||questionContent(q).shortcut);return head(lookup[a].name+' · Study Notes','ACTIVE RECALL','notes')+`<p class="muted">প্রশ্নব্যাংকের ব্যাখ্যা ও recall cue থেকে নেওয়া।</p>`+qs.slice(0,60).map(q=>`<div class="card">${questionLanguageNotice(q)}<h3>${esc(questionContent(q).question)}</h3><p>${esc(questionContent(q).mnemonic||questionContent(q).shortcut)}</p>${btn('Practice','startset','textbtn',q.id)}</div>`).join('')}return head('Study Notes','SUBJECT-WISE RECALL','home')+ordered.map(id=>row(lookup[id].name,'Recall cues and study notes',subjectStyle[id][0],'go','notes:'+id)).join('')}
function historyList(limit=50){return state.history.length?state.history.slice(0,limit).map(h=>row(esc(h.title),`${new Date(h.ended).toLocaleDateString()} · ${h.correct}/${h.ids.length} correct · ${Math.round(h.score*100)/100} marks`,'clock','go','result:'+h.id)).join(''):empty('কোনো ফলাফল নেই','একটি practice বা test সম্পন্ন করুন।')}
// Snapshot timing/scoring against the original question order so resume and history stay stable.
function makeMockStages(p,questionCount){
  if(!p?.stages)return null;
  let section=0,from=0,minutes=0;
  const stages=p.stages.map(x=>{
    const size=p.sections.slice(section,section+x.sections).reduce((n,s)=>n+s[1],0);
    section+=x.sections;minutes+=x.minutes;
    const stage={label:x.label,from,to:from+size,ends:minutes*60000,positive:x.positive??p.positive,negative:x.negative??p.negative};
    from+=size;return stage;
  });
  if(section!==p.sections.length||from!==questionCount||minutes!==p.time||stages.some(x=>x.from>=x.to))throw Error('অবৈধ sectional mock configuration');
  return stages;
}
const examStage=s=>s?.stages?.[s.stageIndex];
function examBounds(s){const st=examStage(s);return st?[st.from,st.to]:[0,s.ids.length];}
function examBreakdown(s,getQ=id=>byId[id]){
  const groups=s.stages||[{from:0,to:s.ids.length,positive:s.positive,negative:s.negative}];
  return groups.map(st=>{
    let correct=0,wrong=0;
    for(const id of s.ids.slice(st.from,st.to)){if(s.answers[id])s.answers[id]===getQ(id).correctOption?correct++:wrong++;}
    const total=st.to-st.from;
    return {...st,correct,wrong,skipped:total-correct-wrong,score:correct*st.positive-wrong*st.negative,max:total*st.positive};
  });
}
function start(qs,mode='practice',title='Practice',time=0,positive=1,negative=0,randomize=state.settings.shuffle,daily=false,mockExam=null,mockIndex=null,language=state.settings.language||'bn'){if(!qs.length){toast('এই filter-এ কোনো প্রশ্ন নেই।');return}const origin=[page,arg];const run=()=>{let list=randomize&&!mockExam?shuffle(qs):qs;let orders={};for(let q of list)orders[q.id]=randomize&&!q.optionFigures?shuffle(Object.keys(questionContent(q).options)):Object.keys(questionContent(q).options);const startAt=Date.now(),pattern=mockExam?mockPattern(mockExam):null,stages=makeMockStages(pattern,list.length);state.active={id:startAt.toString(36),title,mode,ids:list.map(q=>q.id),orders,answers:{},marks:[],index:0,start:startAt,deadline:time?startAt+time*60000:null,duration:time,stages,stageIndex:0,scoring:pattern?.scoring||'total',positive,negative,daily,mockExam,mockIndex,language,origin,date:today()};persist();go('session')};if(state.active)ask('অসম্পূর্ণ অনুশীলন আছে','নতুন session শুরু করলে আগের অসম্পূর্ণ session মুছে যাবে। ইতিমধ্যে সংরক্ষিত practice progress থাকবে।','নতুন শুরু',run);else run()}
const questionFigure=q=>q.figureSvg?`<div class="question-figure">${q.figureSvg}</div>`:'';
const optionBody=(q,k)=>`<span class="grow">${q.optionFigures?.[k]?`<span class="option-figure">${q.optionFigures[k]}</span>`:''}<span>${esc(questionContent(q).options[k])}</span></span>`;
function sessionScreen(){let s=state.active;if(!s)return empty('কোনো session নেই','Practice থেকে শুরু করুন।')+btn('Home','go','btn full','home');let q=byId[s.ids[s.index]];if(!q)return empty('প্রশ্ন নেই','ডেটা ফাইল পরীক্ষা করুন।');q=examWorded(q,s.language);let c=questionContent(q),sel=s.answers[q.id],practice=s.mode==='practice',answered=Object.keys(s.answers).length,checked=practice&&!!sel,st=examStage(s),[from,to]=examBounds(s);return `<div class="qhead">${iconbtn('back','leave','ফিরে যান')}<div class="grow"><b>${esc(s.title)}</b><br><small>${st?esc(st.label)+' · '+(s.index-from+1)+'/'+(to-from): (s.index+1)+'/'+s.ids.length} · ${answered} answered</small></div>${s.deadline?'<span class="timer" id="timer">--:--</span>':''}${iconbtn('grid','palette','Question navigator')}${iconbtn('bookmark','saveq','Save question',q.id)}</div>${state.saved.includes(q.id)?'<small class="good">✓ Saved</small>':''}${progress(answered,s.ids.length)}${practice?`<div class="ref">${refHTML(q)}</div><div class="row between"><small>${lookup[q.subject].name} · ${esc(q.subtopicName||label(q.subtopic))}</small><span class="pill">${q.difficulty}</span></div>`:''}${questionLanguageNotice(q)}<div class="question" lang="${q.reading.lang}">${esc(c.question)}</div>${questionFigure(q)}${s.orders[q.id].map((k,i)=>{let cls=checked?k===q.correctOption?'correct':k===sel?'wrong':'':sel===k?'selected':'';return `<button class="option ${cls}" data-act="answer" data-arg="${k}" ${checked?'disabled':''}><span class="letter">${'ABCD'[i]}</span>${optionBody(q,k)}${checked&&k===q.correctOption?ico('check'):checked&&k===sel?ico('close'):''}</button>`}).join('')}${checked?explanation(q,sel,s.orders[q.id]):''}${!practice?`<div class="row">${btn('Clear response','clear','btn secondary full','',!sel)}${btn(s.marks.includes(q.id)?'✓ Marked':'Mark for review','mark','btn secondary full')}</div>`:''}${practice?`<div class="row between">${btn('Report question','report','textbtn',q.id)}${btn('Finish practice','finish','textbtn')}</div>`:(st?'<p class="tiny">সময় শেষ হলে এই অংশ স্বয়ংক্রিয়ভাবে জমা হবে।</p>':btn('Submit Test','finish','btn secondary full'))}<div class="qfooter">${btn('← Previous','prev','btn secondary','',s.index===from)}${btn(st&&s.index===to-1?'অংশের শেষ':s.index===to-1?'Finish →':sel?'Next →':'Skip →','next','btn','',Boolean(st&&s.index===to-1))}</div>`}
function explanation(q,sel,order){let c=questionContent(q);const display=k=>'ABCD'[order.indexOf(k)];return `<div class="answerbox"><h3 class="${sel===q.correctOption?'good':'bad'}">${sel===q.correctOption?'✓ সঠিক উত্তর':sel?'✕ ভুল উত্তর':'উত্তর দেওয়া হয়নি'} · ${display(q.correctOption)}. ${esc(c.options[q.correctOption])}</h3><h3>সংক্ষিপ্ত ব্যাখ্যা</h3><p>${esc(c.quickExplanation)}</p>${c.detailedExplanation?`<h3>${q.subject==='math'||q.subject==='reason'?'ধাপে ধাপে সমাধান':'বিস্তারিত ব্যাখ্যা'}</h3><p>${esc(c.detailedExplanation)}</p>`:''}${c.whyOthersIncorrect?`<h3>অন্য বিকল্প কেন ভুল?</h3>${Object.entries(c.whyOthersIncorrect).map(([k,v])=>`<p><b>${display(k)}. ${esc(c.options[k])}</b> — ${esc(v)}</p>`).join('')}`:''}${c.shortcut||c.mnemonic?`<div class="tip"><strong>✦ মনে রাখার কৌশল / Shortcut</strong><p>${esc(unique([c.shortcut,c.mnemonic].filter(Boolean)).join('\n'))}</p></div>`:''}<h3>PYQ references</h3>${refHTML(q)}${q.asOf?`<p><small>তথ্য সংকলনের তারিখ: ${esc(q.asOf)}</small></p>`:''}${q.factualSources?.length?`<h3>Topic sources (independent audit pending)</h3>${q.factualSources.map(u=>`<p><a href="${safeURL(typeof u==='string'?u:u.url)}" target="_blank" rel="noopener noreferrer">${esc(typeof u==='string'?u:(u.title||u.name||u.url))}</a></p>`).join('')}`:''}</div>`}
function finish(force=false){let s=state.active;if(!s)return;const complete=()=>{let correct=0,wrong=0;for(let id of s.ids){let q=byId[id],a=s.answers[id];if(a){if(a===q.correctOption)correct++;else wrong++;if(s.mode==='exam')updateRecord(q,a)}}const parts=examBreakdown(s),separate=s.scoring==='separate';let h={...s,correct,wrong,skipped:s.ids.length-correct-wrong,parts:s.stages?parts:null,score:separate?parts.at(-1).score:parts.reduce((n,p)=>n+p.score,0),max:separate?parts.at(-1).max:parts.reduce((n,p)=>n+p.max,0),ended:Math.min(Date.now(),s.deadline||Infinity)};state.history.unshift(h);if(state.history.length>100)state.history.length=100;if(s.daily){state.daily[s.date]={done:correct+wrong,finished:true,result:h.id,ids:s.ids};notifyLocal('daily-'+s.date,'Daily Dose completed',`${correct+wrong}/${s.ids.length} answered · ${correct} correct`)}state.active=null;persist();go('result',h.id,true,true)};if(force){if(routeEntry?.overlay)closeOverlay(complete);else complete();}else ask('Session শেষ করবেন?',`${Object.keys(s.answers).length}/${s.ids.length} উত্তর দেওয়া হয়েছে।`,'Submit',complete)}
function resultScreen(id){let h=state.history.find(x=>x.id===id);if(!h)return empty('ফলাফল নেই','History দেখুন।');let acc=h.correct+h.wrong?Math.round(100*h.correct/(h.correct+h.wrong)):0;return head('ফলাফল','SESSION COMPLETE','tests')+`<div class="card center"><small>${esc(h.title)}</small><div class="score">${Math.round(h.score*100)/100} / ${h.max??(h.ids.length*h.positive)}</div><p>${h.scoring==='separate'?'Session II raw marks · ': 'Marks · '}${acc}% Overall Accuracy</p><small>${Math.floor((h.ended-h.start)/60000)} min ${Math.floor((h.ended-h.start)%60000/1000)} sec</small></div><div class="statgrid"><div class="stat"><b class="good">${h.correct}</b><small>Correct</small></div><div class="stat"><b class="bad">${h.wrong}</b><small>Incorrect</small></div><div class="stat"><b>${h.skipped}</b><small>Skipped</small></div></div><div class="card stack">${btn('Review All Answers','reviewstart','btn full',h.id)}${btn('Practice Incorrect','retrywrong','btn secondary full',h.id,!h.wrong)}${btn('Retake Test','retake','btn secondary full',h.id)}</div>${h.parts?section('Section scores')+h.parts.map(p=>`<div class="card"><strong>${esc(p.label)}</strong><p>${Math.round(p.score*100)/100} / ${p.max} marks · ${p.correct} correct · ${p.wrong} wrong · ${p.skipped} skipped</p></div>`).join(''):''}${section('বিষয় অনুযায়ী ফলাফল')}${S.map(sub=>{let ids=h.ids.filter(id=>byId[id]?.subject===sub.id);if(!ids.length)return '';let c=ids.filter(id=>h.answers[id]===byId[id].correctOption).length,w=ids.filter(id=>h.answers[id]&&h.answers[id]!==byId[id].correctOption).length;return `<div class="card"><div class="row between"><strong>${sub.name}</strong><small>${c}/${ids.length} correct</small></div>${progress(c,ids.length)}<small>${w} ভুল · ${ids.length-c-w} skipped · ${Math.round(ids.reduce((n,id)=>{const part=h.parts?.find(p=>h.ids.indexOf(id)>=p.from&&h.ids.indexOf(id)<p.to)||h;return n+(h.answers[id]?(h.answers[id]===byId[id].correctOption?part.positive:-part.negative):0);},0)*100)/100} marks</small></div>`}).join('')}`}
function reviewScreen(){let h=state.history.find(x=>x.id===review?.id);if(!h)return empty('Review নেই','Test history দেখুন।');let q=examWorded(byId[h.ids[review.index]],h.language),a=h.answers[q.id],order=h.orders[q.id];return `<div class="qhead">${iconbtn('back','back','ফলাফল','result:'+h.id)}<div class="grow"><strong>Answer Review</strong><br><small>${review.index+1}/${h.ids.length}</small></div>${iconbtn('bookmark','saveq','Save question',q.id)}</div>${questionLanguageNotice(q)}<div class="question" lang="${q.reading.lang}">${esc(questionContent(q).question)}</div>${questionFigure(q)}${order.map((k,i)=>`<div class="option ${k===q.correctOption?'correct':k===a?'wrong':''}"><span class="letter">${'ABCD'[i]}</span>${optionBody(q,k)}</div>`).join('')}${explanation(q,a,order)}${btn('Report question','report','textbtn',q.id)}<div class="qfooter">${btn('← Previous','reviewprev','btn secondary','',review.index===0)}${btn(review.index===h.ids.length-1?'Result':'Next →','reviewnext','btn')}</div>`}
async function idsToQs(ids){await Promise.all(unique(ids.map(id=>subjectFor(id)).filter(x=>keys.includes(x))).map(load));return ids.map(id=>byId[id]).filter(Boolean)}
function tick(){
  const s=state.active;if(page!=='session'||!s?.deadline||!byId[s.ids[0]])return false;
  const now=Date.now(),old=s.stageIndex;
  if(s.stages){
    const next=s.stages.findIndex(st=>now<s.start+st.ends);
    if(next===-1){finish(true);return true;}
    if(next!==old){
      s.stageIndex=next;s.index=s.stages[next].from;persist();
      if(routeEntry?.overlay)closeOverlay(()=>go('session'));else go('session');
      return true;
    }
  }
  const t=Math.max(0,Math.ceil(((examStage(s)?s.start+examStage(s).ends:s.deadline)-now)/1000));
  if($('#timer'))$('#timer').textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
  if(t===0){finish(true);return true;}return false;
}
setInterval(tick,500);
function route(v){let i=v.indexOf(':');return i===-1?go(v):go(v.slice(0,i),v.slice(i+1))}
async function handle(act,a){let s=state.active;if(page==='session'&&['answer','clear','mark','prev','next','finish','palette','jump','saveq'].includes(act)&&tick())return;switch(act){case'savepreferences':{const l=$('#study-language')?.value,r=$('#study-region')?.value,e=$('#study-exam')?.value;if(!languageNames[l]||!regionNames[r]||!(e==='all'||eligibleExams(r).some(x=>x.id===e)))return;Object.assign(state.settings,{language:l,region:r,targetExam:e,preferencesSet:true});custom.exam=e;persist();toast('Preferences saved');return go(page,arg,false)}case'readall':state.notifications.forEach(x=>x.read=true);persist();return go('notifications');case'readnote':{let n=state.notifications.find(x=>x.id===a);if(n)n.read=true;persist();return go('notifications','',false)}case'menu':return openMenu();case'menuchide':return closeOverlay();case'back':return back(a);case'avatar':state.profile.avatar=a;state.profile.name=($('#displayname')?.value||state.profile.name).slice(0,40);persist();return go('settings','',false);case'saveprofile':state.profile.name=($('#displayname')?.value||'').trim().slice(0,40);persist();toast('Profile saved');return go('settings','',false);case'go':if(a==='dailyview')return handle('daily','');return route(a);case'rerender':return go(page,arg);case'practicetab':practiceTab=a;return go('practice');case'close':return closeOverlay();case'confirm':return closeOverlay(modal._confirm);case'examstart':{const [id,ids]=a.split('|');return start(await idsToQs((ids||'').split(',').filter(Boolean)),'practice',en(id)+' · Practice',0,1,0,state.settings.shuffle,false,null,null,examLanguages[id]||state.settings.language||'bn');}case'startset':return start(await idsToQs(a.split(',').filter(Boolean)),'practice','বিষয়ভিত্তিক অনুশীলন');case'resume':if(!s)return go('home');await idsToQs(s.ids);return go('session');case'daily':{let d=state.daily[today()];if(d?.finished)return go('result',d.result);if(s?.daily&&s.date===today()){await idsToQs(s.ids);return go('session');}let qs=await all();if(d?.ids)qs=await idsToQs(d.ids);else{const target=state.settings.targetExam;if(target&&target!=='all'){const scoped=examQuestions(qs,target);if(scoped.length)qs=scoped;}qs=shuffle(qs).slice(0,25);state.daily[today()]={ids:qs.map(q=>q.id),done:0};persist()}return start(qs,'practice','আজকের ২৫টি MCQ',0,1,0,false,true)}case'leave':persist();return back();case'answer':{if(!s)return;let q=byId[s.ids[s.index]];if(s.mode==='practice'&&s.answers[q.id])return;s.answers[q.id]=a;if(s.mode==='practice'){updateRecord(q,a);state.records[q.id].seconds=Math.max(1,Math.round((Date.now()-questionOpened)/1000));if(s.daily)state.daily[s.date]={ids:s.ids,done:Object.keys(s.answers).length}}persist();return go('session','',false)}case'clear':delete s.answers[s.ids[s.index]];persist();return go('session','',false);case'mark':{let id=s.ids[s.index];s.marks=s.marks.includes(id)?s.marks.filter(x=>x!==id):[...s.marks,id];persist();return go('session','',false)}case'prev':s.index=Math.max(examBounds(s)[0],s.index-1);persist();return go('session');case'next':if(s.index===examBounds(s)[1]-1)return examStage(s)?undefined:finish();s.index++;persist();return go('session');case'finish':return examStage(s)?undefined:finish();case'palette':return showModal(`<div class="row between"><h2>Question navigator</h2>${iconbtn('close','close','Close')}</div><div class="palette">${s.ids.map((id,i)=>i>=examBounds(s)[0]&&i<examBounds(s)[1]?btn(examStage(s)?i-examBounds(s)[0]+1:i+1,'jump',`${s.answers[id]?'done ':''}${s.marks.includes(id)?'marked ':''}${i===s.index?'current':''}`,i):'').join('')}</div><small>সবুজ: answered · বেগুনি border: marked · অন্য: unanswered</small>`);case'jump':{const i=Number(a),[from,to]=examBounds(s);if(!Number.isInteger(i)||i<from||i>=to)return;s.index=i;persist();return closeOverlay(()=>go('session'));}case'saveq':state.saved=state.saved.includes(a)?state.saved.filter(x=>x!==a):[...state.saved,a];persist();toast(state.saved.includes(a)?'প্রশ্ন সেভ হয়েছে':'Saved থেকে সরানো হয়েছে');return go(page,arg,false);case'report':return showModal(`<h2>Report question</h2><p class="muted">রিপোর্ট এই ডিভাইসে সংরক্ষিত হবে; এই সাইটে report server নেই। Contact page থেকে প্রশ্নের ID ও সমস্যাটি ইমেল করুন।</p><div class="field"><label for="reasonreport">সমস্যা</label><select id="reasonreport">${opt([['answer','ভুল উত্তর'],['translation','ভাষা / বানান'],['source','PYQ reference'],['other','অন্যান্য']],'answer')}</select></div>${btn('Save report','savereport','btn full',a)}<p><a href="mailto:injoy3707@gmail.com?subject=${encodeURIComponent('ExamHeal question correction '+a)}">Email this question ID to support</a></p>${btn('বাতিল','close','textbtn full')}`);case'savereport':state.reports.push({id:a,reason:$('#reasonreport').value,date:Date.now()});persist();return closeOverlay(()=>toast('Report locally saved'));case'mocktoggle':return syncMockCards(a);case'customall':return toggleCustomAll();case'custommode':custom.mode=a;return go('custom',arg,false);case'customexam':custom.exam=a;return go('custom',arg,false);case'customstart':{let qs=[];if(custom.mode==='manual'){for(let sub of S){let n=custom.counts[sub.id]||0,l=avail(sub.id);if(n>l.length)return toast(sub.name+': পর্যাপ্ত প্রশ্ন নেই।');qs.push(...shuffle(l).slice(0,n))}}else{let pool=S.filter(s=>custom.counts[s.id]>0).flatMap(s=>avail(s.id));if(custom.total>pool.length)return toast('নির্বাচিত pool-এ পর্যাপ্ত প্রশ্ন নেই।');qs=shuffle(pool).slice(0,custom.total)}return start(qs,custom.testMode,'Custom Test',custom.testMode==='exam'?Number(custom.time):0,custom.testMode==='exam'?Number(custom.positive):1,custom.testMode==='exam'?Number(custom.negative):0,custom.shuffle,false,null,null,examLanguages[custom.exam]||'bn')}case'mockstart':{let bits=a.split('|'),index=Number(bits.pop()),exam=bits.join('|'),p=mockPattern(exam),qs=await all(),list=actualMockSets(qs,exam).find(s=>s.index===index)?.list;if(!p||!list)return toast('পূর্ণ mock-এর জন্য পর্যাপ্ত প্রশ্ন নেই।');return start(list,'exam',en(bits[0])+' · Mock '+index,p.time,p.positive,p.negative,true,false,exam,index,bits.includes('hi')?'hi':(examLanguages[bits[0]]||state.settings.language||'bn'))}case'reviewstart':review={id:a,index:0};return go('review',a);case'reviewprev':review.index--;return go('review',review.id);case'reviewnext':{let h=state.history.find(x=>x.id===review.id);if(review.index===h.ids.length-1)return back('result:'+h.id);review.index++;return go('review',review.id)}case'retrywrong':case'retake':{let h=state.history.find(x=>x.id===a),qs=await idsToQs(h.ids);if(act==='retrywrong')return start(qs.filter(q=>h.answers[q.id]&&h.answers[q.id]!==q.correctOption),'practice','ভুল প্রশ্ন রিভিশন');return start(qs,h.mode,h.title,h.duration??(h.deadline?Math.round((h.deadline-h.start)/60000):0),h.positive,h.negative,true,false,h.mockExam||null,h.mockIndex||null,h.language||'bn')}case'install':if($('#sidebar').open)return closeOverlay(()=>handle('install',''));if(installEvent){await installEvent.prompt();installEvent=null}else toast('Chrome: menu → Install app / Add to Home screen; HTTPS প্রয়োজন।');return;case'offline':{if(!('serviceWorker'in navigator)||location.protocol==='file:')return toast('HTTPS বা localhost-এ offline download চালান।');try{const reg=await navigator.serviceWorker.ready,msg=new MessageChannel();const result=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{msg.port1.close();reject(Error('Offline cache timed out'));},45000);msg.port1.onmessage=e=>{clearTimeout(timer);msg.port1.close();resolve(e.data);};reg.active.postMessage({type:'CACHE_QUESTION_BANK'},[msg.port2]);});if(!result?.ok)return toast('Offline download অসম্পূর্ণ; সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');return toast('Question bank offline-ready।');}catch(e){return toast('Offline download অসম্পূর্ণ; সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');}}case'export':{let b=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),link=document.createElement('a');link.href=u;link.download='ExamHeal-progress.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return}case'import':return $('#importfile').click();case'reset':return ask('সব progress মুছবেন?','এই ডিভাইসের saved, reports, test history ও progress মুছে যাবে।','Reset',()=>{state=base();examLanguages={};persist();theme();go('home')});}}
$('#sidebar').addEventListener('click',e=>{if(e.target===$('#sidebar')){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeOverlay();}});
for(const box of [$('#sidebar'),modal])box.addEventListener('cancel',e=>{e.preventDefault();closeOverlay();});
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b||b.disabled)return;if(b.tagName==='A'&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;e.preventDefault();handle(b.dataset.act,b.dataset.arg||'').catch(err=>toast(err.message||'কাজটি সম্পন্ন হয়নি।'))});
document.addEventListener('change',async e=>{let t=e.target;if(t.id==='study-region'){const r=t.value;$('#study-exam').innerHTML=opt([['all','All eligible exams / Not decided'],...eligibleExams(r).map(e=>[e.id,e.name])],'all');$('#region-coverage').textContent=regionCoverage(r);}if(t.dataset.examLang){examLanguages[t.dataset.examLang]=t.value;state.examLanguages=examLanguages;persist();}if(t.dataset.cfg){custom[t.dataset.cfg]=['time','positive','negative'].includes(t.dataset.cfg)?Number(t.value):t.value;if(['exam','source','status','difficulty'].includes(t.dataset.cfg))updateCustom();else updateCustom(false)}if(t.dataset.topic){if(t.closest('details')?.open)customTopicOpen[t.dataset.topic]=true;let s=t.dataset.topic,a=custom.topics[s]||[];custom.topics[s]=t.checked?unique([...a,t.value]):a.filter(x=>x!==t.value);updateCustom()}if(t.dataset.random){custom.counts[t.dataset.random]=t.checked?1:0;updateCustom(false)}if(t.id==='shuffle')custom.shuffle=t.checked;if(page==='custom'&&(t.dataset.cfg||t.dataset.topic||t.dataset.random||t.id==='shuffle'))snapshot();if(t.id==='dailygoal'){state.settings.goal=Number(t.value);persist()}if(t.id==='dark'){state.settings.dark=t.checked;theme();persist()}if(t.id==='scale'){state.settings.scale=Number(t.value);theme();persist()}if(t.id==='prefshuffle'){state.settings.shuffle=t.checked;persist()}if(t.id==='importfile'&&t.files[0]){try{let x=JSON.parse(await t.files[0].text());if(!x||!x.records||!Array.isArray(x.saved)||!Array.isArray(x.history)||!Array.isArray(x.days)||!x.settings)throw Error('Invalid backup');await all();let valid=id=>!!byId[id];let records=Object.fromEntries(Object.entries(x.records).filter(([id])=>valid(id)));let history=x.history.filter(h=>Array.isArray(h.ids)&&h.ids.length&&h.ids.every(valid));state={...base(),...x,profile:{...base().profile,...x.profile},settings:{...base().settings,...x.settings},notifications:Array.isArray(x.notifications)?x.notifications:base().notifications,records,saved:x.saved.filter(valid),history,active:x.active?.ids?.length&&x.active.ids.every(valid)?x.active:null,daily:Object.fromEntries(Object.entries(x.daily||{}).filter(([,d])=>Array.isArray(d.ids)&&d.ids.every(valid)))};examLanguages=state.examLanguages||{};persist();theme();toast('Compatible progress restored');go('home')}catch(e){toast('Backup file সঠিক নয়।')}}});
document.addEventListener('toggle',e=>{let sid=e.target.dataset?.topicPanel;if(sid&&page==='custom'&&e.target.isConnected)customTopicOpen[sid]=e.target.open;},true);
let searchToken=0;document.addEventListener('input',async e=>{let t=e.target;if(t.dataset.count){custom.counts[t.dataset.count]=Math.max(0,Math.min(10000,Math.floor(Number(t.value)||0)));updateCustom(false);snapshot()}if(t.id==='randomtotal'){custom.total=Math.max(1,Math.floor(Number(t.value)||1));updateCustom(false);snapshot()}if(t.id==='searchbox'){let n=++searchToken,v=t.value.trim().toLowerCase();if(!v){$('#searchresults').innerHTML=empty('খুঁজতে শুরু করুন','প্রশ্ন বা বিষয় লিখুন।');return}let qs=await all();if(n!==searchToken||page!=='search')return;let hits=qs.filter(q=>[q.id,lookup[q.subject].name,lookup[q.subject].en,q.topic,q.subtopic,q.topicName,q.subtopicName,q.microtopic,...allowedLanguages(q).filter(l=>q.content[l]).map(l=>q.content[l].question),questionContent(q).question].join(' ').toLowerCase().includes(v));$('#searchresults').innerHTML=`<small>${hits.length} results</small>`+hits.slice(0,60).map(q=>row(esc(questionContent(q).question),`${lookup[q.subject].name} · ${esc(q.id)}`,'book','startset',q.id)).join('')}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

const params=new URLSearchParams(location.search), initial=params.get('subject'), initialTopic=params.get('topic');
if(history.state?.eh===EH_ROUTE){
  if(history.state.overlay){const {overlay,...baseEntry}=history.state;history.replaceState(baseEntry,'',location.href);}
  restoreRoute(history.state);
}else{
  let raw='';try{raw=decodeURIComponent(location.hash.slice(1));}catch{}
  if(raw){const i=raw.indexOf(':');go(i<0?raw:raw.slice(0,i),i<0?'':raw.slice(i+1),true,true);}
  else if(initial&&keys.includes(initial)&&BP[initial].some(t=>t.id===initialTopic))go('topic',initial+'|'+initialTopic,true,true);
  else if(initial&&keys.includes(initial))go('subject',initial,true,true);
  else go('home','',true,true);
}
