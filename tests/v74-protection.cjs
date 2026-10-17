// Exact v74 -> formal v73 inverse. Only complete approved fields and search
// entries are restored; all other values stay live for the historical guards.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=require('./network-v73-protection.json'),root=path.resolve(__dirname,'..');
const {fileToV74,noteToV74,searchToV74}=require('./v75-protection.cjs');
const hash=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
function restore(value,change,label){
 assert.equal(hash(value),change.afterHash,'v74 '+label+' after');
 assert.equal(hash(change.before),change.beforeHash,'v74 '+label+' before');
 return structuredClone(change.before);
}
function fieldsToV73(value,changes,label){
 const copy=structuredClone(value);
 for(const [key,change]of Object.entries(changes||{}))copy[key]=restore(copy[key],change,label+'/'+key);
 return copy;
}
function projectNoteToV73(note){return fieldsToV73(note,base.delta.notes[note.id],note.id);}
function noteToV73(note){return projectNoteToV73(noteToV74(note));}
function searchEntriesToV73(entries){return entries.map(entry=>base.delta.search[entry.id]?restore(entry,base.delta.search[entry.id],'search '+entry.id):structuredClone(entry));}
// Keep the accepted source's presentation-key order, which is not numeric order.
// New/unknown keys remain present and are appended; they are never discarded.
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
function projectFileToV73(file,bytes){
 if(!['content/chapter6.json','content/references.json','site.config.json'].includes(file))return bytes;
 const text=bytes.toString(),value=JSON.parse(text);assert.equal(text,file==='content/chapter6.json'?chapter6Bytes(value):JSON.stringify(value,null,2)+'\n','v74 canonical bytes: '+file);
 let result;
 if(file==='content/chapter6.json')result=value.map(projectNoteToV73);
 if(file==='content/references.json')result=fieldsToV73(value,base.delta.references,'references');
 if(file==='site.config.json'){assert.equal(value.version,74,'v74 exact release');result=restore(value,base.delta.config,'config');assert.equal(result.version,73);}
 return file==='content/chapter6.json'?chapter6Bytes(result):JSON.stringify(result,null,2)+'\n';
}
const fileToV73=file=>projectFileToV73(file,fileToV74(file));
const searchToV73=()=>searchEntriesToV73(searchToV74());
module.exports={base,noteToV73,fileToV73,searchToV73,projectFileToV73,searchEntriesToV73,projectNoteToV73};
