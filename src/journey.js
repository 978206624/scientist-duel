// A day and a research run each own a seed. Neither consumes the combat RNG.
const fieldNotes=[
 ['失落的果园','理事会收到一封来自明天的信。信上只画着五道断裂的圆环，第一道落在一座废弃果园里。'],
 ['无声的电塔','塔尖没有闪电，铜线却在发热。守塔人把双手放在胸前，等你先出手。'],
 ['午夜实验室','实验室的时钟停在零点。每一次交锋，墙上的三盏电灯就依次亮起。'],
 ['第零号指令','纸带机吐出你的每一步动作。你突然意识到，昨天的胜利正在替对手编写今天的程序。'],
 ['最后的观测者','最后一道圆环悬在黑洞边缘。观测者给出一个条件，带着你的研究活着回来。']
]
const endings=[
 '最后一枚苹果落向了天空。牛顿合上笔记，带走了一条方向相反的定律。',
 '站台的两座钟重新同步。爱因斯坦登上列车，把迟到的那一秒留给了昨天。',
 '伽利略把望远镜转向地球。他看见果园里，一个孩子正在画第一条抛物线。',
 '达尔文打开玻璃瓶。穿过星环的孢子，第一次在没有阳光的地方发了芽。',
 '一盏接一盏，海岸的灯在夜里亮起。特斯拉把最后一段导线剪断，灯仍然亮着。',
 '观测室暗下来。居里夫人把那点没有熄灭的微光留在铅匣中，写下下一次实验的日期。',
 '霍金把一小段信息带出了视界。那封寄自明天的信，终于找到了署名。',
 '纸带停了。图灵在空白的一行写下一个问题，机器第一次选择了沉默。',
 '门捷列夫把一张新卡片放进表格的空位。它只在星环停止转动的那一刻存在。',
 '法拉第摘下手套。电流已经消失，一旁的指南针却仍然指向那座塔。'
]
const researchGoals=['重力场内命中超杀','保留时标时命中轻击','远距离命中拳脚','适应满层时命中重击','积累两层电荷再命中重击','以超杀引爆镭光','近身命中必杀或超杀','完成一次交替指令','用异类重击引发反应','持有护盾时命中拳脚']
const newModes={lab:'科研远征',mirror:'镜像密室',daily:'每日挑战'}
Object.assign(modeTitles,newModes)
let dayPlan=null,labTab=0,recordTab=0,chapterEnd=false,rankMode=0
function rollInt(n){
 let x=(n^0x69aa9f5d)>>>0
 x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97)
 return (x^(x>>>15))>>>0
}
function bag(n,key,except=[]){
 const a=Array.from({length:n},(_,i)=>i).filter(i=>!except.includes(i))
 for(let i=a.length-1;i>0;i--){key=rollInt(key+i);const j=key%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function calendar(date=new Date()){
 const day=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate()
 const key=rollInt(day),[hero,enemy]=bag(10,key)
 return {day,key,hero,enemy,rule:rollInt(key)%5}
}
function startDaily(){
 dayPlan=calendar()
 pick=dayPlan.hero;cpu=dayPlan.enemy;trial=dayPlan.rule;mode='daily';activeRun=null;begin()
}
function mirrorReady(){return book.crowns+book.expeditions>0}
function labRun(player,level,key=Math.floor(artRandom()*4294967296)){
 const deck=bag(10,key,[player]).slice(0,6)
 return {kind:'lab',player,deck,key,level,next:deck[0],health:100,index:0,seconds:0,tech:[],offer:[]}
}
function validLab(r){
 const ids=(a,n,m)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<m)
 return r.index<6&&Number.isSafeInteger(r.key)&&ids(r.deck,6,10)&&!r.deck.includes(r.player)&&r.next===r.deck[r.index]&&
  Array.isArray(r.offer)&&(!r.offer.length||ids(r.offer,3,experiments.length))&&
  ids(r.tech,r.index-(r.offer.length?1:0),experiments.length)&&!r.offer.some(id=>r.tech.includes(id))
}
function takeResearch(id){
 const r=book.run
 if(view!=='draft'||r?.kind!=='lab'||!r.offer.includes(id))return
 book.run={...r,offer:[],tech:r.tech.concat(id)}
 book.collection|=1<<id;persist();resumeRun()
}
function finishLab(progress){
 const r=activeRun,seconds=r.seconds+Math.ceil(elapsed)
 book.depth=Math.max(book.depth,progress)
 if(progress===6){book.run=null;book.expeditions++;return true}
 const tech=[...r.tech]
 book.run={...r,tech,index:progress,next:r.deck[progress],seconds,health:Math.min(100,fighters[0].hp+22+(tech.includes(2)?16:0)),
  offer:bag(experiments.length,r.key+progress*157,tech).slice(0,3)}
 return false
}
function enterChapter(){
 cpu=activeRun.next;chapterEnd=false;openView('chapter')
}
function scoreRound(progress,victory,done){
 const level=activeRun?.level??(mode==='daily'?1:mode==='mirror'?2:book.skill)
 const value=(victory?1000:0)+progress*520+stat[0].max*75+stat[0].parries*100+fighters[0].hp*4+Math.floor(time)*3
 const points=Math.round(value*[1,1.25,1.5][level])
 if(mode==='daily'&&victory){
  if(book.day!==dayPlan.day){book.day=dayPlan.day;book.today=0;book.days++}
  book.today=Math.max(book.today,points)
 }
 const ranked=(mode==='lab'||mode==='arcade')?done:mode==='survival'?(!victory&&progress>0):victory
 if(ranked){
  const score={mode,pick,cpu,level,points,progress,date:mode==='daily'?dayPlan.day:calendar().day}
  const others=book.ranks.filter(r=>r.mode!==mode)
  book.ranks=others.concat([score,...book.ranks.filter(r=>r.mode===mode)].sort((a,b)=>b.points-a.points).slice(0,7))
 }
 return points
}
function skinAvailable(id){return book.research[id]||book.medals[id]>0}
function switchSkin(id){
 if(!skinAvailable(id))return
 book.skins[id]=1-book.skins[id];persist();dirty=true
}
