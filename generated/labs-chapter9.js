// Generated from src/labs; edit the corresponding chapter source.
/* Shared lab calculations. Runtime must load first. */
(() => {
'use strict';
const {esc}=window.NOTE_LABS.ui;
const daysBetween=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);
const radixConvert = raw => {
    if(!/^[01]{1,16}(\.[01]{1,12})?$/.test(raw))return null;
    const [whole,frac='']=raw.split('.');
    const left=whole.padStart(Math.ceil(whole.length/4)*4,'0');const right=frac.padEnd(Math.ceil(frac.length/4)*4,'0');
    const groups=x=>x.match(/.{4}/g)||[];
    return {binary:[groups(left).join(' '),groups(right).join(' ')].filter(Boolean).join(' . '),hex:parseInt(whole,2).toString(16).toUpperCase()+(frac?'.'+groups(right).map(x=>parseInt(x,2).toString(16).toUpperCase()).join(''):''),decimal:parseInt(whole,2)+[...frac].reduce((sum,v,i)=>sum+Number(v)*2**(-i-1),0)};
  };
function clusteredChart(labels,series){
    const all=series.flatMap(x=>x.values),max=Math.max(1,...all),group=420/labels.length,bw=Math.min(40,group/(series.length+1));
    return `<svg class="lab-data-chart" viewBox="0 0 480 270" role="img" aria-label="簇状柱形图"><line x1="40" x2="460" y1="220" y2="220" stroke="#687482"/>${labels.map((label,i)=>series.map((x,j)=>{const h=Number(x.values[i])/max*165,xp=40+i*group+15+j*bw;return `<rect x="${xp}" y="${220-h}" width="${bw-5}" height="${h}" fill="${x.color}"/><text x="${xp+(bw-5)/2}" y="${210-h}" text-anchor="middle">${x.values[i]}</text>`;}).join('')+`<text x="${40+i*group+group/2}" y="244" text-anchor="middle">${esc(label)}</text>`).join('')}</svg><div class="lab-chart-legend">${series.map(x=>`<span><i style="background:${x.color}"></i>${esc(x.name)}</span>`).join('')}</div>`;
  }
Object.assign(window.NOTE_LABS,{radixConvert,daysBetween,clusteredChart});
})();

/* Independent comparisons are labelled as such; they do not imitate saved operations. */
(() => {
  'use strict';
  const {register,ui}=window.NOTE_LABS;
  const {btn,table,output,esc}=ui;
  const comparisons={
    'syllabus-word-smartart':[
      ['流程布局','按步骤组织内容',[['登记 → 审核 → 归档','依次进行的三步'],['增加步骤','选相邻形状，再从设计中添加形状']]],
      ['层次布局','表示上下级关系',[['学校 → 院系 → 班级','不是按时间排列的三个动作'],['修改对象','先分清文字、形状与整幅SmartArt']]],
      ['截图后的流程','只剩画面快照',[['图片','可以缩放、裁剪'],['结构','不能再按SmartArt节点添加形状']]]
    ],
    'syllabus-word-screen-clipping':[
      ['可用视窗','插入一个完整窗口的快照',[['准备','打开目标窗口，保持未最小化'],['入口','Word → 插入 → 屏幕截图 → 选择窗口缩略图']]],
      ['屏幕剪辑','只插入拖选的矩形区域',[['选择','拖出需要的对话框或局部内容'],['结果','插入的是图片，源窗口改变不会同步修改它']]]
    ],
    'syllabus-media-edit-export':[
      ['编辑工程','保留剪辑结构供继续修改',[['保存','轨道、片段位置、效果与素材引用'],['迁移','同时核对所需素材，工程文件不一定内含全部媒体']]],
      ['导出音频','产生可播放的声音文件',[['设置','格式、声道与编码参数'],['检查','预听起止点，多轨按需要混合']]],
      ['导出视频','产生按时间播放的成片',[['设置','分辨率、帧率、编码与保存位置'],['检查','重新播放，核对起止画面、音画同步']]]
    ],
    'syllabus-document-coauthor':[
      ['共享查看链接','同一份云端文档',[['参与者','可以阅读，不能直接改正文'],['讨论与编辑','需要相应功能及权限；查看权不等于编辑权']]],
      ['共享编辑链接','同一份云端文档',[['参与者','具备编辑权限时可协同修改'],['收尾','核对同步状态与版本，避免相互覆盖']]],
      ['发送附件','每位接收者得到独立副本',[['内容位置','改动保存在各自文件中'],['合并','需要另外汇总，不能自动视为共同编辑']]],
      ['批注与修订','讨论和审阅是不同动作',[['批注','提出意见，不直接替换正文'],['修订','记录文字增删，接受或拒绝决定最终文本']]]
    ],
    'syllabus-office-exchange':[
      ['DOCX','继续编辑结构化文档',[['保留','段落样式、表格、图片等文档结构'],['核对','跨软件打开后检查字体、分页和对象']]],
      ['TXT','交换纯文本',[['保留','字符与换行'],['不保留','复杂版面、字符富格式和嵌入图片']]],
      ['PDF','按固定页面阅读或打印',[['重点','检查导出后的页数和版面'],['编辑','PDF可有编辑工具，但不等于保留完整Word源结构']]]
    ],
    'syllabus-quantum-basics':[
      ['经典比特','取0或1',[['表示','以确定的二值状态编码'],['读取','读取该比特的值']]],
      ['量子基态','计算基测量为对应结果',[['|0⟩','理想计算基测量得到0'],['|1⟩','理想计算基测量得到1']]],
      ['等幅叠加态','一次测量仍只有一个结果',[['每次重新制备等幅叠加态','分别有50%的概率得到0和1'],['不能推出','一次性读取所有可能答案']]],
      ['纠缠','多个量子系统有不可独立分解的关联',[['利用','量子信息处理中的关联资源'],['边界','不能据此超光速发送可控消息']]]
    ],
    'syllabus-mobile-communication':[
      ['蜂窝上网','手机通过移动通信网络接入',[['终端到网络','蜂窝无线链路'],['体验','受覆盖、终端能力与网络负载影响']]],
      ['手机热点','笔记本到互联网分为两段',[['笔记本 → 手机','通常是Wi-Fi'],['手机 → 运营商','移动通信网络；不是5 GHz Wi-Fi']]],
      ['5G应用方向','三个方向关注不同目标',[['增强移动宽带','高数据速率业务'],['大规模机器通信','大量设备连接'],['超可靠低时延通信','对时效与可靠性敏感的业务']]]
    ]
  };
  for(const note of window.NOTES.notes){
    const cases=comparisons[note.id];if(!cases)continue;
    register([note.id],note.title,'选择一个独立情境，观察对象、作用与结果的对应关系。',{scenario:0},s=>
      `<div class="lab-controls">${cases.map((entry,i)=>btn(esc(entry[0]),'scenario',i,`aria-pressed="${s.scenario===i}"`)).join('')}</div>`+
      table(['观察对象','含义'],cases[s.scenario][2].map(row=>row.map(esc)))+output(esc(cases[s.scenario][1]))+
      '<p class="core-caption">独立情境对照 · 切换情境用于比较概念。</p>',(s,a,v)=>{if(a==='scenario')s.scenario=Number(v);});
  }
})();

/* A local hash-chain experiment; consensus and access policy remain separate concepts. */
(() => {
  'use strict';
  const {register,registry,ui}=window.NOTE_LABS;
  const {btn,field,select,table,output,esc}=ui;
  // Intentionally a small teaching checksum, never presented as a cryptographic hash.
  const digest=(text,previous)=>{let h=2166136261;for(const char of previous+'|'+text)h=Math.imul(h^char.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0');};
  const seed=()=>{let previous='00000000';return ['甲向乙转账10','乙向丙转账4','丙向丁转账2'].map(text=>{const block={text,previous,hash:digest(text,previous)};previous=block.hash;return block;});};
  register(['merged-17'],'修改历史记录，逐块检查关联','编辑任意区块的交易文字，比较当前摘要与保存摘要；切换准入方式不会修复数据。',{
    blocks:seed(),mode:'public',message:'每块保存交易、前块摘要与自身摘要。'
  },s=>{
    const valid=s.blocks.map((b,i)=>b.hash===digest(b.text,b.previous)&&b.previous===(i?s.blocks[i-1].hash:'00000000'));
    return `<div class="lab-controls">${select('mode','准入方式',s.mode,[['public','公有链：开放参与'],['permissioned','许可链：按授权参与']])}</div>`+
      table(['区块 / 可编辑交易','保存的前块摘要','保存摘要 / 当前计算','检查'],s.blocks.map((b,i)=>[field('block'+i,'区块'+(i+1),b.text,'text','maxlength="60"'),b.previous,`${b.hash}<br>${digest(b.text,b.previous)}`,valid[i]?'一致':'不一致']))+
      `<div class="lab-controls">${btn('只重算第1块摘要','rehash')}${btn('检查整条链','verify')}</div>`+
      output(esc(s.message))+`<p>当前链：<b>${valid.every(Boolean)?'本地关联完整':'发现被改动的记录或断开的关联'}</b></p>`+
      '<p class="core-caption">示例校验值显示为 8 个十六进制数字（32 比特），仅用于看清关联，不具备密码学安全性。重算本地摘要不代表网络认可修改；真实区块链还需要密码学哈希、共识和对应准入规则。</p>';
  },(s,a)=>{if(a==='rehash'){const b=s.blocks[0];b.hash=digest(b.text,b.previous);s.message='第1块摘要已更新。后续区块仍保存旧摘要时，关联检查将失败。';}if(a==='verify'){const broken=s.blocks.flatMap((b,i)=>b.hash!==digest(b.text,b.previous)||b.previous!==(i?s.blocks[i-1].hash:'00000000')?[i+1]:[]);s.message=broken.length?'不一致区块：'+broken.join('、')+'。':'本地各块摘要与链接一致；这不替代网络共识。';}},
    (s,k,v)=>{if(k==='mode'){s.mode=v;s.message='只改变参与规则，已修改的交易和摘要保持原状。';}else if(/^block[0-2]$/.test(k)){s.blocks[Number(k.slice(5))].text=v;s.message='交易已修改，保存摘要尚未重算。';}});
})();

/* Bounded teaching models: resource allocation vs parallel work, and IoT event snapshots.
 * No cloud/device connection, real-time simulation, benchmark or process control. */
(() => {
  'use strict';
  const {register,ui}=window.NOTE_LABS;
  const {btn,field,select,table,output,coach,esc}=ui;
  const controls=x=>`<div class="lab-controls">${x}</div>`;
  const number=(v,min,max,integer=false)=>{if(String(v).trim()==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max&&(!integer||Number.isInteger(n))?n:null;};
  // Four decimal places per input. The largest tick count for the controls
  // below is < 6.5e14, safely below Number.MAX_SAFE_INTEGER.
  const scale=10000;
  const scaled=(v,min,max)=>{
    const n=number(v,min,max);
    if(n===null)return null;
    const ticks=Math.round(n*scale);
    return ticks/scale===n?ticks:null;
  };
  const fmt=n=>Number(n.toPrecision(15)).toString();
  function task(nodes,time,serial,overhead){
    const units=100*scale*scale*nodes;
    const single=time*serial*nodes;
    const parallel=time*(100*scale-serial);
    const work=single+parallel;
    const extra=overhead*(nodes-1)*100*scale*nodes;
    const ticks=work+extra;
    return {time:time/scale,nodes,units,single,parallel,work,ticks,clock:0,
      serialTime:single/units,parallelTime:parallel/units,extra:extra/units,total:ticks/units,elapsed:0};
  }
  register(['y2026q39'],'先取得资源，再看任务能并行多少','改变节点数、串行比例和协调开销，观察已分配资源、任务进度与估算耗时。',{
    instance:{released:false,cpu:2,memory:4},service:'IaaS',supply:'local',nodes:'4',allocated:1,time:'100',serial:'20',overhead:'0',run:null,last:null,message:'初始有1个节点可用。修改申请数后要先分配资源，任务才会使用新节点数。'
  },s=>{
    const run=s.run,show=run||s.last;
    let result='';
    if(show){
      const parallelDone=show.parallel>0?Math.min(1,Math.max(0,(show.clock-show.single)/show.parallel)):null;
      const stage=show.clock===show.ticks?'已完成':show.clock<show.single?'串行部分':show.clock<show.work?'并行部分':'协调开销';
      result=`<section class="ext-dataset" data-hpc-result data-seconds="${show.total}" data-speedup="${show.time/show.total}" data-nodes="${show.nodes}" data-elapsed="${show.elapsed}"><h4>${run?'本次任务':'上次已完成任务'}：${stage}</h4>`+
        table(['任务快照','值'],[['使用节点',String(show.nodes)],['串行部分',fmt(show.serialTime)+'秒'],['均分后的并行部分',fmt(show.parallelTime)+'秒'],['本例协调开销',fmt(show.extra)+'秒'],['总耗时估算',fmt(show.total)+'秒'],['相对单节点基准的加速比',fmt(show.time/show.total)+'倍'],['教学时钟',fmt(show.elapsed)+' / '+fmt(show.total)+'秒'],['剩余时间',fmt((show.ticks-show.clock)/show.units)+'秒']])+
        (parallelDone===null?'<p data-hpc-no-parallel>本任务没有可并行部分；新增节点没有分到并行工作。</p>':table(['并行工作分配','完成比例'],Array.from({length:show.nodes},(_,i)=>['节点'+(i+1)+`：原并行工作量的1/${show.nodes}`,`<progress max="1" value="${parallelDone}" aria-label="节点${i+1}并行进度"></progress> ${parallelDone<1 && parallelDone>0.99999?'&gt;99.999%，尚未完成':fmt(parallelDone*100)+'%'}`])))+'</section>';
    }
    return `<section class="ext-dataset"><h4>云实例：扩容、计量与释放</h4>`+
      table(['实例状态','计算资源','内存','假设计费率'],[[`<span data-instance-state>${s.instance.released?'已释放':'运行中'}</span>`,`<span data-vcpu>${s.instance.released?'—':s.instance.cpu}</span> vCPU`,`<span data-vram>${s.instance.released?'—':s.instance.memory+' GB'}</span>`,`<span data-bill>¥${(s.instance.released?0:s.instance.cpu*0.16).toFixed(2)}/h</span>`]])+
      controls(btn('临时扩到8核16GB','cloudResize','',s.instance.released?'disabled':'')+btn('业务结束释放实例','cloudRelease','',s.instance.released?'disabled':'')+select('service','对照服务层级',s.service,[['IaaS','IaaS：管理系统和应用'],['PaaS','PaaS：部署自己的应用'],['SaaS','SaaS：使用现成应用']]))+
      `<p data-cloud-responsibility>${{IaaS:'基础计算、存储与网络由提供方交付；使用者管理操作系统与应用。',PaaS:'提供方管理运行平台；使用者部署并管理自己的应用。',SaaS:'提供方提供现成应用；使用者使用并作权限范围内的配置。'}[s.service]}</p>`+
      '<p class="core-caption">这是独立的实例规格示例：假设按每vCPU每小时0.16元线性估算，只演示计量，不是任何厂商报价。释放只停止本例实例费用，不说明真实账户的存储等费用全部停止。服务层对照不把当前实例转换成另一产品；仅远程访问固定电脑也不足以证明是云。</p></section><h4>计算任务：取得节点与并行求解</h4><p>时间、比例与开销最多填 4 位小数。下方节点是另一组同速计算资源；不能把上方8个vCPU直接当成下方8个节点。</p>'+
      controls(select('supply','资源提供方式',s.supply,[['local','自建资源池'],['cloud','按需云资源']])+field('nodes','申请节点数（1—16）',s.nodes,'number','min="1" max="16" step="1"')+btn('分配资源','allocate')+btn('释放资源','release'))+
      `<p data-hpc-allocation data-nodes="${s.allocated}">已分配：<b>${s.allocated}个节点</b>。${s.supply==='cloud'?'云方式按需申请与释放；这里不模拟真实供应商、计费或所有云特征。':'自建方式从本地可用资源池分配；不因此排除并行求解。'}</p>`+
      controls(field('time','单节点基准（1—3600秒）',s.time,'number','min="1" max="3600" step="0.0001"')+field('serial','不可并行比例（0—100%）',s.serial,'number','min="0" max="100" step="0.0001"')+field('overhead','每多1节点的协调开销（0—30秒）',s.overhead,'number','min="0" max="30" step="0.0001"'))+
      controls(btn('用当前资源开始估算','start')+btn('推进10个教学秒','step','',run?'':'disabled')+btn('取消本次任务','cancel','',run?'':'disabled'))+result+output(esc(s.message))+
      coach('固定工作量、同速节点、并行部分均分、各阶段不重叠。耗时＝基准×串行比例＋基准×可并行比例÷节点数＋自定协调开销×(节点数−1)。前两项解释Amdahl限制；最后一项只是本例选择的教学假设。不是实际性能预测；云和HPC不是速度排名。输入修改不改变已启动任务的快照，取消不留下新的完成结果。');
  },(s,a)=>{
    if(a==='cloudResize'){if(s.instance.released){s.message='实例已释放，扩容不能恢复它或恢复计费；重置可重新演示。';return;}s.instance.cpu=8;s.instance.memory=16;s.message='实例已扩容，假设计费率随资源变化；下方并行任务与节点未改变。';}
    if(a==='cloudRelease'){s.instance.released=true;s.message='示例实例已释放，扩容锁定且该实例假设计费率为0；不改变下方独立任务资源。';}
    if(a==='allocate'){
      const n=number(s.nodes,1,16,true);if(n===null){s.message='节点数须为1—16的整数；已分配资源保持。';return;}
      if(s.run){s.message='先完成或取消当前任务，再重新分配资源。';return;}s.allocated=n;s.message=`已分配${n}个同速教学节点；还没有启动新任务。`;
    }
    if(a==='release'){if(s.run){s.message='当前任务仍在运行，先完成或取消；资源未释放。';return;}s.allocated=0;s.message='资源已释放，上次完成结果仅作为历史快照保留。';}
    if(a==='start'){
      if(s.run){s.message='当前任务尚未结束；不会用草稿覆盖它。';return;}
      const time=scaled(s.time,1,3600),serial=scaled(s.serial,0,100),overhead=scaled(s.overhead,0,30);
      if(time===null||serial===null||overhead===null){s.message='请填写范围内的数值，最多 4 位小数。空输入无效，任务未启动。';return;}
      if(s.allocated<1){s.message='没有已分配资源，请先分配节点。';return;}
      s.run=task(s.allocated,time,serial,overhead);
      s.message='任务已按当前已分配节点及参数快照启动；推进教学时钟观察各部分。';
    }
    if(a==='step'&&s.run){
      const job=s.run;
      job.clock=Math.min(job.ticks,job.clock+10*job.units);
      job.elapsed=job.clock/job.units;
      if(job.clock===job.ticks){s.last={...s.run};s.run=null;s.message='本次估算完成。增加节点也无法消除串行部分，协调开销还可能使结果变慢。';}else s.message='教学时钟已前进，现实时间和真实电脑速度未被模拟。';}
    if(a==='cancel'){s.run=null;s.message='本次任务已取消；上次已完成结果与已分配资源保持。';}
  },(s,k,v)=>{
    if(k==='service'){if(!['IaaS','PaaS','SaaS'].includes(v)){s.message='不支持的服务层级；实例保持。';return;}s.service=v;s.message='只切换服务责任对照，不改变实例资源或释放状态。';}
    if(k==='supply'){if(!['local','cloud'].includes(v)){s.message='不支持的资源提供方式；状态保持。';return;}s.supply=v;s.message='仅改变资源提供语境；节点数、任务快照和算法不因标签而变化。';}
    if(['nodes','time','serial','overhead'].includes(k)){s[k]=String(v);s.message='仅修改输入草稿，已分配资源与已启动任务快照保持。';}
  });

  const sampleText=x=>x?`${x.value}℃（采样#${x.id}）`:'尚无样本';
  register(['merged-19'],'同一个温室：采到、传到、判定、执行','逐步比较当前温度、本地样本、平台样本和风扇状态；断网不会让旧数据自动更新。',{
    temperature:'32',threshold:'30',online:true,mode:'remote',serial:0,sample:null,received:null,command:null,fan:false,message:'风扇初始关闭。本例仅用于分清数据与命令，不提供农业控制建议。'
  },s=>controls(field('temperature','当前环境温度（−50—100℃）',s.temperature,'number','min="-50" max="100" step="any"')+field('threshold','规则阈值（−50—100℃）',s.threshold,'number','min="-50" max="100" step="any"')+select('mode','控制路径',s.mode,[['remote','平台根据收到的样本判断'],['local','本地控制器根据采样判断']])+btn(s.online?'断开平台网络':'恢复平台网络','network'))+
    table(['对象','可观察状态'],[['网络',s.online?'平台链路连通':'平台链路断开；本地连接保留'],['本地传感器样本',`<span data-iot-sample>${esc(sampleText(s.sample))}</span>`],['平台最后收到',`<span data-iot-received>${esc(sampleText(s.received))}</span>`],['待执行命令',`<span data-iot-command>${s.command?`${s.command.on?'开':'关'}风扇；依据${esc(sampleText(s.command.sample))}，阈值${s.command.threshold}℃`:'无'}</span>`],['执行器实际状态',`<b data-iot-fan data-on="${s.fan}">${s.fan?'风扇已开启':'风扇已关闭'}</b>`]])+
    controls(btn('1 采样','sample')+btn('2 上传本次样本','upload')+btn('3 按规则生成命令','decide')+btn('4 送达并执行命令','execute')+btn('取消待执行命令','cancel'))+
    output(esc(s.message))+coach('规则为“样本温度严格大于阈值则开，否则关”，不是AI模型。平台路径的上传和下发需要平台网络；本地路径假定控制器到传感器/执行器仍连通。各按钮表示独立事件，真实系统可自动调度。本例不模拟可靠消息队列、安全联锁、传感器误差或真实设备；采样与阈值修改会撤销尚未执行的旧命令。'),
  (s,a)=>{
    if(a==='network'){s.online=!s.online;s.message=s.online?'平台链路恢复；未自动补传样本或执行命令。':'平台链路断开；平台缓存和风扇保持原状态。';}
    if(a==='sample'){
      const value=number(s.temperature,-50,100);if(value===null){s.message='温度须为−50—100℃的有限数值，空值无效；旧样本保持。';return;}
      s.sample={value,id:++s.serial};s.command=null;s.message='已取得新的本地样本；平台仍保留最后收到的值。';
    }
    if(a==='upload'){
      if(!s.sample){s.message='尚无本地样本，不能上传。';return;}if(!s.online){s.message='上传失败：平台网络断开；平台旧样本保持。';return;}
      s.received={...s.sample};if(s.command?.mode==='remote')s.command=null;s.message='平台已收到该样本；本次上传未生成新命令，也未改变风扇。';
    }
    if(a==='decide'){
      const threshold=number(s.threshold,-50,100),sample=s.mode==='remote'?s.received:s.sample;
      if(threshold===null){s.message='阈值须为−50—100℃的有限数值；未生成命令。';return;}
      if(!sample){s.message=s.mode==='remote'?'平台尚无已收到的样本，不能判断。':'本地尚无样本，不能判断。';return;}
      s.command={mode:s.mode,sample:{...sample},threshold,on:sample.value>threshold};s.message=`已用${s.mode==='remote'?'平台缓存':'本地采样'}生成命令，风扇尚未改变；缓存可能并非当前环境。`;
    }
    if(a==='execute'){
      if(!s.command){s.message='没有待执行命令；风扇保持。';return;}
      if(s.command.mode==='remote'&&!s.online){s.message='命令未送达：平台网络断开，风扇保持；恢复网络后仍须明确执行。';return;}
      const changed=s.fan!==s.command.on;
      s.fan=s.command.on;
      s.command=null;
      s.message=`命令已送达并执行。风扇${changed?'切换为':'保持'}${s.fan?'开启':'关闭'}，环境温度不会自动变化。`;
    }
    if(a==='cancel'){s.command=null;s.message='待执行命令已取消，样本和风扇实际状态保持。';}
  },(s,k,v)=>{
    if(k==='mode'){if(!['remote','local'].includes(v)){s.message='不支持的控制路径；当前状态保持。';return;}s.mode=v;s.command=null;s.message='已切换控制路径并取消旧命令；风扇不变。';}
    if(k==='temperature'){s.temperature=String(v);s.message='仅改变当前环境输入，传感器和平台尚未取得新样本。';}
    if(k==='threshold'){s.threshold=String(v);s.command=null;s.message='阈值草稿已变，旧命令取消；重新判断后才能执行。';}
  });
})();
