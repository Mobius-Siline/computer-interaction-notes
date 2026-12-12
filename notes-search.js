/* Search canonical text only; simulation state never changes the index. */
(() => {
  'use strict';
  const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Treat the pair as one source identity. A year elsewhere in the same
  // note, its reference titles or the wording of a worked example cannot qualify.
  function parseQuery(query){
    const keys=new Set();
    const body=normalize(query).replace(/(^|[^\d])(20\d{2}) *(?:年 *(?:第 *)?|[-/·] *(?:第 *)?| +(?:第 *)?|第 *)0*(\d{1,3})(?!\d| *[年月日周届分章页]|[./-]\d)(?: *题)?/g,
      (_,lead,year,q)=>{keys.add(year+'-'+Number(q));return lead+' ';});
    const terms=[...new Set(body.split(' ').filter(Boolean))];
    const labels=[...keys].map(k=>k.replace('-',' 第')+'题');
    return {keys:[...keys],terms,labels};
  }
  const indexes = new WeakMap();
  function prepare(entries){
    if(!indexes.has(entries))indexes.set(entries,entries.map(entry=>({
      entry,title:normalize(entry.title),
      text:normalize([entry.title,...(entry.aliases||[]),...entry.fields.flatMap(f=>[f.title||'',...(f.aliases||[]),f.text])].join(' ')),
      fields:entry.fields.map((field,order)=>({field,order,text:normalize([field.title||'',...(field.aliases||[]),field.text].join(' '))}))
    })));
    return indexes.get(entries);
  }
  function search(entries,query){
    const {terms,keys,labels}=parseQuery(query);
    if(!terms.length&&!keys.length)return [];
    return prepare(entries).flatMap(({entry,title,text,fields})=>{
      if(!keys.every(k=>entry.sourceKeys?.includes(k))||!terms.every(t=>text.includes(t)))return [];
      const ranked=fields.map(({field,order,text})=>{
        const source=keys.length&&field.anchor===entry.id+'--sources';
        return {...field,order,score:terms.filter(t=>text.includes(t)).length+(source?1:0),
          ...(source?{title:labels.join('、')+' · 来源与核验记录'}:{})};
      }).sort((a,b)=>b.score-a.score||a.order-b.order);
      const field=ranked[0];if(!field)return [];
      const score=terms.reduce((n,term)=>n+(title.includes(term)?5:0),0)+field.score;
      return [{...entry,field,matches:ranked.filter(f=>f.score>0),score}];
    }).sort((a,b)=>b.score-a.score||(a.chapter||99)-(b.chapter||99));
  }
  // Normalization may collapse many characters or expand one (e.g. ㎏).
  // Map the matched units back to the original graphemes before slicing/escaping.
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  const units=raw=>segmenter?segmenter.segment(raw):Array.from(raw,segment=>({segment}));
  function mapped(raw){
    const normalized=normalize(raw);
    if(raw.length===normalized.length&&!/[\uD800-\uDFFF\u0300-\u036F\uFE00-\uFE0F]/.test(raw)&&
       !/\s{2}|^\s|\s$/.test(raw)&&!/[^\x00-\x7F\u3000-\u303F\u3400-\u9FFF\uFF01-\uFF5E]/.test(raw))
      return {text:normalized,start:i=>i,end:i=>i};
    const starts=[],ends=[];
    let offset=0,lastSpace=false;
    for(const {segment}of units(raw)){
      const end=offset+segment.length;
      for(const ch of segment.normalize('NFKC').toLowerCase()){
        const space=/\s/.test(ch);
        if(space&&(!starts.length||lastSpace)){if(starts.length)ends[ends.length-1]=end;continue;}
        for(let j=0;j<ch.length;j++){starts.push(offset);ends.push(end);}
        lastSpace=space;
      }
      offset=end;
    }
    return {text:normalized,start:i=>starts[i]??raw.length,end:i=>ends[i-1]??0};
  }
  function marks(query){
    const {terms,labels}=parseQuery(query);
    return [...labels,...terms].sort((a,b)=>b.length-a.length);
  }
  const snippet = (text, query, length = 150) => {
    const raw=String(text??''),map=mapped(raw);
    const hits=marks(query).map(t=>map.text.indexOf(t)).filter(i=>i>=0);
    const first=hits.length?Math.min(...hits):0;
    const pos=Math.max(0,first-35),last=Math.min(map.text.length,pos+length);
    const start=pos?map.start(pos):0,end=last<map.text.length?map.end(last):raw.length;
    return (start?'…':'')+raw.slice(start,end)+(end<raw.length?'…':'');
  };
  const fieldSnippet = (field, query, length = 150) => {
    const {terms}=parseQuery(query),body=String(field.text||'');
    const missingFromBody=terms.filter(term=>!normalize(body).includes(term));
    const labels=[...new Set([field.title||'',...(field.aliases||[])])]
      .filter(label=>label&&missingFromBody.some(term=>normalize(label).includes(term)));
    return (labels.length?'命中入口：'+labels.join(' / ')+'。':'')+snippet(body,query,length);
  };
  function highlight(text,query){
    const raw=String(text??''),terms=marks(query);
    if(!terms.length)return escape(raw);
    const map=mapped(raw),ranges=[];
    for(const term of terms){
      for(let pos=map.text.indexOf(term);pos>=0;pos=map.text.indexOf(term,pos+term.length)){
        ranges.push([map.start(pos),map.end(pos+term.length)]);
      }
    }
    let out='',last=0;
    for(const [start,end]of ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
      if(start<last)continue;
      out+=escape(raw.slice(last,start))+'<mark>'+escape(raw.slice(start,end))+'</mark>';
      last=end;
    }
    return out+escape(raw.slice(last));
  }
  window.NOTE_SEARCH={normalize,escape,parseQuery,search,snippet,fieldSnippet,highlight};
})();
