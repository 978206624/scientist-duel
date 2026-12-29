// Reactive CPU. A visible wind-up starts a reaction timer. Prediction uses prior attacks.
function think(p,q){
 const d=Math.abs(p.x-q.x)
 if(mode==='practice'&&(lesson||dummy!==3)){
  p.keys={};p.intent=''
  if(lesson===1){
   if(clock>p.thinkAt&&!p.stun&&!p.atk){p.action='k';p.thinkAt=clock+2.1}
  }else if(lesson===2||!lesson&&dummy>0){
   if(dummy===2&&!lesson&&clock-p.lastGuard<.38&&!p.guardLag)p.action='j'
   else p.keys.l=true
  }
  return
 }
 const level=boss?difficulties[2]:difficulty,fast=level===difficulties[2],easy=level===difficulties[0]
 if(p.stun||p.down){p.keys={};p.thinkAt=clock+.035;return}
 if(p.atk||p.roll||p.recover){
  p.keys={}
  if(p.clean&&p.afterHit>.052&&p.tried!==p.serial){
   p.tried=p.serial
   if(rng()<(boss?.96:level.link)&&p.count<(easy?2:fast?5:3)){
    p.intent=''
    p.action=isLight(p.type)?p.lights<2&&fast?'n':'k':isHeavy(p.type)&&p.mp>=50?'i':p.type==='i'&&p.mp>=100?'o':''
   }
  }
  return
 }
 if(p.keys.w&&p.v<=0)p.keys.w=false
 if(q.serial!==p.seen&&q.atk){
  p.seen=q.serial;p.reactAt=clock+level.react*(.78+rng()*.62)
 }
 if(p.reactAt&&clock>=p.reactAt){
  p.reactAt=0
  if(q.atk&&!q.hit&&d<(q.skill?.range??1450)+100&&rng()<level.guard){
   p.keys={};p.intent=''
   if(q.type==='u')p.jump=p.keys.w=true
   else if(isSpecial(q.type)&&!p.rollCD&&rng()<.6)p.action='h'
   else if(q.skill?.direction==='下'&&q.skill.foot)p.keys.s=true
   else p.keys.l=true
   p.thinkAt=clock+.22;return
  }
 }
 if(clock<p.thinkAt)return
 p.thinkAt=clock+level.think*(.76+rng()*.68)
 const r=rng(),spam=q.pattern>=2&&clock-q.lastAttack<.94
 p.keys={};p.intent=''
 if(easy&&r<.26)return
 if(d>370){
  if(p.mp>=50&&r<(easy?.05:.15)){p.action=p.mp>=100?'o':'i';return}
  p.keys[p.dir===1?'d':'a']=true;p.run=!easy&&r>.24
  if(r>.91&&!p.y)p.jump=p.keys.w=true
  return
 }
 if(d<175&&(q.block||r<.09)&&!q.y){p.action='u';return}
 if(!easy&&spam&&d<270&&q.atk&&!q.hit&&r<.74){
  p.keys[q.skill?.direction==='下'&&q.skill?.foot?'s':'l']=true;p.thinkAt=clock+.16;return
 }
 const punish=q.recover||q.atk&&q.atk/q.total<.52&&!q.clean||clock-p.lastGuard<.37
 if(!easy&&(punish||spam)&&d<350){
  if(d>267&&p.mp>=50&&fast)p.action='i'
  else {p.intent=d>185?'前':'';p.action=d>255?'m':r<.32?'k':'n'}
  return
 }
 if(p.mp>=100&&r<(easy?.08:.22)){p.action='o';return}
 if(p.mp>=50&&r<.21){p.action='i';return}
 if(p.mp>=50&&r>.946&&!p.boost){p.action='b';return}
 if(d>300){p.keys[p.dir===1?'d':'a']=true;return}
 if(!easy&&r>.83){
  p.keys.l=true
  if(fast&&r>.94&&!p.parryCD){p.parry=.10;p.parryCD=.7}
  return
 }
 if(q.block&&d<240){p.intent=q.crouch?'上':'下';p.action='n';return}
 if(q.y>45){p.intent='下';p.action='k';return}
 p.intent=d>220?'前':rng()<.18?'下':r>.77?'上':''
 p.action=d>241?'m':'jjnknm'[Math.floor(rng()*6)]
}
