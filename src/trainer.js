// One diagnosis owns both the result copy and the lesson opened by that result.
// IDs 0–3 remain compatible with the original practice mode and save bitset.
const courses=[...lessons,'低扫蹲防','躲避投技','距离判断']
const instructions=[...drills,'低扫来时向下推住摇杆或按蹲防','看到投技预警，翻滚或跳起躲开','向对手靠近，松开方向后用轻拳命中']
let drill=0,exercise=null
function diagnosis([me,op]){
 if(me.low>=2)return {id:4,tip:'中了 '+me.low+' 次低扫。'+(advanced()&&combatStyle===2?'对手起腿时按住斜后下防御。':'对手起腿时按住下方向蹲防。')}
 if(op.throws>=2)return {id:5,tip:'被投中 '+op.throws+' 次。'+(advanced()?'近身时起跳避开投技。普通投还可以按投技拆解。':'近身时用翻滚或跳跃避开投技。')}
 if(me.misses>=4)return {id:6,tip:'挥空 '+me.misses+' 次。先进入轻拳距离，再出招。'}
 if(op.blocks>=3)return {id:2,tip:'对手挡住了 '+op.blocks+' 次攻击。靠近后用投技破防。'}
 if(me.max<3)return {id:3,tip:'连击不足三段。试试轻拳命中后接重拳，再接必杀。'}
 return {id:1,tip:'试着先挡住重拳，在对手收招时用轻拳反击。'}
}
function currentCourse(){return mode==='practice'?(drill||lesson):0}
function setCourse(id,opponent=0){
 drill=id>3?id:0
 lesson=drill?0:id
 dummy=id?0:opponent
 exercise=null
}
function resetExercise(){
 exercise=null
 if(mode!=='practice'||!drill)return
 const [p,q]=fighters
 const gap=drill===6?424:128
 p.x=720-gap/2;q.x=720+gap/2
 exercise={next:.99,tip:'',until:0}
}
function passExercise(){
 lessonDone=true
 book.drills|=1<<(drill-1)
 persist()
}
function retryExercise(tip){
 resetExercise()
 exercise.next=clock+1.6
 exercise.until=clock+.86;exercise.tip=tip
}
function practiceStep(dt){
 if(mode!=='practice'||!exercise||!drill||lessonDone||paused||ended){tick(dt);return}
 const [p,q]=fighters,e=exercise
 const gap=Math.abs(q.x-p.x)
 if(drill!==6&&!e.attempt&&clock>=e.next&&!p.stun&&!q.stun&&!q.atk&&!q.recover&&!cuts.length&&freeze<=0){
  if(gap>177&&!(drill===5&&(p.y||p.roll))){
   retryExercise('保持近身，等对手先出招');return
  }
  if(attack(q,drill===4?'n':'u',drill===4?'下':'')){
   e.attempt=q.serial;e.blocks=stat[0].blocks;e.hits=stat[1].hits
  }
 }
 const hits=stat[0].hits,misses=stat[0].misses
 tick(dt)
 if(drill===6){
  if(stat[0].hits>hits&&p.type==='j'&&!p.skill.direction)passExercise()
  else if(stat[0].misses>misses||stat[0].hits>hits){
   e.tip=stat[0].misses>misses?'还差一点，靠近后松开方向再出轻拳':'松开方向，用轻拳命中'
   e.until=clock+1.2
  }
  return
 }
 if(!e.attempt)return
 if(drill===4&&stat[0].blocks>e.blocks){passExercise();return}
 // A missed throw counts only if the player was airborne or rolling at contact.
 if(drill===5&&q.atk&&q.type==='u'&&boxes(q,p).open&&(p.y||p.v>0||p.roll))e.evaded=true
 if(!q.atk&&!p.stun&&!p.roll&&!p.y&&!p.down&&!q.stun&&!q.y&&!q.down){
  if(drill===5&&e.evaded&&stat[1].hits===e.hits){passExercise();return}
  retryExercise(drill===4?'低扫要向下防守，再试一次':'等投技预警再翻滚或跳起')
 }
}
function exerciseHint(){
 const e=exercise
 if(!e)return ''
 if(clock<e.until)return e.tip
 if(drill===6)return Math.abs(fighters[0].x-fighters[1].x)>techniques[pick].j.range?'向前移动，靠近目标':'进入距离，松开方向打轻拳'
 if(e.attempt)return drill===4?'保持蹲防':'躲过投技后等角色站稳'
 if(e.next-clock<.36)return drill===4?'低扫来了，向下蹲防':'投技来了，立刻翻滚'
 return '留在近处，观察对手'
}
// Pure HUD guidance. It never writes to the input queue or the simulation.
function liveHint(){
 if(mode!=='vs'||phase!=='fight'||prefs.tips===2||prefs.tips===0&&book.played>0)return
 const [p,q]=fighters,d=Math.abs(q.x-p.x)
 const hint=(key,msg)=>({key,msg:touchOn()?msg:msg+'   [ '+keyName(key)+' ]'})
 if(p.down)return hint('h','倒地按翻滚，起身时闪避')
 if(advanced()){
  if(p.guardLag&&p.mp>=50)return hint('h','挡住了，按翻滚防闪，消耗 50 能量')
  if(p.bounce&&p.v<0&&!p.thrown&&!p.hardFall)return hint('h','落地前按翻滚受身')
 }
 if(p.stun)return
 if(q.atk&&!q.hit&&d<(q.skill?.range||q.cast?.range||0)+60){
  if(q.type==='u')return advanced()?hint('w','对手要投，起跳躲开'):hint('h','对手要投，翻滚避开')
  if(advanced()&&combatStyle===2)return hint(p.x<q.x?'a':'d',q.skill?.foot&&q.skill.direction==='下'?'斜后下防低扫':'向后防御')
  if(q.skill?.foot&&q.skill.direction==='下')return hint('s','低扫！向下蹲防')
  return hint('l','对手出招，按住格挡')
 }
 if(p.clean&&p.chain>0&&q.stun){
  if(isLight(p.type))return touchOn()&&prefs.assist&&footPad?hint('m','命中！接重脚'):hint('k','命中！接重拳')
  if(isHeavy(p.type)&&p.mp>=50)return hint('i','接必杀，完成连段')
  if(p.type==='i'&&p.mp>=100&&(!touchOn()||!prefs.assist||compactKey(pick)==='o'||advanced()&&footPad))return hint('o','能量充足，接超杀')
 }
 if(p.atk||p.recover||p.roll||p.y)return
 if(q.block&&d<techniques[pick].u.range)return hint('u','对手在防守，使用投技')
 if(d>techniques[pick].j.range)return hint(q.x>p.x?'d':'a',q.x>p.x?'向右靠近对手':'向左靠近对手')
 return touchOn()&&prefs.assist&&footPad?hint('n','进入距离，轻脚起手'):hint('j','进入距离，轻拳起手')
}
function courseMenu(){
 header('专项训练','F O C U S    /    T R A I N I N G')
 for(let i=4;i<=6;i++){
  const y=177+(i-4)*178
  tile(74,y,1290,156,'#101f38',edge,2)
  label('0'+(i-3),110,y+93,38,ice,'left','italic bold')
  label(courses[i],217,y+64,33,white,'left')
  textFit(instructions[i],217,y+113,782,24,dim)
  button(1032,y+37,287,82,book.drills&(1<<(i-1))?'再练一次':'开始练习',()=>{
   setCourse(i)
   if(paused){restartTraining();resumeMatch()}else begin()
  },currentCourse()===i,27)
 }
 textFit('专项训练不计入胜率。完成后可在训练场继续练习。',720,760,1190,24,dim,'center')
}
