// Strict v77 -> v75 projection for the historical tests. Never used at runtime.
// An edit list is a list of [start, end, original UTF-8] byte ranges in v77.
// Authenticate each complete input before any edits and both digests afterwards.
'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const gitId=(kind,bytes)=>createHash('sha1').update(`${kind} ${bytes.length}\0`).update(bytes).digest('hex');
const manifestHash='a6dc8d77495745469aa0b4fb50f795fe53a002b773dfdaeccdedc9c7ecb08d30';
const raw=fs.readFileSync(path.join(__dirname,'site-v75-protection.json'));
assert.equal(hash(raw),manifestHash,'v75 object identities and the exact reviewed delta');
function freeze(v){
  if(v && typeof v==='object'){
    Object.values(v).forEach(freeze);
    Object.freeze(v);
  }
  return v;
}
const base=freeze(JSON.parse(raw));
assert.equal(base.baseCommit,'f1aaf226340297efc73cf6e23e1bb304017c0fd3');
assert.equal(base.baseTree,'9ea24cdb07a83b8b100c38a6899bccda1385214c');
function read(file){
  assert.ok(Object.hasOwn(base.objects,file)||Object.hasOwn(base.new,file),'untracked path '+file);
  return fs.readFileSync(path.join(root,file));
}
function validateCurrent(file,bytes){
  assert.ok(Buffer.isBuffer(bytes),file+' expected file bytes');
  if(Object.hasOwn(base.delta,file))assert.equal(hash(bytes),base.delta[file].after,file+' v77');
  else if(Object.hasOwn(base.new,file))assert.equal(hash(bytes),base.new[file],file+' v77 addition');
  else{
    assert.ok(Object.hasOwn(base.objects,file),'unknown path '+file);
    assert.equal(gitId('blob',bytes),base.objects[file],file+' v75 unchanged');
  }
}
function undo(bytes,edits){
  const parts=[];
  let cursor=0;
  for(const [from,to,prior]of edits){
    assert.ok(Number.isSafeInteger(from)&&Number.isSafeInteger(to)&&cursor<=from&&from<=to&&to<=bytes.length);
    assert.equal(typeof prior,'string');
    parts.push(bytes.subarray(cursor,from),Buffer.from(prior));
    cursor=to;
  }
  parts.push(bytes.subarray(cursor));
  return Buffer.concat(parts);
}
function projectFileToV75(file,bytes){
  assert.ok(Object.hasOwn(base.objects,file),'no v75 file '+file);
  validateCurrent(file,bytes);
  const entry=base.delta[file];
  if(!entry)return bytes;
  let old;
  if(entry.kind==='labs'){
    const chapter=/^generated\/labs-chapter(\d+)\.js$/.exec(file)[1];
    const lab=JSON.parse(fileToV75('src/labs/manifest.json'));
    const src=[...lab.shared,...lab.chapters[chapter].files];
    old=Buffer.from('// Generated from src/labs; edit the corresponding chapter source.\n'+src.map(f=>fileToV75(f).toString()).join('\n'));
  }else{
    assert.equal(entry.kind,'edits',file+' has digest-only historical data');
    old=undo(bytes,entry.edits);
  }
  assert.equal(hash(old),entry.before,file+' v75');
  assert.equal(gitId('blob',old),base.objects[file],file+' formal Git blob');
  return old;
}
function fileToV75(file){return projectFileToV75(file,read(file));}
// Do not ship the corrupt v75 PNG or duplicate every old generated page.
// Require exact hashes on BOTH sides for the corresponding legacy digest guards.
function digestToV75(file){
  const bytes=read(file);
  if(['image','page'].includes(base.delta[file]?.kind)){
    validateCurrent(file,bytes);
    return base.delta[file].before;
  }
  return hash(projectFileToV75(file,bytes));
}
const snapshots=new Map();
function noteToV75(note){
  const chapter=note.chapter;
  assert.ok(Number.isInteger(chapter)&&chapter>=1&&chapter<=11);
  if(!snapshots.has(chapter)){
    const file=`content/chapter${chapter}.json`;
    const bytes=read(file),before=JSON.parse(projectFileToV75(file,bytes)),now=JSON.parse(bytes);
    assert.deepEqual(now.map(n=>n.id),before.map(n=>n.id));
    snapshots.set(chapter,new Map(now.map((n,i)=>[n.id,[n,before[i]]])));
  }
  const pair=snapshots.get(chapter).get(note.id);
  assert.ok(pair,'unexpected note '+note.id);
  assert.deepEqual(structuredClone(note),pair[0],note.id+' complete v77 card');
  return structuredClone(pair[1]);
}
module.exports={base,read,gitId,hash,validateCurrent,projectFileToV75,fileToV75,digestToV75,noteToV75};
