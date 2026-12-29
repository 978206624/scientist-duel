// Stable IDs follow the order of the artwork and original move table.
const profiles = [
 ['重力场','阵地控制','重击留下引力场，限制对手移动和跳跃。','离开金色圆环，等引力场消散。','在苹果落地之前，胜负已定。'],
 ['时间差','高速突袭','翻滚后短时间内，首次普通攻击出招加快。','预判翻滚终点，先防再反击。','你的下一秒，我已经见过。'],
 ['抛物线','远距离牵制','在 205 距离外命中拳脚，额外造成 3 点伤害。','翻滚贴近，避开他的最佳射程。','轨迹不会说谎。'],
 ['适应','耐久反击','累计承受三次打击后，下一次受击减伤 5 点。','护甲亮起时用轻击消耗它。','每一次失败，都是进化。'],
 ['蓄电','蓄力爆发','轻击积电至 3 层，重击每层额外造成 2 点伤害。','拉开距离，电荷在 5 秒后消散。','让电流找到它的路。'],
 ['镭光印记','持续消耗','重击附加镭光，随后 3 秒逐次扣血，最低留 1 点。','不要用受伤换取进攻机会。','微光也能穿透黑夜。'],
 ['奇点','空间牵引','必杀蓄力时将对手拉近，超杀牵引范围更大。','看准起手翻滚，或趁近身用投技。','越过边界，就没有归途。'],
 ['指令链','节奏连击','拳脚交替命中三次，第三击额外造成 5 点伤害。','打断节奏，或等 3 秒使序列清空。','下一步，轮到我计算。'],
 ['元素反应','组合进攻','拳或脚命中后以另一类重击引发反应，追加 4 点伤害。','看清元素标记，提防下一次重击。','还缺最后一种元素。'],
 ['感应护盾','防守反制','精准格挡额外回气，反弹 4 点伤害，最低留 1 点。','近身背投可以穿透护盾。','你给的能量，原样奉还。']
]
const trials=[
 ['失重实验','引力减弱，跳跃更高，滞空更久。'],
 ['时间膨胀','每 10 秒的最后 2 秒，双方动作放慢。'],
 ['电磁风暴','地面亮起预警，离开闪电区域或跃起避开。'],
 ['奇点边界','擂台中心持续吸引双方，翻滚可挣脱。'],
 ['能量守恒','受击额外回气，开场即有 100 点能量。']
]
const difficulties=[
 {name:'简单',react:.34,think:.34,guard:.21,link:.18},
 {name:'普通',react:.22,think:.22,guard:.53,link:.62},
 {name:'困难',react:.14,think:.14,guard:.77,link:.88}
]
const modeTitles={arcade:'街机挑战',vs:'自由对战',local:'本地双人',practice:'训练场',survival:'生存挑战',trial:'科学试炼'}
const lessons=['自由训练','格挡反击','投技破防','必杀连段']
const dummies=['静止木桩','持续站防','防后反击','实战 AI']
const drills=['自由练习 · 双方自动恢复','挡住重拳后，立刻用轻拳反击','靠近防守的对手，使用投技','近身依次轻拳、重拳、必杀']
const venues=['自动轮换','星环擂台','极光之城','赤月山巅','星轨钟楼','深海实验室','事件视界']
let venue=0
const pi2=Math.PI*2, cap=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const artRandom=Math.random.bind(Math)
let seed=1
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const isLight=k=>k==='j'||k==='n', isHeavy=k=>k==='k'||k==='m'
const isNormal=k=>isLight(k)||isHeavy(k), isSpecial=k=>k==='o'||k==='i'
const isCPU=i=>i===1&&mode!=='local'
let view='load',mode='vs',pick=0,cpu=1,stageNo=1,difficulty=difficulties[1],trial=0,lesson=0,dummy=0
let round=1,wins=[0,0],winner=-1,phase='intro',time=99,delay=0,clock=0,ended=false,paused=false
let fighters=[],fx=[],cuts=[],freeze=0,shake=0,slow=0,flash=0,zoom=0,focus=720,beat=0,audioCtx
let elapsed=0,stormX=0,stormTick=0,boss=false,lessonDone=false,stat,activeRun=null
const modifier=n=>(mode==='trial'||mode==='daily')&&trial===n
function resetStat(){
 stat=[0,1].map(()=>({max:0,damage:0,blocks:0,parries:0,throws:0,finishes:0,hits:0,misses:0,comboDamage:0,peak:0,low:0}))
 elapsed=0
}
function makeFighter(i,id){
 return {i,id,x:i?1010:430,y:0,v:0,push:0,hp:100,maxHP:100,mp:modifier(4)?100:50,dir:i?-1:1,
  barrier:0,chill:0,codeTime:0,returnTime:0,vortex:0,keys:{},inputs:[],history:[],stun:0,guard:100,guardLag:0,parry:0,parryCD:0,guardWait:0,
  atk:0,roll:0,count:0,chain:0,lights:0,taken:0,boost:0,caption:0,serial:0,repeatAt:0,
  walk:false,block:false,recover:0,wake:0,throwLock:0,land:0,grace:0,ability:0,level:0,
  poison:0,dot:0,slowZone:0,notice:'',noticeTime:0,intent:'',def:false,thinkAt:0,seen:-1,
  pattern:0,lastKey:'',chainKeys:'',neutral:0,rollCD:0,queuedRise:false,stepDir:1}
}
function setupRound(){
 cuts=[];fx=[];freeze=shake=slow=flash=zoom=clock=beat=0
 phase='intro';delay=1.65;time=99;winner=-1;paused=ended=lessonDone=false
 fighters=[makeFighter(0,pick),makeFighter(1,cpu)]
 if(mode==='practice'){
  fighters[0].x=656;fighters[1].x=784;fighters.forEach(p=>p.mp=150);lessonDone=false
  if(lesson===1)fighters[1].thinkAt=.95
 }
 if(mode==='survival'&&activeRun)fighters[0].hp=activeRun.health
 if(mode==='lab'){
  const p=fighters[0]
  p.hp=activeRun.health
  if(hasTech(p,1))meter(p,45)
  if(hasTech(p,5))p.barrier=14
 }
 if(boss){fighters[1].hp=fighters[1].maxHP=125;fighters[1].mp=75}
 for(const p of fighters){
  colors[p.i]=pick===cpu?(p.i?'#78dfff':'#ffd069'):palette[p.id];names[p.i]=roster[p.id];moves[p.i]=skills[p.id]
 }
 stageNo=boss?6:1+((round-1+(activeRun?.index||0)+(['trial','daily'].includes(mode)?trial:0))%6)
 if(venue&&['vs','local'].includes(mode))stageNo=venue
 stormX=720;stormTick=0
}
function skipIntro(){if(phase==='intro'&&!paused){phase='fight';delay=0;note(640,.18,.07)}}
function tell(p,s,t=.8){p.notice=s;p.noticeTime=t}
function hurt(p,n,nonlethal=false){p.hp=Math.max(nonlethal?Math.min(1,p.hp):0,p.hp-n)}
function meter(p,n){p.mp=cap(p.mp+n,0,150)}
function armored(p){return phase==='fight'&&!cuts.length&&p.type==='o'&&p.atk>0&&1-p.atk/p.total<=.54}
function traitText(p){
 const other=fighters[1-p.i]
 switch(p.id){
 case 0:return p.zone>0?'重力 '+p.zone.toFixed(1)+'s':'重力场'
 case 1:return p.ability?'时差就绪':'时间差'
 case 2:return Math.abs(other.x-p.x)>205?'远距 +3':'抛物线'
 case 3:return p.level===3?'适应 · 减伤':'适应 '+p.level+'/3'
 case 4:return '电荷 '+p.level+'/3'
 case 5:return other.poison?'镭光 '+Math.ceil(other.poison)+'s':'镭光印记'
 case 6:return '奇点牵引'
 case 7:return '指令 '+p.level+'/3'
 case 8:return p.element?'元素 · '+(p.element==='F'?'拳':'脚'):'元素反应'
 case 9:return '感应护盾'
 }
}
function onStrike(p,q,e){
 let bonus=0
 const family=e.k==='n'||e.k==='m'?'L':'F'
 switch(p.id){
 case 0:if(e.heavy){p.zone=3;p.zx=q.x;tell(p,'重力场')}break
 case 2:if(e.d>205&&e.normal){bonus=3;tell(p,'远距命中')}break
 case 4:
  if(e.light){p.level=Math.min(3,p.level+1);p.ability=5}
  if(e.heavy&&p.level){bonus=p.level*2;tell(p,'放电 +'+bonus);p.level=0}break
 case 5:if(e.heavy){q.poison=3.05;q.dot=1;tell(p,'镭光印记')}break
 case 7:if(e.normal){
  p.level=p.element&&p.element!==family?p.level+1:1;p.element=family;p.ability=3
  if(p.level>=3){p.codeTime=4;bonus=5;tell(p,'指令完成 +5');p.level=0;p.element=''}
 }break
 case 8:if(e.normal){
  if(p.element&&p.element!==family&&e.heavy){bonus=4;p.element='';tell(p,'元素反应 +4')}
  else {p.element=family;p.ability=4}
 }break
 }
 if(q.id===3){
  if(q.level>=3){q.level=0;bonus-=5;tell(q,'适应 · 减伤')}
  else q.level++
 }
 return bonus
}
function fieldStep(dt){
 for(const p of fighters){
  const q=fighters[1-p.i]
  if(boss&&p.i&&p.hp<=p.maxHP*.5&&!p.awakened){
   p.awakened=true;meter(p,25);tell(p,'第二阶段 · 星落',1.4)
   echo(p,q,'星落',9,2,155,1)
  }
  physicsStep(p,q,dt)
  p.zone=Math.max(0,(p.zone||0)-dt)
  p.trapped=q.zone>0&&Math.abs(p.x-q.zx)<176
  if(p.poison>0){
   p.poison=Math.max(0,p.poison-dt);p.dot-=dt
   if(p.dot<=0){p.dot+=1;const old=p.hp;hurt(p,2,true);stat[q.i].damage+=old-p.hp;tell(p,'镭光 −'+(old-p.hp),.45)}
  }
  if(modifier(3)&&!p.roll&&!p.thrown)p.x+=(720-p.x)*.34*dt
  if(q.id===6&&q.atk&&isSpecial(q.type)&&!q.hit&&!p.roll&&!armored(p)){
   const d=q.x-p.x
   if(Math.abs(d)<(q.type==='o'?1440:685))p.x+=Math.sign(d)*Math.min(Math.max(0,Math.abs(d)-150),dt*880)
  }
 }
 if(modifier(2)){
  const n=Math.floor(clock/4)
  if(n>stormTick){
   for(const p of fighters)if(Math.abs(p.x-stormX)<122&&p.y<55&&!p.roll){hurt(p,7);tell(p,'雷击 −7')}
   stormTick=n;shake=9;note(133,.26,.1,'sawtooth',38)
  }
  if(clock%4<2.8)stormX=fighters[(n+1)%2].x
 }
}
