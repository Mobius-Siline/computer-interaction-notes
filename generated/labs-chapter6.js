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

/* Chapter 6: network. Maintained source; edit this domain directly. */
/* Source provenance: note-labs.js:2. Preserve this closure. */
(() => {
'use strict';
const {register,registry,ui}=window.NOTE_LABS;
const {btn,field,select,table,coach,output,office,dialog,paper,esc,number,money}=ui;
register(['y2022q15'],'网络服务收发台：数据到了哪一端','切换协议，观察文件副本、发送队列、服务器邮箱与本地收件箱。',{
 service:'FTP',sent:false,connected:true,file:'影像资料.zip',files:[],subject:'会议邀请',queue:[],mailbox:[{id:0,subject:'欢迎邮件'}],local:[],next:1,keep:true,command:'date',remoteOutput:'尚未执行命令',message:'邮件先提交，再投递，最后由客户端取信。'
},s=>{
 const messages=items=>items.length?items.map(x=>`<li data-mail-id="${x.id}">${esc(x.subject)} #${x.id}</li>`).join(''):'<li>空</li>';
 const mail=s.service==='SMTP'||s.service==='POP3';
 const controls=`<div class="lab-controls">${select('service','服务',s.service,['FTP','SMTP','POP3','Telnet'].map(k=>[k,k]))}<label><input type="checkbox" data-field="connected" ${s.connected?'checked':''}>示例连接可用</label></div>`;
 const body=s.service==='FTP'?`<div class="lab-controls">${select('file','本地文件',s.file,[['影像资料.zip','影像资料.zip'],['照片.jpg','照片.jpg'],['笔记.txt','笔记.txt']])}${btn('上传文件','send')}</div>${table(['本地源文件','服务器文件副本'],[[esc(s.file),s.files.length?s.files.map(esc).join('<br>'):'空']])}`:
 s.service==='SMTP'?`<div class="lab-controls">${field('subject','邮件主题草稿',s.subject,'text','maxlength="80"')}${btn('提交邮件','send')}${btn('取消草稿','cancel')}${btn('投递队首到收件服务器','relay')}</div>`:
 s.service==='POP3'?`<div class="lab-controls"><label><input type="checkbox" data-field="keep" ${s.keep?'checked':''}>保留服务器副本</label>${btn('收取最早邮件并正常结束会话','send')}${btn('收下一封未取回的邮件','nextMail')}</div>`:
 `<div class="lab-controls">${select('command','演示命令',s.command,[['date','date'],['whoami','whoami'],['unsupported','未模拟命令']])}${btn('在远程主机执行','send')}</div><pre class="lab-code" data-remote-output>${esc(s.remoteOutput)}</pre>`;
 return controls+body+(mail?table(['位置','实际保存的邮件'],[['发送服务器队列',`<ul data-mail-store="queue">${messages(s.queue)}</ul>`],['收件服务器邮箱',`<ul data-mail-store="server">${messages(s.mailbox)}</ul>`],['本地收件箱',`<ul data-mail-store="local">${messages(s.local)}</ul>`]]):'')+output(esc(s.message))+coach('“最早”允许重收第一封，“下一封”跳过已有本地副本。此处按教学编号去重，收取并结束会话合为一步，不模拟认证、重试、附件编码或完整POP3会话。传统FTP/Telnet无传输保密保证。所有结果仅在网页内，不连接外网。','本演示的范围与限制');
},(s,a)=>{
 if(a==='cancel'){s.subject='会议邀请';s.message='草稿已取消，已提交或已收到的邮件保持。';return;}
 if(!['send','relay','nextMail'].includes(a)||(a==='nextMail'&&s.service!=='POP3'))return;
 if(!s.connected){s.message='连接不可用：没有转移文件或邮件，也未执行远程命令。';return;}
 if(a==='relay'){
  if(s.service!=='SMTP')return;
  if(!s.queue.length){s.message='发送队列为空，没有邮件可投递。';return;}
  const m=s.queue.shift();s.mailbox.push({...m});s.message=`邮件 #${m.id} 已进入收件服务器邮箱，尚未由本地客户端取回。`;return;
 }
 s.sent=true;
 if(s.service==='FTP'){
  if(s.files.includes(s.file)){s.message='服务器已有同名副本；本例未模拟覆盖，本次未新增。';return;}
  s.files.push(s.file);s.message='服务器新增文件副本，本地源文件保留；二进制文件也可传输。';
 }else if(s.service==='SMTP'){
  if(!s.subject.trim()){s.message='请给教学邮件填写主题以便追踪；这是演示要求，不是SMTP必须有主题的协议限制。';return;}
  const m={id:s.next++,subject:s.subject.trim()};s.queue.push(m);s.message=`邮件 #${m.id} 已提交给发送服务器，尚未投递到收件服务器。`;
 }else if(s.service==='POP3'){
  if(!s.mailbox.length){s.message='服务器邮箱为空，没有可收取的邮件。';return;}
  const received=new Set(s.local.map(x=>x.id));
  const index=a==='nextMail'?s.mailbox.findIndex(x=>!received.has(x.id)):0;
  if(index<0){s.message='服务器上的邮件都已在本地。';return;}
  const m=s.mailbox[index],exists=received.has(m.id);
  if(!exists)s.local.push({...m});
  if(!s.keep)s.mailbox.splice(index,1);
  s.message=(exists?'本例按ID识别已有本地副本，未重复插入。':'邮件已进入本地收件箱。')+(s.keep?'服务器副本保留。':'按删除选项正常结束会话后，服务器副本已移除。');
 }else if(s.service==='Telnet'){
  if(s.command==='unsupported'){s.message='本演示仅模拟date与whoami，不能据此判定其他真实命令非法。';return;}
  s.remoteOutput=s.command==='date'?'远程示例主机日期：2026-01-01':'远程示例账号：student';s.message='结果来自远程示例主机，不是本机命令行或文件下载。';
 }
},(s,k,v)=>{if(['connected','keep'].includes(k))s[k]=!!v;else s[k]=v;if(k==='service')s.sent=false;});
register(['y2022q16'],'编辑HTML，看标签页与正文各自改变','修改title与h1，切换两个标签页验证它们的位置。',{title:'计算机笔记',heading:'第一章 信息技术',tab:0},s=>
    `<div class="lab-code-editor">${field('title','<code>&lt;title&gt;</code>',s.title)}${field('heading','<code>&lt;h1&gt;</code>',s.heading)}</div><div class="lab-browser"><div class="lab-tabs">${btn(esc(s.title),'tab',0,`aria-pressed="${s.tab===0}"`)}${btn('参考资料','tab',1,`aria-pressed="${s.tab===1}"`)}</div><div class="lab-address">https://notes.example/${s.tab?'reference':'chapter1'}</div><div class="lab-browser-page"><h2>${s.tab?'资料索引':esc(s.heading)}</h2><p>${s.tab?'这是真正独立的一页内容。':'title不会作为正文自动显示；h1是这段内容的标题。'}</p></div></div>`,(s,a,v)=>{s.tab=Number(v);});
register(['y2023q16'],'用HTTP和HTTPS发送同一份数据','观察传输内容是否暴露，证书校验失败时连接是否继续。',{scheme:'https',cert:'valid',sent:false},s=>
    `<div class="lab-controls">${select('scheme','协议',s.scheme,[['http','HTTP'],['https','HTTPS']])}${select('cert','服务器证书',s.cert,[['valid','可信且域名匹配'],['invalid','域名不匹配']])}${btn('发送表单','send')}</div><div class="lab-browser"><div class="lab-address">${s.scheme}://notes.example/profile</div><div class="lab-browser-page">${s.sent?(s.scheme==='https'&&s.cert==='invalid'?'<h3>连接被阻止</h3><p>证书身份校验失败，未发送表单。</p>':'<h3>服务器收到表单</h3><p>姓名：王宁　课程：计算机</p>'):'等待发送'}</div></div><div class="lab-code"><b>链路旁观者看到的内容（示意）</b><p>${!s.sent?'尚未发送':s.scheme==='http'?'姓名=王宁&课程=计算机':s.cert==='invalid'?'没有应用数据':'🔒 TLS加密的应用数据，不能直接读出表单正文'}</p></div>${coach('HTTPS保护传输并认证服务器身份，不保证网站内容诚实，也不掩盖所有连接元数据。')}`,
    s=>{s.sent=true;},(s,k,v)=>{s[k]=v;s.sent=false;});
register(['y2023q17'],'同一个IP，掩码变了，网络边界也会变','输入规范的十进制地址。先判断用途，再算按位与。',{ip:'192.168.10.42',prefix:24},s=>{
    const parts=s.ip.split('.');
    const inputs=`<div class="lab-controls">${field('ip','IPv4地址',s.ip)}${select('prefix','实际前缀长度',s.prefix,[8,16,24,26,31,32].map(v=>[v,'/'+v]))}</div>`;
    const bad=parts.findIndex(x=>!/^(?:0|[1-9]\d{0,2})$/.test(x)||Number(x)>255);
    if(parts.length!==4||bad!==-1){
      const hint=parts.length!==4?'请用半角点分隔四段。':`第 ${bad+1} 段${/^0\d/.test(parts[bad])?'有前导零，请按原意核实后输入。':'有误。'}`;
      return inputs+output('请输入4组0—255的十进制数。'+hint);
    }
    const addr=parts.reduce((a,b)=>(a*256+Number(b))>>>0,0),first=Number(parts[0]);
    const mask=(0xffffffff<<(32-s.prefix))>>>0;
    const dotted=n=>[24,16,8,0].map(b=>(n>>>b)&255).join('.');
    const net=(addr&mask)>>>0, last=(net|~mask)>>>0;
    const special=addr===0xffffffff?'受限广播地址，仅限本地网络。':
      first>=240?'历史 E 类保留范围。':first>=224?'组播地址，表示接收组。':
      first===127?'回环地址范围。':first===0?(addr===0?'未指定地址。':'0/8 特殊用途范围。'):'';
    const registers=`<div class="lab-registers"><b>掩码 ${dotted(mask)}</b><b>${special?'按位与结果':s.prefix===32?'单地址前缀':s.prefix===31?'前缀起点':'网络地址'} ${dotted(net)}</b></div>`;
    const bits=parts.map(x=>Number(x).toString(2).padStart(8,'0')).join('');
    const render=`<div class="lab-ip-bits">${[...bits].map((bit,i)=>`<span class="${special?'special-bit':i<s.prefix?'network':'host'}">${bit}</span>`).join('')}</div>`;
    const use=special?special+'按位与只演示运算，不推断普通主机范围。':
      s.prefix===32?'单个 IPv4 地址，不能用普通子网减 2 的公式。':
      s.prefix===31?`若是 /31 点到点链路，${dotted(net)} 与 ${dotted(last)} 均可作端点。`:
      `前${s.prefix}位是网络前缀，后${32-s.prefix}位是主机部分。首字节${first}位于历史${first<128?'A':first<192?'B':'C'}类范围，实际边界看掩码。按普通子网计算，当前是${addr===net?'网络地址':addr===last?'子网广播地址':'主机位非全 0、非全 1 的地址'}。数学上的主机区间为 ${dotted(net+1)} 到 ${dotted(last-1)}，具体分配还需排除特殊用途。`;
    return inputs+registers+render+output(use);
  },()=>{},(s,k,v)=>{if(k==='ip')s.ip=String(v);if(k==='prefix'&&[8,16,24,26,31,32].includes(Number(v)))s.prefix=Number(v);});
})();

/* Source provenance: note-labs-2021.js:2. Preserve this closure. */
(() => {
'use strict';
const {register,registry,ui} = window.NOTE_LABS;
const {btn,field,select,table,coach,output,office,dialog,paper,esc,number,money} = ui;
const chips=values=>`<div class="lab-tape">${values.map(v=>`<span>${esc(String(v))}</span>`).join('')}</div>`;
register(['y2021q15'],'跟随一帧数据离开本机','选择同网或异网目的地，逐段看网卡、交换机、网关的工作。',{remote:true,step:0,random:false},s=>{
    const route=s.remote?['本机网卡','交换机','默认网关 / 路由器','目标网络主机']:['本机网卡','交换机','同网主机'];
    return `<div class="lab-controls">${select('remote','目标位置',String(s.remote),[['true','另一网络'],['false','本地网络']])}${btn('发送下一段','step','',s.step===route.length?'disabled':'')}${btn(s.random?'恢复示例MAC':'启用示例随机MAC','random')}</div><div class="lab-network">${route.map((v,i)=>`<div class="${i<s.step?'safe':''}">${v}${i<s.step?'<small>已处理</small>':''}</div>`).join('')}</div>${table(['本机IP','当前接口MAC'],[['192.0.2.10',s.random?'02:AB:CD:10:20:30':'02:10:20:30:40:50']])}${output(s.remote?'IP目的地址仍是远端主机；第一段链路帧先交给默认网关。':'同网通信通常可在本地链路完成，无须经过跨网路由。')}${coach('只模拟职责分工；MAC随机化不保证匿名，也不改变IP地址的位数。')}`;
  },(s,a)=>{if(a==='step')s.step=Math.min(s.step+1,s.remote?4:3);if(a==='random')s.random=!s.random;},(s,k,v)=>{s.remote=v==='true';s.step=0;});
const dnsRecords={'notes.example':['192.0.2.10','192.0.2.11'],'files.example':['192.0.2.10'],'video.example':['2001:db8::20'],'text.example':[]};
register(['y2021q28'],'DNS不是一行一个IP的通讯录','切换待查名称，比较 A、AAAA 与无地址记录的响应。修改权威记录后再查缓存。',{domain:'notes.example',cache:{},time:0,changed:false,result:[],last:null,message:'尚未查询。'},s=>
    `<div class="lab-controls">${select('domain','查询域名',s.domain,Object.keys(dnsRecords).map(k=>[k,k]))}${btn('查询','query')}${btn('推进60秒（学习控制）','tick')}${btn('更新notes.example权威记录','change','',s.changed?'disabled':'')}</div><div class="lab-dns-panels"><section><b>权威记录</b>${table(['名称','地址'],Object.entries(dnsRecords).map(([k,v])=>[k,k==='notes.example'&&s.changed?'192.0.2.99':v.length?v.join('<br>'):'仅有 TXT']))}</section>
      <section data-dns-answer><b>${s.last?`上次查询 · ${esc(s.last.name)} · ${s.last.time} 秒`:'尚未查询'}</b>
        ${s.last?`<p>${s.result.length?s.result[0].includes(':')?'AAAA 记录':'A 记录':'名称存在，未找到 A 或 AAAA 地址记录。'}</p>`:''}
        ${chips(s.result)}<p>示例时间 ${s.time} 秒</p></section></div>${output(s.message)}`,
    (s,a)=>{if(a==='tick')s.time+=60;if(a==='change'){s.changed=true;s.message='权威记录已改变，本地未到期缓存仍可返回旧值。';}if(a==='query'&&Object.hasOwn(dnsRecords,s.domain)){s.last={name:s.domain,time:s.time};const cached=s.cache[s.domain];if(cached&&cached.until>s.time){s.result=cached.values;s.message=`命中缓存；还有${cached.until-s.time}秒到期。`;}else{s.result=s.domain==='notes.example'&&s.changed?['192.0.2.99']:dnsRecords[s.domain];s.cache[s.domain]={values:[...s.result],until:s.time+60};s.message='查询权威记录并缓存60秒。A/AAAA地址数量不必为1。';}}},(s,k,v)=>{
      if(k==='domain'&&Object.hasOwn(dnsRecords,v)&&s.domain!==v){
        s.domain=v;s.last=null;s.result=[];s.message='已切换域名，请点击查询。缓存仍按名称分别保留。';
      }
    });
register(['y2021q37'],'编辑元数据，不让它误跑到正文里','分别修改描述、标签页标题与正文标题，观察各自的作用域。',{description:'按教材章节整理的计算机笔记',title:'我的计算机笔记',heading:'第一章 信息技术',view:'page'},s=>
    `<div class="lab-controls">${field('title','title',s.title)}${field('description','meta description',s.description)}${field('heading','h1',s.heading)}</div><pre class="lab-code">${esc(`<head>\n  <title>${esc(s.title)}</title>\n  <meta name="description" content="${esc(s.description)}">\n</head>\n<body><h1>${esc(s.heading)}</h1></body>`)}</pre><div class="lab-tabs">${btn('浏览器正文','view','page')}${btn('查看元数据读取结果','view','meta')}</div><div class="lab-browser"><header>${esc(s.title)}</header><div class="lab-browser-page">${s.view==='page'?`<h3>${esc(s.heading)}</h3><p>meta描述不会自动成为这里的正文。</p>`:`<b>description 字段</b><p>${esc(s.description)}</p><small>这是元数据检查器，不是搜索引擎排名预览。</small>`}</div></div>`,(s,a,v)=>{s.view=v;});
})();

/* Source provenance: note-labs-audit.js:2. Preserve this closure. */
(() => {
'use strict';
const {register,registry,ui,clusteredChart,daysBetween}=window.NOTE_LABS;
const {btn,field,select,table,coach,output,office,dialog,paper,esc,number,money}=ui;
const controls=x=>`<div class="lab-controls">${x}</div>`;
const documents=[['物联网传感器',true],['物联网协议',true],['物联网医疗',true],['物联网应用',true],['物联网安全',true],['传感器网络',true],['智能设备联网',true],['嵌入式采集',true],['互联网新闻',false],['网络广告',false]];
register(['y2026q28'],'把查全率与查准率放回真实集合','选择检索范围，再点文献切换是否被检出；两项比率由集合重算。',{found:[0,1,2,3,4,8,9],mode:'metrics',expression:'standard',ordered:false,gap:'1',lastGap:1,pattern:'colo?r'},s=>{
 const modes=controls(select('mode','检索场景',s.mode,[['metrics','查全率与查准率'],['boolean','布尔优先级'],['near','邻近与词序'],['truncate','截词与通配符']]));
 if(s.mode==='boolean'){const rows=[['文献1',true,false,false],['文献2',false,true,true],['文献3',false,true,false],['文献4',true,true,true]];const hit=r=>s.expression==='standard'?r[1]||(r[2]&&r[3]):(r[1]||r[2])&&r[3];return modes+controls(select('expression','检索式',s.expression,[['standard','A OR B AND C'],['parentheses','(A OR B) AND C']]))+table(['文献','含A','含B','含C','是否检出'],rows.map(r=>[r[0],...r.slice(1).map(v=>v?'是':'否'),hit(r)?'✓ 检出':'未检出']))+output('本例采用教材常见NOT＞AND＞OR规则。无括号式先算B AND C；加括号后先算A OR B，文献1的去留随之改变。实际检索平台可能另定优先级。');}
 if(s.mode==='near'){
   const lines=['data science','science data','data and science','data can improve modern science'];
   const ok=/^[0-3]$/.test(s.gap),op=`(${s.gap==='0'?'':s.gap}${s.ordered?'W':'N'})`;
   const setting=select('ordered','词序规则',String(s.ordered),[['false','N · 不限顺序'],['true','W · data 在前']])+
      field('gap','最多相隔几个词（0 至 3）',s.gap,'text',`inputmode="numeric" aria-invalid="${!ok}"`);
   if(!ok)return modes+controls(setting+btn('恢复上次有效词距','restoreGap'))+output(`请输入 0 到 3 的整数。上次有效词距为 ${s.lastGap}，本次暂不判定。`);
   const rows=lines.map(text=>{
     const words=text.split(' '),a=words.indexOf('data'),b=words.indexOf('science'),gap=Math.abs(a-b)-1;
     return [text,gap,gap<=Number(s.gap)&&(!s.ordered||a<b)?'✓ 匹配':'不匹配'];
   });
   return modes+controls(setting)+table(['示例文本','中间词数','结果'],rows)+
     output(`data ${op} science · 命中 ${rows.filter(r=>r[2].startsWith('✓')).length} 条。这里按教材计算中间词数。其他平台的 NEAR 距离和顺序请查各自的帮助。`);
 }
 if(s.mode==='truncate'){
   const words=['color','colour','coloor','colours','colourful','colon'];
   const pattern=select('pattern','检索式',s.pattern,['colo?r','colo*r','colo*','colou?'].map(t=>[t,t]));
   const matches={'colo?r':/^colo.r$/,'colo*r':/^colo.*r$/,'colo*':/^colo.*$/,'colou?':/^colou.$/};
   const rows=words.map(w=>[w,matches[s.pattern].test(w)?'✓ 匹配':'不匹配']);
   return modes+controls(pattern)+table(['候选字符串','结果'],rows)+output(`按完整字符串计算，? 代替恰好一个字符，* 代替零个或多个。命中 ${rows.filter(r=>r[1].startsWith('✓')).length} 条。拼写异常的字符串也可能匹配。`);
 }
 const relevant=documents.filter(x=>x[1]).length,hits=s.found.filter(i=>documents[i][1]).length;
 return modes+controls(btn('精确词匹配','preset','exact')+btn('扩大检索','preset','broad')+btn('清空检出','preset','none'))+`<div class="lab-doc-set">${documents.map((d,i)=>btn(`${s.found.includes(i)?'✓ ':''}${d[0]} · ${d[1]?'相关':'不相关'}`,'toggle',i,`aria-pressed="${s.found.includes(i)}"`)).join('')}</div>`+table(['指标','计算','值'],[['查全率',`${hits}/${relevant}`,`${(hits/relevant*100).toFixed(1)}%`],['查准率',`${hits}/${s.found.length}`,s.found.length?`${(hits/s.found.length*100).toFixed(1)}%`:'未定义（尚无检出）']])+output('文献的相关性由这份示例资料集事先给定；扩大结果集不保证查准率一定下降，必须看新增文献是否相关。');
},(s,a,v)=>{if(a==='restoreGap')s.gap=String(s.lastGap);if(a==='toggle'){const i=Number(v);s.found=s.found.includes(i)?s.found.filter(x=>x!==i):[...s.found,i];}if(a==='preset')s.found=v==='none'?[]:v==='exact'?[0,1,2,3,4]:documents.map((_,i)=>i);},(s,k,v)=>{if(k==='ordered')s.ordered=v==='true';else if(k==='gap'){
   s.gap=String(v);
   if(/^[0-3]$/.test(s.gap))s.lastGap=Number(s.gap);
 }else if(k==='pattern'){if(['colo?r','colo*r','colo*','colou?'].includes(v))s.pattern=v;}
 else if(k==='mode'||k==='expression')s[k]=v;});
register(['y2026q38'],'段落、换行与可省略的结束标签','对照源码与真实浏览器段落布局，区分省略结束标签和空元素。',{mode:'closed'},s=>{
 const code=s.mode==='br'?'<p>第一行<br>第二行</p>':s.mode==='omit'?'<p>第一段<p>第二段':'<p>第一段</p><p>第二段</p>';
 return controls(select('mode','HTML写法',s.mode,[['closed','显式结束p'],['omit','符合条件时省略p结束标签'],['br','在一个p内用br换行']]))+`<pre class="lab-code">${esc(code)}</pre><div class="lab-browser-page">${code}</div>`+output(s.mode==='br'?'只有一个段落；br是空元素，没有结束标签。':'浏览器形成两个段落。第二个p开始时，前一个p可按HTML规则隐式结束；p仍不是空元素。');
},()=>{});
})();

/* Source provenance: note-labs-network.js:2. Preserve this closure. */
(() => {
'use strict';
const {register,registry,ui}=window.NOTE_LABS;
const {btn,field,select,table,coach,output,esc}=ui;
const controls=x=>`<div class="lab-controls">${x}</div>`;
const fmt=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:3});
const finite=(v,min,max)=>String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max;
function transfer(s){
    if(!finite(s.size,0.001,1000)||!finite(s.first,0.1,10000)||!finite(s.second,0.1,10000)||!finite(s.efficiency,1,100)||!finite(s.delay,0,10000))return null;
    const bits=Number(s.size)*1048576*8,capacity=Math.min(Number(s.first),Number(s.second)),goodput=capacity*Number(s.efficiency)/100;
    return {bits,capacity,goodput,seconds:bits/(goodput*1e6),wait:Number(s.delay)/1000};
  }
register(['y2020q26'],'改链路、改文件：实际传输进度由谁决定','比较瓶颈容量、有效载荷速率与启动等待；开始后进度按计时推进。',{
    size:'2',first:'100',second:'20',efficiency:'80',delay:'300',running:false,elapsed:0,stamp:0
  },s=>{
    const x=transfer(s),disabled=s.running?'disabled':'',fraction=x?Math.min(1,Math.max(0,s.elapsed-x.wait)/x.seconds):0;
    return controls(field('size','文件大小（MiB）',s.size,'number',`min="0.001" max="1000" step="any" ${disabled}`)+field('first','链路 A 容量（Mbit/s）',s.first,'number',`min="0.1" max="10000" step="any" ${disabled}`)+field('second','链路 B 容量（Mbit/s）',s.second,'number',`min="0.1" max="10000" step="any" ${disabled}`)+field('efficiency','有效载荷比例（%）',s.efficiency,'number',`min="1" max="100" step="any" ${disabled}`)+field('delay','启动等待（ms）',s.delay,'number',`min="0" max="10000" step="any" ${disabled}`))+
      (x?`<div class="ext-route"><span>发送端</span><span>A · ${esc(s.first)} Mbit/s</span><span>B · ${esc(s.second)} Mbit/s</span><span>接收端</span></div><div class="ext-transfer"><div role="progressbar" aria-label="已接收文件比例" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(fraction*100)}"><i style="width:${fraction*100}%"></i></div><strong>${fmt(fraction*100)}%</strong><p>已接收 ${fmt(fraction*Number(s.size))} / ${esc(s.size)} MiB</p></div>`+table(['计算环节','本次结果'],[['容量上限',`min(${s.first}, ${s.second}) = ${fmt(x.capacity)} Mbit/s`],['有效载荷速率',`${fmt(x.capacity)} × ${s.efficiency}% = ${fmt(x.goodput)} Mbit/s`],['文件数据量',`${s.size} × 1,048,576 × 8 = ${fmt(x.bits)} bit`],['本例完成时间',`${fmt(x.wait)} + ${fmt(x.seconds)} = ${fmt(x.wait+x.seconds)} 秒`]]):output('请输入规定范围内的数值，文件和链路容量必须大于0。'))+
      controls(btn(s.running?'传输中…':'开始传输','start','',s.running||!x?'disabled':'')+btn('停止并重置','reset'))+output(!x?'参数尚不完整。':fraction===1?'文件已到达。提高非瓶颈链路容量不一定更快；启动等待不改变文件的字节数。':s.running?`已用 ${fmt(s.elapsed)} 秒 · ${s.elapsed<x.wait?'等待启动':'正在接收有效载荷'}`:'修改参数会清空上一轮结果。这里的进度使用实际时间。')+coach('简化模型假定速率稳定、不丢包、无其他流量；只计一次启动等待，不复刻TCP握手或完整端到端流水过程。Mbit/s按百万位计，MiB按2²⁰字节计；有效载荷速率（goodput）扣除了本例开销。');
  },(s,a)=>{if(a==='reset'){s.running=false;s.elapsed=0;}if(a==='start'&&transfer(s)&&!s.running){s.running=true;s.elapsed=0;s.stamp=Date.now();}},(s,k,v)=>{if(!s.running){s[k]=v;s.elapsed=0;}});
registry.y2020q26.tick=s=>{if(!s.running)return false;const x=transfer(s);s.elapsed=Math.min((Date.now()-s.stamp)/1000,x.wait+x.seconds);if(s.elapsed>=x.wait+x.seconds)s.running=false;return true;};
registry.y2020q26.tickInterval=100;
registry.y2020q26.frameKey=s=>String(s.running);
registry.y2020q26.patchFrame=(s,root)=>ui.patchRegions(root,registry.y2020q26.render(s),['.ext-transfer','.lab-output']);
function hostComparison(text,u,label){
  const authority=String(text).trim().match(/^(?:https?:)?\/\/([^/?#]+)/i)?.[1];
  const host=authority?.split('@').at(-1).split(':')[0];
  if(!host||!/^(\d+\.){3}\d+$/.test(host)||!host.split('.').some(v=>/^0\d/.test(v)))return '';
  return `<p data-normalized-host>${label} · ${esc(host)} → ${esc(u.hostname)}。HTTP(S) 网址按浏览器规则解析，带前导零的段可能按八进制解释。请核对原意再写成十进制。这里只计算，不会访问目标。</p>`;
}
function parseURL(s){try{const base=new URL(s.base);if(!['http:','https:'].includes(base.protocol))return null;const resolved=new URL(s.target,base);if(!['http:','https:'].includes(resolved.protocol))return null;return {base,resolved};}catch{return null;}}
register(['y2026q14'],'把相对地址放回当前网页，计算真正目标','编辑基准网页与href；路径、查询和片段会分别显示。',{
    base:'https://notes.example/course/chapter1.html',target:'../media/audio.html?mode=pcm#sample'
  },s=>{const x=parseURL(s),u=x?.resolved;return controls(field('base','当前网页的绝对URL',s.base)+field('target','链接的href（相对或绝对地址）',s.target))+
    (u?`<div class="ext-address"><b>解析后的完整地址</b><code>${esc(u.href)}</code></div>`+hostComparison(s.base,x.base,'基准页')+hostComparison(s.target,u,'链接目标')+table(['组成','解析结果'],[['协议',esc(u.protocol)],['主机名',esc(u.hostname)],['端口',u.port||'未单独保留；HTTP默认80，HTTPS默认443'],['路径',esc(u.pathname)],['查询',esc(u.search||'无')],['片段',esc(u.hash||'无')]])+table(['链接写法','基于当前网页的结果'],['summary.html','../summary.html','/summary.html','?view=compact','#part2'].map(v=>[esc(v),esc(new URL(v,x.base).href)])):output('请输入有效的HTTP或HTTPS基准地址，目标也须解析为HTTP或HTTPS地址。'))+
    coach('相对路径按当前文档所在目录解析；以 / 开头则从主机根目录解析。? 后是查询；# 后是片段，通常由浏览器在客户端处理，不作为HTTP请求目标的一部分。默认端口可能被URL标准化省略。');},
    ()=>{});
function ipv6(raw){
    const text=String(raw).trim();if(!text||/[^0-9a-f:]/i.test(text)||text.split('::').length>2)return null;
    let groups;if(text.includes('::')){const [l,r]=text.split('::'),left=l?l.split(':'):[],right=r?r.split(':'):[];if(left.length+right.length>=8)return null;groups=[...left,...Array(8-left.length-right.length).fill('0'),...right];}else{groups=text.split(':');if(groups.length!==8)return null;}
    if(groups.some(v=>! /^[0-9a-f]{1,4}$/i.test(v)))return null;
    const values=groups.map(v=>parseInt(v,16)),short=values.map(v=>v.toString(16));let best=-1,length=0;
    for(let i=0;i<8;){if(values[i]!==0){i++;continue;}let j=i;while(j<8&&values[j]===0)j++;if(j-i>=2&&j-i>length){best=i;length=j-i;}i=j;}
    const canonical=best<0?short.join(':'):short.slice(0,best).join(':')+'::'+short.slice(best+length).join(':');
    return {values,full:values.map(v=>v.toString(16).padStart(4,'0')).join(':'),canonical};
  }
register(['y2023q47'],'自己压缩IPv6，再展开核对128位','输入完整或缩写地址，观察被省略的零组；试试全零与两个同长零段。',{raw:'2001:0db8:0000:0000:0001:0000:0000:0001'},s=>{
    const x=ipv6(s.raw);return controls(field('raw','IPv6地址（纯十六进制写法）',s.raw)+btn('文档示例','sample','2001:db8::1')+btn('两个同长零段','sample','2001:0:0:1:0:0:1:1')+btn('全零地址','sample','::'))+(x?`<div class="ext-ipv6">${x.values.map((n,i)=>`<div><small>第${i+1}组 · 16 bit</small><code>${n.toString(16).padStart(4,'0')}</code><span>${n.toString(2).padStart(16,'0')}</span></div>`).join('')}</div>`+table(['表示','结果'],[['完整8组',`<code>${x.full}</code>`],['推荐缩写',`<code>${x.canonical}</code>`],['存储长度','8 × 16 = 128 bit = 16 B']]):output('地址应展开为8组，每组1—4个十六进制数字；::只能出现一次且必须省略至少一组。此卡不接收IPv4混合写法、前缀长度或区域标识。'))+coach('前导零可以省略；规范推荐压缩最长的连续全零段，同长取最左段，单个零组不压缩。缩短的是文字写法，不是128位地址长度。');},(s,a,v)=>{if(a==='sample')s.raw=v;});
window.NOTE_LABS.networkMath={transfer,ipv6};
})();

/* Shared-printer queue belongs to network applications. */
(() => {
  'use strict';
  const {register,ui}=window.NOTE_LABS;
  const {btn,table,output,esc}=ui;
  const controls=html=>`<div class="lab-controls">${html}</div>`;
  const check=(key,label,value)=>`<label><input type="checkbox" data-field="${key}" ${value?'checked':''}>${label}</label>`;
  const windowBox=(title,body)=>`<div class="lab-browser"><header>Windows 10 · ${title}</header><div class="lab-browser-page">${body}</div></div>`;
  register(['y2026q13'],'提交、处理和取消共享打印任务','分别从电脑A、B提交，按实际顺序处理队列，再关闭共享重试。',{
    shared:true,jobs:[],next:1,printed:0,message:'当前队列为空。示例打印机连接在主机；A、B通过共享使用。'
  },s=>windowBox('共享打印机',controls(check('shared','共享这台打印机',s.shared))+controls(btn('电脑A：提交讲义','submit','A')+btn('电脑B：提交笔记','submit','B'))+
    table(['顺序','来源 / 文档','操作'],s.jobs.map((job,i)=>[i+1,`电脑${job.owner} · ${job.owner==='A'?'讲义':'笔记'} #${job.id}`,btn('取消此任务','cancel',job.id)]))+
    (!s.jobs.length?'<p class="lab-empty">队列为空</p>':'')+controls(btn('打印队首任务','print','',s.jobs.length?'':'disabled'))+`<p>已完成 ${s.printed} 项任务；共享${s.shared?'已开启':'已关闭'}。</p>`)+output(esc(s.message)),
    (s,a,v)=>{if(a==='submit'){if(!s.shared){s.message=`电脑${v}无法提交：共享已关闭。`;return;}s.jobs.push({id:s.next++,owner:v});s.message=`电脑${v}的任务排在第${s.jobs.length}位。`;}if(a==='cancel'){s.jobs=s.jobs.filter(job=>job.id!==Number(v));s.message='指定任务已取消，其余任务保持提交顺序。';}if(a==='print'&&s.jobs.length){const job=s.jobs.shift();s.printed++;s.message=`电脑${job.owner}的任务 #${job.id} 已完成。`; }},
    (s,k,v)=>{s.shared=v;s.message=v?'共享已开启，新任务可以进入队列。':'共享已关闭，拒绝新的远程提交；已经进入主机队列的任务仍可处理。';});

})();

/* Chapter 6: connectivity model; geographic scope and topology are independent. */
(() => {
 'use strict';
 const {register,ui}=window.NOTE_LABS;
 const {btn,select,table,output,coach,esc}=ui;
 const diagrams={
  star:{nodes:{A:[45,35],B:[315,35],S:[180,105],C:[45,180],D:[315,180]},edges:[['A','S'],['B','S'],['C','S'],['D','S']]},
  mesh:{nodes:{A:[65,40],B:[295,40],C:[65,175],D:[295,175]},edges:[['A','B'],['A','C'],['B','C'],['B','D'],['C','D']]}
 };
 const edgeKey=e=>e.join('-');
 function route(s,from,to){
  const g=diagrams[s.topology];if(!g?.nodes[from]||!g.nodes[to]||s.failedNodes.includes(from)||s.failedNodes.includes(to))return [];
  const queue=[[from]],seen=new Set([from]);
  while(queue.length){const p=queue.shift(),last=p[p.length-1];if(last===to)return p;
   for(const e of g.edges){if(s.cut.includes(edgeKey(e)))continue;const next=e[0]===last?e[1]:e[1]===last?e[0]:null;
    if(next&&!seen.has(next)&&!s.failedNodes.includes(next)){seen.add(next);queue.push([...p,next]);}}
  }return [];
 }
 register(['y2020q15'],'覆盖范围不变，断路影响会随拓扑改变','切断链路或关闭星型中心，比较A到B及B到D的真实可达路径。',{
  topology:'star',scope:'LAN',cut:[],failedNodes:[]
 },s=>{
  const g=diagrams[s.topology],paths=[['A','B'],['B','D']].map(([a,b])=>({a,b,path:route(s,a,b)}));
  const controls=`<div class="lab-controls">${select('scope','本例覆盖范围',s.scope,[['LAN','校园范围 · LAN'],['MAN','城市范围 · MAN'],['WAN','跨地区 · WAN']])}${select('topology','连接结构',s.topology,[['star','星型：中心S转发'],['mesh','网状：节点可中继']])}</div>`;
  const drawing=`<svg viewBox="0 0 360 215" role="img" aria-label="${s.topology==='star'?'星型':'网状'}链路状态" style="display:block;width:100%;max-width:520px;margin:auto">${g.edges.map(e=>{const [x,y]=g.nodes[e[0]],[u,v]=g.nodes[e[1]],bad=s.cut.includes(edgeKey(e))||e.some(n=>s.failedNodes.includes(n));return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${bad?'#a63434':'#28665c'}" stroke-width="4" ${bad?'stroke-dasharray="8 6"':''} data-link="${edgeKey(e)}" data-connected="${!bad}"/>`;}).join('')}${Object.entries(g.nodes).map(([n,[x,y]])=>`<g data-node="${n}"><circle cx="${x}" cy="${y}" r="22" fill="${s.failedNodes.includes(n)?'#fee2e2':'#e5f3ef'}" stroke="#28665c" stroke-width="2"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="18" fill="#183e36">${n}</text></g>`).join('')}</svg>`;
  return controls+drawing+`<div class="lab-controls">${g.edges.map(e=>{const k=edgeKey(e);return btn(`${s.cut.includes(k)?'接通':'切断'} ${k}`,'link',k,`aria-pressed="${s.cut.includes(k)}"`);}).join('')}${s.topology==='star'?btn(s.failedNodes.includes('S')?'恢复中心S':'关闭中心S','center'):''}</div>`+
   table(['通信任务','当前可达路径'],paths.map(r=>[`${r.a} → ${r.b}`,`<span data-route="${r.a}-${r.b}" data-reachable="${!!r.path.length}">${r.path.length?r.path.join(' → '):'不可达'}</span>`]))+
   output(`覆盖类型仍是${esc(s.scope)}。${s.topology==='star'?'单支线和中心故障的影响不同。':'有备用路径才可能绕行；继续切断链路也会隔离节点。'}`)+coach('仅计算无向连通路径；网状例子的各节点具备中继能力。未模拟交换协议、环路控制、容量、地址或真实网络设备。切换拓扑清除旧故障；右上重置恢复全部初始状态。','本演示的范围与限制');
 },(s,a,v)=>{if(a==='link'&&diagrams[s.topology].edges.some(e=>edgeKey(e)===v))s.cut=s.cut.includes(v)?s.cut.filter(x=>x!==v):[...s.cut,v];if(a==='center'&&s.topology==='star')s.failedNodes=s.failedNodes.includes('S')?[]:['S'];},(s,k,v)=>{if(k==='scope'&&['LAN','MAN','WAN'].includes(v))s.scope=v;if(k==='topology'&&diagrams[v]){s.topology=v;s.cut=[];s.failedNodes=[];}});
})();
