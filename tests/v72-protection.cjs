// Strict inverse of the documented v72 delta, before the v71/v70 freeze guards.
// Matching an entire changed field/entry is mandatory; no chapter is exempted.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=require('./excel-v71-protection.json'),root=path.resolve(__dirname,'..');
const hash=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
function revertFields(value,changes,label){
 for(const [key,change]of Object.entries(changes||{})){
  assert.equal(hash(value[key]),change.afterHash,label+'/'+key);
  if(change.had)value[key]=structuredClone(change.before);else delete value[key];
 }
 return value;
}
function noteToV71(note){return revertFields(structuredClone(note),base.notes[note.id],note.id);}
function fileToV71(file){
 let value=fs.readFileSync(path.join(root,file));
 if(['content/chapter4.json','content/references.json','site.config.json'].includes(file))assert.equal(value.toString(),JSON.stringify(JSON.parse(value),null,2)+'\n','canonical bytes: '+file);
 if(file==='content/chapter4.json')return JSON.stringify(JSON.parse(value).map(noteToV71),null,2)+'\n';
 if(file==='content/references.json')return JSON.stringify(revertFields(JSON.parse(value),base.references,'references'),null,2)+'\n';
 if(file==='site.config.json'){
  const config=JSON.parse(value);assert.equal(config.version,72);config.version=71;return JSON.stringify(config,null,2)+'\n';
 }
 if(file==='src/labs/chapter4/excel.js')for(const change of base.modelFragments){
  value=value.toString();assert.equal(value.split(change.after).length,2,'v72 Goal Seek fragment');value=value.replace(change.after,change.before);
 }
 return value;
}
function searchToV71(){
 return JSON.parse(fs.readFileSync(path.join(root,'generated/search-index.json'))).map(entry=>{
  const change=base.search[entry.id];if(!change)return entry;
  assert.equal(hash(entry),change.afterHash,'v72 search '+entry.id);return structuredClone(change.before);
 });
}
module.exports={base,noteToV71,fileToV71,searchToV71};
