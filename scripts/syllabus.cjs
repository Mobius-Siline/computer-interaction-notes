/* One map for the homepage, paper references and chapter deep links. */
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
module.exports=function syllabus({version,exam},groups,notes,references){
  const byId=new Map(notes.map(n=>[n.id,n])),codes=new Set(),pages=new Map();
  const url=page=>exam.pdf+'#page='+(page+exam.pageOffset);
  if(!Number.isInteger(exam.year)||!Number.isInteger(exam.firstPage)||!Number.isInteger(exam.lastPage)||!Number.isInteger(exam.pageOffset)||exam.firstPage>exam.lastPage||![exam.pdf,exam.notice].every(u=>new URL(u).origin==='https://www.sdzk.cn'))throw Error('Invalid exam source');
  const html=groups.map((group,i)=>{
    const items=group.items.map(item=>{
      const {page,endPage=page,code,targets,summary,labels={}}=item;
      const range=endPage===page?String(page):page+'–'+endPage;
      if(!Number.isInteger(endPage)||endPage<page||endPage>exam.lastPage||Object.keys(labels).some(key=>!targets.includes(key)||!labels[key].trim()))throw Error('Invalid page or label '+code);
      if(codes.has(code)||!Number.isInteger(page)||page<exam.firstPage||!targets.length||new Set(targets).size!==targets.length)throw Error('Invalid requirement '+code);
      codes.add(code);
      const links=targets.map(target=>{
        const [,id,index]=/^([a-z0-9-]+?)(?:--point-(\d+))?$/.exec(target)||[];
        const note=byId.get(id);
        if(!note||(index!==undefined&&!note.points[index]))throw Error('Invalid syllabus anchor '+target);
        if(!pages.has(id))pages.set(id,new Map());
        const refs=pages.get(id);
        if(!refs.has(range))refs.set(range,{page,codes:new Set()});
        refs.get(range).codes.add(code);
        const label=labels[target]||note.pointPresentation?.[index]?.title||note.title;
        return `<a href="./chapter${note.chapter}.html?v=${version}#${target}"><span>第${note.chapter}章</span>${escape(label)}</a>`;
      });
      return `<li><p><b>${escape(code)}</b> ${escape(summary)}</p><div>${links.join('')}</div><a class="exam-page" href="${escape(url(page))}" target="_blank" rel="noreferrer" aria-label="${escape(code)} 考试院原文，印刷第 ${range} 页（PDF）">考纲原文 · 印刷第 ${range} 页 ↗</a></li>`;
    });
    return `<details id="syllabus-${i+1}"><summary>${escape(group.title)}<small>${items.length} 项</small></summary><ol>${items.join('')}</ol></details>`;
  });
  for(const [id,refs]of pages)references[id]=[
    ...[...refs].map(([range,{page,codes}])=>[`山东省 ${exam.year} 年考试要求 · 计算机 ${[...codes].join('、')}（印刷第 ${range} 页）`,url(page)]),
    ...(references[id]||[])
  ];
  return {
    examNotice:escape(exam.notice),examYear:exam.year,examDocument:escape(url(exam.firstPage)),
    syllabusCount:codes.size,syllabusSections:html.join('\n')
  };
};
