// Exact v73 -> formal v72 projection. Only approved fields are restored;
// every other value stays live for the existing historical guards to validate.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=require('./powerpoint-v72-protection.json'),root=path.resolve(__dirname,'..');
const {fileToV73,noteToV73,searchToV73}=require('./v74-protection.cjs');
const hash=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
function restore(value,change,label){
 assert.equal(hash(value),change.afterHash,'v73 '+label+' after');
 assert.equal(hash(change.before),change.beforeHash,'v73 '+label+' before');
 return structuredClone(change.before);
}
function fieldsToV72(value,changes,label){
 const copy=structuredClone(value);
 for(const [key,change]of Object.entries(changes||{}))copy[key]=restore(copy[key],change,label+'/'+key);
 return copy;
}
function projectNoteToV72(note){return fieldsToV72(note,base.delta.notes[note.id],note.id);}
function noteToV72(note){return projectNoteToV72(noteToV73(note));}
function searchEntriesToV72(entries){return entries.map(entry=>base.delta.search[entry.id]?restore(entry,base.delta.search[entry.id],'search '+entry.id):structuredClone(entry));}
// Source JSON preserves historical numeric presentation-key order. JSON.stringify
// sorts those keys, so serialize this one object using the baseline key order;
// unknown/new keys remain live and are appended, never omitted.
function chapter5Bytes(notes){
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
function projectFileToV72(file,bytes){
 if(!['content/chapter5.json','content/references.json','site.config.json'].includes(file))return bytes;
 const text=bytes.toString(),value=JSON.parse(text);assert.equal(text,file==='content/chapter5.json'?chapter5Bytes(value):JSON.stringify(value,null,2)+'\n','v73 canonical bytes: '+file);
 let result;
 if(file==='content/chapter5.json')result=value.map(projectNoteToV72);
 if(file==='content/references.json')result=fieldsToV72(value,base.delta.references,'references');
 if(file==='site.config.json'){assert.equal(value.version,73,'v73 exact release');result=restore(value,base.delta.config,'config');assert.equal(result.version,72);}
 return file==='content/chapter5.json'?chapter5Bytes(result):JSON.stringify(result,null,2)+'\n';
}
const fileToV72=file=>projectFileToV72(file,fileToV73(file));
const searchToV72=()=>searchEntriesToV72(searchToV73());
module.exports={base,noteToV72,fileToV72,searchToV72,projectFileToV72,searchEntriesToV72};
