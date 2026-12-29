// Upright selection uses logical 900 × 1600–2040 units inside the existing safe area.
function openSheet(id){pickerSheet=id;cursor=0;dirty=true}
function closeSheet(){openSheet('')}
function optionList(id){
 if(id==='level')return difficulties.map(({name},i)=>[name,()=>setLevel(i),book.skill===i])
 if(id==='venue')return venues.map((v,i)=>[v,()=>{venue=i},venue===i])
 if(id==='trial')return trials.map(([name],i)=>[name,()=>{trial=i},trial===i])
 return [...lessons.map((n,i)=>[n,()=>setCourse(i),currentCourse()===i]),['专项训练   ›',()=>openView('courses')]]
}
function drawSheet(){
 const entries=optionList(pickerSheet),y=canvas.height-196-entries.length*116
 rect(0,0,900,canvas.height,'#030714c9')
 tile(12,y,876,canvas.height-y+20,'#10152b',gold,2)
 const title={level:'对手难度',venue:'选择舞台',trial:'试炼规则',lesson:'选择训练'}[pickerSheet]
 slant(title,62,y+86,522,47)
 targets=[]
 entries.forEach(([label,fn,selected],i)=>{
  button(51,y+131+i*116,798,101,label,()=>{closeSheet();fn()},selected,38)
 })
 button(630,y+27,215,85,'取消',closeSheet,false,34)
 hit(0,0,900,y,'关闭选项',closeSheet)
}
function fieldChoice(x,y,w,h,name,value,id){
 const focused=hit(x,y,w,h,name+' '+value,()=>openSheet(id))
 tile(x,y,w,h,grad(x,y,x+w,y+h,'#1a243a','#10152b'),focused?gold:'#8888a1',2)
 textFit(name,x+22,y+h/2+11,w*.24,31,dim)
 line(x+w*.31,y+12,x+w*.31,y+h-12,edge,2)
 textFit(value,x+w*.59,y+h/2+13,w*.48,35,white,'center')
 poly([x+w-55,y+h/2-6,x+w-41,y+h/2+8,x+w-27,y+h/2-6],null,gold,6)
}
function portraitTitle(title){
 button(18,15,102,85,'‹',goBack,false,56)
 atom(175,58,33,gold);line(232,31,232,88,'#dca050ac',2)
 slant(title,257,82,383,55)
 line(0,113,900,113,grad(0,0,900,0,'#dcb06111',gold,'#dcb06111'),2)
}
function heroPair(top,h){
 const lab=mode==='lab',mirror=mode==='mirror'
 const challenger=mirror?pick:cpu
 for(const side of [0,1]){
  const id=side?challenger:pick,C=side?violet:amber,hidden=side&&lab
  const x=side?450:0
  c.save()
  poly(side?[552,top,900,top,900,top+h,346,top+h]:[0,top,552,top,346,top+h,0,top+h],side?'#201339':'#251b1e');c.clip()
  glow(x+214,top+h*.36,488,C+'bc')
  if(hidden){
   orbitDial(663,top+h*.38,151,violet);slant('?',658,top+h*.38+68,200,180,white,'center')
  }else{
   const size=Math.min(730,h*1.05),cx=side?697:211
   c.save();c.translate(cx,top+2)
   if(mirror&&side)c.scale(-1,1)
   c.drawImage(menuPortrait(id),-size/2,0,size,size);c.restore()
  }
  rect(0,top,900,h,grad(0,top+h*.37,0,top+h,'#07071b00','#09061e55','#08091ded','#0b0e1b'))
  rect(x-100,top+h-174,650,174,grad(0,top+h-174,0,top+h,'#0a0e2000',C+'10'))
  c.restore()
  const left=side?511:58,Y=top+h-154
  const player=side?mode==='local'?'2P':mirror?'BOSS':'CPU':'1P'
  poly([left+9,Y,left+114,Y,left+101,Y+35,left-5,Y+35],C)
  slant(player,left+52,Y+28,88,30,ink,'center')
  slant(hidden?'未知对手':roster[id],left-4,Y+103,367,68)
  line(left-8,Y+125,left-19,Y+155,C,8)
  slant(hidden?'六战突围':profiles[id][1],left+10,Y+152,330,32,C)
  if(!fixedPair())hit(x,top+90,450,h-90,side?'选择对手':'选择玩家',()=>{selectionSide=side})
 }
 line(552,top,346,top+h,grad(0,top,0,top+h,'#fff0','#ffe084','#ffbd64','#fff0'),2)
 drawVS(450,top+h*.53,.98)
 if(!fixedPair()&&mode!=='local')button(696,top+15,190,68,'随机对手',()=>{cpu=randomRival();dirty=true},false,29)
}
function chooseGrid(y,h){
 for(let id=0;id<10;id++){
  const X=14+id%5*176,Y=y+Math.floor(id/5)*(h+15),w=166
  const first=pick===id,second=id===cpu&&!fixedPair()
  const selected=first||second,focus=hit(X,Y,w,h,roster[id],()=>chooseFighter(id))
  const C=first?amber:second?violet:focus?white:'#596681'
  c.save()
  if(selected){c.shadowColor=C;c.shadowBlur=14}
  tile(X,Y,w,h,'#0b1325',C,selected||focus?5:2);c.shadowBlur=0;c.clip()
  glow(X+87,Y+h*.36,161,palette[id]+'99')
  const size=Math.min(h*1.05,w*1.5)
  c.drawImage(menuPortrait(id),X+(w-size)/2,Y,size,size)
  rect(X,Y+h*.51,w,h*.5,grad(0,Y+h*.51,0,Y+h,'#08081b00','#080819a9','#070917'))
  textFit(roster[id],X+w/2,Y+h-16,w-9,31,white,'center')
  if(selected){
   poly([X,Y,X+82,Y,X+68,Y+33,X,Y+33],C)
   slant(first&&second?'1P/2P':first?'1P':mode==='local'?'2P':'CPU',X+35,Y+27,60,26,ink,'center')
  }
  c.restore()
  tile(X,Y,w,h,null,C,selected||focus?4:1.6)
 }
}
function verticalSelection(){
 const plus=canvas.height-1600,h=589+Math.round(plus*.5),row=199+Math.round(plus*.12)
 const title=mode==='lab'?'开始远征':mode==='mirror'?'挑战镜像':mode==='practice'?'进入训练':'开始对战'
 const btnY=canvas.height-168
 const mainFocus=hit(37,btnY,826,119,title,readyFight)
 portraitTitle(modeTitles[mode])
 if(mode==='vs')button(645,14,238,87,'全部模式',home,false,36)
 else if(mode==='practice')button(625,14,258,87,'专项训练   ›',()=>openView('courses'),false,32)
 heroPair(115,h)
 if(['vs','practice','local'].includes(mode))ruleButton(243,127,410,72,30)
 if(book.run&&mode==='vs')button(17,125,209,70,'继续挑战',resumeRun,false,30)
 const tabY=123+h+plus*.047
 if(!fixedPair()){
  for(const side of [0,1]){
   const selected=side===selectionSide,x=18+side*436
   const name=selected?side?'选择对手':'选择玩家':side?'切换至对手':'切换至玩家'
   const on=hit(x,tabY,428,107,name,()=>{selectionSide=side})
   actionFace(x,tabY,428,107,mode==='local'?(side?'选 2P':'选 1P'):side?'选对手':'选自己',on,45,false,selected)
  }
 }else{
  const desc={lab:'每胜一场恢复 22 生命，三选一强化。第六战挑战首领。',mirror:'面对强化的自己，首领拥有 125 生命和额外 25 能量。',arcade:'五战晋级，三局两胜。每场自动保存。'}
  textFit('选择出战科学家',450,tabY+41,792,41,white,'center')
  textFit(desc[mode],450,tabY+94,825,30,gold,'center')
 }
 const g=tabY+133+plus*.06
 chooseGrid(g,row)
 const y=g+row*2+40+plus*.05,hei=Math.round(104+plus*.05)
 if(mode!=='local'&&mode!=='mirror')fieldChoice(23,y,415,hei,'难度',difficulties[book.skill].name,'level')
 if(mode==='vs'||mode==='local'){
  const x=mode==='local'?23:459
  fieldChoice(x,y,877-x,hei,'舞台',venue?venues[venue]:'自动','venue')
 }else if(mode==='practice')fieldChoice(459,y,418,hei,'训练',courses[currentCourse()],'lesson')
 else if(mode==='trial')fieldChoice(459,y,418,hei,'规则',trials[trial][0],'trial')
 else if(mode==='arcade'){
  for(let i=0;i<5;i++)c.drawImage(menuPortrait(routeId(i,pick)),470+i*82,y+9,78,78)
 }else if(mode==='lab')textFit('六场对战  /  自选强化',670,y+67,401,32,gold,'center')
 else if(mode==='survival')textFit('每胜一场恢复 15 生命',666,y+67,399,32,gold,'center')
 else if(mode==='mirror')textFit('镜像密室   /   困难',450,y+67,810,38,violet,'center')
 actionFace(37,btnY,826,119,title,mainFocus,62)
 textFit(mode==='trial'?trials[trial][1]:'进入战斗后请横持手机',450,canvas.height-11,856,26,dim,'center')
 if(pickerSheet)drawSheet()
}
function verticalHome(){
 const H=canvas.height,d=H-1600,a=book.run
 const top=402+d*.70
 c.save();c.beginPath();c.rect(0,0,900,top);c.clip()
 const zoom=.83+d*.00037
 c.translate(450-1021*zoom,top*.37-340*zoom);c.scale(zoom,zoom);showcase();c.restore()
 rect(0,0,900,top,grad(0,0,0,top,'#080b2055','#080b2000','#080b20d9','#080b20'))
 atom(62,66,33,gold);slant('星环擂台',119,77,320,33)
 button(387,15,269,86,'3 对 3 团队战',()=>squads.open(),false,30)
 button(674,15,208,86,'游戏设置',()=>settings('home'),false,31)
 slant('科学家对决',450,top-24,772,102,metal(-104,110),'center')
 const y=top+8
 const hot=hit(34,y,832,127,a?'继续挑战':'科研远征',a?resumeRun:()=>chooseMode('lab'))
 actionFace(34,y,832,127,a?'继续挑战':'科研远征',hot,54)
 const list=[['vs','自由对战'],['arcade','街机挑战'],['practice','训练场'],['local','本地双人'],['survival','生存挑战'],['trial','科学试炼'],['day','每日挑战'],['hub','研究所']]
 const h=134+d*.048
 list.forEach(([m,t],i)=>button(34+i%2*424,y+150+Math.floor(i/2)*h,408,h-17,t,()=>{
  if(m==='hub'){labTab=0;openView('hub')}else if(m==='day')openView('day')
  else chooseMode(m)
 },false,42))
 const base=y+160+h*4
 const links=[['科学家档案',showArchive],['战绩与勋章',()=>openView('records')],['操作指南',()=>guide('home')],['本地排行',()=>{rankMode=0;openView('ranks')}]]
 links.forEach(([t,fn],i)=>button(34+i%2*424,base+Math.floor(i/2)*114,408,99,t,fn,false,34))
 if(a)button(34,base+237,832,94,'新科研远征',()=>chooseMode('lab'),false,34)
 textFit(localOK?'科研成果  '+countResearch()+' / 15     ·     '+book.won+' 胜     ·     最高 '+book.max+' 连击':'存储受限，仅本次有效',450,H-60,820,32,dim,'center')
}
function verticalCourses(){
 portraitTitle('专项训练')
 for(let i=4;i<=6;i++){
  const y=172+(i-4)*.265*canvas.height
  tile(30,y,840,canvas.height*.24,'#101930',edge,2)
  slant('0'+(i-3),72,y+95,96,53,amber)
  slant(courses[i],191,y+95,570,52)
  textFit(instructions[i],76,y+177,760,36,dim)
  button(75,y+canvas.height*.24-153,750,108,book.drills&(1<<(i-1))?'再练一次':'开始练习',()=>{setCourse(i);if(paused){restartTraining();resumeMatch()}else begin()},true,40)
 }
 textFit('专项训练不计入胜率',450,canvas.height-70,820,32,dim,'center')
}
function verticalMenu(){
 if(view==='squads')squads.menu()
 else if(view==='rulebook')ruleMenu()
 else if(view==='home')verticalHome()
 else if(view==='courses')verticalCourses()
 else verticalSelection()
}
