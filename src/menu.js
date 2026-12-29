// Menus use the same 1440 × 810 coordinate space as combat and touch.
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
 const hot=hit(x,y,w,h,name,fn),lit=primary||hot
 const bgCol=primary?grad(x,y,x+w,y+h,hot?'#fff2b4':'#ffe09c','#ffb94c'):hot?'#203b51':'#101b30f5'
 tile(x,y,w,h,bgCol,hot?white:primary?gold:edge,hot?3:1.5)
 if(hot)rect(x+3,y+13,4,h-24,primary?ink:ice)
 textFit(name,x+w/2,y+h/2+size*.36,w-24,size,primary?ink:lit?ice:white,'center')
}
function atom(x,y,r,col){
 for(const a of [0,pi/3,-pi/3])oval(x,y,r,.36*r,null,col,r*.066,a)
 oval(x,y,.14*r,.14*r,col)
}
function stars(){
 rect(0,0,1440,810,grad(0,0,1440,810,'#0d182d','#080d20','#110e23'))
 glow(1110,318,620,'#2d549444');glow(12,400,500,'#1b74a026')
 for(let j=0;j<243;j++){
  const x=(Math.sin(j*124.7)*.5+.5)*1440,y=((j*787)%811)
  oval(x,y,j%9?.88:1.7,j%9?.88:1.7,j%5?'#d3eeff66':'#ffdb91a8')
 }
 for(let n=0;n<4;n++)oval(1115,349,364+n*68,361+n*68,null,'#95c7ff10')
}
function openView(v){
 view=v;targets=[];cursor=0;dirty=true;binding=null;clearControls()
 if(v!=='fight'&&canvas.width!==1440)renderSize(1440)
 canvas.style.cursor='default'
}
function jumpTo(name){const i=targets.findIndex(o=>o.name===name);if(i>=0){cursor=i;dirty=true}}
function header(title,enLabel,back=goBack){
 label(title,71,78,44,white,'left')
 label(enLabel,73,106,16,gold,'left','bold')
 line(70,130,1370,130,edge);rect(70,128,100,4,gold)
 button(1190,44,180,62,'‹  返回',back,false,23)
}
function chooseMode(name){
 mode=name;rematch=null;activeRun=null;selectionSide=0;lesson=0;dummy=0;trial=0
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
 if(mode==='arcade'||mode==='survival'){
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
  c.drawImage(portraits[id],x-(size-w)/2-33,y,size,size)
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
function mainMenu(){
 showcase()
 atom(94,65,28,gold)
 label('星 环 擂 台',139,76,28,white,'left')
 label('VER.  1.0',341,74,17,dim,'left')
 label('S C I E N T I S T    D U E L',72,163,20,gold,'left')
 c.save();c.translate(60,267);c.transform(1,0,-.09,1,0,0)
 c.shadowColor='#050819';c.shadowBlur=18
 textFit('科学家对决',0,0,575,105,grad(0,-110,0,4,'#fffdf8','#fff4db','#efb862'),'left','900')
 c.restore()
 const list=[['arcade','街机挑战'],['vs','自由对战'],['local','本地双人'],['practice','训练场'],['survival','生存挑战'],['trial','科学试炼']]
 const first=book.run?'继续挑战':'街机挑战'
 const hot=hit(70,324,510,85,first,book.run?resumeRun:()=>chooseMode('arcade'))
 tile(70,324,510,85,grad(70,0,580,0,hot?'#ffefb4':'#ffde94','#ffb147'),hot?white:gold,hot?3:1)
 label(first,99,379,33,ink,'left')
 textFit(book.run?roster[book.run.player]+'  /  第 '+(book.run.index+1)+' 战':'五战登顶',465,376,188,21,'#714116','right')
 poly([510,350,529,366,510,382,521,382,540,366,521,350],ink)
 list.slice(1).forEach(([name,title],n)=>{
  const x=70+n%2*262,y=425+Math.floor(n/2)*77
  button(x,y,248,64,title,()=>chooseMode(name))
 })
 button(332,579,248,64,book.run?'新街机挑战':'科学家档案',book.run?()=>chooseMode('arcade'):()=>showArchive())
 if(book.run)button(1026,37,164,60,'角色档案',()=>showArchive(),false,22)
 button(1205,37,170,60,'游戏设置',()=>settings('home'),false,22)
 line(70,688,1372,688,'#b0cce738')
 button(70,715,188,59,'战绩与勋章',()=>openView('records'),false,21)
 button(273,715,188,59,'操作指南',()=>guide('home'),false,21)
 textFit(localOK?'本地存档   /   '+book.won+' 胜   ·   最高 '+book.max+' 连击':'当前无法写入存档，进度仅本次有效',1370,754,500,21,localOK?dim:gold,'right')
 label('01     N E W T O N',739,645,15,gold)
 label('06     C U R I E',1048,645,15,'#8cf2e9')
 label('05     T E S L A',1304,645,15,ice)
}
function showArchive(){archiveId=pick;openView('archive')}
function portraitCard(x,y,id,i){
 const col=palette[id],enabled=mode!=='arcade',selected=selectionSide===i
 const hot=enabled&&hit(x,y,424,302,i?'选择对手':'选择玩家',()=>{selectionSide=i;dirty=true})
 tile(x,y,424,302,grad(x,y,x+424,y+300,col+'30','#0a1327'),hot?white:selected?col:edge,selected||hot?3:1)
 c.save();c.clip()
 c.drawImage(portraits[id],x+168,y,284,284)
 rect(x+100,y,324,300,grad(x+130,y,x+320,y,'#0e182d','#0c152500'))
 rect(x,y+151,424,151,grad(0,y+151,0,y+292,'#08102200','#081022','#081022'));c.restore()
 label(i?mode==='local'?'2P   /   玩家':'CPU   /   对手':'1P   /   玩家',x+21,y+43,21,col,'left')
 textFit(roster[id],x+21,y+102,197,44,white)
 label(en[id],x+22,y+132,16,dim,'left','italic bold')
 textFit(profiles[id][1],x+21,y+181,194,24,col)
 label(profiles[id][0]+'   /   '+skills[id],x+21,y+226,21,white,'left')
 paragraph(profiles[id][2],x+21,y+258,385,18,dim,2)
}
function rosterGrid(y,current,fn,second=-1){
 for(let id=0;id<10;id++){
  const x=70+id%5*262,Y=y+Math.floor(id/5)*100
  const hot=hit(x,Y,250,89,roster[id],()=>fn(id)),sel=current===id,alt=second===id,col=palette[id]
  tile(x,Y,250,89,grad(x,Y,x+250,Y,col+'3a','#101a2c'),hot?white:sel?gold:alt?ice:edge,hot||sel||alt?3:1)
  c.save();c.clip();c.drawImage(portraits[id],x,Y,92,92);c.restore()
  textFit(roster[id],x+105,Y+40,140,25,white)
  textFit(en[id],x+106,Y+65,135,14,col)
  if(view==='select'&&(sel||alt)){
   rect(x+2,Y+60,67,27,sel?gold:ice)
   label(sel&&alt?'1P/2P':sel?'1P':mode==='local'?'2P':'CPU',x+35,Y+80,17,ink)
  }
 }
}
function selectMenu(){
 const actionName=mode==='practice'?'进入训练':'开始对战'
 button(526,368,388,86,actionName,readyFight,true,33)
 header(modeTitles[mode],'F I G H T E R    S E L E C T')
 portraitCard(70,160,pick,0);portraitCard(946,160,cpu,1)
 if(mode!=='local'){
  difficulties.forEach(({name},i)=>button(528+i*132,161,121,57,name,()=>setLevel(i),book.skill===i,21))
 }else label('同屏对战  /  2 PLAYERS',720,198,25,ice)
 if(mode==='arcade'){
  label('挑战路线   ·   5 战',720,269,23,dim)
  route.forEach((_,i)=>{const x=535+76*i;c.drawImage(portraits[routeId(i,pick)],x,289,64,60);if(i===4)rect(x,346,64,3,gold)})
 }else if(mode==='practice'){
  lessons.forEach((name,i)=>button(526+i%2*200,233+Math.floor(i/2)*62,188,52,(i&&book.drills&(1<<(i-1))?'✓ ':'')+name,()=>{lesson=i;dirty=true},lesson===i,20))
 }else if(mode==='trial'){
  button(526,232,62,58,'‹',()=>cycleTrial(-1));button(852,232,62,58,'›',()=>cycleTrial(1))
  label(trials[trial][0]+(book.trials&(1<<trial)?'  ✓':''),720,270,25,gold)
  textFit(trials[trial][1],720,329,395,20,dim,'center')
 }else{
  label('VS',720,284,60,gold,'center','italic 900')
  if(mode==='local')textFit('2P   '+keyName('a',1)+' '+keyName('d',1)+'  +  '+keyName('j',1)+'  '+keyName('k',1)+'    /    手柄',720,333,396,22,dim,'center')
  else button(596,296,248,51,'随机对手',()=>{cpu=randomRival();dirty=true},false,20)
 }
 line(70,490,1370,490,edge)
 textFit(mode==='arcade'?'选择出战科学家':selectionSide?'正在选择对手 · 点击左侧大头像切回 1P':'正在选择 1P · 点击右侧大头像选择对手',71,532,726,23,ice)
 if(mode!=='arcade')button(1120,500,250,51,selectionSide?'切换至玩家':'切换至对手',()=>{selectionSide^=1;dirty=true},false,19)
 rosterGrid(562,pick,chooseFighter,cpu)
 textFit(({arcade:'五场三局两胜，击败最终首领。每战自动保存。',practice:'可随时暂停，切换训练方式或查看出招表。',survival:'一局定胜负，每次胜利恢复 15 点生命。',local:'一只手柄默认控制 2P，两只手柄按连接顺序分配。',trial:'左右切换实验规则，一局定胜负。',vs:'三局两胜  /  每回合 99 秒'})[mode],720,791,1240,19,dim,'center')
}
function cycleTrial(d){trial=(trial+d+trials.length)%trials.length;dirty=true}
function archive(){
 const id=archiveId,C=palette[id]
 header('科学家档案','S C I E N T I S T S    /    '+String(id+1).padStart(2,'0'))
 tile(71,161,356,356,ink,C,2);c.save();c.clip();c.drawImage(portraits[id],71,161,356,356);c.restore()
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
 textFit(localOK?'当前设备自动保存   /   训练与双人对战不计入单人胜率':'浏览器限制了本地存储，进度暂时只在本次游玩中保留。',70,766,1280,21,dim)
}
function guide(from){previous=from;subpage=0;openView('guide')}
function manual(){
 header('操作指南','C O N T R O L S    /    M O V E S')
 ;['基础操作','攻防与连招','专属招式','手柄操作'].forEach((n,i)=>button(70+i*326,157,309,62,n,()=>{subpage=i;dirty=true},subpage===i))
 if(subpage===0){
  const desc=['向左移动','向右移动','轻点小跳，长按大跳','防低扫，按拳脚出低位招','连续轻击最多三次','命中可接必杀','可与轻拳交替','可用于浮空追击','防跳攻，临近命中精准格挡','配合方向闪避或倒地受身','近身时可破防','50 能量，7 秒伤害 +30%','消耗 50 能量','消耗 100 能量，起手霸体']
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
   ['能量连段','轻拳 → 重拳 → 必杀 → 超杀。后两招共需 150 能量，可提前输入。'],
   ['上下段','站立格挡防普通与空中打击。按下蹲防防普通与低扫。投技破两种防御。'],
   ['精准格挡','命中前短按格挡会打断对方。超杀和投技不能精准格挡。'],
   ['防御槽','生命条下白色细条代表防御。持续格挡将耗尽它，被破防后会短暂失去行动。'],
   ['起身与拆投','倒地时按翻滚，起身可避开追击。双方投技在相近时刻命中会相互拆解。'],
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
 }else guideRows([
  ['连接','使用标准布局手柄，先按一个按键让浏览器识别。菜单用方向键、A 确认、B 返回。'],
  ['移动','左摇杆或十字键控制移动、跳跃、蹲防。'],
  ['拳脚','X 轻拳   /   Y 重拳   /   A 轻脚   /   B 重脚'],
  ['防守','左肩键格挡   /   左扳机翻滚   /   右肩键投技'],
  ['能量','右扳机必杀   /   按下左摇杆爆气   /   按下右摇杆超杀'],
  ['双人','一只手柄控制 2P。两只手柄按检测顺序控制 1P 和 2P。Start 暂停。'],
  ['键盘','默认 2P 使用方向键和数字小键盘。可在游戏设置中更改两名玩家的键位。']
 ])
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
 syncVolume();dirty=true;persist()
}
function opts(){
 header('游戏设置','S Y S T E M    /    P R E F E R E N C E S')
 ;['画面与声音','触屏与辅助','1P 键位','2P 键位'].forEach((name,i)=>button(70+i*326,157,309,62,name,()=>{subpage=i;binding=null;dirty=true},subpage===i))
 if(subpage<2){
  const items=subpage===0?[
   ['sound','游戏声音'],['volume','主音量',['静音','25%','50%','75%','100%']],['music','背景音乐'],['quality','画面精度',['自动','高清','流畅']],
   ['shake','震屏与镜头缩放'],['flash','命中闪光'],['lite','简化必杀演出']
  ]:[['control','触屏按键',['自动','显示','隐藏']],['assist','精简触屏布局'],['scale','按键大小',['小','中','大']],['offset','按键位置',['靠下','标准','靠上']],['opacity','按键透明度',['低','中','高']],['repeat','长按普通攻击连发']]
  items.forEach(([k,n,choices],i)=>{
   const x=70+i%2*663,y=257+Math.floor(i/2)*109
   tile(x,y,634,90,'#101c32',edge)
   label(n,x+28,y+56,26,white,'left')
   button(x+390,y+12,224,66,choices?choices[prefs[k]]:prefs[k]?'开启':'关闭',()=>setPref(k,choices?.length),!choices&&prefs[k],23)
  })
  textFit(subpage===0?'简化演出会省略技能特写，保留判定、能量消耗和伤害。':'精简布局保留轻拳、重拳、格挡、翻滚、投技、必杀。触屏仅控制 1P。',70,743,1260,22,dim)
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
 if(lesson<3){lesson++;dummy=0;restartTraining();resumeMatch()}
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
 button(74,513,438,68,'重新选人',()=>chooseMode(mode))
 button(74,597,438,68,'回到主菜单',home)
 const x=604
 label(names[0]+'     /     '+names[1],x,204,36,white,'left')
 if(mode==='practice'){
  if(rematch)button(74,681,438,68,'返回再战',replayAfterDrill)
  label('训练项目',x,274,23,ice,'left')
  lessons.forEach((l,i)=>button(x+360*(i%2),303+Math.floor(i/2)*82,344,68,l,()=>{lesson=i;dummy=0;restartTraining();resumeMatch()},lesson===i))
  label('自由训练对手',x,517,23,ice,'left')
  dummies.forEach((l,i)=>button(x+360*(i%2),546+Math.floor(i/2)*82,344,68,l,()=>{lesson=0;dummy=i;restartTraining();resumeMatch()},!lesson&&dummy===i))
 }else{
  label('当前比分    '+wins.join('  —  '),x,274,27,gold,'left')
  paragraph(profiles[pick][2],x,356,736,25,white)
  label('轻拳 → 重拳 → 必杀 → 超杀',x,464,29,ice,'left')
  paragraph('低扫用蹲防，跳攻用站防。对手一直格挡时，靠近使用投技。',x,527,690,22)
  if(mode==='local')textFit('2P    '+actions.map(k=>keyName(k,1)).join('  '),x,648,736,19,gold)
  else if(activeRun)label('进度已保留到本场开局。',x,648,23,gold,'left')
 }
}
function resultMenu(){
 const s=summary
 const title=mode==='local'?(s.result===0?'平局':names[s.victory?0:1]+' 获胜'):s.complete?'星环冠军':s.victory?'胜利':s.result===0?'平局':'挑战失败'
 const col=s.result<0?'#ff978e':gold
 const id=s.result<0?cpu:pick
 c.save();tile(72,92,508,614,ink,col,2);c.clip()
 c.drawImage(portraits[id],0,90,625,625)
 rect(72,325,510,390,grad(0,325,0,700,'#06112500','#070f22da','#081125'))
 c.restore()
 label(roster[id],112,586,58,white,'left')
 textFit(profiles[id][4],112,648,426,23,col)
 const x=645
 label(modeTitles[mode]+'   /   '+(mode==='arcade'?'第 '+(activeRun.index+1)+' 战':mode==='survival'?'连胜 '+s.progress:'对战结果'),x,99,24,ice,'left')
 textFit(title,x,192,685,74,col)
 textFit(names[0]+'   '+wins[0]+'  —  '+wins[1]+'   '+names[1],x,255,704,33,white)
 line(x,288,1360,288,edge)
 ;['最高连击','累计伤害','精准格挡'].forEach((n,i)=>{
  const k=['max','damage','parries'][i]
  label(n,x+240*i,338,22,dim,'left')
  label(stat[0][k]+' / '+stat[1][k],x+240*i,394,35,white,'left')
 })
 textFit(s.badges.length?'新勋章   '+s.badges.join(' · '):s.newBest?'刷新个人纪录':mode==='local'?'左侧为 1P，右侧为 2P':'本场熟练度  +'+(s.victory?35:10)+'    /    '+smallTime(Math.ceil(elapsed)),x,453,708,24,gold)
 const more=activeRun&&s.victory&&!s.complete
 const tip=more?(mode==='survival'?'下一场生命 '+book.run.health+'  /  ':'下一战   ')+roster[book.run.next]+'   ·   '+(mode==='survival'?profiles[book.run.next][1]:stageTip(book.run.index)):s.complete?'五战告捷，冠军印记已写入科学家档案。':mode==='local'?'与对手交换角色，试试新的打法。':s.tip
 paragraph(tip,x,508,715,22,dim,2)
 const act=more?resumeRun:mode==='survival'||s.complete?()=>{
  chooseMode(mode)
  if(mode==='survival')cpu=randomRival()
  startRun()
 }:()=>begin()
 button(x,590,707,81,more?'下一战   ›':s.complete?'再闯一次':mode==='survival'?'重新挑战':'再战一局',act,true,29)
 if(mode!=='local'&&!s.victory){
  button(x,688,224,64,'针对练习',coachAfterLoss)
  button(x+241,688,224,64,'重新选人',()=>chooseMode(mode))
  button(x+483,688,224,64,'主菜单',home)
 }else{
  button(x,688,342,64,'重新选人',()=>chooseMode(mode))
  button(x+362,688,345,64,'主菜单',home)
 }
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
 targets=[];c.save();stars()
 const render={home:mainMenu,select:selectMenu,archive,records,guide:manual,settings:opts,pause:pauseMenu,results:resultMenu}[view]||messageMenu
 render();c.restore();dirty=false
 if(cursor>=targets.length)cursor=0
}
function goBack(){
 if(binding!==null){binding=null;dirty=true;return}
 if(view==='fight'){pauseMatch();return}
 if(view==='pause'){resumeMatch();return}
 if(view==='guide'){openView(previous);return}
 if(view==='settings'){openView(settingsFrom);return}
 if(view==='confirm'){openView('select');return}
 if(view!=='load'&&view!=='loading'&&rosterReady)home()
}
