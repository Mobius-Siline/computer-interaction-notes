// The exact v75 snapshot and inverse cases still assert the original bytes.
// Behavior, rendering, keyword searches and technical boundaries run against v77.
const {fileToV75,digestToV75}=require('./v77-protection.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const base=require('./network-v74-protection.json');
const read=f=>fs.readFileSync(path.join(root,f)),json=f=>JSON.parse(read(f));
const hash=v=>require('node:crypto').createHash('sha256').update(v).digest('hex'),objHash=v=>hash(JSON.stringify(v));
const cases=[['merged-13',7,'语法'],['merged-13',8,'协议族'],['merged-13',9,'去重'],['y2024q48',7,'CHINAGBN'],['y2024q48',8,'ADSL'],['y2024q48',9,'FTTB+LAN'],['y2023q17',7,'192.168.0.10'],['y2021q28',6,'PTR'],['y2021q28',7,'example.com.cn'],['y2021q28',8,'九类'],['y2022q15',6,'RealAudio'],['y2022q15',7,'VOD'],['y2024q16',6,'可执行文件'],['y2024q17',7,'Google Search']];
module.exports=({env,open,click,change,allNotes})=>{
test('v75 fourteen appended points preserve all 156 identities and exact approved metadata',()=>{
 const read=fileToV75,json=file=>JSON.parse(read(file));
 const notes=json('content/chapter6.json');assert.equal(notes.length,26);assert.equal(notes.reduce((sum,n)=>sum+n.points.length,0),170);assert.deepEqual(notes.map(n=>n.id),base.chapter6.map(n=>n.id));
 let added=0;
 for(const [i,n]of notes.entries()){
  const b=base.chapter6[i],increments=base.expected.additions[n.id]||[];added+=increments.length;assert.equal(n.points.length,b.count+increments.length,n.id);
  assert.deepEqual(n.points.slice(0,b.count).map(hash),b.pointHashes,n.id+' old individual points');assert.equal(objHash(n.points.slice(0,b.count)),b.pointsHash);
  assert.equal(objHash(['sources','keys','searchAliases'].map(k=>n[k]??null)),b.identityHash,n.id+' provenance');
  assert.equal(objHash(Object.fromEntries(Object.entries(n).filter(([k])=>!['points','pointGroups','pointPresentation','comparison','related'].includes(k)))),b.immutableHash,n.id+' unchanged fields');
  assert.deepEqual((n.pointGroups||[]).slice(0,b.groups.length),b.groups);for(const [key,value]of Object.entries(b.presentation))assert.deepEqual(n.pointPresentation[key],value,n.id+'/'+key);
  for(const p of increments){assert.equal(hash(n.points[p.index]),p.pointHash);assert.deepEqual(n.pointPresentation[p.index],{title:p.title,navigationLabel:p.title});}
  assert.deepEqual((n.pointGroups?.flatMap(g=>g.indices)||n.points.map((_,i)=>i)).sort((a,b)=>a-b),n.points.map((_,i)=>i),n.id+' exact group coverage');
  assert.deepEqual((n.related||[]).slice(0,b.related.length),b.related,n.id+' old related prefix');assert.ok((n.related||[]).length<=3);assert.equal((n.related||[]).length,b.related.length+(n.id==='y2022q15'?1:0));
  if(!increments.length)assert.equal(objHash(n),b.noteHash,n.id+' unchanged complete card');
 }
 assert.equal(added,14);const services=notes.find(n=>n.id==='y2022q15');assert.equal(services.related.at(-1).id,'y2023q18');assert.ok(allNotes().find(n=>n.id==='y2023q18').related.some(r=>r.id==='merged-14'),'two-step media-format path');
 const dns=notes.find(n=>n.id==='y2021q28');assert.equal(objHash(dns.comparison),base.expected.comparisonHash);assert.equal(dns.comparison.rows.length,6);
 for(const [file,expected]of Object.entries(base.expected.controlledAfterHashes))assert.equal(hash(read(file)),expected,file+' reviewed bytes');
 for(const [file,expected]of Object.entries(base.protectedFiles))assert.equal(digestToV75(file),expected,file+' unchanged');
 for(const [file,expected]of Object.entries(base.labBundleHashes))assert.equal(hash(read(file)),expected,file+' unchanged models');
 assert.deepEqual(json('src/labs/manifest.json'),base.manifest);assert.equal(base.manifest.chapters[6].models,15);
 const refs=json('content/references.json');assert.deepEqual(Object.keys(refs),Object.keys(base.referencePrefixes));for(const [id,rows]of Object.entries(base.referencePrefixes)){assert.deepEqual(refs[id].slice(0,rows.length),rows,id+' old references');if(!base.delta.references[id])assert.deepEqual(refs[id],rows);}
});
test('v75 new network explanations retain technical and historical boundaries',()=>{
 const notes=json('content/chapter6.json'),p=(id,i)=>notes.find(n=>n.id===id).points[i];
 assert.match(p('merged-13',7),/语法.*格式.*语义.*含义.*时序.*先后/);assert.match(p('merged-13',8),/参考模型.*不是完整的实现规范/);assert.match(p('merged-13',9),/不保证交付、有序或去重/);assert.match(p('merged-13',9),/不等于.*永远不会失败/);
 assert.match(p('y2024q48',7),/ISP.*Internet Service Provider/);assert.match(p('y2024q48',7),/CHINANET.*CERNET.*CSTNET.*CHINAGBN/);assert.match(p('y2024q48',7),/90年代.*历史.*不表示今天/);
 assert.match(p('y2024q48',8),/铜双绞线.*下行指网络到用户.*上行指用户到网络/);assert.match(p('y2024q48',8),/不保证每次下载/);assert.match(p('y2024q48',9),/FTTB\+LAN.*x表示光纤到达的位置/);
 assert.match(p('y2023q17',7),/224—239.*组播.*240—255.*保留/);assert.match(p('y2023q17',7),/255\.255\.255\.255.*受限广播/);assert.match(p('y2023q17',7),/整个主机字段.*不是禁止任一八位组.*192\.168\.0\.10\/24/);
 assert.match(p('y2021q28',6),/A、AAAA.*PTR.*需要配置.*不保证.*唯一对应/);assert.match(p('y2021q28',7),/不必固定四段.*不必以www开头/);assert.match(p('y2021q28',8),/1997.*九类.*行政区域.*直接在.cn下注册/);
 assert.match(p('y2022q15',6),/RealAudio.*\.ra.*WAV.*压缩音频.*MIDI.*不是录音波形/);assert.match(p('y2022q15',7),/Video on Demand.*点播.*直播.*不表示内容一定正在现场产生.*不保证零延迟/);
 assert.match(p('y2024q16',6),/不能.*任何文件.*无条件发送.*限制大小.*收件方策略/);assert.match(p('y2024q17',7),/浏览器是.*软件.*搜索引擎是.*服务.*Google Search与Google Chrome/);
 const dns=notes.find(n=>n.id==='y2021q28');assert.match(dns.comparison.rows.find(r=>r[0]==='.edu')[2],/认证.*美国高等教育/);assert.ok(json('content/references.json')['y2021q28'].some(r=>r[1].includes('rfc3596')));
});
test('v75 all fourteen new points render navigate focus and search with live mail state',()=>{
 const e=env(6),index=json('generated/search-index.json'),mail=open(e,'y2022q15');change(e,mail,'service','SMTP');change(e,mail,'subject','v75状态保留');click(mail,'send');const lab=mail.querySelector('[data-lab]');
 assert.equal(e.w.NOTES.version,77);
 for(const [id,i,keyword]of cases){
  const anchor=`${id}--point-${i}`,p=e.d.getElementById(anchor),n=e.w.NOTES.notes.find(n=>n.id===id),title=base.expected.additions[id].find(x=>x.index===i).title;
  assert.ok(p,anchor);assert.equal(p.closest('details'),null);assert.equal([...p.querySelectorAll(`[data-source-field="point-${i}"]`)].map(x=>x.textContent).join(''),n.points[i]);assert.ok(p.textContent.includes(title));
  assert.ok(e.w.NOTE_PRESENTATION.subtopics(n).some(x=>x.anchor===anchor&&x.label===title),anchor+' subtopic');
  assert.ok(e.w.NOTE_SEARCH.search(index,keyword).find(n=>n.id===id)?.matches.some(m=>m.anchor===anchor),anchor+' full index');
  assert.ok(e.w.NOTE_SEARCH.search(e.w.NOTE_SEARCH_ENTRIES,keyword).find(n=>n.id===id)?.matches.some(m=>m.anchor===anchor),anchor+' chapter index');
  const input=e.d.getElementById('search-input');input.value=keyword;input.dispatchEvent(new e.w.Event('input',{bubbles:true}));assert.ok(!e.d.getElementById(id).classList.contains('hidden'));assert.ok(e.d.querySelector(`#${id} .note-search-jumps a[href="#${anchor}"]`));
  e.d.getElementById('open-drawer').click();const link=e.d.querySelector(`#drawer a[href="#${anchor}"]`);assert.ok(link,anchor+' directory');link.click();assert.equal(e.d.activeElement.id,anchor);assert.equal(e.w.location.hash,'#'+anchor);
 }
 e.d.getElementById('clear-search').click();assert.equal(mail.querySelector('[data-lab]'),lab);assert.equal(mail.querySelector('[data-mail-store="queue"] [data-mail-id]').textContent,'v75状态保留 #1');click(mail,'relay');change(e,mail,'service','POP3');change(e,mail,'keep',false);click(mail,'send');click(mail,'send');assert.match(mail.querySelector('[data-mail-store="local"]').textContent,/v75状态保留/);assert.equal(mail.querySelectorAll('[data-mail-store="server"] [data-mail-id]').length,0);
 for(const b of base.chapter6){const n=e.w.NOTES.notes.find(n=>n.id===b.id);assert.deepEqual(Array.from(e.w.NOTE_PRESENTATION.pointOrder(n)).filter(i=>i<b.count),b.groups.length?b.groups.flatMap(g=>g.indices):Array.from({length:b.count},(_,i)=>i));for(let i=0;i<b.count;i++)assert.ok(e.d.getElementById(`${b.id}--point-${i}`));}
 e.dom.window.close();
});
test('v75 DNS comparison has its own searchable focusable anchor and local scroll container',async()=>{
 const e=env(6),anchor='y2021q28--comparison',section=e.d.getElementById(anchor);assert.ok(section);assert.equal(section.closest('details'),null);assert.match(section.textContent,/常见顶级域的传统用途与注册边界/);assert.equal(section.querySelectorAll('tbody tr').length,6);assert.ok(section.querySelector('table').parentElement.classList.contains('note-comparison'));
 const keyword='机构级认证',index=json('generated/search-index.json');assert.ok(e.w.NOTE_SEARCH.search(index,keyword).find(n=>n.id==='y2021q28')?.matches.some(m=>m.anchor===anchor));const input=e.d.getElementById('search-input');input.value=keyword;input.dispatchEvent(new e.w.Event('input',{bubbles:true}));const link=e.d.querySelector(`#y2021q28 .note-search-jumps a[href="#${anchor}"]`);assert.ok(link);const navigated=new Promise(resolve=>e.w.addEventListener('hashchange',resolve,{once:true}));link.click();await navigated;assert.equal(e.d.activeElement.id,anchor);e.dom.window.close();
});
test('v75 retained DNS cache IPv4 validation and point-to-point host exceptions remain visible',()=>{
 const e=env(6),dns=open(e,'y2021q28');click(dns,'query');assert.deepEqual([...dns.querySelectorAll('.lab-tape span')].map(n=>n.textContent),['192.0.2.10','192.0.2.11']);click(dns,'change');click(dns,'query');assert.match(dns.querySelector('.lab-output').textContent,/命中缓存/);click(dns,'tick');click(dns,'query');assert.deepEqual([...dns.querySelectorAll('.lab-tape span')].map(n=>n.textContent),['192.0.2.99']);
 const ip=open(e,'y2023q17');for(const invalid of ['300.1.1.1','192.168.1','192.168.x.1']){change(e,ip,'ip',invalid);assert.equal(ip.querySelector('.lab-ip-bits'),null);assert.match(ip.querySelector('.lab-output').textContent,/4组0—255/);}change(e,ip,'ip','192.168.0.10');change(e,ip,'prefix','24');assert.equal(ip.querySelectorAll('.lab-ip-bits span').length,32);assert.match(ip.querySelector('.lab-registers').textContent,/255\.255\.255\.0.*192\.168\.0\.0/);assert.match(e.d.getElementById('y2023q17--boundary').textContent,/\/31.*\/32/);e.dom.window.close();
});
test('v75 exact inverse restores formal v74 raw bytes and rejects field presence and content tampering',()=>{
 const read=fileToV75,json=file=>JSON.parse(read(file));
 assert.ok(fs.existsSync(path.join(__dirname,'v75-protection.cjs')),'v75 inverse implementation exists');const p=require('./v75-protection.cjs'),notes=json('content/chapter6.json');
 const validate=n=>{const old=p.noteToV74(n),b=base.chapter6.find(b=>b.id===n.id);assert.equal(objHash(old),b.noteHash);return old;};for(const n of notes)validate(n);
 const dns=notes.find(n=>n.id==='y2021q28'),services=notes.find(n=>n.id==='y2022q15');assert.equal(Object.hasOwn(validate(dns),'comparison'),false);
 for(const mutate of [n=>delete n.comparison,n=>n.comparison=null,n=>n.comparison.rows[0][2]+='changed',n=>n.comparison.rows.reverse(),n=>n.comparison.extra=true,n=>n.points[0]+='changed',n=>n.points[6]+='changed',n=>n.points.pop(),n=>n.points.push('extra'),n=>n.pointGroups.at(-1).indices.reverse(),n=>n.pointPresentation[6].navigationLabel='',n=>n.pointPresentation[6].title+='changed',n=>n.unapproved=true]){const n=structuredClone(dns);mutate(n);assert.throws(()=>validate(n));}
 for(const mutate of [n=>n.related[0].reason+='changed',n=>n.related.pop(),n=>n.related.push({id:'merged-14',label:'extra',reason:'extra'}),n=>n.related.reverse()]){const n=structuredClone(services);mutate(n);assert.throws(()=>validate(n));}
 const unknown={...dns,unknown:'must stay live'};assert.equal(p.noteToV74(unknown).unknown,'must stay live');assert.throws(()=>validate(unknown));const other=structuredClone(notes.find(n=>!base.expected.additions[n.id]));other.comparison={headers:[],rows:[]};assert.throws(()=>validate(other));
 for(const [file,expected]of Object.entries(base.sourceHashes)){const bytes=read(file),old=p.projectFileToV74(file,bytes);assert.equal(hash(old),expected,file+' exact formal bytes');for(const bad of [JSON.stringify(JSON.parse(bytes)),bytes.toString()+' ',bytes.toString().replace(/\n/g,'\r\n'),'['])assert.throws(()=>p.projectFileToV74(file,bad));assert.throws(()=>p.projectFileToV74(file,old),'double '+file);}
 const bytes=read('content/chapter6.json').toString();assert.throws(()=>p.projectFileToV74('content/chapter6.json',bytes.replace('"q": 13','"q": 13,\n    "q": 13')));assert.throws(()=>p.noteToV74(p.noteToV74(dns)));
 const config=json('site.config.json');for(const version of [73,74,76,'75'])assert.throws(()=>p.projectFileToV74('site.config.json',JSON.stringify({...config,version},null,2)+'\n'));assert.throws(()=>p.projectFileToV74('site.config.json',JSON.stringify({...config,extra:true},null,2)+'\n'));
 const comparisonChange=base.delta.notes.y2021q28.comparison,saved=comparisonChange.beforeExists;try{comparisonChange.beforeExists=true;assert.throws(()=>p.noteToV74(dns));}finally{comparisonChange.beforeExists=saved;}
 const untouched=Buffer.from('arbitrary bytes\n');assert.equal(p.projectFileToV74('unrelated.file',untouched),untouched);
});
test('v75 exact inverse validates complete reference arrays search entries and fixture before hashes',()=>{
 const read=fileToV75,json=file=>JSON.parse(read(file));
 assert.ok(fs.existsSync(path.join(__dirname,'v75-protection.cjs')),'v75 inverse implementation exists');const p=require('./v75-protection.cjs'),refs=json('content/references.json'),index=json('generated/search-index.json');
 const checkRefs=r=>assert.deepEqual(JSON.parse(p.projectFileToV74('content/references.json',JSON.stringify(r,null,2)+'\n')),base.referencePrefixes),checkSearch=x=>assert.equal(objHash(p.searchEntriesToV74(x)),base.searchHash);checkRefs(refs);checkSearch(index);
 for(const id of Object.keys(base.expected.additions))for(const i of [0,refs[id].length-1]){const x=structuredClone(refs);x[id][i][1]+='changed';assert.throws(()=>checkRefs(x));}
 for(const mutate of [x=>x['merged-3'][0][0]+='changed',x=>delete x.y2021q28,x=>x.unknown=[['extra','https://example.com']]]){const x=structuredClone(refs);mutate(x);assert.throws(()=>checkRefs(x));}
 for(const id of [...Object.keys(base.expected.additions),index.find(x=>!base.expected.additions[x.id]).id]){const x=structuredClone(index);x.find(n=>n.id===id).title+='changed';assert.throws(()=>checkSearch(x));}
 for(const mutate of [x=>x.reverse(),x=>x.pop(),x=>x.push(structuredClone(x[0])),x=>x.find(n=>n.id==='y2021q28').fields.find(f=>f.anchor==='y2021q28--comparison').text+='changed']){const x=structuredClone(index);mutate(x);assert.throws(()=>checkSearch(x));}assert.throws(()=>checkSearch(p.searchEntriesToV74(index)));
 const notes=json('content/chapter6.json'),target=notes.find(n=>n.id==='merged-13');for(const [record,run]of [[base.delta.notes['merged-13'].points,()=>p.noteToV74(target)],[base.delta.references['merged-13'],()=>checkRefs(refs)],[base.delta.search['merged-13'],()=>checkSearch(index)],[base.delta.config,()=>p.projectFileToV74('site.config.json',read('site.config.json'))]]){const saved=record.beforeHash;try{record.beforeHash='invalid';assert.throws(run,/before/);}finally{record.beforeHash=saved;}}
});
};
