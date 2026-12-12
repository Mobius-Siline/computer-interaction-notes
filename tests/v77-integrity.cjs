// Run with node --test tests/v77-integrity.cjs, or through npm run check.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const zlib=require('node:zlib');
const {base,hash,gitId,read,validateCurrent,projectFileToV75,fileToV75,noteToV75,digestToV75}=require('./v77-protection.cjs');
const json=file=>JSON.parse(read(file));
const notes=Array.from({length:11},(_,i)=>json(`content/chapter${i+1}.json`)).flat();
const entries=json('generated/search-index.json');
const searchContext={window:{}};
vm.runInNewContext(read('notes-search.js').toString(),searchContext);
const search=searchContext.window.NOTE_SEARCH;

test('v77 fixes are bound to the entire formal v75 Git tree and exact current bytes',()=>{
  const dirs=new Map([['',[]]]);
  for(const [file,oid]of Object.entries(base.objects)){
    const pieces=file.split('/'),name=pieces.pop();
    let dir='';
    for(const part of pieces){
      const next=dir?dir+'/'+part:part;
      if(!dirs.has(next)){dirs.set(next,[]);dirs.get(dir).push({name:part,dir:next});}
      dir=next;
    }
    dirs.get(dir).push({name,oid});
    digestToV75(file);
  }
  function tree(dir){
    const key=item=>Buffer.from(item.name+(item.dir?'/':''));
    const records=dirs.get(dir).sort((a,b)=>key(a).compare(key(b))).flatMap(e=>[
      Buffer.from((e.dir?'40000':'100644')+' '+e.name+'\0'),
      Buffer.from(e.dir?tree(e.dir):e.oid,'hex')
    ]);
    return gitId('tree',Buffer.concat(records));
  }
  assert.equal(Object.keys(base.objects).length,179);
  assert.equal(tree(''),base.baseTree);
  for(const file of Object.keys(base.new))validateCurrent(file,read(file));
  for(const file of ['tests/network-v74-protection.json','tests/network-v73-protection.json']){
    const prior=json(file);
    for(const [name,expected]of Object.entries(prior.labBundleHashes))assert.equal(hash(fileToV75(name)),expected,name);
    assert.equal(prior.protectedFiles['og.png'],digestToV75('og.png'));
  }
});
test('v77 source, metadata, tests, dependencies and builds reject arbitrary changes before projection',()=>{
  for(const file of [...Object.keys(base.objects),...Object.keys(base.new)]){
    const live=read(file);
    assert.throws(()=>validateCurrent(file,Buffer.concat([live,Buffer.from(' ')])),assert.AssertionError,file);
    if(!base.delta[file]||!['labs','edits'].includes(base.delta[file].kind))continue;
    const prior=projectFileToV75(file,live);
    assert.throws(()=>projectFileToV75(file,prior),assert.AssertionError,'reapplying '+file);
    const damaged=Buffer.from(live);
    damaged[Math.floor(damaged.length/2)]^=1;
    assert.throws(()=>projectFileToV75(file,damaged),assert.AssertionError,'modified '+file);
  }
  for(const f of ['content/chapter1.json','generated/search-index.json','content/chapters.json']){
    const body=read(f).toString();
    const altered=body.replace('{','{"extra":true,');
    assert.doesNotThrow(()=>JSON.parse(altered));
    assert.throws(()=>projectFileToV75(f,Buffer.from(altered)),assert.AssertionError);
  }
  assert.throws(()=>fileToV75('content/syllabus.json'));
  assert.throws(()=>fileToV75('../untracked'));
});
test('v77 retains all 241 identities and 1738 old paragraph positions with exactly 17 corrections and 138 additions',()=>{
  const order=n=>n.pointGroups?.flatMap(g=>g.indices)??n.points.map((_,i)=>i);
  let oldTotal=0,added=0,extended=0;
  const corrections=[];
  for(const note of notes){
    const old=noteToV75(note),count=old.points.length;
    oldTotal+=count;
    added+=note.points.length-count;
    if(note.points.length>count)extended++;
    for(const field of ['id','section','keys','sources','chapter','origin','title'])
      assert.deepEqual(note[field],old[field],note.id+' '+field);
    assert.deepEqual(order(note).filter(i=>i<count),order(old),note.id+' relative display order');
    assert.deepEqual(order(note).sort((a,b)=>a-b),note.points.map((_,i)=>i),note.id+' exact coverage');
    assert.ok(note.points.length>=count);
    for(let i=0;i<count;i++)if(note.points[i]!==old.points[i])corrections.push(note.id+'/'+i);
    const index=entries.find(e=>e.id===note.id);
    assert.deepEqual(index.sourceKeys,note.sources.map(s=>s.year+'-'+s.q));
    for(let i=count;i<note.points.length;i++){
      const field=index.fields.find(f=>f.anchor===note.id+'--point-'+i);
      assert.ok(field.text.trim()&&field.title.trim());
      assert.equal(field.title,note.pointPresentation[i].title);
      assert.ok(search.search(entries,field.title).find(r=>r.id===note.id)?.matches.some(m=>m.anchor===field.anchor),field.anchor);
    }
    assert.throws(()=>noteToV75({...note,unknown:true}),assert.AssertionError);
  }
  assert.equal(notes.length,241);
  assert.deepEqual([oldTotal,added,extended],[1738,138,91]);
  assert.deepEqual(corrections,[
    'merged-4/1','syllabus-windows-search/4','y2022q75/0','y2020q3/5','y2025q36/10',
    'y2021q51/8','syllabus-excel-multikey-sort/0','syllabus-excel-multikey-sort/3',
    'y2020q10/7','y2020q53/1','y2024q32/1','y2024q32/8','merged-18/8','y2025q18/0',
    'y2024q47/4','y2024q47/5','y2022q33/3'
  ]);
  const oldFields=JSON.parse(fileToV75('generated/search-index.json'));
  for(const old of oldFields){
    const live=entries.find(r=>r.id===old.id);
    assert.ok(live,old.id);
    for(const {anchor}of old.fields)assert.ok(live.fields.some(x=>x.anchor===anchor),anchor);
  }
});
test('v77 2027 map resolves all 53 requirements and paper references, including the three revised scopes',()=>{
  const config=json('site.config.json'),syllabus=json('content/syllabus.json');
  const items=syllabus.flatMap(s=>s.items);
  assert.equal(config.version,77);
  assert.equal(config.exam.year,2027);
  assert.equal(new URL(config.exam.notice).searchParams.get('NewsID'),'7445');
  assert.equal(config.exam.pdf,'https://www.sdzk.cn/Floadup/file/20261130/6393165269762486965585401.pdf');
  assert.deepEqual(syllabus.map(s=>s.items.length),[5,4,4,7,8,5,3,8,5,4]);
  assert.equal(new Set(items.map(r=>r.code)).size,53);
  assert.equal(items.flatMap(r=>r.targets).length,238);
  const html=read('index.html').toString();
  assert.deepEqual(items.filter(x=>x.endPage).map(x=>[x.code,x.page,x.endPage]),[['四（五）',16,17],['六（四）',17,18]]);
  assert.equal(config.exam.lastPage,19);
  for(const {code,page,endPage,summary,targets}of items){
    const range=page+(endPage?'–'+endPage:'');
    assert.ok(html.includes(`aria-label="${code} 考试院原文，印刷第 ${range} 页（PDF）"`));
    assert.ok(page>=15&&page<=19);
    assert.ok(html.includes(summary)&&html.includes(code));
    for(const target of targets){
      const note=notes.find(n=>n.id===target.split('--')[0]);
      assert.ok(html.includes(`chapter${note.chapter}.html?v=77#${target}"`),target);
      assert.ok(read(`generated/chapter${note.chapter}.js`).includes(config.exam.pdf+'#page='+(page+1)),code);
    }
  }
  for(const [code,words,anchor]of [
    ['二（三）',/掌握.*枚举.*贪心.*分治.*了解.*复杂度/,'syllabus-algorithm-strategies--point-8'],
    ['四（五）',/文本框.*艺术字/,'merged-9'],
    ['九（三）',/掌握.*隐私保护.*虚假信息/,'y2020q20--point-8'],
    ['十（二）',/了解.*自然语言处理.*计算机视觉.*典型应用/,'y2020q30--point-7']
  ]){
    const row=items.find(r=>r.code===code);
    assert.match(row.summary,words);assert.equal(row.targets[0],anchor);
  }
  for(const invalidate of [r=>r.targets=[],r=>r.targets=['nonexistent'],r=>r.targets.push(r.targets[0]),r=>r.page=14,r=>r.page=20,r=>r.endPage=14,r=>r.endPage=20,r=>r.labels={nope:"wrong"},r=>r.code=items[0].code]){
    const copy=structuredClone(syllabus);
    invalidate(copy[0].items[1]);
    assert.throws(()=>require('../scripts/syllabus.cjs')(config,copy,notes,{}));
  }
});
test('v77 all 460 year and question pairs match exactly across four notations',()=>{
  const keys=new Set();
  for(const note of notes)for(const {year,q}of note.sources){
    const pair=year+'-'+q;
    assert.ok(!keys.has(pair));keys.add(pair);
    const wide=String(year+'年第'+q+'题').replace(/\d/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0));
    for(const query of [year+' 第'+q+'题',year+'年'+q+'题',pair,wide]){
      const hits=search.search(entries,query);
      assert.equal(hits.length,1,query);
      assert.equal(hits[0].id,note.id,query);
      assert.equal(hits[0].field.anchor,note.id+'--sources');
    }
  }
  assert.equal(keys.size,460);
  for(const query of ['2023第99题','2027年1题','2026年第0题'])assert.equal(search.search(entries,query).length,0);
  for(const text of ['2026年10月','2020-2026','2026-11-30','2026 年 4 月'])assert.equal(search.parseQuery(text).keys.length,0);
  assert.equal(search.search(entries,'2023年32题 数据')[0].id,'y2025q23');
  assert.equal(search.search(entries,'2023年32题 不存在的检索词xyz').length,0);
  assert.ok(search.search(entries,'布尔检索').some(r=>r.chapter===6));
  assert.equal(search.highlight('ＷＡＶ <a>','WAV'),'<mark>ＷＡＶ</mark> &lt;a&gt;');
  assert.equal(search.highlight('Ａ  B ㎏','a b kg'),'<mark>Ａ</mark>  <mark>B</mark> <mark>㎏</mark>');
});
test('v77 standalone PNG has a complete 1200 by 630 raster and valid chunk checksums',()=>{
  const bytes=read('og.png');
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const chunks=[];let pos=8;
  while(pos<bytes.length){
    const size=bytes.readUInt32BE(pos);
    const block=bytes.subarray(pos+4,pos+8+size);
    assert.equal(zlib.crc32(block),bytes.readUInt32BE(pos+8+size));
    chunks.push([block.subarray(0,4).toString(),block.subarray(4)]);
    pos+=size+12;
  }
  assert.equal(pos,bytes.length);
  assert.equal(chunks[0][0],'IHDR');assert.equal(chunks.at(-1)[0],'IEND');
  const head=chunks[0][1];
  assert.deepEqual([head.readUInt32BE(),head.readUInt32BE(4),head[8],head[9],head[12]],[1200,630,8,2,0]);
  const raster=zlib.inflateSync(Buffer.concat(chunks.filter(c=>c[0]==='IDAT').map(c=>c[1])));
  assert.equal(raster.length,630*(1200*3+1));
});
test('v77 reviewed dependency update changes exactly three lock entries and no unrelated flags or package identities',()=>{
  const old=JSON.parse(fileToV75('package-lock.json')),now=json('package-lock.json');
  const manifest=json('package.json');
  assert.equal(manifest.devDependencies.vite,'^8.2.4');
  assert.deepEqual(manifest.overrides,{'source-map-js':'1.2.2',undici:'8.12.4'});
  assert.equal(manifest.devDependencies.jsdom,'30.0.1');
  old.packages[''].devDependencies.vite='^8.2.4';
  for(const [name,version]of Object.entries({...manifest.overrides,vite:'8.2.4'})){
    const id='node_modules/'+name,next=now.packages[id];
    assert.equal(next.version,version);
    assert.equal(next.resolved,'https://registry.npmjs.org/'+name+'/-/'+name+'-'+version+'.tgz');
    assert.match(next.integrity,/^sha512-[A-Za-z0-9+/]{86}==$/);
    for(const k of ['version','resolved','integrity'])old.packages[id][k]=next[k];
  }
  assert.deepEqual(now,old);
});
