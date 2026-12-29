// Landscape menus and combat share 1440 × 810 coordinates. Portrait pages use a 900-wide canvas.
const gold='#ffce72',ice='#8beaf4',ink='#0a1020',white='#fff7e6',dim='#a6b5d0',edge='#364763'
let dirty=true,targets=[],cursor=0,selectionSide=0,archiveId=0,subpage=0,binding=null,previous='home',settingsFrom='home'
let replaceMode='',padTotal=0
const smallTime=s=>Math.floor(s/60)+'m '+Math.floor(s%60)+'s'
const keycap=k=>k.replace(/^Key|^Digit/,'').replace('Numpad','Num ').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓')
const keyName=(k,i=0)=>keycap(mapping[i][actions.indexOf(k)])
function tile(x,y,w,h,f,s,t=1){
 const k=Math.min(13,w*.15,h*.24)
 poly([x+k,y,x+w,y,x+w,y+h-k,x+w-k,y+h,x,y+h,x,y+k],f,s,t)
}
function line(x,y,X,Y,color,width=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,color,width)
}
function textFit(t,x,y,w,size,color=white,align='left',font='bold'){
 c.save();c.font=font+' '+size+'px Arial,"Noto Sans CJK SC","Microsoft Yahei",sans-serif'
 c.textAlign=align;c.fillStyle=color;c.fillText(String(t),x,y,w);c.restore()
}
function paragraph(t,x,y,w,size=23,color=dim,limit=3){
 c.font='bold '+size+'px Arial,"Noto Sans CJK SC",sans-serif'
 let row='',n=0
 for(const ch of t){
  if(c.measureText(row+ch).width>w){label(row,x,y+n*(size+10),size,color,'left');n++;row=''}
  if(n>=limit)break
  row+=ch
 }
 if(row)label(row,x,y+n*(size+10),size,color,'left')
}
function hit(x,y,w,h,name,fn){
 const id=targets.length;targets.push({x,y,w,h,name,fn})
 return cursor===id
}
function button(x,y,w,h,name,fn,primary=false,size=24){
 const hot=hit(x,y,w,h,name,fn)
 if(primary&&w>=265&&h>=74){
  actionFace(x,y,w,h,name,hot,size+3,w>=size*(name.length+4)&&name.length<=5)
  return
 }
 const bgCol=primary?grad(x,y,x+w,y+h,'#ffbe4a','#ffe39a','#ffb442'):
  grad(x,y,x+w,y+h,...(hot?['#35405e','#1e2044']:['#192439','#0c1126']))
 tile(x,y,w,h,bgCol,hot?white:primary?gold:'#515977',hot?3:1.6)
 if(hot)rect(x+4,y+12,4,h-23,primary?ink:gold)
 if(!primary)line(x+15,y+2,x+w-2,y+2,'#a6bdee26',2)
 textFit(name,x+w/2,y+h/2+size*.36,w-24,size,primary?ink:hot?gold:white,'center')
}
function atom(x,y,r,col){
 for(const a of [0,pi/3,-pi/3])oval(x,y,r,.36*r,null,col,r*.066,a)
 oval(x,y,.14*r,.14*r,col)
}
function stars(){
 const W=upright?900:1440,H=upright?canvas.height:810
 rect(0,0,W,H,grad(0,0,W,H,'#0c1428','#060919','#110e23'))
 glow(W*.83,H*.44,W*.62,'#6444ab3b');glow(0,H*.34,W*.53,'#c084332a')
 for(let j=0;j<243;j++){
  const x=(Math.sin(j*124.7)*.5+.5)*W,y=((j*787)%811)*H/811
  oval(x,y,j%9?.88:1.7,j%9?.88:1.7,j%5?'#d3eeff66':'#ffdb91a8')
 }
 for(let n=0;n<4;n++)oval(W*.77,H*.43,364+n*68,361+n*68,null,'#cfa2ff14')
 oval(W*.77,H*.43,788,196,null,'#eedb9726',1.7,-.4)
}
let resultStart=0,resultAnimating=false
function openView(v){
 if(v!=='fight')stopAnnouncer()
 if(prefs.shake&&canvas.animate&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&
   !['load','loading','feed','fight','replay'].includes(v)){
  canvas.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:148,easing:'ease-out'})
 }
 resultAnimating=v==='results'
 if(resultAnimating)resultStart=performance.now()
 view=v;targets=[];cursor=0;dirty=true;binding=null;clearControls()
 pickerSheet=''
 sizeScreen()
 canvas.style.cursor='default'
}
function jumpTo(name){const i=targets.findIndex(o=>o.name===name);if(i>=0){cursor=i;dirty=true}}
function header(title,enLabel,back=goBack){
 atom(99,74,32,gold)
 line(150,41,150,106,edge,2)
 slant(title,177,79,580,46)
 textFit(enLabel,177,110,543,15,gold)
 line(70,130,1370,130,edge);rect(70,128,171,4,gold)
 if(view==='select'&&mode==='vs'){
  if(book.run)button(813,34,259,76,'继续挑战',resumeRun,false,26)
  button(1093,34,277,76,'全部模式',home,false,27)
 }else button(1190,44,180,62,'‹  返回',back,false,23)
}
function chooseMode(name){
 mode=name;rematch=null;activeRun=null;paused=ended=lessonDone=false;selectionSide=0;setCourse(0);trial=0
 if(mode==='arcade')cpu=routeId(0,pick)
 if(cpu===pick)cpu=randomRival()
 openView('select')
}
function chooseFighter(n){
 if(selectionSide&&mode!=='arcade'){cpu=n;if(n===pick)selectionSide=0}
 else{
  pick=n
  if(mode==='arcade')cpu=routeId(0,pick)
  else if(pick===cpu&&mode!=='local')cpu=randomRival()
 }
 dirty=true
}
function readyFight(){
 if(activeRun&&view==='results'){resumeRun();return}
 if(['arcade','survival','lab'].includes(mode)){
  if(book.run){replaceMode=mode;openView('confirm');return}
 }
 startRun()
}
function showcase(){
 // Three offset engraved portrait panels use the original character artwork.
 const art=[[0,665,336,314,-82],[5,1003,264,228,-82],[4,1270,281,248,-82]]
 for(const [id,x,w,crop,slant] of art){
  const col=palette[id]
  c.save()
  poly([x,0,x+w,0,x+w+slant,810,x+slant,810],ink);c.clip()
  const size=id===0?626:561,y=id===0?72:id===5?182:108
  c.drawImage(menuPortrait(id),x-(size-w)/2-33,y,size,size)
  rect(x-130,0,w+300,810,grad(0,0,0,810,'#090e21','#0e173c00','#0e173c00','#080d20'))
  rect(x-125,0,w+245,810,grad(0,0,0,810,'#00000000',col+'00',col+'20'))
  line(x,0,x+slant,810,col+'90',4)
  c.restore()
 }
 rect(530,0,910,810,grad(530,0,820,0,'#090f20','#090f2000'))
 rect(0,0,1440,200,grad(0,0,0,200,'#080f21f2','#080f2100'))
 rect(0,507,1440,303,grad(0,507,0,790,'#060c1d00','#080c1c'))
 for(let n=0;n<3;n++)oval(1088,401,507+n*17,187+n*7,null,n?'#ffd08c2b':'#ffd08c7a',n?1:2,-.39)
 glow(906,673,77,'#ffa3449c');oval(906,673,6,6,white)
}
function showArchive(){archiveId=pick;openView('archive')}
function portraitCard(x,y,id,i){
 const col=i?violet:gold,enabled=!fixedPair()&&view==='select',selected=enabled&&selectionSide===i
 const hot=enabled&&hit(x,y,424,302,i?'选择对手':'选择玩家',()=>{selectionSide=i;dirty=true})
 c.save()
 tile(x,y,424,302,grad(x,y,x+424,y+300,'#0b0d21',col+'5d'),hot?white:selected?col:edge,selected||hot?5:2)
 c.clip()
 glow(x+308,y+119,234,col+'a8')
 c.drawImage(menuPortrait(id),x+137,y-8,310,310)
 rect(x,y,344,302,grad(x+70,y,x+266,y,'#0a1022','#0c1029bb','#0c102400'))
 rect(x,y+106,424,196,grad(0,y+106,0,y+292,'#08102200','#080b1dcd','#090c1f'));c.restore()
 tile(x+21,y+20,91,33,col)
 slant(i?mode==='local'?'2P':'CPU':'1P',x+66,y+45,74,24,ink,'center')
 slant(roster[id],x+18,y+116,197,49)
 slant(en[id],x+21,y+144,188,16,dim)
 textFit(profiles[id][1],x+21,y+189,194,25,col)
 textFit(profiles[id][0]+'   /   '+skills[id],x+21,y+229,383,22,white)
 paragraph(profiles[id][2],x+21,y+262,388,18,dim,2)
}
function rosterGrid(y,current,fn,second=-1){
 for(let id=0;id<10;id++){
  const x=70+id%5*262,Y=y+Math.floor(id/5)*100
  const hot=hit(x,Y,250,89,roster[id],()=>fn(id)),sel=current===id,alt=second===id,col=sel?gold:alt?violet:palette[id]
  c.save()
  tile(x,Y,250,89,grad(x,Y,x+250,Y,col+'54','#0d142b'),hot?white:sel||alt?col:edge,hot||sel||alt?5:2)
  c.clip();c.drawImage(menuPortrait(id),x-5,Y-6,111,111)
  rect(x+74,Y,40,89,grad(x+74,0,x+114,0,'#10172b00','#10172b99'));c.restore()
  slant(roster[id],x+111,Y+42,128,27,sel||alt?col:white)
  textFit(profiles[id][1],x+113,Y+71,123,16,dim)
  if(view==='select'&&(sel||alt)){
   tile(x+1,Y+60,72,28,col)
   slant(sel&&alt?'1P/2P':sel?'1P':mode==='local'?'2P':'CPU',x+36,Y+81,62,19,ink,'center')
  }
 }
}
function selectMenu(){
 if(mode==='lab'||mode==='mirror'){lockedSelect();return}
 const actionName=mode==='practice'?'进入训练':'开始对战'
 button(526,368,388,86,actionName,readyFight,true,33)
 header(modeTitles[mode],'F I G H T E R    S E L E C T')
 if(['vs','local','practice'].includes(mode))ruleButton(814,499,290,54,20)
 if(mode!=='practice')drawVS(706,69,.66)
 portraitCard(70,160,pick,0);portraitCard(946,160,cpu,1)
 if(mode!=='local'){
  difficulties.forEach(({name},i)=>button(528+i*132,161,121,57,name,()=>setLevel(i),book.skill===i,21))
 }else label('同屏对战  /  2 PLAYERS',720,198,25,ice)
 if(mode==='arcade'){
  label('挑战路线   ·   5 战',720,269,23,dim)
  route.forEach((_,i)=>{const x=535+76*i;c.drawImage(menuPortrait(routeId(i,pick)),x,289,64,60);if(i===4)rect(x,346,64,3,gold)})
 }else if(mode==='practice'){
  lessons.forEach((name,i)=>button(526+i%2*200,233+Math.floor(i/2)*62,188,52,(i&&book.drills&(1<<(i-1))?'✓ ':'')+name,()=>{setCourse(i);dirty=true},currentCourse()===i,21))
  button(526,45,388,68,'专项训练   ›',()=>openView('courses'),false,24)
 }else if(mode==='trial'){
  button(526,232,62,58,'‹',()=>cycleTrial(-1));button(852,232,62,58,'›',()=>cycleTrial(1))
  label(trials[trial][0]+(book.trials&(1<<trial)?'  ✓':''),720,270,25,gold)
  textFit(trials[trial][1],720,329,395,20,dim,'center')
 }else{
  if(mode==='local'||mode==='vs'){
   button(526,232,62,52,'‹',()=>cycleVenue(-1))
   button(852,232,62,52,'›',()=>cycleVenue(1))
   textFit('舞台  /  '+venues[venue],720,267,248,21,gold,'center')
  }else label('一局定胜负',720,266,25,gold)
  if(mode==='local')textFit('2P   '+keyName('a',1)+' '+keyName('d',1)+'  +  '+keyName('j',1)+'  '+keyName('k',1)+'    /    手柄',720,333,396,22,dim,'center')
  else button(596,296,248,51,'随机对手',()=>{cpu=randomRival();dirty=true},false,20)
 }
 line(70,490,1370,490,edge)
 textFit(mode==='arcade'?'选择出战科学家':selectionSide?'正在选择对手 · 点击左侧大头像切回 1P':'正在选择 1P · 点击右侧大头像选择对手',71,532,787,24,selectionSide?violet:gold)
 if(mode!=='arcade')button(1120,500,250,51,selectionSide?'切换至玩家':'切换至对手',()=>{selectionSide^=1;dirty=true},false,19)
 rosterGrid(562,pick,chooseFighter,cpu)
 textFit(({arcade:'五场三局两胜，击败最终首领。每战自动保存。',practice:'可随时暂停，切换训练方式或查看出招表。',survival:'一局定胜负，每次胜利恢复 15 点生命。',local:'一只手柄默认控制 2P，两只手柄按连接顺序分配。',trial:'左右切换实验规则，一局定胜负。',vs:'三局两胜  /  每回合 99 秒'})[mode],720,791,1240,19,dim,'center')
}
function cycleVenue(d){venue=(venue+d+venues.length)%venues.length;dirty=true}
function cycleTrial(d){trial=(trial+d+trials.length)%trials.length;dirty=true}
function archive(){
 const id=archiveId,C=palette[id]
 header('科学家档案','S C I E N T I S T S    /    '+String(id+1).padStart(2,'0'))
 tile(71,161,356,356,ink,C,2);c.save();c.clip();c.drawImage(menuPortrait(id),71,161,356,356);c.restore()
 label(roster[id],474,221,47,white,'left')
 label(en[id]+'   ·   '+profiles[id][1],476,260,21,C,'left')
 label('“'+profiles[id][4]+'”',475,320,27,gold,'left')
 textFit('特性    '+profiles[id][0]+'    '+profiles[id][2],478,383,857,23,white)
 textFit('应对    '+profiles[id][3],478,430,840,23,dim)
 textFit('必杀    '+skills[id]+'     /     超杀    '+supers[id],478,479,826,23,C)
 textFit('熟练度  LV.'+(1+Math.floor(book.xp[id]/100))+'     '+book.wonBy[id]+' 胜     '+book.medals[id]+' 冠',1367,203,450,22,ice,'right')
 textFit(book.times[id]?'最快通关   '+smallTime(book.times[id]):'街机挑战尚未通关',1367,247,375,19,dim,'right')
 rosterGrid(558,id,n=>{archiveId=n;dirty=true})
}
function records(){
 header('战绩与勋章','P E R S O N A L    R E C O R D S')
 const entries=[['对战场次',book.played],['胜率',(book.played?Math.round(100*book.won/book.played):0)+'%'],['连击纪录',book.max],['街机冠军',book.crowns],['生存纪录',book.streak],['精准格挡',book.parries]]
 entries.forEach(([n,v],i)=>{
  const x=70+i*219
  tile(x,164,205,123,'#142137',edge);label(n,x+102,201,21,dim);label(v,x+102,262,45,white)
 })
 label('已获得  '+milestones.filter(m=>m[2](book)).length+'  /  '+milestones.length,70,339,25,gold,'left')
 milestones.forEach(([name,req,check],i)=>{
  const x=70+439*(i%3),y=368+Math.floor(i/3)*118,on=check(book)
  tile(x,y,420,100,on?'#2d271d':'#10182b',on?gold:edge)
  atom(x+47,y+51,24,on?gold:'#43506a')
  label(name,x+91,y+42,25,on?gold:white,'left')
  textFit(req,x+91,y+76,308,19,dim)
 })
 textFit(backupStatus||(localOK?'设备本地保存   /   训练与双人不计入单人胜率':'浏览器存储受限，请导出存档备份。'),70,766,826,21,dim)
 button(955,729,197,57,'导出存档',exportProgress,false,21)
 button(1170,729,200,57,'导入存档',pickProgress,false,21)
}
function guide(from){previous=from;subpage=0;openView('guide')}
function manual(){
 header('操作指南','C O N T R O L S    /    M O V E S')
 ;['基础操作','攻防与连招','专属招式','手柄操作','必杀解析','四种跳跃','进阶攻防'].forEach((n,i)=>button(70+i*187,157,176,62,n,()=>{if(i===6){openRules('guide');return}subpage=i;dirty=true},subpage===i))
 if(subpage===0){
  const desc=['向左移动','向右移动','轻点小跳，按住普通跳','防低扫，按拳脚出低位招','连续轻击最多三次','命中可接必杀','可与轻拳交替','可用于浮空追击','防跳攻，临近命中精准格挡','配合方向闪避或倒地受身','近身时可破防','50 能量，7 秒伤害 +30%','单按 50 气，前 / 后 / 下 + 必杀 30 气','消耗 100 能量，起手霸体']
  actions.forEach((k,i)=>{
   const x=72+656*Math.floor(i/7),y=250+(i%7)*66
   tile(x,y,135,53,'#1d3049',edge)
   textFit(keyName(k),x+67,y+36,120,22,ice,'center')
   label(keyNames[i],x+160,y+36,23,white,'left');textFit(desc[i],x+245,y+36,385,20,dim)
  })
  label('双点前并按住可跑动   ·   双点后可跳步   ·   Esc 暂停   ·   T 声音',720,762,22,gold)
 }else if(subpage===1){
  const rows=[
   ['轻击起手','轻击命中后可接重击。连续使用同一轻击，第 3 次起挥空会延长收招。'],
   ['能量连段','轻拳 → 重拳 → 必杀 → 超杀。方向必杀接超杀共需 130 气，主必杀接超杀需 150 气。'],
   ['上下段','站立格挡防普通与空中打击。按下蹲防防普通与低扫。投技破两种防御。'],
   ['精准格挡','命中前短按格挡会打断对方。超杀和投技不能精准格挡。'],
   ['防御槽','生命条下白色细条代表防御。持续格挡将耗尽它，被破防后会短暂失去行动。'],
   ['起身与拆投','倒地时按翻滚，起身可避开追击。双方普通投在相近时刻命中会相互拆解。'],
   ['预输入','最多暂存 3 个招式。暂停会清空输入。练习时观察底部按键历史和连击数。']
  ]
  guideRows(rows)
 }else if(subpage===2){
  const row=techniques[pick]
  textFit(roster[pick]+'   /   '+profiles[pick][2],70,277,1210,24,gold)
  ;['','前','后','下','上'].forEach((d,i)=>{
   const y=310+i*70
   label(['站立','前进','后撤','低位','空中'][i],78,y+36,23,dim,'left')
   ;[...'jknm'].forEach((k,z)=>{
    const m=row[d+k],x=215+289*z
    textFit(keyName(k)+'  '+m.name+'  ·  '+m.damage,x,y+36,275,22,white)
   })
   line(71,y+55,1370,y+55,edge)
  })
  textFit('投技   '+row.u.name+'      必杀   '+skills[pick]+'      超杀   '+supers[pick]+'        /        数字为基础伤害',73,718,1280,22,ice)
  textFit(minorList(pick),73,765,1280,22,gold)
 }else if(subpage===4)specialMenu()
 else if(subpage===5)jumpGuide()
 else guideRows([
  ['连接','使用标准布局手柄，先按一个按键让浏览器识别。菜单用方向键、A 确认、B 返回。'],
  ['移动','左摇杆或十字键控制移动、跳跃、蹲防。'],
  ['拳脚','X 轻拳   /   Y 重拳   /   A 轻脚   /   B 重脚'],
  ['防守','左肩键格挡   /   左扳机翻滚   /   右肩键投技'],
  ['能量','右扳机必杀   /   按下左摇杆爆气   /   按下右摇杆超杀'],
  ['双人','一只手柄控制 2P。两只手柄按检测顺序控制 1P 和 2P。Start 暂停。'],
  ['键盘','默认 2P 使用方向键和数字小键盘。可在游戏设置中更改两名玩家的键位。']
 ])
}
function jumpGuide(){
 const up=keyName('w'),down=keyName('s')
 textFit('向上轻拨或按住，决定跳多高。先向下拨一下或跑起来，再起跳就能跳得更远。',73,274,1280,26,white)
 jumpMotion.names.forEach((name,i)=>{
  const x=71+i*329,boost=i%2,high=i>=2,col=boost?gold:ice
  const [length]=jumpMotion.arcs[i]
  tile(x,311,310,312,boost?'#271f20ee':'#10213cee',col+'a1',2)
  label(name,x+22,361,33,col,'left')
  label((length/120).toFixed(2)+' 秒',x+285,359,23,white,'right')
  // Trace the same unimpeded forward jump used in play, at a common scale.
  const y=511,start=x+27,z=.66
  const p={x:0,dir:1,keys:{w:high,d:true},trapped:false}
  jumpMotion.launch(p,false,!!boost)
  p.leap.scale=p.leap.height=1
  for(let h=0;h<=3;h++)line(start,y-h*39,x+285,y-h*39,h?edge+'77':dim)
  c.beginPath();c.moveTo(start,y)
  for(let n=0;n<length;n++){
   jumpMotion.travel(p,1,1/120);jumpMotion.vertical(p,1/120)
   c.lineTo(start+p.x*z,y-p.y*z)
  }
  paint(null,col,4)
  oval(start,y,6,6,col);oval(start+p.x*z,y,7,7,ink,col,3)
  textFit((boost?'先按 '+down+' 再':'')+(high?'按住 ':'轻点 ')+up,x+155,561,276,24,white,'center')
  textFit(['近身快落','低空突进','越过低招','远距离切入'][i],x+155,599,280,22,col,'center')
 })
 textFit('轻点在 0.10 秒内松开。先下后上需在 0.20 秒内完成，摇杆上方亮金色时可跳得更远。',73,687,1290,23,gold)
 textFit('斜上可选方向，双点前并按住可跑动。训练场自由练习会显示跳跃类型和实际滞空时间。',73,742,1290,22,dim)
}
function guideRows(rows){
 rows.forEach(([key,value],i)=>{
  const y=286+i*69
  label(key,74,y,24,gold,'left');textFit(value,279,y,1075,23,white)
  line(71,y+24,1370,y+24,edge)
 })
}
function settings(from){settingsFrom=from;subpage=0;openView('settings')}
function setPref(key,max){
 prefs[key]=typeof prefs[key]==='boolean'?!prefs[key]:(prefs[key]+1)%max
 if(key==='volume')prefs.sound=prefs.volume>0
 if(key==='sound'&&prefs.sound&&!prefs.volume)prefs.volume=3
 if(prefs.sound)unlockSound()
 if(!prefs.announce||!prefs.sound)stopAnnouncer()
 if(key==='announce'&&prefs.announce)announce('语音已开启')
 syncVolume();dirty=true;persist()
}
function opts(){
 header('游戏设置','S Y S T E M    /    P R E F E R E N C E S')
 ;['画面与声音','触屏与辅助','1P 键位','2P 键位'].forEach((name,i)=>button(70+i*326,157,309,62,name,()=>{subpage=i;binding=null;dirty=true},subpage===i))
 if(subpage<2){
  const items=subpage===0?[
   ['sound','游戏声音'],['volume','主音量',['静音','25%','50%','75%','100%']],['music','背景音乐'],['quality','画面精度',['自动','高清','流畅']],
   ['shake','震屏与镜头缩放'],['flash','命中闪光'],['lite','简化必杀演出'],['announce','本地语音播报']
  ]:[['control','触屏按键',['自动','显示','隐藏']],['assist','精简触屏布局'],['scale','按键大小',['小','中','大']],['offset','按键位置',['靠下','标准','靠上']],['opacity','按键透明度',['低','中','高']],['repeat','长按普通攻击连发'],['leftHand','左手出招'],['tips','实战提示',['首场','始终','关闭']]]
  if(subpage===1)button(743,37,394,76,'自定义触屏布局',startLayout,true,26)
  items.forEach(([k,n,choices],i)=>{
   const x=70+i%2*663,y=257+Math.floor(i/2)*109
   tile(x,y,634,90,'#101c32',edge)
   label(n,x+28,y+56,26,white,'left')
   button(x+390,y+12,224,66,choices?choices[prefs[k]]:k==='announce'&&prefs[k]&&!localVoice()?'缺少本地语音':prefs[k]?'开启':'关闭',()=>setPref(k,choices?.length),!choices&&prefs[k],23)
  })
  textFit(subpage===0?'语音使用设备上的中文语音包。缺少本地语音时仅保留屏幕提示。':'精简布局保留六个常用键，按角色补充超杀或腿技。实战提示用于自由对战。',70,743,1260,22,dim)
 }else{
  const side=subpage-2
  keyNames.forEach((n,i)=>{
   const x=70+Math.floor(i/7)*663,y=242+(i%7)*66
   label(n,x+30,y+38,23,dim,'left')
   button(x+191,y,423,54,binding===i?'请按下新按键…':keycap(mapping[side][i]),()=>{binding=i;dirty=true},binding===i,21)
  })
  button(70,724,245,58,'恢复双方默认键位',()=>{mapping=book.mapping=defaultMapping.map(r=>[...r]);binding=null;persist();dirty=true},false,20)
  textFit('重复键位会自动交换。Esc 取消，T 和回车保留。',350,762,980,21,dim)
 }
}
function nextLesson(){
 if(rematch){replayAfterDrill();return}
 if(currentCourse()<3){setCourse(lesson+1);restartTraining();resumeMatch()}
 else chooseMode('practice')
}
function pauseMenu(){
 header('暂停   /   '+modeTitles[mode],'M A T C H    P A U S E',resumeMatch)
 button(74,164,438,81,'继续比赛',resumeMatch,true,29)
 button(74,261,438,68,mode==='practice'?'重置位置':'重新开始',()=>{
  if(mode==='practice'){restartTraining();resumeMatch()}else begin()
 })
 button(74,345,438,68,'查看出招表',()=>guide('pause'))
 button(74,429,438,68,'游戏设置',()=>settings('pause'))
 button(74,513,438,68,teamMode()?'重新编队':'重新选人',()=>teamMode()?squads.open(true):chooseMode(mode))
 button(74,597,438,68,'回到主菜单',home)
 const x=604
 label(names[0]+'     /     '+names[1],x,204,36,white,'left')
 if(mode==='practice'){
  if(rematch)button(74,681,438,68,'返回再战',replayAfterDrill)
  textFit(minorList(pick),x,734,710,20,gold)
  label('训练项目',x,274,23,ice,'left')
  button(960,233,343,56,'专项训练   ›',()=>openView('courses'),false,23)
  lessons.forEach((l,i)=>button(x+360*(i%2),303+Math.floor(i/2)*82,344,68,l,()=>{setCourse(i);restartTraining();resumeMatch()},currentCourse()===i))
  label('自由训练对手',x,517,23,ice,'left')
  dummies.forEach((l,i)=>button(x+360*(i%2),546+Math.floor(i/2)*82,344,68,l,()=>{setCourse(0,i);restartTraining();resumeMatch()},!currentCourse()&&dummy===i))
 }else{
  label('当前比分    '+wins.join('  —  '),x,274,27,gold,'left')
  paragraph(profiles[pick][2],x,356,736,25,white)
  label('轻拳 → 重拳 → 必杀 → 超杀',x,464,29,ice,'left')
  paragraph(advanced()&&combatStyle===2?'向后防跳攻，斜后下防低扫。对手越过你时及时换向。':'低扫用蹲防，跳攻用站防。对手一直格挡时，靠近使用投技。',x,527,690,22)
  if(touchSeen&&!twoPlayers())button(602,696,698,72,prefs.assist?'切换至全键布局':'切换至精简布局',()=>setPref('assist'),false,25)
  if(twoPlayers())textFit('2P    '+actions.map(k=>keyName(k,1)).join('  '),x,648,736,19,gold)
  else if(activeRun)label('进度已保留到本场开局。',x,648,23,gold,'left')
 }
}
// Presentation only. Grade and XP easing never change the saved score or reward.
function displayGrade(s){
 if(!s.victory)return s.result===0||stat[0].max>=3||stat[0].parries?'B':'C'
 return s.complete||stat[0].max>=5||stat[0].parries>=2||fighters[0].hp===fighters[0].maxHP?'S':'A'
}
function resultPortrait(s,t){
 const local=mode==='local',id=local&&s.result<0?cpu:pick
 const col=id===cpu&&s.result<0?violet:gold,plate=id===0&&scenery.laureate
 c.save()
 glow(366,288,528,col+'60')
 if(!plate)orbitDial(322,336,363,col)
 const size=749+19*(1-t)
 c.drawImage(plate||menuPortrait(id),319-size/2,0,size,size)
 rect(430,0,350,810,grad(462,0,691,0,'#080d2000','#080d20','#080d20'))
 rect(0,362,707,448,grad(0,362,0,731,'#080d2000','#080d2099','#080d20','#080d20'))
 for(let j=0;j<16;j++){
  const x=26+(j*173)%543,y=442+(j*37)%227
  line(x,y,x+12+(j*7)%34,y-9,col+'66',j%3+1)
 }
 c.restore()
 const name=roster[id],xp=book.xp[id],delta=s.victory?35:10
 slant(name,60,556,298,62)
 if(local){
  textFit(profiles[id][4],62,623,519,24,col)
  textFit('数据按 1P 和 2P 顺序展示',62,668,486,23,dim)
 }else{
  slant('Lv. '+(1+Math.floor(xp/100)),80+Math.min(298,name.length*62),552,189,34,gold)
  textFit('熟练度',65,613,138,25,white)
  slant('+'+delta,176,614,106,32,gold)
  textFit(xp%100+' / 100',565,613,141,23,white,'right')
  const start=xp%100<delta?0:xp%100-delta
  gauge(65,633,500,12,(start+(xp%100-start)*t)/100,metal(631,18))
  textFit(profiles[id][4],65,687,514,22,dim)
 }
}
function resultMenu(){
 if(teamMode()){squads.result();return}
 const s=summary,local=mode==='local'
 const title=local?(s.result===0?'平局':names[s.victory?0:1]+' 获胜'):s.complete?(mode==='lab'?'远征完成':'星环冠军'):s.victory?'胜利':s.result===0?'平局':'挑战失败'
 const t=prefs.lite||!prefs.shake||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?1:1-Math.pow(1-cap((performance.now()-resultStart)/520,0,1),3)
 resultAnimating=t<1
 const col=s.result<0?violet:gold,x=633
 resultPortrait(s,t)
 rect(682,0,758,810,grad(682,0,1440,0,'#080d20','#080d20a6'))
 glow(923,150,367,col+'33')
 for(let j=0;j<17;j++){
  const y=143+Math.sin(j*123)*54
  line(571+j*18,y+36,1150-j*12,y-48,col+(j%4?'36':'60'),j%3+1)
 }
 const section=modeTitles[mode]+(mode==='arcade'?'   /   第 '+(activeRun.index+1)+' 战':mode==='survival'?'   /   连胜 '+s.progress:'')
 atom(x+18,48,19,col)
 textFit(section,x+55,57,446,27,white)
 c.save();c.translate(x+15+(1-t)*51,198);c.rotate(-.054);c.shadowBlur=16;c.shadowColor=col+'77'
 slant(title,0,0,485,title.length<=2?132:94,metal(-125,133,s.result<0?1:0),'left',.21)
 c.restore()
 if(!local){
  const X=1255
  orbitDial(X,119,104,col,-.48)
  oval(X,119,81,81,'#101024d9',col,2)
  oval(X,119,73,73,null,col+'77',1.5)
  slant(displayGrade(s),X-6,154,122,106,metal(-90,92,s.result<0?1:0),'center')
  textFit('积分  '+s.points,X,240,218,20,col,'center')
 }else slant('LOCAL',1358,123,178,39,violet,'right')
 const cx=x+365
 slant(names[0],cx-114,302,241,37,gold,'right')
 slant(wins[0]+'  :  '+wins[1],cx,303,183,51,white,'center')
 slant(names[1],cx+112,302,244,37,violet)
 line(x,333,1364,333,edge,2)
 ;['最高连击','累计伤害','精准格挡'].forEach((n,i)=>{
  const k=['max','damage','parries'][i],X=x+242*i
  if(i)line(X-10,358,X-10,434,edge,2)
  emblem(['combo','damage','l'][i],X+34,394,32,[gold,'#ff8757',ice][i])
  textFit(n,X+83,383,142,23,dim)
  slant(stat[0][k],X+81,431,79,42)
  slant('/ '+stat[1][k],X+165,429,65,23,violet)
 })
 line(x,457,1364,457,edge,2)
 const note=s.badges.length?'新勋章   '+s.badges.join(' · '):s.newBest?'刷新个人纪录':local?'本地双人':'本场用时   '+smallTime(Math.ceil(elapsed))
 textFit(note,x,495,730,22,gold)
 resultActions(s,x)
}
function messageMenu(){
 if(view==='confirm'){
  label('开始新的挑战？',720,303,51,white)
  label('会替换已保存的'+modeTitles[book.run.kind]+'第 '+(book.run.index+1)+' 战。',720,385,27,dim)
  button(392,471,318,78,'保留进度',()=>openView('select'))
  button(730,471,318,78,'开始新挑战',()=>{mode=replaceMode;startRun()},true)
 }else if(view==='failure'){
  label('图片读取失败',720,346,43,gold)
  label('请检查资源是否完整，或打开单文件离线版。',720,408,24,white)
  button(516,473,408,76,'重新加载',()=>rosterReady?begin():loadRoster(),true)
 }else{
  atom(720,316,64,gold)
  label(view==='loading'?'准备对战':'正在载入科学家档案',720,456,33,white)
  if(view==='load'){rect(500,505,440,5,edge);rect(500,505,44*loadProgress,5,gold)}
 }
}
function renderMenu(){
 sizeScreen();targets=[];c.save();stars()
 const render={rulebook:ruleMenu,squads:squads.menu,layout:layoutMenu,courses:courseMenu,restore:restoreMenu,home:homeMenu,hub:hubMenu,day:dailyMenu,ranks:ranksMenu,draft:draftMenu,chapter:chapterMenu,select:selectMenu,archive,records,guide:manual,settings:opts,pause:pauseMenu,results:resultMenu}[view]||messageMenu
 if(upright)verticalMenu()
 else render()
 c.restore();dirty=false
 if(cursor>=targets.length)cursor=0
}
function goBack(){
 if(pickerSheet){closeSheet();return}
 if(binding!==null){binding=null;dirty=true;return}
 if(view==='fight'){pauseMatch();return}
 if(view==='pause'){resumeMatch();return}
 if(view==='layout'){closeLayout(false);return}
 if(view==='rulebook'){openView(ruleReturn);return}
 if(view==='courses'){openView(paused?'pause':'select');return}
 if(view==='guide'){openView(previous);return}
 if(view==='settings'){openView(settingsFrom);return}
 if(view==='confirm'){openView('select');return}
 if(view==='chapter'&&chapterEnd){openView('results');return}
 if(view==='replay'){openView('results');return}
 if(view==='restore'){cancelRestore();return}
 if(view!=='load'&&view!=='loading'&&rosterReady)home()
}
