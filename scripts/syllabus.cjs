/* One map for the homepage, paper references and chapter deep links. */
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
module.exports=function syllabus({version,exam},groups,notes,references){
  const byId=new Map(notes.map(n=>[n.id,n])),codes=new Set(),pages=new Map();
  const url=page=>exam.pdf+'#page='+(page+exam.pageOffset);
  if(!Number.isInteger(exam.year)||![exam.pdf,exam.notice].every(u=>new URL(u).origin==='https://www.sdzk.cn'))throw Error('Invalid exam source');
  const html=groups.map((group,i)=>{
    const items=group.items.map(item=>{
      const {page,code,targets,summary}=item;
      if(codes.has(code)||!Number.isInteger(page)||page<exam.firstPage||!targets.length||new Set(targets).size!==targets.length)throw Error('Invalid requirement '+code);
      codes.add(code);
      const links=targets.map(target=>{
        const [,id,index]=/^([a-z0-9-]+?)(?:--point-(\d+))?$/.exec(target)||[];
        const note=byId.get(id);
        if(!note||(index!==undefined&&!note.points[index]))throw Error('Invalid syllabus anchor '+target);
        if(!pages.has(id))pages.set(id,new Map());
        const refs=pages.get(id);
        if(!refs.has(page))refs.set(page,[]);
        refs.get(page).push(code);
        const label=note.pointPresentation?.[index]?.title||note.title;
        return `<a href="./chapter${note.chapter}.html?v=${version}#${target}"><span>第${note.chapter}章</span>${escape(label)}</a>`;
      });
      return `<li><p><b>${escape(code)}</b> ${escape(summary)}</p><div>${links.join('')}</div></li>`;
    });
    return `<details id="syllabus-${i+1}"><summary>${escape(group.title)}<small>${items.length} 项</small></summary><ol>${items.join('')}</ol></details>`;
  });
  for(const [id,refs]of pages)references[id]=[
    ...[...refs].map(([page,items])=>[`山东省 ${exam.year} 年考试要求 · 计算机 ${items.join('、')}（印刷第 ${page} 页）`,url(page)]),
    ...(references[id]||[])
  ];
  return {
    examNotice:escape(exam.notice),examYear:exam.year,examDocument:escape(url(exam.firstPage)),
    syllabusCount:codes.size,syllabusSections:html.join('\n')
  };
};
