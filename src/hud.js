let touchSeen=false,buttons=[],stickPos=[0,0]
const touchOn=()=>prefs.control===1||prefs.control===0&&touchSeen
function drawFields(){
 for(const p of fighters){
  fieldSignals(p)
  if(p.zone>0){
   glow(p.zx,582,207,'#fec36155')
   for(let i=0;i<3;i++)oval(p.zx,620-i*23,174,22,'#ffca5510',gold,2)
   label('重力场',p.zx,668,22,gold)
  }
 }
 if(modifier(2)){
  const t=clock%4
  if(t>2.8||t<.21&&stormTick){
   rect(stormX-122,212,244,408,grad(0,212,0,620,'#5bcbff00','#68cefb4d'))
   oval(stormX,619,122,26,'#ff833c44',gold,3)
   if(t>2.8)label('雷击   '+(4-t).toFixed(1),stormX,251,23,gold)
   else trace(15,j=>[stormX+36*Math.sin(j*31),200+j*28],ice,8)
  }
 }
 if(modifier(3))for(let i=1;i<=3;i++)oval(720,615,66*i,12*i,'#00001060','#a690ff',2)
}
function gauge(x,y,w,h,value,col){
 rect(x,y,w,h,'#263047')
 rect(x,y,w*cap(value,0,1),h,col)
}
function playerHUD(p){
 const i=p.i,col=colors[i],x=i?1382:58,a=i?'right':'left'
 c.save();if(i){c.translate(1440,0);c.scale(-1,1)}
 tile(44,54,574,38,'#040b18',col,2)
 c.save();c.clip()
 rect(46,56,570*p.hp/p.maxHP,34,grad(0,56,0,90,'#ffffff',col,col+'be'));c.restore()
 gauge(58,100,431,5,p.guard/100,p.guard<30?'#ff7f69':'#d9e6fa')
 gauge(58,116,323,11,p.mp/100,col);rect(219,116,3,11,ink)
 gauge(58,131,162,4,(p.mp-100)/50,gold)
 for(let j=0;j<2;j++)oval(450+29*j,32,8,8,j<wins[i]?gold:ink,gold,2)
 c.restore()
 label(names[i],x,42,32,white,a)
 label(i?mode==='local'?'2P':boss?'BOSS':'CPU':'1P',x+(i?-158:158),40,19,col,a,'italic bold')
 label(p.hp,i?842:598,43,29,white,i?'left':'right','italic bold')
 textFit(traitText(p),i?1043:397,132,174,19,col,a)
 label(p.mp+'%',i?842:598,129,20,p.mp>=100?gold:white,i?'left':'right')
 const s=p.noticeTime?p.notice:p.barrier?'护盾  '+p.barrier:p.chill?'迟滞  '+p.chill.toFixed(1)+'s':p.codeTime?'复写就绪':p.boost?'爆气  '+p.boost.toFixed(1)+'s':p.caption?(p.skill?.name||(p.type==='o'?supers[p.id]:p.type==='i'?skills[p.id]:'')):''
 if(s){
  const X=i?1126:57;tile(X,153,258,43,'#081226d9',col,1)
  textFit(s,X+129,183,231,22,p.noticeTime?gold:white,'center')
 }
 if(p.count>1){
  const X=i?1255:185
  textFit(p.count+' HIT',X,268,252,60,grad(0,210,0,268,'#fffad2',col),'center','italic 900')
  if(mode==='practice')label(p.comboDamage+' 伤害',X,300,20,white)
 }
}
function fieldButton(x,y,w,h,name,fn){
 hit(x,y,w,h,name,fn)
 tile(x,y,w,h,'#071322d9','#435370',1.5)
 textFit(name,x+w/2,y+h*.5+8,w-14,22,white,'center')
}
function virtualPad(cue){
 buttons=touchLayout()
 const p=fighters[0]
 c.save();c.globalAlpha=[.94,.79,.59][prefs.opacity]
 for(const {k,x,y,r} of buttons){
  const focus=k===cue||k==='pad'&&cue&&'adws'.includes(cue)
  if(focus){
   oval(x,y,r+5,r+5,'#ffd46e38',gold,4)
   if(k==='pad'){
    const a=cue==='s'?pi/2:cue==='a'?pi:0
    oval(x+Math.cos(a)*81,y+Math.sin(a)*81,20,20,gold)
   }
  }
  if(k==='pad'){
   oval(x,y,r,r,'#091327ca','#9cb6de',3)
   for(let i=0;i<4;i++){
    c.save();c.translate(x,y);c.rotate(i*pi/2)
    poly([-13,-80,0,-94,13,-80],'#d1ddf6');c.restore()
   }
   oval(x+stickPos[0]*52,y+stickPos[1]*52,49,49,grad(0,y-50,0,y+60,'#829bbd','#1b2f49'),'#cedfff',3)
  }else{
   const available=p.mp>=(cost[k]||0)&&(k!=='b'||p.mp>=50)
   const col=!available?'#737f97':'iob'.includes(k)?gold:'knm'.includes(k)?'#99dfff':'#afd5cb'
   oval(x,y,r,r,p.keys[k]?col:'#0b1427ee',col,p.keys[k]?5:2)
   textFit(keyNames[actions.indexOf(k)],x,y+9,r*1.7,29,p.keys[k]?ink:col,'center')
  }
 }
 c.restore()
}
function combatHUD(){
 targets=[];buttons=[]
 if(cuts.length){cinematic(cuts[0]);if(touchOn())virtualPad();fieldButton(662,8,116,52,'暂停',pauseMatch);return}
 rect(0,0,1440,164,grad(0,0,0,164,'#040916fa','#030914cc','#03091400'))
 boxOverlay()
 for(const p of fighters)playerHUD(p)
 fieldButton(653,6,134,50,'Ⅱ  暂停',pauseMatch)
 label(mode==='practice'?'∞':Math.ceil(time),720,113,54,white,'center','italic bold')
 textFit(mode==='practice'?courses[currentCourse()]:'ROUND  0'+round,720,144,188,18,gold,'center')
 if(phase==='intro'||phase==='result'){
  const intro=phase==='intro'
  const phrase=intro?(delay>.46?(boss?'首领战':'ROUND  '+round):'FIGHT !'):
    delay>1.24?(time>0?'K.O.':'TIME UP'):winner<0?'平局':names[winner]+' 胜利'
  c.save();c.shadowColor='#000';c.shadowBlur=22
  textFit(phrase,720,315,780,72,white,'center','italic 900')
  if(intro)label('点击或按空格跳过',720,363,22,gold)
  c.restore()
 }
 if(mode==='practice'){
  const p=fighters[0]
  tile(370,164,700,66,'#091122dc',edge)
  const id=currentCourse(),keys=['','lj','u','jki','s','h','j'][id]
  const sequence=touchOn()?'':'    /    '+[...keys].map(k=>keyName(k)).join(' → ')
  textFit(id?instructions[id]+sequence:dummies[dummy]+'   ·   最高 '+stat[0].max+' 连击   ·   最大伤害 '+stat[0].peak,720,206,672,25,white,'center')
  if(!lessonDone)trainingPanel()
  if(lessonDone){
   rect(0,0,1440,810,'#030717ad')
   tile(361,220,718,353,'#10192b',gold,2)
   label('练习达成',720,326,48,gold)
   label(courses[id]+'    /    '+(id>3?'专项训练':lesson+'  ·  3'),720,379,24,dim)
   targets=[];button(430,432,274,78,rematch?'返回再战':id>=3?'返回选人':'下一课',nextLesson,true)
   button(737,432,274,78,'再练一次',restartTraining)
   return
  }
 }
 const hint=liveHint()
 if(hint){
  tile(424,163,592,57,'#071127ef',gold,2)
  textFit(hint.msg,720,201,558,28,gold,'center')
 }
 if(touchOn())virtualPad(hint?.key)
 const x=touchOn()?(prefs.leftHand?922:518):720,w=touchOn()?362:1080
 const heading=mode==='trial'?trials[trial][0]+(modifier(1)&&clock%10>=8?' · 减速中':''):mode==='arcade'?titles[activeRun.index]+'   /   第 '+(activeRun.index+1)+' 战':mode==='survival'?'生存挑战   /   '+activeRun.index+' 连胜':mode==='practice'?'按键历史':mode==='lab'?'科研远征    /    '+(activeRun.index+1)+' · 6':mode==='mirror'?'镜像密室':mode==='daily'?'每日挑战  /  '+trials[trial][0]:venues[stageNo]
 let help=touchOn()?'轻拳 → 重拳 → 必杀':'轻拳 '+keyName('j')+'  →  重拳 '+keyName('k')+'  →  必杀 '+keyName('i')+'   /   格挡 '+keyName('l')+'   ·   投技 '+keyName('u')
 if(mode==='practice')help=fighters[0].history.map(s=>{
  const k=s.at(-1).toLowerCase()
  return s.slice(0,-1)+(touchOn()?keyNames[actions.indexOf(k)]:keyName(k))
 }).join('  ›  ')||'移动靠近对手'
 if(mode==='trial'||mode==='daily')help=trials[trial][1]
 if(mode==='lab')help=activeRun.tech.map(i=>experiments[i][0]).join('  ·  ')||'击败对手，选择首项强化'
 if(mode==='arcade')help=stageTip(activeRun.index)
 if(mode==='local')help=touchOn()?'2P 使用键盘或手柄':'2P    '+actions.map(k=>keyName(k,1)).join('  ')
 if(drill&&mode==='practice')help=exerciseHint()
 textFit(heading,x,718,w,24,gold,'center')
 textFit(help,x,760,w,20,white,'center')
 if(mode!=='practice'&&phase==='fight'&&time<=10&&time>0)rect(642,116,156*time/10,5,'#ff7658')
 if(flash>0&&prefs.flash&&!prefs.lite)rect(0,0,1440,810,'rgba(255,248,230,'+flash*2.55+')')
}
