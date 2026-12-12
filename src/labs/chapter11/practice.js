/* Chapter 11 teaching sandboxes: instance state and bounded array search. */
(() => {
'use strict';
const {register,ui}=window.NOTE_LABS;
const {btn,field,select,table,coach,output,esc}=ui;
const controls=x=>`<div class="lab-controls">${x}</div>`;
const student=(name,score)=>({name,score});
register(['y2025q24'],'同一个类，两个独立对象','先创建两个学生对象，再通过方法改成绩；观察实例状态、校验和取消。',{
 objects:{},selected:'A',draft:'',message:'类只规定姓名、成绩和方法；先创建A、B两个实例。'
},s=>{
 const current=s.objects[s.selected];
 return `<div class="lab-registers"><b>学生类</b><span>实例属性：姓名、成绩</span><span>方法：修改成绩(新值)、是否及格()</span></div>`+
 controls(btn('创建对象A（59分）','create','A',s.objects.A?'disabled':'')+btn('创建对象B（80分）','create','B',s.objects.B?'disabled':''))+
 `<div data-object-states>${table(['对象','姓名','实例成绩','选择接收消息的对象'],Object.entries(s.objects).map(([id,x])=>[id,x.name,x.score,btn(`选择${id}`,'select',id)]))}</div>`+
 (current?controls(`<b>当前对象：${s.selected}</b>`+field('draft', '新成绩（0—100，至多两位小数）',s.draft,'text','inputmode="decimal"' )+btn('调用修改成绩','apply')+btn('调用是否及格','check')+btn('取消草稿','cancel')):'')+
 output(esc(s.message))+coach('本例成绩是实例字段，A与B分别保存；方法只修改接收请求的对象。非法成绩被接口拒绝。演示不模拟完整编程语言，也不推导所有类成员都独立。');
},(s,a,v)=>{
 if(a==='create'&&['A','B'].includes(v)&&!s.objects[v]){s.objects[v]=student(v==='A'?'王宁':'李明',v==='A'?59:80);s.selected=v;s.draft=String(s.objects[v].score);s.message=`从学生类创建对象${v}；它有自己的姓名和成绩状态。`;}
 if(a==='select'&&s.objects[v]){s.selected=v;s.draft=String(s.objects[v].score);s.message=`后续消息发给对象${v}；未提交草稿不修改其他对象。`;}
 const current=s.objects[s.selected];if(!current)return;
 if(a==='apply'){const t=String(s.draft).trim(),n=Number(t);if(!/^\d+(?:\.\d{1,2})?$/.test(t)||n>100){s.message='方法拒绝本次请求：成绩须在 0 到 100 之间，最多两位小数。已确认成绩未改变。';return;}const old=current.score;current.score=n;s.draft=String(n);const other=s.selected==='A'?'B':'A';s.message=`对象${s.selected} 的成绩从 ${old} 改为 ${n}。`+(s.objects[other]?`对象${other} 仍为 ${s.objects[other].score} 分。`:'');}
 if(a==='check')s.message=`对象${s.selected}.是否及格()读取已确认成绩${current.score}，返回${current.score>=60?'真（及格）':'假（不及格）'}；不修改成绩，也不提交草稿。`;
 if(a==='cancel'){s.draft=String(current.score);s.message='已取消草稿；对象仍保存原先确认的成绩。';}
},(s,k,v)=>{if(k==='draft')s.draft=v;});

function parseSearch(raw){const t=String(raw).trim();if(!t)return [];const ts=t.split(/[,，\s]+/);if(ts.length>16||ts.some(x=>! /^-?\d+$/.test(x)||Math.abs(Number(x))>999))return null;return ts.map(Number);}
function targetValue(raw){const t=String(raw).trim();return /^-?\d+$/.test(t)&&Math.abs(Number(t))<=999?Number(t):null;}
function searchStep(s){
 const x=s.active;if(!x||x.done)return;
 const l=x.left,r=x.right,i=x.mode==='binary'?Math.floor((l+r)/2):x.index,value=x.data[i];
 const match=value===x.target;x.comparisons++;x.rows.push([x.comparisons,l+1,r+1,i+1,value,match?'相等':value<x.target?'小于目标':'大于目标']);x.last=i;
 if(match){x.found=i;x.done=true;}
 else if(x.mode==='binary'){if(value<x.target)x.left=i+1;else x.right=i-1;if(x.left>x.right)x.done=true;}
 else{x.index++;x.left=x.index;if(x.index>=x.data.length)x.done=true;}
 s.message=x.done?(x.found===null?`候选已空，未找到${x.target}；共比较${x.comparisons}次。`:`找到${x.target}，位置${x.found+1}；共比较${x.comparisons}次。`):`下一步检查已缩小的候选范围；已比较${x.comparisons}次。`;
}
const exercises=[['search','线性与二分查找'],['enum','枚举找全'],['activity','贪心排活动'],['coin','贪心找零'],['divide','分治求最大值']];
function strategyTrace(s){
 const rows=[];
 if(s.exercise==='enum'){
  const found=[];
  for(let n=1;n<=20;n++){
   if(n%2===0&&n%3===0)found.push(n);
   rows.push([n,n%2,n%3,found.join('、')||'暂无']);
   if(s.rule==='first'&&found.length)break;
  }
  return {prompt:'从 1 到 20 找同时被 2 和 3 整除的整数。找到 6 可以停吗？',choices:[['all','找全部'],['first','只要一个']],headers:['候选','除 2 余','除 3 余','已找到'],rows,result:`检查了 ${rows.length} 个候选，得到 ${found.join('、')}。${s.rule==='first'?'只需一个解，此时可以停。':'找全要求覆盖整个候选范围。'}`};
 }
 if(s.exercise==='activity'){
  const activities=[['甲',8,11,5],['乙',9,10,2],['丙',10,12,2]];
  const by=s.rule==='start'?1:2;
  let free=0,total=0;const chosen=[];
  for(const [name,start,end,weight]of [...activities].sort((a,b)=>a[by]-b[by])){
   const fits=start>=free;
   if(fits){chosen.push(name);free=end;total+=weight;}
   rows.push([name,`${start}–${end} 时`,fits?'接纳':`冲突，${free} 时才空闲`,chosen.join('、'),total]);
  }
  return {prompt:'甲 8–11 时值 5，乙 9–10 时值 2，丙 10–12 时值 2。只有一间教室，首尾可接。怎样安排场数最多？若求总价值呢？',choices:[['end','结束最早优先'],['start','开始最早优先']],headers:['活动','时段','本次选择','已选','总价值'],rows,result:`选中${chosen.join('、')}，共 ${chosen.length} 场，总价值 ${total}。${by===2?'结束最早能排最多场。若只选甲，总价值更大。':'甲占用时段较长，错过了两场可以首尾相接的活动。'}`};
 }
 if(s.exercise==='coin'){
  const coins=[4,3,1],amount=s.rule==='eight'?8:6;
  let due=amount;
  while(due>0){
   const coin=coins.find(v=>v<=due);
   rows.push([due,coin,due-coin]);due-=coin;
  }
  const pairs=coins.flatMap(a=>coins.filter(b=>b<=a&&a+b===amount).map(b=>a+'＋'+b));
  return {prompt:'面值 4、3、1，数量不限。每步取不超过余额的最大面值，能保证用的枚数最少吗？',choices:[['six','凑 6'],['eight','凑 8']],headers:['待凑','本次取','剩余'],rows,result:`贪心用了 ${rows.length} 枚。${pairs[0]} 只需 2 枚，没有单枚可凑足。${rows.length===2?'本例达到最优，换个金额再试。':'这就是反例。'}`};
 }
 const nums=s.rule==='mixed'?[8,3,6,2]:[-7,-2,-9,-5,-3];
 function maximum(xs){
  if(xs.length===1){rows.push([xs[0],'单项直接返回',xs[0]]);return xs[0];}
  const m=Math.floor(xs.length/2),a=maximum(xs.slice(0,m)),b=maximum(xs.slice(m)),v=Math.max(a,b);
  rows.push([xs.join('，'),`合并 ${a} 与 ${b}`,v]);return v;
 }
 const max=maximum(nums);
 return {prompt:`从 [${nums.join('，')}] 求最大值。每段从中间拆开，只剩一项时直接返回。按返回的先后观察合并。`,choices:[['negative','奇数项全负'],['mixed','四项正数']],headers:['本段','操作','返回值'],rows,result:`最大值为 ${max}，共合并 ${nums.length-1} 次。单项返回本身，不能凭空补一个 0。`};
}
function strategyView(s){
 const x=strategyTrace(s),done=s.turn>=x.rows.length;
 return `<p>${x.prompt}</p>`+controls(select('rule','选个条件',s.rule,x.choices)+btn('推演一步','advance','',done?'disabled':'')+btn('看到结果','finishTrace','',done?'disabled':'')+btn('从头推演','rewind'))+
 table(x.headers,x.rows.slice(0,s.turn))+`<output data-strategy-result class="lab-output" aria-live="polite">${done?x.result:s.turn?'已完成 '+s.turn+' 步。先预测下一步，再核对。':'先判断第一步该做什么。'}</output>`;
}
register(['syllabus-algorithm-strategies'],'从枚举、贪心、分治到查找','先选任务和条件，再单步推演。比较排活动的两种规则，检验找零的反例，也可对同一数组执行线性或二分查找。',{
 exercise:'search',rule:'',turn:0,
 raw:'2,5,8,12,16,23,38',target:'16',mode:'binary',active:null,message:'设置数据和目标后开始；空数组允许，空目标不允许。'
},s=>{
 const nav=controls(exercises.map(([key,title])=>btn(title,'exercise',key,`aria-pressed="${s.exercise===key}"`)).join(''));
 if(s.exercise!=='search')return nav+strategyView(s);
 const x=s.active,dirty=x&&(s.raw!==x.raw||s.target!==x.rawTarget||s.mode!==x.mode);
 return nav+controls(field('raw','数组（0—16个整数，−999—999；空白为空数组）',s.raw)+field('target','查找目标（整数）',s.target)+select('mode','方法',s.mode,[['linear','线性逐项查找'],['binary','升序二分查找']])+btn('开始/重新开始','start')+btn('取消输入修改','cancel'))+
 (x?`<p data-search-confirmed>已确认：${x.mode==='binary'?'二分':'线性'}查找，目标${x.target}。${dirty?'输入为未开始的草稿，先确认或取消后再单步。':''}</p>`+
 `<div class="ext-sort-array">${x.data.map((v,i)=>`<div class="${i===x.last?'active ':''}${x.found===i?'settled':''}"><b>${v}</b><small>位置${i+1}${!x.done&&i>=x.left&&i<=x.right?' · 候选':''}</small></div>`).join('')}</div>`+
 controls(btn('比较一次','step','',x.done||dirty?'disabled':'')+btn('运行到结束','run','',x.done||dirty?'disabled':''))+
 table(['次序','比较前L','比较前R','本次位置','值','与目标比较'],x.rows)+`<div data-search-result data-done="${x.done}" data-comparisons="${x.comparisons}" data-found="${x.found===null?'':x.found+1}">${x.done?(x.found===null?'未找到':`找到：位置${x.found+1}`):`尚未结束；候选位置${x.left+1}—${x.right+1}`}</div>`:'')+
 output(esc(s.message))+coach('二分采用非降序数组、1基位置和向下取整中点；不自动排序。重复目标只承诺任一命中。计数是本实现比较过多少个元素，不是实测秒数。');
},(s,a,v)=>{
 if(a==='exercise'&&exercises.some(([key])=>key===v)){
  s.exercise=v;s.turn=0;s.rule='';
  if(v!=='search')s.rule=strategyTrace(s).choices[0][0];
  return;
 }
 if(s.exercise!=='search'){
  const last=strategyTrace(s).rows.length;
  if(a==='advance')s.turn=Math.min(last,s.turn+1);
  if(a==='finishTrace')s.turn=last;
  if(a==='rewind')s.turn=0;
  return;
 }
 if(a==='start'){
  const data=parseSearch(s.raw),target=targetValue(s.target);
  if(data===null||target===null){s.message='不开始：数组须为0—16个−999到999的整数，目标须为范围内非空整数；上次已确认状态保留。';return;}
  if(s.mode==='binary'&&data.some((v,i)=>i>0&&data[i-1]>v)){s.message='不开始二分：数组尚未按非降序排列。可改用线性查找；不会悄悄替你排序。';return;}
  s.active={data,target,raw:s.raw,rawTarget:s.target,mode:s.mode,left:0,right:data.length-1,index:0,found:null,last:null,comparisons:0,rows:[],done:data.length===0};s.message=data.length?'初始化完成，尚未比较任何元素。':'空数组没有候选，0次比较，未找到。';return;
 }
 if(a==='cancel'){if(s.active){s.raw=s.active.raw;s.target=s.active.rawTarget;s.mode=s.active.mode;}else{s.raw='2,5,8,12,16,23,38';s.target='16';s.mode='binary';}s.message='已取消未开始的输入修改，已确认执行记录保持。';return;}
 const x=s.active;if(!x||s.raw!==x.raw||s.target!==x.rawTarget||s.mode!==x.mode)return;
 if(a==='step')searchStep(s);if(a==='run')while(!x.done)searchStep(s);
},(s,k,v)=>{
 if(s.exercise==='search'){if(['raw','target'].includes(k)||k==='mode'&&['linear','binary'].includes(v))s[k]=v;}
 else if(k==='rule'&&v!==s.rule&&strategyTrace(s).choices.some(([key])=>key===v)){s.rule=v;s.turn=0;}
});
Object.assign(window.NOTE_LABS.algorithmMath ||= {}, {parseSearch,searchStep});
})();
