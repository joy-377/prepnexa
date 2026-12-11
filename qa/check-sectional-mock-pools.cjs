const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');process.chdir(root);const app=fs.readFileSync('app.js','utf8'),ctx=vm.createContext({window:{},console});let run=x=>vm.runInContext(x,ctx);
for(const f of fs.readdirSync('data').filter(f=>f.endsWith('.js')).sort((a,b)=>a==='catalog.js'?-1:b==='catalog.js'?1:0))run(fs.readFileSync(path.join('data',f),'utf8'));
run('const P=window.PATTERNS;const qs=Object.values(window.BANK).flat();');
run(app.split('\n').find(l=>l.startsWith('const match=')));
run(app.slice(app.indexOf('function mockPool('),app.indexOf('function mockCardPanel(')));
run(app.slice(app.indexOf('function makeMockStages('),app.indexOf('function start(qs,')));
const data=JSON.parse(run(`JSON.stringify(window.EXAMS.flatMap(e=>mockVariants(e.id).map(([name,id])=>{
 const p=mockPattern(id),forms=actualMockSets(qs,id),counts=p?.sections.map(s=>mockPool(qs,id.split('|')[0],p,s).length)||[],ids=forms.flatMap(f=>f.list.map(q=>q.id));
 for(const f of forms){if(new Set(f.list.map(q=>q.id)).size!==f.list.length)throw Error(id); for(let offset=0,i=0;i<p.sections.length;i++){let s=p.sections[i];if(mockPool(f.list.slice(offset,offset+s[1]),id.split('|')[0],p,s).length!==s[1])throw Error(id+':section '+i);offset+=s[1];}}
 return {id,name,forms:forms.length,questions:forms[0]?.list.length||0,pool:counts,stages:forms.length?makeMockStages(p,forms[0].list.length):null,duplicateAcrossForms:ids.length-new Set(ids).size};
})))`));
assert.equal(data.filter(x=>['MTS','STENO|2026','SELECTION|matric','NTPC|cbt2'].includes(x.id)).length,4);
for (const x of data.filter(x=>['MTS','STENO|2026','SELECTION|matric','NTPC|cbt2'].includes(x.id)))assert.equal(x.forms,5,x.id);
const noCrossVariantOverlap=JSON.parse(run(`JSON.stringify([['STENO','STENO|2026'],['NTPC','NTPC|cbt2']].map(([a,b])=>{const oldIds=new Set(actualMockSets(qs,a).flatMap(f=>f.list.map(q=>q.id)));return [a,b,actualMockSets(qs,b).flatMap(f=>f.list.map(q=>q.id)).filter(id=>oldIds.has(id)).length]}))`));
for(const [a,b,n] of noCrossVariantOverlap)assert.equal(n,0,a+' compared with '+b);
console.log(JSON.stringify({noCrossVariantOverlap,playableSets:data.reduce((n,x)=>n+x.forms,0),examCardsWithPlayableSets:new Set(data.filter(x=>x.forms).map(x=>x.id.split('|')[0])).size,variants:data},null,2));
