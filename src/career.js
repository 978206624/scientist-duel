// Local progression never modifies competitive stats.
const saveKey='scientist-duel.star.v2'
const actions='adwsjknmlhubio'.split('')
const keyNames=['左移','右移','跳跃','蹲防','轻拳','重拳','轻脚','重脚','格挡','翻滚','投技','爆气','必杀','超杀']
const defaultMapping=[
 ['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyN','KeyM','KeyL','KeyH','KeyU','KeyB','KeyI','KeyO'],
 ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Numpad1','Numpad2','Numpad4','Numpad5','Numpad3','Numpad0','Numpad6','NumpadDecimal','Numpad7','Numpad8']
]
const defaults={announce:false,sound:true,music:true,shake:true,flash:true,lite:false,repeat:false,quality:0,control:0,scale:1,opacity:1,offset:0,assist:false,volume:3,leftHand:false,tips:0}
const milestones=[
 ['第一束光','赢得一场单人比赛',s=>s.won>0],
 ['无损实验','满血赢下最后一回合',s=>s.perfect>0],
 ['连续反应','完成 4 连击',s=>s.max>=4],
 ['镜面反射','累计精准格挡 5 次',s=>s.parries>=5],
 ['结业证书','通过 3 项教学',s=>(s.drills&7)===7],
 ['星环之冠','通关街机挑战',s=>s.crowns>0],
 ['极限样本','生存连胜 5 场',s=>s.streak>=5],
 ['实验先锋','完成全部 5 项试炼',s=>s.trials===31],
 ['全知之眼','使用全部角色赢得比赛',s=>s.wonBy.every(v=>v>0)]
]
const route=[3,9,4,7,6]
const titles=['初试锋芒','突破防线','电荷临界','破解指令','事件视界']
const tips=['等重击落空，贴近反击','对手持续防御时，贴身投技','避开蓄电重击，拉远距离','看准交替出招，打断连击','首领拥有 125 生命，翻滚避开引力']
const emptyTen=()=>Array(10).fill(0)
let localOK=true
function fresh(){
 return {version:2,collection:0,expeditions:0,depth:0,day:0,today:0,days:0,mirrors:0,
  ranks:[],skins:emptyTen(),research:emptyTen(),prefs:{...defaults},layouts:{},mapping:defaultMapping.map(r=>[...r]),skill:1,chosen:0,
  played:0,won:0,max:0,damage:0,perfect:0,parries:0,crowns:0,streak:0,drills:0,trials:0,
  xp:emptyTen(),wonBy:emptyTen(),medals:emptyTen(),times:emptyTen(),run:null}
}
function readSave(){
 const s=fresh()
 try{
  const raw=localStorage.getItem(saveKey)||localStorage.getItem('scientist-duel.star.v1')
  if(!raw){const prev=localStorage.getItem('scienceFighters.difficulty');if(prev&&/^[012]$/.test(prev))s.skill=+prev;return s}
  return decodeStats(JSON.parse(raw))
 }catch{localOK=false}
 return s
}
function decodeStats(v){
 const s=fresh()
  if(![1,2].includes(v.version))return s
  if(Array.isArray(v.ranks))s.ranks=v.ranks.filter(r=>r&&Object.hasOwn(modeTitles,r.mode)&&[r.pick,r.cpu,r.date,r.points,r.progress,r.level].every(Number.isSafeInteger)&&roster[r.pick]&&roster[r.cpu]&&difficulties[r.level]).slice(0,64)
  for(const [k,x] of Object.entries(s)){
   if(k==='ranks'||k==='version')continue
   if(typeof x==='number'&&Number.isSafeInteger(v[k])&&v[k]>=0)s[k]=v[k]
   if(Array.isArray(x)&&k!=='mapping'&&Array.isArray(v[k])&&v[k].length===10&&v[k].every(j=>Number.isFinite(j)&&j>=0))s[k]=v[k]
  }
  if([0,1,2].includes(v.combatStyle))s.combatStyle=v.combatStyle
  s.chosen%=10;s.skill%=3
  for(const [k,x] of Object.entries(defaults)){
   const y=v.prefs?.[k]
   if(typeof y===typeof x&&(typeof x!=='number'||Number.isInteger(y)&&y>=0&&y<=({volume:4,control:2}[k]??2)))s.prefs[k]=y
  }
  if(Array.isArray(v.mapping)&&v.mapping.length===2&&v.mapping.every(row=>Array.isArray(row)&&row.length===14&&row.every(allowedKey))&&new Set(v.mapping.flat()).size===28)s.mapping=v.mapping
  s.layouts=readLayouts(v.layouts)
  const r=v.run
  if(r&&['arcade','survival','lab'].includes(r.kind)&&[r.index,r.player,r.next,r.health,r.level,r.seconds].every(Number.isFinite)&&
   [r.player,r.next,r.level,r.index].every(Number.isInteger)&&roster[r.player]&&roster[r.next]&&difficulties[r.level]&&r.index>=0&&(r.kind!=='arcade'||r.index<5)&&r.health>=1&&r.health<=100&&r.seconds>=0&&(r.kind!=='lab'||validLab(r)))s.run=r
 return s
}
function allowedKey(k){
 return typeof k==='string'&&/^(Key[A-SU-Z]|Digit[0-9]|Numpad[0-9]|Arrow(Left|Right|Up|Down)|Numpad(Add|Subtract|Divide|Multiply|Decimal)|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Shift(Left|Right)|Space|Minus|Equal|Backslash)$/.test(k)
}
let book=readSave(),prefs=book.prefs,mapping=book.mapping,summary=null,runningToken=0
combatStyle=book.combatStyle??1
pick=book.chosen;cpu=(pick+1)%10;difficulty=difficulties[book.skill]
let muted=!prefs.sound
function persist(){
 try{localStorage.setItem(saveKey,JSON.stringify(book));localOK=true}catch{localOK=false}
}
function completeDrill(){book.drills|=1<<(lesson-1);persist()}
function setLevel(index){dirty=true;book.skill=index;difficulty=difficulties[index];persist()}
function randomRival(exclude=pick,prev=cpu){
 const ids=roster.map((_,i)=>i).filter(i=>i!==exclude&&i!==prev)
 return ids[Math.floor(artRandom()*ids.length)]
}
function routeId(i,hero){
 if(route[i]!==hero)return route[i]
 return [2,0,5,1,8][i]
}
function startRun(){
 if(mode==='lab'){
  activeRun=labRun(pick,book.skill);book.run={...activeRun}
 }else if(mode==='arcade'||mode==='survival'){
  activeRun={kind:mode,player:pick,next:mode==='arcade'?routeId(0,pick):cpu,index:0,health:100,level:book.skill,seconds:0}
  book.run={...activeRun}
 }else activeRun=null
 if(mode==='arcade'){persist();enterChapter();return}
 if(mode==='mirror')cpu=pick
 begin()
}
function resumeRun(){
 if(!book.run)return
 activeRun={...book.run};mode=activeRun.kind;pick=activeRun.player;cpu=activeRun.next
 if(mode==='lab'&&activeRun.offer.length){openView('draft');return}
 if(mode==='arcade'){enterChapter();return}
 begin()
}
// A short optional drill after a loss keeps the previous challenge checkpoint intact.
let rematch=null
function coachAfterLoss(){
 rematch={kind:mode,run:activeRun,trial}
 setCourse(summary.coaching.id)
 activeRun=null;mode='practice';return begin()
}
function replayAfterDrill(){
 const saved=rematch
 if(!saved)return
 rematch=null;mode=saved.kind;trial=saved.trial;activeRun=saved.run
 if(mode==='survival'||mode==='lab')startRun()
 else begin()
}
function stageTip(i){
 const id=routeId(i,pick)
 return id===route[i]?tips[i]:profiles[id][3]
}
async function begin(){
 if(view==='loading')return
 const token=++runningToken
 if(teamMode())squads.start()
 if(activeRun){pick=activeRun.player;cpu=activeRun.next}
 if(mode!=='daily'&&!teamMode())book.chosen=pick
 persist()
 difficulty=difficulties[activeRun?.level??book.skill]
 boss=mode==='mirror'||mode==='lab'&&activeRun.index===5||mode==='arcade'&&activeRun.index===4
 if(mode==='daily')difficulty=difficulties[1]
 if(mode==='mirror')difficulty=difficulties[2]
 if(mode==='survival')difficulty=difficulties[Math.min(2,activeRun.level+Math.floor(activeRun.index/3))]
 if(mode!=='practice')setCourse(0)
 openView('loading')
 try{await loadPair(pick,cpu,false,teamMode()?squads.roster():[])}catch{if(token===runningToken)openView('failure');return}
 if(token!==runningToken)return
 seed=mode==='daily'?dayPlan.key:mode==='lab'?rollInt(activeRun.key+activeRun.index):(Date.now()^Math.floor(artRandom()*0x7fffffff))>>>0
 round=1;wins=[0,0];summary=null;resetStat();setupRound()
 openView('fight');roundReady()
}
function roundReady(){
 footPad=false
 clearTape();clearControls();roundSound()
 if(mode==='practice'){skipIntro();resetExercise()}
 backdrop();note(330,.32,.06,'triangle',660)
}
function restartTraining(){if(mode!=='practice')return;resetStat();setupRound();skipIntro();resetExercise();clearControls();stepHold=false}
function finishMatch(){
 const result=Math.sign(wins[0]-wins[1]),victory=result>0
 const before=milestones.map(m=>m[2](book))
 let points=0,unlocked=false,newBest=false,complete=false,progress=activeRun?.index??0
 if(mode!=='local'){
  book.played++;book.won+=+victory;book.max=Math.max(book.max,stat[0].max)
  book.damage+=stat[0].damage;book.parries+=stat[0].parries
  if(victory&&fighters[0].hp===fighters[0].maxHP)book.perfect++
  if(victory)book.wonBy[pick]++
  book.xp[pick]+=victory?35:10
  if(victory&&mode==='trial')book.trials|=1<<trial
  if(stat[0].discovery&&!book.research[pick]){book.research[pick]=1;unlocked=true}
  if(mode==='mirror'&&victory)book.mirrors++
  if(mode==='lab'){
   if(victory){progress++;newBest=progress>book.depth;complete=finishLab(progress)}
   else book.run=null
  }else if(activeRun){
   if(victory){
    progress++
    const seconds=activeRun.seconds+Math.ceil(elapsed)
    if(mode==='arcade'&&progress===5){
     complete=true;book.crowns++;book.medals[pick]++
     if(!book.times[pick]||book.times[pick]>seconds){book.times[pick]=seconds;newBest=true}
     book.run=null
    }else{
     if(mode==='survival'&&progress>book.streak){book.streak=progress;newBest=true}
     const next=mode==='arcade'?routeId(progress,pick):randomRival()
     book.run={...activeRun,index:progress,seconds,next,health:mode==='arcade'?100:Math.min(100,fighters[0].hp+15)}
    }
   }else if(mode==='survival')book.run=null
  }
  points=scoreRound(progress,victory,complete)
  persist()
 }
 const badges=milestones.filter((m,i)=>!before[i]&&m[2](book)).map(m=>m[0])
 const coaching=mode!=='local'&&!victory?diagnosis(stat):null
 summary={points,unlocked,victory,result,newBest,badges,complete,progress,coaching,
  tip:coaching?coaching.tip:profiles[cpu][3]}
 openView('results')
}
function pauseMatch(){
 if(view!=='fight'||ended)return
 paused=true;clearInputs();openView('pause')
}
function resumeMatch(){clearInputs();paused=false;openView('fight')}
function home(){
 runningToken++;rematch=null;activeRun=null;paused=false;ended=false;setCourse(0);boss=false;round=1
 difficulty=difficulties[book.skill];openView('home')
}
