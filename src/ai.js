// Reactive CPU. A visible wind-up starts a reaction timer. Prediction uses prior attacks.
function punishable(q){return !!(q.recover||q.atk&&q.atk/q.total<.52&&!q.clean)}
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
 const level=boss?difficulties[Math.min(2,1+(activeRun?.level??1))]:difficulty,fast=level===difficulties[2],easy=level===difficulties[0]
 if(p.stun||p.down){
  if(fast||boss){
   if(p.down&&q.x>180&&q.x<1260&&d<296&&p.hp<60)p.queuedRise=true
   if(p.taken>=3)p.reversal=clock+.24
  }
  p.keys={};p.thinkAt=clock+.035;return
 }
 if(p.atk||p.roll||p.recover){
  p.keys={}
  if(p.clean&&p.afterHit>.052&&p.tried!==p.serial){
   p.tried=p.serial
   if(rng()<(boss?.96:level.link)&&p.count<(easy?2:fast?5:3)){
    p.intent=''
    if(isLight(p.type)){
     p.action=p.lights<2&&fast?'n':'k'
     if(mode==='arcade'&&p.id===7&&p.lights<3)p.action=p.type==='j'?'n':'j'
     if(mode==='arcade'&&p.id===4)p.action=p.level<2?'n':'k'
    }else p.action=isHeavy(p.type)&&p.mp>=50?'i':p.type==='i'&&p.mp>=100?'o':''
   }
  }
  return
 }
 // A third connected light leaves a long recovery. Buffer a genuine forward kick,
 // or spend meter to keep distance, without skipping startup or cancel rules.
 if(p.reversal>clock&&!p.y&&q.atk&&q.hit&&isLight(q.type)){
  p.reversal=0;p.keys={};p.intent=''
  if(p.mp>=100){p.action='o';return}
  if(d<274){p.intent=d>174?'前':'';p.action='n';return}
  if(p.mp>=50&&d<arts[p.id][0].range){p.action='i';return}
 }
 if(p.keys.w&&p.v<=0)p.keys.w=false
 if((fast||boss)&&q.echo&&q.echo.t<.27&&Math.abs(q.echo.x-p.x)<q.echo.radius&&!p.y&&!p.guardLag){
  p.keys={w:true};p.jump=true;p.thinkAt=clock+.3;return
 }
 // Use a recent failed heavy or cast as a chance to intercept a predictable approach.
 if(fast&&!p.y&&p.guardLag===0&&d<333&&clock>=(p.interceptAt||0)){
  const exposed=q.recover>.048||q.atk&&!q.hit&&1-q.atk/q.total>contactAt(q)+activeSpan(q)
  if(exposed&&!isLight(q.type)&&!q.down){
   p.keys={};p.intent='';p.interceptAt=clock+.33
   if(p.mp>=100){p.action='o';return}
   if(d<287){p.intent=d>176?'前':'';p.action=d<170?'j':'n';return}
   if(p.mp>=50){p.action='i';return}
  }
  if(d<252&&q.series?.length>=4&&/[jn][km]/.test(q.series.slice(0,-1))&&isLight(q.lastKey)&&!q.stun&&q.atk&&!q.hit&&!p.parryCD){
   p.keys={l:true};p.parryCD=.67;p.parry=.115;p.thinkAt=clock+.14;p.interceptAt=clock+.35;return
  }
 }
 // React to previously observed strings. Never inspect the input buffer.
 if(q.routine&&q.serial!==p.observation){
  p.observation=q.serial;p.predictUntil=clock+4.2
  p.readLight=/[jn]{4}$/.test(q.series)
 }
 const learned=(fast||boss)&&clock<p.predictUntil
 if(learned&&p.readLight&&d<235&&!p.y&&!p.guardLag&&!q.stun&&q.pattern<3){
  if(!p.parryCD){
   p.keys={l:true};p.parry=.125;p.parryCD=.65;p.thinkAt=clock+.14;return
  }
  if(p.parry)return
  if(clock-p.lastGuard<.29&&d<158){p.keys={};p.action='u';return}
 }
 if(learned&&!p.y&&!p.guardLag&&clock>=(p.counterAt||0)){
  const reach=Math.max(212,strikeRange(q)+(q.skill?.dash||0))
  p.counterAt=clock+.105
  if(!q.stun&&p.mp>=50&&d>reach+5&&d<arts[p.id][0].range-15&&p.readLight){
   p.keys={};p.intent='';p.action=p.mp>=100?'o':'i';return
  }
  if(q.stun&&d<292&&!q.down){
   p.keys={};p.intent=d>192?'前':'';p.action=d<185?'k':'n';return
  }
  if(p.mp>=100&&d<arts[p.id][1].range-28){
   p.keys={};p.intent='';p.action='o';return
  }
  if(p.mp>=50&&d>reach+12&&d<arts[p.id][0].range-16){
   p.keys={};p.intent='';p.action='i';return
  }
  if(d<=321){
   p.keys={};p.intent=''
   if(d<157&&clock-p.lastGuard<.4){p.action='u';return}
   if(q.recover>.095&&d<272){p.intent=d>178?'前':'';p.action='n';return}
   if(d<=reach+20&&!p.parryCD){
    p.keys.l=true;p.parry=.125;p.parryCD=.65;p.thinkAt=clock+.16;return
   }
   if(!p.rollCD&&d>133){p.action='h';return}
   if(d<reach+34&&p.readLight&&!(clock-p.lastGuard<.21)){
    p.keys[p.dir===1?'a':'d']=true;p.thinkAt=clock+.11;return
   }
   if(d>reach+5){p.keys[p.dir>0?'d':'a']=true;p.thinkAt=clock+.071;return}
   p.keys.l=true;p.thinkAt=clock+.095;return
  }
 }
 if(learned&&clock<p.counterAt&&clock<p.thinkAt)return
 if(q.serial!==p.seen&&q.atk){
  p.seen=q.serial;p.reactAt=clock+level.react*(.78+rng()*.62)
 }
 if(p.reactAt&&clock>=p.reactAt){
  p.reactAt=0
  if(q.atk&&!q.hit&&d<strikeRange(q)+100&&rng()<level.guard){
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
 if(tacticalSpecial(p,q,d,r,easy,fast))return
 // After observing three identical attempts, a hard opponent can wait outside
 // light range or punish with meter. No access to buffered player commands.
 if(fast&&spam&&q.pattern>=3&&!p.y&&isLight(q.lastKey)){
  // Work from the last committed technique. A roll can be caught by a throw on recovery.
  const reach=(q.skill?.range||210)+Math.max(0,q.skill?.dash||0)+24
  if((q.stun||q.recover>.09||q.atk&&q.hit&&q.atk>.2)&&d<285){
   p.intent=d>174?'前':'';p.action=d<160?'k':'n';return
  }
  if(p.mp>=100){p.action='o';return}
  if(p.mp>=50&&d>=reach&&d<=630){p.action='i';return}
  if(d<346){
   if(d>reach+6&&d>260){
    p.keys[p.dir===1?'d':'a']=true;p.thinkAt=clock+.074;return
   }
   if(!p.rollCD&&d>162&&r<.55){p.action='h';return}
   if(d<171&&clock-p.lastGuard<.34){p.action='u';return}
   if(!p.parryCD&&d<=reach){
    p.keys.l=true;p.parry=.12;p.parryCD=.67;p.thinkAt=clock+.14;return
   }
   if(d<=reach&&(!punishable(q)||p.guardLag)){
    p.keys.l=true;p.thinkAt=clock+.078;return
   }
   p.intent='前';p.action='n';return
  }
 }
 if(mode==='arcade'&&!p.y){
  if(p.id===3&&d<245&&r<.36){p.action='k';return}
  if(p.id===9&&d<296&&r<.45&&!(clock-p.lastGuard<=.4)){
   p.keys.l=true;p.thinkAt=clock+.28;return
  }
  if(p.id===4&&d<224&&r<.48){p.action=p.level>0?'k':'n';return}
  if(p.id===7&&d<226&&r<.5){p.action=p.element==='F'?'n':'j';return}
  if(boss&&d>264&&d<640&&p.mp>=50&&r<.64){p.action=p.mp>=100?'o':'i';return}
 }
 if(d>370){
  if(p.mp>=50&&d<arts[p.id][+(p.mp>=100)].range&&r<(easy?.05:.15)){p.action=p.mp>=100?'o':'i';return}
  p.keys[p.dir===1?'d':'a']=true;p.run=!easy&&r>.24
  if(r>.91&&!p.y)p.jump=p.keys.w=true
  return
 }
 if(d<175&&(q.block||r<.09)&&!q.y){p.action='u';return}
 if(!easy&&spam&&d<270&&q.atk&&!q.hit&&r<.74){
  p.keys[q.skill?.direction==='下'&&q.skill?.foot?'s':'l']=true;p.thinkAt=clock+.16;return
 }
 const punish=punishable(q)||clock-p.lastGuard<.37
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
