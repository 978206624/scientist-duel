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
// The short red segment is a presentation delay only. No displayed value feeds the simulation.
const tails=new WeakMap()
function healthTrail(p){
 if(view==='replay')return tails.get(p)??p.hp
 let state=tails.get(p)
 if(!state||p.hp>state.hp||clock<state.at)state={hp:p.hp,from:p.hp,at:clock}
 const value=state.hp+(state.from-state.hp)*cap((.48-clock+state.at)/.32,0,1)
 if(p.hp<state.hp)state={hp:p.hp,from:value,at:clock}
 tails.set(p,state)
 return value
}
function roundDial(interactive=true){
 const danger=mode!=='practice'&&time<=10
 const col=danger?'#ff8d67':gold
 oval(720,63,61,61,'#0b1227ef',col,2)
 oval(720,63,55,55,null,col+'75',1.5)
 orbitDial(720,63,75,col)
 slant(mode==='practice'?'∞':String(Math.ceil(time)),720,83,93,57,danger?col:white,'center')
 if(interactive){
  hit(644,3,152,149,'Ⅱ  暂停',pauseMatch)
  tile(679,99,82,42,'#0a0f21',col,2)
  for(const x of [709,724])rect(x,110,7,19,white)
 }
 if(mode==='practice')textFit(courses[currentCourse()],720,161,180,17,col,'center')
 else textFit('R'+round,720,35,60,15,col,'center')
}
function playerHUD(p){
 const i=p.i,col=i?violet:amber,x=i?1297:143,a=i?'right':'left',mirror=X=>i?1440-X:X
 c.save();if(i){c.translate(1440,0);c.scale(-1,1)}
 // The frame, health and three 50-energy cells mirror as a unit. Labels remain upright.
 const hull=[31,12,128,12,128,110,105,134,11,134,11,32]
 poly(hull,'#171425',col,4)
 c.save();c.clip()
 rect(11,10,120,127,grad(0,12,0,140,'#0e1327',col))
 c.drawImage(menuPortrait(p.id),-4,8,148,148)
 c.restore()
 line(13,135,106,135,white,2);line(15,32,31,15,white,2)
 const bar=[134,51,642,51,625,90,134,90]
 poly(bar,'#100f21',col,2.4)
 c.save();c.clip()
 const ratio=cap(p.hp/p.maxHP,0,1)
 rect(136,54,501*healthTrail(p)/p.maxHP,33,'#e14343')
 rect(136,54,501*ratio,33,metal(52,36,i))
 rect(136,56,501*ratio,5,'#ffffff75')
 for(let j=1;j<10;j++)line(136+50*j,54,136+50*j,89,'#14102539',1.4)
 c.restore()
 gauge(137,96,482,4,p.guard/100,p.guard<30?'#ff7751':'#d1e6f9')
 const energy=p.mp>=100?'#60ffdf':'#36dcff'
 for(let j=0;j<3;j++){
  const X=139+109*j
  gauge(X,110,104,14,(p.mp-50*j)/50,grad(0,109,0,125,'#d5ffff',energy,'#00728e'))
  line(X,126,X+104,126,'#73e9f6aa',1)
 }
 for(let j=0;j<(teamMode()?3:2);j++)oval(455+28*j,32,9,9,j<wins[i]?col:ink,col,2.5)
 c.restore()
 textFit(names[i],x,42,177,34,white,a)
 const tag=i?twoPlayers()?'2P':boss?'BOSS':'CPU':'1P',tagX=mirror(354)
 tile(tagX-34,16,68,28,col)
 slant(tag,tagX,38,59,20,ink,'center')
 slant(p.hp,mirror(615),43,89,31,white,i?'left':'right')
 textFit(traitText(p),mirror(481),127,145,20,col,a)
 textFit(p.mp+'%',mirror(294),148,140,19,p.mp>=100?gold:ice,'center')
 if(advanced()&&p.daze){
  for(let n=0;n<3;n++)oval(mirror(147+n*21),143,7,7,n<p.daze?gold:edge)
 }
 const s=clock<p.readoutUntil?p.readout:p.noticeTime?p.notice:p.barrier?'护盾  '+p.barrier:p.chill?'迟滞  '+p.chill.toFixed(1)+'s':p.codeTime?'复写就绪':p.boost?'爆气  '+p.boost.toFixed(1)+'s':p.caption?(p.skill?.name||(p.type==='o'?supers[p.id]:p.type==='i'?skills[p.id]:'')):''
 if(s){
  const X=i?1126:57;tile(X,153,258,43,'#081226d9',col,1)
  textFit(s,X+129,183,231,22,p.noticeTime?gold:white,'center')
 }
 if(p.count>1){
  const X=i?1282:147
  c.save();if(advanced()&&touchOn()&&(!!i!==prefs.leftHand))c.translate(0,120);c.shadowColor='#1a0514';c.shadowBlur=8
  slant(String(p.count),X+7,274,151,91,metal(-85,90,i?1:2),'right',.25)
  slant('连击',X+14,269,110,39,col)
  if(mode==='practice')label(p.comboDamage+' 伤害',X,307,21,white)
  c.restore()
 }
}
function fieldButton(x,y,w,h,name,fn){
 hit(x,y,w,h,name,fn)
 tile(x,y,w,h,'#071322d9','#435370',1.5)
 textFit(name,x+w/2,y+h*.5+8,w-14,22,white,'center')
}
function virtualPad(cue){
 buttons=battlePad()
 const p=fighters[0]
 const alpha=[.97,.86,.68][prefs.opacity]
 for(const {k,x,y,r} of buttons){
  const pad=k==='pad',focus=k===cue||pad&&cue&&'adws'.includes(cue)
  const held=pad?stickPos.some(Boolean):p.keys[k]
  const costMet=p.mp>=energyCost(p,k,k==='i'?specialDirection(p):'')&&(k!=='b'||p.mp>=50)
  const skill='iob'.includes(k),col=focus?gold:skill?'#ffbf45':'knm'.includes(k)?'#9ee4ff':'#7cefff'
  const tint=pad?'#bed9ff':col
  c.save()
  c.globalAlpha=held||focus?1:alpha
  if(focus||held)oval(x,y,r+7,r+7,tint+'42',tint,4)
  oval(x,y,r+2,r+2,'#050c219c','#080b19d9',3)
  oval(x,y,r,r,grad(0,y-r,0,y+r,held?tint+'c5':tint+'48','#0b172d9c',tint+'39'),tint,held?5:2)
  oval(x,y,r-6,r-6,null,tint+'77',1.6)
  if(pad){
   for(let i=0;i<4;i++){
    c.save();c.translate(x,y);c.rotate(i*pi/2)
    const lit=focus&&cue==='wdsa'[i]||i===0&&!p.leap&&(jumpMotion.primed(p)||p.run)
    poly([-13,-80,0,-96,13,-80],lit?gold:'#d9efff')
    if(lit)oval(0,-84,20,20,gold+'66',gold,3)
    c.restore()
   }
   const X=x+stickPos[0]*52,Y=y+stickPos[1]*52
   oval(X,Y,51,51,grad(0,Y-52,0,Y+52,'#8a9dbb','#445673','#233651'),'#cedfff',3)
   oval(X,Y,43,43,null,'#d4eaff42',2)
  }else{
   if(!costMet&&!focus)c.globalAlpha*=.66
   emblem(k,x,y-r*.23,r*.47,held?white:col)
   const caption=advanced()&&p.guardLag&&p.mp>=50?(k==='h'?'防闪':k==='k'?'防反':''):''
   textFit(caption||keyNames[actions.indexOf(k)],x,y+r*.57,r*1.52,r*.415,skill?col:white,'center')
  }
  c.restore()
 }
}
function combatHUD(){
 targets=[];buttons=[]
 if(cuts.length){cinematic(cuts[0]);if(touchOn())virtualPad();fieldButton(662,8,116,52,'暂停',pauseMatch);return}
 rect(0,0,1440,164,grad(0,0,0,164,'#040916fa','#030914cc','#03091400'))
 boxOverlay()
 for(const p of fighters)playerHUD(p)
 roundDial()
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
  if(advanced()){
   fieldButton(371,165,236,64,dummies[dummy]+'  F6',()=>trainingKey('F6'))
   const reply=fighters[1].punishReport
   const punished=reply?.until>clock&&reply.serial===fighters[1].serial
   const hint=punished?'对手命中  ·  '+reply.text:dummy===2?'挡住后，木桩用轻拳抢先反击':
    '最高 '+stat[0].max+' 连击   ·   最大伤害 '+stat[0].peak
   textFit(hint,839,206,438,24,punished?gold:white,'center')
  }else textFit(id?instructions[id]+sequence:dummies[dummy]+'   ·   最高 '+stat[0].max+' 连击   ·   最大伤害 '+stat[0].peak,720,206,672,25,white,'center')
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
 if(touchOn()){virtualPad(hint?.key);if(advanced()&&phase==='fight')proButtons()}
 const x=touchOn()?(prefs.leftHand?922:518):720,w=touchOn()?362:1080
 let heading=mode==='trial'?trials[trial][0]+(modifier(1)&&clock%10>=8?' · 减速中':''):mode==='arcade'?titles[activeRun.index]+'   /   第 '+(activeRun.index+1)+' 战':mode==='survival'?'生存挑战   /   '+activeRun.index+' 连胜':mode==='practice'?'按键历史':mode==='lab'?'科研远征    /    '+(activeRun.index+1)+' · 6':mode==='mirror'?'镜像密室':mode==='daily'?'每日挑战  /  '+trials[trial][0]:venues[stageNo]
 let help=touchOn()?'轻拳 → 重拳 → 必杀':'轻拳 '+keyName('j')+'  →  重拳 '+keyName('k')+'  →  必杀 '+keyName('i')+'   /   格挡 '+keyName('l')+'   ·   投技 '+keyName('u')
 if(mode==='practice')help=fighters[0].history.map(s=>{
  if(s[0]==='@')return s.slice(1)
  const k=s.at(-1).toLowerCase()
  return s.slice(0,-1)+(touchOn()?keyNames[actions.indexOf(k)]:keyName(k))
 }).join('  ›  ')||'移动靠近对手'
 if(mode==='trial'||mode==='daily')help=trials[trial][1]
 if(mode==='lab')help=activeRun.tech.map(i=>experiments[i][0]).join('  ·  ')||'击败对手，选择首项强化'
 if(mode==='arcade')help=stageTip(activeRun.index)
 if(teamMode()){heading='第 '+round+' 场   /   '+wins.join('  -  ');help=squads.reserves(0)+'   |   '+squads.reserves(1)}
 if(mode==='local')help=touchOn()?'2P 使用键盘或手柄':'2P    '+actions.map(k=>keyName(k,1)).join('  ')
 if(drill&&mode==='practice')help=exerciseHint()
 if(mode==='practice'&&!currentCourse()){
  const {leap:j,lastJump:last}=fighters[0]
  if(j)heading=j.cut?jumpMotion.names[j.kind]+(j.dive?'  ·  急降':'  ·  腾空'):'起跳'
  else if(last&&clock-last.at<1.4)heading=jumpMotion.names[last.kind]+(last.dive?'  ·  急降':'')+'  /  '+last.age.toFixed(2)+' 秒'
  else if(!fighters[0].history.length)help='轻拨 ↑ 小跳   ·   ↓ 接 ↑ 中跳或大跳'
 }
 textFit(heading,x,718,w,24,gold,'center')
 textFit(help,x,760,w,20,white,'center')
 if(mode!=='practice'&&phase==='fight'&&time<=10&&time>0)rect(651,147,138*time/10,5,'#ff7658')
 if(flash>0&&prefs.flash&&!prefs.lite)rect(0,0,1440,810,'rgba(255,248,230,'+flash*2.55+')')
}
