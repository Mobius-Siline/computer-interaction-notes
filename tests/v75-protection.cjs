// Exact v75 -> formal v74 inverse for historical guards only. Complete approved
// values must match; unknown fields/entries remain live for baseline assertions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=require('./network-v74-protection.json'),root=path.resolve(__dirname,'..');
const hash=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
function restore(value,change,label){
 assert.equal(hash(value),change.afterHash,'v75 '+label+' after');
 assert.ok(Object.hasOwn(change,'before'),'v75 '+label+' before value');
 assert.equal(hash(change.before),change.beforeHash,'v75 '+label+' before');
 return structuredClone(change.before);
}
function fieldsToV74(value,changes,label){
 const copy=structuredClone(value);
 for(const [key,change]of Object.entries(changes||{})){
  assert.ok(Object.hasOwn(copy,key),'v75 '+label+'/'+key+' after presence');
  if(change.beforeExists===false){
   assert.equal(hash(copy[key]),change.afterHash,'v75 '+label+'/'+key+' after');
   assert.equal(Object.hasOwn(change,'before'),false,'v75 absent field has no before value');
   assert.equal(Object.hasOwn(change,'beforeHash'),false,'v75 absent field has no before hash');
   delete copy[key];
  }else{
   assert.ok(!Object.hasOwn(change,'beforeExists')||change.beforeExists===true,'v75 '+label+'/'+key+' before presence');
   copy[key]=restore(copy[key],change,label+'/'+key);
  }
 }
 return copy;
}
const noteToV74=note=>fieldsToV74(note,base.delta.notes[note.id],note.id);
const searchEntriesToV74=entries=>entries.map(entry=>base.delta.search[entry.id]?restore(entry,base.delta.search[entry.id],'search '+entry.id):structuredClone(entry));
// Retain the formal source's nonnumeric presentation-key order. Unknown/new
// keys are appended, never discarded by the serializer or inverse.
function chapter6Bytes(notes){
 const encode=(value,depth,order)=>{
  if(!value||typeof value!=='object')return JSON.stringify(value);
  const pad='  '.repeat(depth),next=pad+'  ';
  if(Array.isArray(value))return value.length?'[\n'+value.map(v=>next+encode(v,depth+1)).join(',\n')+'\n'+pad+']':'[]';
  let keys=Object.keys(value);
  if(order)keys=[...order.filter(k=>Object.hasOwn(value,k)),...keys.filter(k=>!order.includes(k))];
  return keys.length?'{\n'+keys.map(k=>next+JSON.stringify(k)+': '+encode(value[k],depth+1,k==='pointPresentation'?base.pointPresentationKeyOrder[value.id]:null)).join(',\n')+'\n'+pad+'}':'{}';
 };
 return encode(notes,0)+'\n';
}
function projectFileToV74(file,bytes){
 if(!['content/chapter6.json','content/references.json','site.config.json'].includes(file))return bytes;
 const text=bytes.toString(),value=JSON.parse(text);assert.equal(text,file==='content/chapter6.json'?chapter6Bytes(value):JSON.stringify(value,null,2)+'\n','v75 canonical bytes: '+file);
 let result;
 if(file==='content/chapter6.json')result=value.map(noteToV74);
 if(file==='content/references.json')result=fieldsToV74(value,base.delta.references,'references');
 if(file==='site.config.json'){assert.equal(value.version,75,'v75 exact release');result=restore(value,base.delta.config,'config');assert.equal(result.version,74);}
 return file==='content/chapter6.json'?chapter6Bytes(result):JSON.stringify(result,null,2)+'\n';
}
const fileToV74=file=>projectFileToV74(file,fs.readFileSync(path.join(root,file)));
const searchToV74=()=>searchEntriesToV74(JSON.parse(fs.readFileSync(path.join(root,'generated/search-index.json'))));
module.exports={base,noteToV74,fileToV74,searchToV74,projectFileToV74,searchEntriesToV74,chapter6Bytes};
