const fixedPair=()=>['lab','mirror','arcade'].includes(mode)
const countResearch=()=>experiments.filter((_,i)=>book.collection&(1<<i)).length
function homeMenu(){
 showcase()
 atom(90,56,26,gold)
 label('星 环 擂 台',131,66,26,white,'left')
 label('VOL.  02     /     2.6',333,64,17,dim,'left')
 textFit('S C I E N T I S T    D U E L',70,136,512,18,gold)
 c.save();c.translate(60,238);c.transform(1,0,-.09,1,0,0);c.shadowColor=ink;c.shadowBlur=17
 textFit('科学家对决',0,0,575,104,grad(0,-103,0,3,white,'#fff2c8','#f4af49'),'left','900')
 c.restore()
 const a=book.run
 const focus=hit(68,282,521,88,a?'继续挑战':'科研远征',a?resumeRun:()=>chooseMode('lab'))
 tile(68,282,521,88,grad(68,260,580,372,focus?'#fff2be':'#ffe7ac','#ffb448'),focus?white:gold,2)
 label(a?'继续挑战':'科研远征',96,338,32,ink,'left')
 textFit(a?modeTitles[a.kind]+'   /   第 '+(a.index+1)+' 战':'六战突围  ·  自选强化',500,335,248,21,'#6b4111','right')
 poly([529,310,541,310,557,326,541,342,529,342,545,326],ink)
 const list=[['arcade','街机挑战'],['vs','自由对战'],['local','本地双人'],['practice','训练场'],['survival','生存挑战'],['trial','科学试炼']]
 list.forEach(([name,title],i)=>button(68+i%2*267,390+Math.floor(i/2)*78,254,65,title,()=>chooseMode(name)))
 button(68,625,254,60,'每日挑战',()=>openView('day'),false,23)
 button(335,625,254,60,'研究所',()=>{labTab=0;openView('hub')},false,23)
 button(692,32,246,59,'3 对 3 团队战',()=>squads.open(),false,23)
 if(a)button(960,32,210,59,'新科研远征',()=>chooseMode('lab'),false,21)
 button(1190,32,186,59,'游戏设置',()=>settings('home'),false,21)
 label('01     N E W T O N',741,627,16,gold)
 label('06     C U R I E',1040,627,16,'#83f6e0')
 label('05     T E S L A',1294,627,16,ice)
 line(68,709,1373,709,edge)
 button(68,726,177,59,'科学家档案',showArchive,false,20)
 button(261,726,177,59,'战绩与勋章',()=>openView('records'),false,20)
 button(454,726,177,59,'操作指南',()=>guide('home'),false,20)
 button(647,726,177,59,'本地排行',()=>{rankMode=0;openView('ranks')},false,20)
 textFit(localOK?'成果  '+countResearch()+' / 15     ·     '+book.won+' 胜     ·     最高 '+book.max+' 连击':'浏览器未开放本地存档，仅本次有效',1370,765,510,21,localOK?dim:gold,'right')
}
function lockedSelect(){
 const lab=mode==='lab'
 button(523,362,394,88,lab?'开始远征':'挑战镜像',readyFight,true,31)
 header(modeTitles[mode],'R E S E A R C H     /     '+(lab?'E X P E D I T I O N':'M I R R O R'))
 portraitCard(70,160,pick,0)
 if(lab)difficulties.forEach(({name},i)=>button(528+i*132,167,121,57,name,()=>setLevel(i),book.skill===i,21))
 else label('隐藏首领  /  困难',720,212,25,gold)
 textFit(lab?'06  /  随机对手':'01  /  自我对决',720,283,370,32,white,'center')
 textFit(lab?'每胜一场  ·  三选一强化':'首领生命 125   ·   额外能量 25',720,323,370,20,ice,'center')
 tile(945,160,424,302,'#111d33',edge)
 atom(1001,217,28,gold);label(lab?'远征规则':'镜像密室',1053,230,29,gold,'left')
 paragraph(lab?'选一位科学家连续挑战六名对手。每战胜利恢复 22 点生命，从三个科研成果中选取一个，强化持续到本轮结束。第六战将遭遇首领。':'镜像掌握你的招式，并拥有首领的第二阶段。观察敌人的出手间隔，尝试用自己最熟悉的弱点赢得胜利。',978,286,360,22,white,5)
 textFit(lab?'选择出战科学家   /   远征强化仅在本轮生效':'选择要面对的自己',71,531,1160,24,ice)
 rosterGrid(562,pick,chooseFighter)
 textFit(lab?'挑战中途可从主页续关。落败后本轮结束，已发现的成果保留在研究所。':'通关奖励会记录在研究所。',720,792,1300,19,dim,'center')
}
function chapterMenu(){
 const n=activeRun.index,[title,verse]=fieldNotes[n]
 const id=chapterEnd?pick:cpu,C=palette[id]
 c.save();tile(807,57,572,696,ink,C,2);c.clip()
 c.drawImage(menuPortrait(id),728,50,719,720)
 rect(807,420,575,345,grad(0,420,0,743,'#090e2100','#0a1020f9'))
 c.restore()
 label(roster[id],854,656,52,white,'left')
 textFit(profiles[id][4],857,709,461,24,C)
 label(chapterEnd?'E P I L O G U E    /    个人结局':'星环纪事    /    第 0'+(n+1)+' 章',78,117,26,C,'left')
 textFit(chapterEnd?'明天的来信':title,75,231,678,74,gold)
 paragraph(chapterEnd?endings[pick]:verse,80,317,641,30,white,5)
 if(!chapterEnd){
  textFit('作战提示    '+stageTip(n),80,513,675,24,ice)
  for(let i=0;i<5;i++)rect(79+133*i,552,115,4,i<=n?gold:edge)
 }else label('镜像密室已开放   /   前往研究所',80,510,24,ice,'left')
 button(80,623,398,86,chapterEnd?'查看结算':'进入战斗',chapterEnd?()=>openView('results'):begin,true,29)
 button(501,623,218,86,'主菜单',home)
}
function draftMenu(){
 const r=book.run
 label('科研突破',71,95,53,white,'left')
 textFit('第 '+r.index+' 战告捷   /   选择一项本轮强化，下场对战 '+roster[r.next],74,145,1080,24,ice)
 r.offer.forEach((id,j)=>{
  const x=68+442*j,[title,desc,k]=experiments[id],C=[gold,ice,'#d1a5ff'][j],hot=hit(x,194,418,443,title,()=>takeResearch(id))
  tile(x,194,418,443,grad(x,194,x,637,C+'30','#0c1527'),hot?white:C,hot?4:1.5)
  textFit('RESEARCH     /     '+String(id+1).padStart(2,'0'),x+31,242,302,19,C)
  glow(x+209,339,125,C+'37')
  atom(x+209,339,61,C)
  tile(x+180,309,58,59,ink,C);label(k,x+209,351,26,C)
  label(title,x+209,462,34,white)
  paragraph(desc,x+29,515,358,22,dim,2)
  textFit(hot?'确认选择    ›':book.collection&(1<<id)?'选择':'首次发现',x+209,606,344,22,C,'center')
 })
 textFit('已装配   '+(r.tech.map(i=>experiments[i][0]).join('  ·  ')||'暂无强化'),71,707,1064,22,gold)
 label('下场生命  '+r.health+' / 100',72,755,22,dim,'left')
 button(1152,702,216,65,'保存并返回',home,false,21)
}
function hubMenu(){
 header('研究所','R E S E A R C H    I N S T I T U T E')
 ;['科研图鉴','个人课题','镜像密室'].forEach((s,i)=>button(70+439*i,160,422,64,s,()=>{labTab=i;dirty=true},labTab===i))
 if(labTab===0){
  textFit('已发现  '+countResearch()+' / 15    ·    完成远征  '+book.expeditions+' 次    ·    最远第 '+book.depth+' 战',74,277,1230,23,ice)
  experiments.forEach(([name,desc,k],id)=>{
   const x=71+439*(id%3),y=303+94*Math.floor(id/3),on=book.collection&(1<<id)
   tile(x,y,419,82,on?'#173341':'#121c31',on?ice:edge)
   textFit((on?'✓  ':'◇  ')+name,x+20,y+33,310,23,on?gold:white)
   textFit(desc,x+20,y+65,382,18,dim)
  })
 }else if(labTab===1){
  textFit('单人实战中完成课题或赢下街机即可解锁专属配色，点击已解锁的卡片切换。',73,274,1250,23,ice)
  researchGoals.forEach((task,id)=>{
   const x=70+660*(id%2),y=300+93*Math.floor(id/2),on=skinAvailable(id),hot=hit(x,y,638,82,roster[id],()=>switchSkin(id))
   tile(x,y,638,82,hot?'#203850':'#0e1b31',hot?white:on?gold:edge,2)
   c.drawImage(menuPortrait(id),x+8,y+5,72,72)
   textFit(roster[id],x+99,y+34,250,24,white)
   textFit((book.research[id]?'✓  ':'')+task,x+99,y+65,380,20,dim)
   textFit(on?book.skins[id]?'极光色':'原色':'未解锁',x+608,y+50,155,21,on?gold:dim,'right')
  })
 }else{
  const unlocked=mirrorReady()
  for(let i=0;i<6;i++)oval(993,481,230+i*22,92+i*15,null,'#a484fd60',2,.54*i)
  glow(992,480,297,'#a284fe53');atom(992,480,88,'#dcc2ff')
  textFit(unlocked?'对手是另一个你':'封存的第六道环',76,367,632,47,gold)
  paragraph(unlocked?'选择一位科学家，挑战强化的镜像。已战胜镜像 '+book.mirrors+' 次。':'完成一次街机挑战或科研远征，即可唤醒镜像首领。',79,449,580,27,white)
  button(79,601,458,81,unlocked?'选择科学家':'前往街机挑战',()=>chooseMode(unlocked?'mirror':'arcade'),true)
 }
}
function dailyMenu(){
 const d=calendar()
 button(525,590,390,85,'开始挑战',startDaily,true,30)
 header('每日挑战','D A I L Y    /    '+d.day)
 portraitCard(70,190,d.hero,0);portraitCard(946,190,d.enemy,1)
 textFit(trials[d.rule][0],720,289,407,42,gold,'center')
 textFit(trials[d.rule][1],720,346,408,20,white,'center')
 label('固定阵容   /   普通难度',720,406,21,ice)
 textFit('今日最高分    '+(book.day===d.day?book.today:0)+'       ·       已完成 '+book.days+' 天      ·      设备本地日期每日更新',720,750,1230,22,dim,'center')
}
function ranksMenu(){
 const all=['arcade','lab','daily','survival','vs','trial','mirror']
 header('本地排行','R E C O R D S     /     T O P    0 7')
 all.forEach((m,i)=>button(69+i*188,156,175,60,modeTitles[m],()=>{rankMode=i;dirty=true},i===rankMode,21))
 const rows=book.ranks.filter(r=>r.mode===all[rankMode])
 const cols=[86,259,548,832,1126]
 ;['名次','玩家','难度','积分','日期'].forEach((s,i)=>label(s,cols[i],274,21,dim,'left'))
 if(!rows.length)label('还没有纪录，完成挑战后再来看看。',720,465,28,dim)
 rows.forEach((r,i)=>{
  const y=328+i*57;line(70,y+15,1360,y+15,edge)
  ;['0'+(i+1),roster[r.pick],difficulties[r.level].name,r.points,r.date].forEach((v,k)=>label(v,cols[k],y,25,i?white:gold,'left'))
 })
 textFit('胜利、推进关数、连击、精准格挡、剩余生命和时间影响积分。街机与远征需通关，生存挑战在落败后结算。',72,768,1292,20,dim)
}
function resultActions(s,x){
 // Leave the main action first in focus order, add optional shortcuts below.
 const more=activeRun&&s.victory&&!s.complete
 const restart=mode==='lab'||mode==='survival'||s.complete
 const action=more?resumeRun:restart?()=>{
  chooseMode(mode)
  if(mode==='survival')cpu=randomRival()
  startRun()
 }:mode==='daily'?startDaily:begin
 let tip=s.tip
 if(more){
  const extra=mode==='arcade'?stageTip(book.run.index):'下场生命 '+book.run.health+' / 100'
  tip='下一战    '+roster[book.run.next]+'   ·   '+extra
 }else if(s.complete)tip=mode==='lab'?'六战突围成功，全部成果已归档。':'五战告捷，冠军印记已写入科学家档案。'
 else if(mode==='local')tip='与对手交换角色，试试新的打法。'
 if(s.unlocked)tip='个人课题完成，可在研究所切换专属配色。   '+tip
 paragraph(tip,x,532,733,21,dim,2)
 const title=more?mode==='lab'?'选择科研成果':'下一战   ›':restart?'重新挑战':'再战一局'
 const ko=tape.length>1&&finishFrame()>=0,quick=canRetryNow()
 const primary=quick?'快速再战':title
 const focus=hit(x,587,731,95,primary,quick?quickRetry:action)
 actionFace(x,587,731,95,primary,focus,44)
 if(quick)emblem('retry',x+190,635,25,ink)
 const secondary=mode==='daily'?['每日挑战',()=>openView('day')]:
  mode==='arcade'&&s.complete?['个人结局',()=>{chapterEnd=true;openView('chapter')}]:['重新选人',()=>chooseMode(mode)]
 const row=[secondary,['主菜单',home]],extra=[]
 if(ko)row.unshift(['终结回放',()=>openReplay(true)])
 if(tape.length>1)(ko?extra:row).unshift(['本局回放',openReplay])
 if(quick)extra.push([title,action])
 if(mode!=='local'&&!s.victory)extra.push(['针对练习',coachAfterLoss])
 const w=(731-14*(row.length-1))/row.length
 row.forEach(([name,fn],i)=>{
  const X=x+(w+14)*i,focus=hit(X,704,w,78,name,fn)
  tile(X,704,w,78,grad(0,704,0,786,'#202742','#0d1428'),focus?white:i===0?gold:'#717799',focus?3:2)
  emblem(name.includes('回放')?'play':name==='主菜单'?'house':'person',X+w*.5-70,744,21,focus?gold:white)
  textFit(name,X+w*.5+23,753,w-74,25,white,'center')
 })
 const cell=(510-10*(extra.length-1))/Math.max(1,extra.length)
 extra.forEach(([name,fn],i)=>button(62+i*(cell+10),713,cell,67,name,fn,false,22))
}
function minorList(id){
 return Object.values(directional[id]).map(m=>m.direction+'+'+keyName('i')+' '+m.name).join('    /    ')+'   ·   各 30 气'
}
function specialMenu(){
 const id=pick
 textFit(roster[id]+'    /    '+profiles[id][0],72,291,1100,36,gold)
 textFit('课题    '+researchGoals[id],74,339,1220,24,ice)
 arts[id].forEach((a,i)=>{
  const y=363+124*i
  tile(70,y,1300,115,'#121c32',edge)
  textFit(keyName(i?'o':'i')+'    '+(i?supers[id]:skills[id]),98,y+51,465,31,white)
  textFit((i?100:50)+' 能量   /   基础伤害 '+a.damage+'    ·    距离 '+a.range+'    ·    起手 '+Math.ceil(a.time*a.at*120)+' 步',560,y+50,770,22,gold,'left')
  textFit(a.desc,99,y+93,1200,24,dim)
 })
 Object.values(directional[id]).forEach((m,i)=>{
  const x=72+i*437
  tile(x,619,425,105,'#121c32',edge)
  textFit(m.direction+' + '+keyName('i')+'   '+m.name,x+19,659,390,26,gold)
  textFit(['突进','远程','对空 · 收招慢'][i]+'   /   30 气   /   伤害 '+m.damage,x+19,701,390,22,white)
 })
 textFit('前后随朝向变化，斜下优先对空。命中可接超杀，被挡后近身可被反击。',72,766,1280,22,dim)
}
