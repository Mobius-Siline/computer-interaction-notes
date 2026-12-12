'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {read,noteToV75}=require('./v77-protection.cjs');
module.exports=({env,open,click,change,homeEnv,typeGlobal})=>{
  const rows=el=>[...el.querySelectorAll('tbody tr')].map(r=>r.textContent);
  const input=(e,c,key,value)=>{
    const el=c.querySelector(`[data-field="${key}"]`);
    el.value=value;
    el.dispatchEvent(new e.w.Event('input',{bubbles:true}));
  };
  test('v77 homepage leads to the official exam and year-question results without losing focus',async()=>{
    const e=homeEnv('https://notes.example/index.html#syllabus-2');
    try{
      assert.equal(e.d.querySelector('.official-link').href,JSON.parse(read('site.config.json')).exam.notice);
      assert.ok(e.d.getElementById('syllabus').open&&e.d.getElementById('syllabus-2').open);
      assert.equal(e.d.querySelectorAll('#syllabus li').length,53);
      assert.equal(e.d.querySelectorAll('#syllabus li div a').length,238);
      const paper=[...e.d.querySelectorAll('#syllabus .exam-page')];
      const guide=JSON.parse(read('content/syllabus.json')).flatMap(g=>g.items);
      assert.equal(paper.length,53);
      const {pdf,pageOffset}=JSON.parse(read('site.config.json')).exam;
      guide.forEach(({page,endPage},i)=>{
        assert.equal(paper[i].href,pdf+'#page='+(page+pageOffset));
        assert.ok(paper[i].textContent.includes(page+(endPage?'–'+endPage:'')));
      });
      const box=e.d.getElementById('global-search');box.focus();
      typeGlobal(e,'２０２３ 年第３２题 数据');await new Promise(setImmediate);
      const hits=e.d.querySelectorAll('.search-result');
      assert.equal(hits.length,1);
      assert.match(hits[0].href,/chapter1\.html.*#y2025q23--/);
      assert.equal(e.d.activeElement,box);
      typeGlobal(e,'2027年1题');await new Promise(setImmediate);
      assert.equal(e.d.querySelectorAll('.search-result').length,0);
    }finally{e.dom.window.close();}
  });

  test('v77 all 138 appended points and all 238 guide destinations exist in the live chapter DOM and navigation',()=>{
    const guide=JSON.parse(read('content/syllabus.json')).flatMap(g=>g.items);
    let paragraphs=0,targets=0;
    for(let ch=1;ch<=11;ch++){
      const e=env(ch);
      try{
        for(const note of e.w.NOTES.notes){
          const old=noteToV75(note);
          for(let i=old.points.length;i<note.points.length;i++){
            const id=note.id+'--point-'+i,target=e.d.getElementById(id);
            assert.ok(target,id);
            assert.equal(target.closest('details'),null,id);
            assert.ok(target.textContent.includes(note.pointPresentation[i].title),id);
            assert.ok(e.d.querySelector(`#drawer a[href="#${id}"]`),id+' drawer');
            assert.ok(e.d.querySelector(`#${note.id} .note-subtopics a[href="#${id}"]`),id+' local');
            assert.ok(e.w.NOTE_SEARCH.search(e.w.NOTE_SEARCH_ENTRIES,note.pointPresentation[i].title)
              .find(n=>n.id===note.id)?.matches.some(f=>f.anchor===id),id);
            paragraphs++;
          }
          const source=e.d.getElementById(note.id+'--sources');
          for(const item of guide)for(const dest of item.targets){
            if(dest.split('--')[0]!==note.id)continue;
            assert.ok(e.d.getElementById(dest),dest);
            assert.ok([...source.querySelectorAll('a')].some(a=>a.textContent.includes(item.code)&&a.textContent.includes('印刷第 '+item.page+(item.endPage?'–'+item.endPage:'')+' 页')&&a.hash==='#page='+(item.page+1)),dest+' paper link');
            targets++;
          }
        }
      }finally{e.dom.window.close();}
    }
    assert.deepEqual([paragraphs,targets],[138,238]);
  });

  test('v77 large and fractional units and live code points keep editing in place',()=>{
    const e=env(1);
    try{
      const a=open(e,'y2025q2'),el=a.querySelector('[data-field="char"]');el.focus();
      input(e,a,'char','A😀B');assert.equal(e.d.activeElement,el);
      assert.match(a.querySelector('[data-preview-value]').textContent,/3 个码位.*4 个 UTF-16 码元.*6 字节/);
      input(e,a,'char','');assert.match(a.querySelector('[data-preview-value]').textContent,/请先输入/);
      const b=open(e,'merged-3');change(e,b,'mode','size');change(e,b,'unit','MiB');
      input(e,b,'amount','2.25');assert.match(b.querySelector('.lab-output').textContent,/2,359,296 B/);
      assert.ok(b.querySelector('[data-field="amount"]').checkValidity());
      const c=open(e,'y2026q41');input(e,c,'raw','101.101');assert.match(c.querySelector('[data-preview-value]').textContent,/5\.625/);
      input(e,c,'raw','1x');assert.match(c.querySelector('[data-preview-value]').textContent,/请输入/);
    }finally{e.dom.window.close();}
  });

  test('v77 device filenames, sleep and quota changes apply only on valid actions',()=>{
    const e=env(2);
    try{
      const a=open(e,'syllabus-windows-selection');
      for(const v of ['COM¹.txt','LPT²','NUL.tar.gz','COM10']){
        change(e,a,'name',v);click(a,'new');
        assert.equal(a.querySelectorAll('.lab-selection-list button').length,v==='COM10'?6:5);
      }
      const b=open(e,'y2025q33');click(b,'copy');click(b,'sleep');
      for(const action of ['copy','cut','paste','clear'])assert.ok(b.querySelector(`[data-lab-act="${action}"]`).disabled);
      click(b,'sleep');click(b,'paste');assert.match(b.querySelector('[data-field="targetText"]').value,/复习计算机/);
      const c=open(e,'y2026q33');change(e,c,'quota','1');assert.equal(rows(c).length,2);
      click(c,'applyQuota');assert.equal(rows(c).length,1);assert.equal(c.querySelector('[data-current-driver]').textContent,'2.0');
    }finally{e.dom.window.close();}
  });

  test('v77 Word ignores invalid refresh and print drafts, distinguishes linked windows from a snapshot',()=>{
    const e=env(3);
    try{
      const a=open(e,'y2022q69');
      for(const [raw,want]of [['','898'],['0','0'],['898.5','0'],['1223','1223']]){
        change(e,a,'source',raw);click(a,'refresh');
        assert.equal([...a.querySelectorAll('.lab-word tbody tr td')].at(-1).textContent.trim(),want);
      }
      const b=open(e,'syllabus-word-print-controls');
      for(const copies of ['','1.5','6','2']){
        change(e,b,'copies',copies);click(b,'preview');
        assert.equal(b.querySelectorAll('.lab-mini-deck').length,copies==='2'?1:0);
      }
      const c=open(e,'merged-5');
      for(const act of ['newWindow','arrange','snapshot','switchWindow','splitWindow'])click(c,act);
      change(e,c,'title','示例改动');
      const windows=c.querySelectorAll('[data-word-window]');
      assert.equal(windows.length,2);
      for(const view of windows)assert.match(view.textContent,/示例改动/);
      assert.doesNotMatch(c.querySelector('[data-word-snapshot]').textContent,/示例改动/);
    }finally{e.dom.window.close();}
  });

  test('v77 Excel reference changes, code units and import destinations produce distinct results',()=>{
    const e=env(4);
    try{
      const a=open(e,'y2025q50');
      for(const [formula,want]of [['=MONTH(B3)',['3','6','11']],['=MONTH($B$3)&"月"',['3月','3月','3月']],['=MONTH(B4)',Array(3).fill('未支持此写法')]]){
        change(e,a,'formula',formula);click(a,'fill');
        assert.deepEqual([...a.querySelectorAll('[data-month-value]')].map(c=>c.textContent),want);
      }
      const b=open(e,'y2020q56');change(e,b,'text','A😀B');change(e,b,'start','2');change(e,b,'count','1');
      assert.match(b.querySelector('[data-extract-result]').textContent,/U\+D83D/);
      change(e,b,'countMode','modern');assert.equal(b.querySelector('[data-extract-result]').textContent,'😀');
      const c=open(e,'y2021q47');for(const step of ['start','next','next'])click(c,step);
      change(e,c,'destination','busy');click(c,'finish');assert.match(c.querySelector('.lab-output').textContent,/未覆盖/);
      change(e,c,'destination','free');click(c,'finish');click(c,'newRow');
      assert.match(c.textContent,/已载入 2 条/);click(c,'reload');assert.match(c.textContent,/已载入 3 条/);
    }finally{e.dom.window.close();}
  });

  test('v77 PowerPoint theme scope, timing, media limits and independent SmartArt copies',()=>{
    const e=env(5);
    try{
      const a=open(e,'y2020q53');
      const colors=()=>[...a.querySelectorAll('[data-lab] tbody tr td:nth-child(2)')].map(td=>td.textContent.trim()[0]).join('');
      click(a,'page',2);click(a,'chooseTheme','blue');assert.equal(colors(),'晴晴晴晴');
      change(e,a,'assist',true);click(a,'page',3);click(a,'chooseTheme','violet');assert.equal(colors(),'晴紫紫晴');
      change(e,a,'assist',false);click(a,'page',2);click(a,'chooseTheme','pink');assert.equal(colors(),'晴樱樱晴');
      const b=open(e,'y2026q55');click(b,'routeStart','custom');click(b,'routeTime');
      assert.match(b.textContent,/当前第 1 页/);change(e,b,'timing',true);
      for(const i of [4,5,6,1]){click(b,'routeTime');assert.ok(b.textContent.includes(`当前第 ${i} 页`));}
      const c=open(e,'y2023q35');change(e,c,'trimStart','0');change(e,c,'trimEnd','4.078');
      assert.match(c.textContent,/4\.078 秒/);change(e,c,'trimStart','4.08');assert.match(c.textContent,/终点须晚于起点/);
      const d=open(e,'y2025q53');for(const op of ['add','demote','duplicateArt','convertText'])click(d,op);
      assert.equal(d.querySelectorAll('[data-art-copy="text"] p').length,4);
      click(d,'rebuildArt');click(d,'convertShapes');
      assert.ok(d.querySelector('[data-art-copy="shapes"]'));assert.equal(d.querySelector('[data-lab-act="rebuildArt"]'),null);
    }finally{e.dom.window.close();}
  });

  test('v77 IPv4 boundaries, DNS cache and text retrieval recompute from each input',()=>{
    const e=env(6);
    try{
      const ip=open(e,'y2023q17');
      for(const [addr,prefix,expected]of [['192.168.010.8','24','前导零'],['10.0.0.1','24','10.0.0.0'],['224.0.0.1','24','组播'],['10.1.2.3','31','均可作端点'],['10.1.2.3','32','单个 IPv4']]){
        change(e,ip,'ip',addr);change(e,ip,'prefix',prefix);
        assert.ok(ip.querySelector('[data-lab]').textContent.includes(expected),addr);
      }
      const dns=open(e,'y2021q28');click(dns,'query');
      change(e,dns,'domain','video.example');assert.doesNotMatch(dns.querySelector('[data-dns-answer]').textContent,/192\.0\.2/);
      click(dns,'query');assert.match(dns.querySelector('[data-dns-answer]').textContent,/AAAA/);
      change(e,dns,'domain','text.example');click(dns,'query');assert.match(dns.querySelector('[data-lab]').textContent,/未找到/);
      const search=open(e,'y2026q28');change(e,search,'mode','near');
      for(const [order,gap,count]of [['true','0',1],['false','0',2],['true','1',2],['false','1',3],['false','3',4]]){
        change(e,search,'ordered',order);change(e,search,'gap',gap);
        assert.equal([...search.querySelectorAll('[data-lab] td')].filter(td=>td.textContent.includes('✓ 匹配')).length,count);
      }
      change(e,search,'gap','1.5');assert.equal(search.querySelector('[data-lab] tbody'),null);
      click(search,'restoreGap');assert.equal(search.querySelector('input[data-field="gap"]').value,'3');
      change(e,search,'mode','truncate');
      for(const [pattern,count]of [['colo?r',2],['colo*r',3],['colo*',6],['colou?',1]]){
        change(e,search,'pattern',pattern);
        assert.ok(search.querySelector('[data-lab]').textContent.includes(`命中 ${count} 条`));
      }
    }finally{e.dom.window.close();}
  });

  test('v77 45000 PCM timings match integer sample counts and seeking to the end never leaves the pause action',()=>{
    const e=env(7);
    try{
      const pcm=e.w.NOTE_LABS.mediaMath.pcm;
      let valid=0;
      for(const rate of [8000,11025,16000,22050,32000,44100,48000,96000,192000]){
        for(let ms=1;ms<=5000;ms++){
          const result=pcm({rate,depth:16,channels:1,duration:String(ms/1000)});
          if((rate*ms)%1000===0){valid++;assert.equal(result?.bytes,rate*ms*2/1000);}
          else assert.equal(result,null);
        }
      }
      assert.equal(valid,30875);
      const a=open(e,'y2024q32');change(e,a,'mode','pcm');change(e,a,'duration','0.07');
      assert.match(a.querySelector('[data-lab]').textContent,/6,174 B/);
      assert.ok(a.querySelector('[data-field="duration"]').checkValidity());
      const b=open(e,'y2023q18');click(b,'play');change(e,b,'position','26');
      assert.match(b.querySelector('[data-lab]').textContent,/等待下载/);
      change(e,b,'position','30');assert.equal(b.querySelector('[data-lab-act="play"]').textContent,'重新播放');
      click(b,'play');assert.match(b.querySelector('[data-lab]').textContent,/正在播放/);
    }finally{e.dom.window.close();}
  });

  test('v77 privacy decisions are independent and an unverified publication stays blocked',()=>{
    const e=env(8);
    try{
      const a=open(e,'y2020q20'),b=open(e,'y2026q30');
      for(const i of [4,5,6,7,8,9])a.querySelector(`[data-sim-choice="${i}"]`).click();
      assert.equal(a.querySelectorAll('.sharing-case button.active').length||a.querySelectorAll('[data-sim-choice].active').length,2);
      const status=()=>b.querySelector('[data-publication-status]').textContent;
      for(const i of [3,1,2,3,0,0,3]){
        b.querySelector(`[data-sim-choice="${i}"]`).click();
        assert.ok(status().includes(i===3?'已拦截':'暂缓发布'));
      }
      assert.match(status(),/年份不符/);assert.match(status(),/未获授权/);
    }finally{e.dom.window.close();}
  });

  test('v77 parallel timing never treats a rounded duration as finished and IoT distinguishes an action from an unchanged actuator',()=>{
    const e=env(9);
    try{
      const a=open(e,'y2026q39'),out=()=>a.querySelector('[data-hpc-result]');
      change(e,a,'time','10');change(e,a,'serial','8');click(a,'start');click(a,'step');
      assert.match(out().textContent,/已完成/);
      change(e,a,'nodes','2');click(a,'allocate');change(e,a,'time','20');change(e,a,'serial','0.0001');
      click(a,'start');click(a,'step');assert.doesNotMatch(out().textContent,/已完成/);assert.match(out().textContent,/10\.00001/);
      const b=open(e,'merged-19');
      for(const [temp,result]of [['30','保持关闭'],['30.0004','切换为开启'],['30.0004','保持开启']]){
        change(e,b,'temperature',temp);
        for(const op of ['sample','upload','decide'])click(b,op);
        assert.ok(b.querySelector('[data-iot-command]').textContent.includes(temp+'℃'));
        click(b,'execute');assert.ok(b.querySelector('.lab-output').textContent.includes(result));
      }
    }finally{e.dom.window.close();}
  });

  test('v77 SQL sorts the selected snapshot and an invalid score addition cannot commit',()=>{
    const e=env(10);
    try{
      const q=open(e,'merged-21');
      click(q,'run');change(e,q,'min','60');click(q,'run');
      const result=()=>rows(q.querySelector('[data-select-result]'));
      assert.deepEqual(result(),['赵敏92','王宁88','李明76']);
      click(q,'loadBook');assert.ok(q.querySelector('[data-select-dirty]'));click(q,'run');
      assert.deepEqual(result(),['赵敏92','王宁88']);
      change(e,q,'min','0');click(q,'run');assert.equal(result().length,3);
      const u=open(e,'y2023q15');
      change(e,u,'method','add');click(u,'preview');click(u,'run');assert.ok(rows(u).includes('02李明61'));
      change(e,u,'method','set');change(e,u,'score','100');click(u,'preview');click(u,'run');
      change(e,u,'method','add');click(u,'preview');assert.ok(u.querySelector('[data-lab-act="run"]').disabled);
      const keys=open(e,'y2023q14');click(keys,'detach');click(keys,'deleteParent');click(keys,'addStudent');
      assert.match(keys.querySelector('[data-lab]').textContent,/外键引用的班级不存在/);
    }finally{e.dom.window.close();}
  });

  test('v77 greedy interval selection and a counterexample to greedy change have separate traces',()=>{
    const e=env(11);
    try{
      const a=open(e,'syllabus-algorithm-strategies'),out=()=>a.querySelector('[data-strategy-result]').textContent;
      click(a,'exercise','activity');click(a,'finishTrace');assert.match(out(),/2 场/);
      click(a,'exercise','coin');click(a,'finishTrace');assert.match(out(),/3＋3/);
    }finally{e.dom.window.close();}
  });
  test('v77 SQL practice links open the matching example once and preserve edited SQL and rows',()=>{
    for(const [source,mode,syntax] of [['y2024q47','alter',/ADD COLUMN remark TEXT/],['y2025q12','insert',/INSERT INTO/]]){
      const e=env(10);
      try{
        const link=open(e,source).querySelector('[data-sql-example]');
        const sql=e.d.getElementById('y2024q36--demo');
        assert.equal(link.dataset.sqlExample,mode);
        link.click();
        assert.equal(e.w.location.hash,'#y2024q36--demo');
        assert.equal(e.d.activeElement,sql);
        assert.equal(sql.querySelector('.simulation-body').hidden,false);
        assert.equal(sql.querySelector('select[data-field="example"]').value,mode);
        assert.match(sql.querySelector('[data-field="sql"]').value,syntax);
        assert.equal(rows(sql.querySelector('table')).length,4);
        assert.equal(sql.querySelectorAll('table thead th').length,3);
        click(sql,'execute');
        const count=mode==='insert'?5:4;
        assert.equal(rows(sql.querySelector('table')).length,count);
        assert.equal(sql.querySelectorAll('table thead th').length,mode==='alter'?4:3);
        const draft='SELECT * FROM students WHERE id = 1;';
        input(e,sql,'sql',draft);
        sql.querySelector('.simulation-toggle').click();
        const other=source==='y2024q47'?'y2025q12':'y2024q47';
        open(e,other).querySelector('[data-sql-example]').click();
        link.click();
        assert.equal(sql.querySelector('.simulation-body').hidden,false);
        assert.equal(sql.querySelector('[data-field="sql"]').value,draft);
        assert.equal(rows(sql.querySelector('table')).length,count);
      }finally{e.dom.window.close();}
    }
  });
  test('v77 an exam section link preserves the relevant group on return',()=>{
    const e=homeEnv();
    try{
      const target=e.d.getElementById('syllabus-4');
      const link=target.querySelector('a[href$="--point-6"]');
      link.addEventListener('click',event=>event.preventDefault());
      link.click();
      assert.equal(e.w.location.hash,'#syllabus-4');
      const next=homeEnv(e.w.location.href);
      try{
        assert.ok(next.d.getElementById('syllabus').open);
        assert.ok(next.d.getElementById('syllabus-4').open);
      }finally{next.dom.window.close();}
    }finally{e.dom.window.close();}
  });
};
