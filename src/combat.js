// The input queue uses simulation time, so a hit stop never drops a buffered key.
function directionOf(p){
 const k=p.keys,x=+!!k.d-!!k.a
 // A quick up tap may be released before this tick's second finger strikes.
 return p.y||p.v>0||p.jump?'上':k.s?'下':x?x*p.dir>0?'前':'后':''
}
function clearInputs(){
 for(const p of fighters){
  p.inputs.length=0;p.keys={};p.jump=false;p.run=false;p.lastTap='';p.repeatKey=''
  p.parry=0;p.queuedRise=false
  jumpMotion.clear(p);duelRules.clear(p)
 }
}
function input(k,on,i=0){
 const p=fighters[i]
 if(!p||paused||ended||isCPU(i)&&mode!=='practice')return
 if(!on){if(k==='w')jumpMotion.release(p);p.keys[k]=false;if(k===p.repeatKey)p.repeatKey='';return}
 if(phase==='intro'){skipIntro();return}
 if(phase!=='fight'||p.keys[k])return
 p.keys[k]=true
 if(k==='l'&&!p.parryCD&&!p.stun&&!p.atk&&!p.roll&&!p.y&&(!advanced()||!p.guardLag&&!p.recover)){p.parry=.125;p.parryCD=.65}
 jumpMotion.press(p,k)
 if(k==='a'||k==='d'){
  const axis=k==='a'?-1:1
  if(p.lastTap===k&&clock-p.tapAt<.24&&!p.atk&&!p.stun&&!p.roll&&!p.y&&!p.recover&&(!advanced()||!p.guardLag)){
   if(axis===p.dir)p.run=true
   else {p.retreat=axis;p.v=295}
   p.dust=clock;p.lastTap=''
  }else {p.lastTap=k;p.tapAt=clock}
 }
 if(advanced()&&duelRules.button(p,k))return
 if(!'jknmiouhb'.includes(k))return
 const dir=k==='i'?specialDirection(p):isNormal(k)?directionOf(p):''
 p.history.push(dir+k.toUpperCase());p.history=p.history.slice(-7)
 if(frameRules.reply(p,k,dir))return
 if(p.down&&k==='h'){p.queuedRise=true;return}
 if(isNormal(k)){p.repeatKey=k;p.repeatAt=clock+.43}
 if(p.inputs.length<3)p.inputs.push({k,dir,until:clock+.25+p.inputs.length*.165})
}
function enqueue(p){
 const big=p.type==='o'
 const s={p,big,length:big?.8:.22,t:0,right:p.x>fighters[1-p.i].x}
 if(!prefs.lite){cuts.push(s);if(cuts.length===1)cue(s)}
 else resonance(p)
}
function attack(p,k,dir='',style='',reply=false){
 const q=fighters[1-p.i],normal=isNormal(k),light=isLight(k),heavy=isHeavy(k),special=isSpecial(k)
 if(p.stun||p.roll||p.guardLag||p.recover||p.block&&p.keys.l&&!style&&!reply||p.y&&'uhb'.includes(k)&&style!=='air')return false
 if(style==='air'&&(!p.leap||!p.y)||style==='command'&&p.leap)return false
 const minor=minorMove(p,k,dir),price=energyCost(p,k,dir)
 if(price>p.mp)return false
 const cancel=p.atk>0,pro=advanced()
 const follow=cancel&&pro&&!style&&duelRules.canLink(p,q,k,dir)
 if(cancel){
  if(!p.clean||p.second||p.chain<=0||!q.stun||p.afterHit<.048)return false
  const allowed=isLight(p.type)?light&&p.lights<3||heavy||special:
   isHeavy(p.type)?special||light&&q.bounce&&!q.juggled:
   p.type==='i'&&k==='o'
  if(style||(!allowed&&!follow)||q.juggled&&k!=='o')return false
 }
 if(k==='h'){
  if(p.rollCD||p.block)return false
  if(p.returnTime>0&&p.id===1){
   p.x=p.anchor;p.returnTime=0;p.wake=.14;tell(p,'时标回溯');p.rollCD=.55
   return true
  }
  p.roll=.41;p.rollCD=hasTech(p,12)?.5:.74;p.rdir=(+!!p.keys.d-!!p.keys.a)||p.dir;p.dust=clock
  if(p.id===1){p.ability=2.5;tell(p,'时间差')}
  note(540,.2,.04,'sawtooth',65)
 }else if(k==='b'){
  if(p.mp<50||p.boost)return false
  meter(p,-50);p.boost=7;tell(p,'爆气 +30%');note(140,.3,.11,'triangle',1200)
 }else{
  if(!normal&&!special&&k!=='u')return false
  if(normal&&light&&q.taken>=3&&q.stun)return false
  if(normal&&(p.y||p.v>0))dir='上'
  if(!normal&&!minor)dir=''
  if(dir==='上'){
   if(!p.y&&p.v<=0&&!p.leap)jumpMotion.launch(p,true)
   if(heavy&&!style&&p.y>70)jumpMotion.dive(p)
  }
  p.lights=light?(q.stun?q.taken+1:1):0
  p.block=false;p.warped=false;p.second=false;p.type=k;p.skill=minor||techniques[p.id][dir+k]
  p.cast=null
  if(pro){
   if(normal&&!dir)p.band=Math.abs((p.beforeStep??p.x)-(q.beforeStep??q.x))<=168?'near':'far'
   else delete p.band
   duelRules.started(p,q,style,follow,cancel)
   frameRules.start(p)
  }
  if(minor)p.cast=minor
  else if(special)startCast(p,q)
  readRhythm(p,k)
  p.total=p.atk=(p.frames?.time||p.cast?.time||p.skill?.time||duration[k])*(p.id===1&&normal&&p.ability?.8:1)
  if(p.id===1&&normal)p.ability=0
  meter(p,-price);p.caption=p.total+.32;p.clean=false;p.hit=false;p.serial++
  p.afterHit=0;p.linked=cancel;p.aim=p.dir
  if(cancel){
   const lock=p.total*contactAt(p)+.05
   q.hurtTime=q.stun=p.chain=Math.max(q.stun,lock)
  }
  if(special&&!minor)enqueue(p)
  if(p.lastKey===k&&clock-(p.lastAttack||0)<1.1)p.pattern++
  else p.pattern=1
  p.lastKey=k;p.lastAttack=clock
 }
 p.run=false;p.walk=false
 return true
}
function useInputs(p){
 const list=p.inputs
 while(list.length&&list[0].until<clock)list.shift()
 if(list.length){
  const next=list[0]
  if(energyCost(p,next.k,next.dir)>p.mp&&!p.atk){tell(p,'能量不足',.45);list.shift()}
  else if(attack(p,next.k,next.dir,next.style,next.reply))list.shift()
 }else if(prefs.repeat&&p.repeatKey&&p.keys[p.repeatKey]&&clock>=p.repeatAt&&!p.atk){
  if(attack(p,p.repeatKey,directionOf(p)))p.repeatAt=clock+.43
 }
}
const timers=['vortex','returnTime','chill','codeTime','caption','stun','boost','roll','rollCD','parry','parryCD','guardLag','guardWait','recover','wake','throwLock','noticeTime','ability','chain','land']
function prepare(p,dt){
 p.beforeStep=p.x
 for(const t of timers)p[t]=Math.max(0,p[t]-dt)
 if(!p.ability){p.element='';if(p.id===4||p.id===7)p.level=0}
 if(!p.guardWait)p.guard=Math.min(100,p.guard+dt*24)
 if(!p.chain){p.count=p.comboDamage=0;p.chainKeys=''}
 if(!p.stun){
  if(p.down){
   if(hasTech(p,13))p.hp=Math.min(100,p.hp+3)
   p.wake=.18;p.throwLock=.36;p.dust=clock
   if(p.queuedRise){p.roll=.32;p.rdir=(+!!p.keys.d-!!p.keys.a)||-p.dir;p.queuedRise=false}
  }
  p.taken=0;p.down=p.juggled=p.thrown=false
 }
 if(p.clean)p.afterHit+=dt
 if(advanced())duelRules.prepare(p,fighters[1-p.i])
 if(!p.atk&&!p.roll)p.dir=Math.sign(fighters[1-p.i].x-p.x)||p.dir
 if(p.guard<=0&&!p.stun)p.guard=65
}
function miss(p){
 if(advanced())p.missed=p.serial
 const predictable=isLight(p.type)&&(p.pattern>=3||p.routine)
 p.recover=predictable?.29:isLight(p.type)?.105:.09
 if(predictable)tell(p,'重复轻击挥空',.36)
 stat[p.i].misses++
}
// Landing runs before both input consumption and collision. An airborne normal
// can never start a new jump or hit a crouching target after the feet touch.
function landStrike(p){
 const airStrike=p.atk&&(isNormal(p.type)&&p.skill?.direction==='上'||p.style==='air')
 const linked=airStrike&&p.hit&&p.clean
 if(airStrike){
  p.atk=0
  if(!p.hit)miss(p)
  if(p.style)delete p.style
 }
 for(let i=p.inputs.length-1;i>=0;i--){
  const cmd=p.inputs[i]
  if(cmd.style==='air'||cmd.style==='blast'&&cmd.dir==='上'){p.inputs.splice(i,1);continue}
  if(cmd.dir!=='上')continue
  if(linked)cmd.dir=p.keys.s?'下':''
  else p.inputs.splice(i,1)
 }
}
function motion(p,dt){
 const q=fighters[1-p.i],k=p.keys
 const travel=p.push*(1-Math.exp(-15*dt));p.push-=travel;p.x+=travel
 const air=p.y>0
 jumpMotion.vertical(p,dt)
 if(p.flight){
  p.x+=p.flight*dt
  if(p.x<=90||p.x>=1350){
   p.push=-Math.sign(p.flight)*90;p.flight=0;p.wall=clock;p.wallX=p.x<720?90:1350
   p.v=Math.max(170,p.v);p.spin=-1.15;shake=11
  }
 }
 if(air&&!p.y){
  p.land=.22;p.retreat=p.flight=0
  landStrike(p)
  jumpMotion.land(p)
  if(p.bounce&&advanced()&&duelRules.canTech(p))duelRules.recover(p)
  else if(p.bounce){p.bounce=false;p.thrown=false;p.down=true;p.dust=clock;p.spin=0;p.hurtTime=p.stun=.36}
 }
 const ground=!p.stun&&!p.atk&&!p.y&&!p.roll&&!p.recover
 p.crouch=!!(k.s&&ground)
 let move=+!!k.d-!!k.a
 const pro=advanced()
 if(pro&&combatStyle===2&&!isCPU(p.i))p.canGuard=ground
 p.block=!!(ground&&(pro?duelRules.guard(p,q,move):k.l||k.s))
 if(pro&&p.escape&&duelRules.escape(p)){
  p.action='';delete p.specialInput
 }else if(isCPU(p.i)){
  if(p.action){attack(p,p.action,p.intent,p.specialInput);p.action='';delete p.specialInput}
 }else useInputs(p)
 p.walk=!!(move&&!p.stun&&!p.atk&&!p.block&&!p.roll&&!p.guardLag&&!p.recover)
 const running=p.run
 if(!p.walk||move!==p.dir||p.y)p.run=false
 jumpMotion.takeoff(p,ground,running)
 if(p.roll)p.x+=p.rdir*dt*710
 else if(p.retreat&&!p.stun)p.x+=p.retreat*dt*590
 else if(p.leap)jumpMotion.travel(p,move,dt)
 else if(p.walk)p.x+=move*dt*(p.run?750:355)*(p.trapped?.54:1)*(p.chill?.56:1)
 if(p.atk){
  const t=1-p.atk/p.total,m=p.skill,at=contactAt(p)
  if(m?.dash&&!p.hit){
   const travel=m.dash*Math.min(dt,Math.max(0,p.total*at-p.total+p.atk))/(p.total*at)
   p.x+=p.dir*(m.minor?Math.min(travel,Math.max(0,(q.x-p.x)*p.dir-124)):travel)
  }
  if(isNormal(p.type)&&!m?.direction&&(!p.hit||p.second)){
   const d=Math.abs((p.frames?q.beforeStep:q.x)-p.x),end=p.second?.61:at
   if(p.id===1&&p.type==='k'&&t>=(p.second?.50:.17)&&p.warped!==(p.second?2:1)){
    p.warped=p.second?2:1;p.x+=p.dir*Math.min(92,Math.max(0,d-155))
   }
   if(t>end*.32&&t<end&&d<m.range+100){
    const speed=p.linked?1300:isLight(p.type)?260:535
    p.x+=p.dir*Math.min(Math.max(0,d-154),speed*dt)
   }
  }
  if(!cuts.some(s=>s.p===p))p.atk=Math.max(0,p.atk-dt*(p.chill&&!p.linked?.83:1))
  if(p.frames&&p.atk<1e-8)p.atk=0
  if(!p.atk&&p.blocked===p.serial)p.lastBlockedStep=clock
  if(!p.atk&&!p.hit)miss(p)
 }
 p.x=cap(p.x,90,1350)
 p.brace=cap((p.brace||0)+(p.block?12:-9)*dt,0,1)
 p.gait=cap((p.gait||0)+(p.walk&&!p.y?9:-10)*dt,0,1)
}
function separate(){
 const [a,b]=fighters
 const collide=advanced()?contactModel.pushOverlap(a,b):
  Math.abs(a.x-b.x)<123&&Math.abs(a.y-b.y)<110
 if(!(a.thrown||b.thrown||a.roll||b.roll)&&collide){
  const mid=cap((a.x+b.x)/2,152,1288),z=a.x===b.x?(advanced()?Math.sign(b.beforeStep-a.beforeStep)||a.dir:a.dir):a.x<b.x?1:-1
  a.x=mid-z*62;b.x=mid+z*62
 }
 for(const p of fighters){
  const delta=p.walk&&!p.y?p.x-p.beforeStep:0
  p.lag=((p.lag||0)-delta)*Math.exp(-.00833*(p.atk||p.stun||p.roll?52:23))
  if(delta){p.stepDir=Math.sign(delta*p.dir);p.cycle=(p.cycle||0)+delta*p.dir/(32+styles[p.id][3]*.42)}
 }
}

// Read both hit candidates before resolving either one. No player-number priority.
function candidate(p){
 const q=fighters[1-p.i],k=p.type,m=p.skill
 if(!p.atk||p.hit&&!p.second||q.down||q.wake||q.roll>.08&&!(k==='u'&&advanced()))return
 const pro=advanced(),geometry=contactModel.model(p,q)
 if(!geometry.open)return
 const d=(q.x-p.x)*p.dir,grab=k==='u',special=isSpecial(k),sup=k==='o',heavy=isHeavy(k),light=isLight(k)
 if(grab){
  const air=p.style==='air'
  if(q.stun||q.throwLock||q.guardLag&&pro||!pro&&q.roll)return
  if(air?(!q.leap||!p.leap||Math.abs(q.y-p.y)>84):q.y||q.v>0)return
 }
 if(q.juggled&&q.stun&&!sup||q.stun&&light&&q.taken>=3)return
 if(d<0&&!geometry.cross||geometry.valid===false||!overlap(geometry.hit,geometry.body))return
 if(pro&&!grab&&q.atk&&q.style==='reversal'&&1-q.atk/q.total<=contactAt(q))return
 const low=m?.direction==='下'&&m.foot,high=m?.direction==='上'
 const side=Math.sign(q.x-p.x)||p.dir
 // Decide manual guard after both players have moved, including a cross-up
 // on the first active tick. Reaching zero recovery THIS tick is still unsafe.
 const canGuard=pro&&combatStyle===2&&!isCPU(q.i)
  ? q.canGuard&&!q.atk&&!q.roll&&!q.y&&!q.leap&&(+!!q.keys.d-!!q.keys.a)===side : q.block
 const guard=!!(canGuard&&!grab&&(!low||q.crouch)&&(!high||!q.crouch))
 const perfect=guard&&q.parry>0&&!sup
 return {geometry,p,q,k,m,d,grab,special,sup,heavy,light,normal:heavy||light,guard,perfect,low,high,
  punish:pro&&!guard?frameRules.exposure(q):'',
  counter:pro&&!!q.atk&&!q.hit&&1-q.atk/q.total<contactAt(q),
  anti:pro&&m?.direction==='下'&&(k==='k'||m.minor)&&!!q.leap,cross:geometry.cross,
  armor:!grab&&(armored(q)||pro&&!!q.atk&&q.coat===q.serial),dir:side,boost:p.boost>0,combo:p.count,second:p.second,
  blink:p.id===1&&k==='k'&&!m.direction}
}
function spark(e,msg,level){
 const {p,q,dir,m}=e
 fx.push(impactMark(e,msg,level))
 freeze=Math.max(freeze,[.03,.045,.074,.105][level])
 q.impactWeight=[.022,.049,.096,.136][level]
 if(!q.hp){
  q.finisher=true;focus=q.x;zoom=Math.max(.15,zoom);freeze=Math.max(freeze,.16)
  if(prefs.flash)flash=.09
 }
 shake=Math.max(shake,[3,5,10,16][level]);impactSound(level)
 strikeAccent(!q.hp?'finish':e.perfect?'parry':e.guard?'block':e.grab?'grab':'strike',p)
}
function resolveHit(e,trade){
 const {p,q,k,m,grab,special,sup,heavy,light,guard,perfect,dir,combo,second,blink}=e
 const s=stat[p.i],def=stat[q.i]
 p.hit=true
 q.impactAt=clock;q.deflected=guard
 if(guard){
  p.clean=false;p.second=false
  def.blocks++;q.guardWait=1.15;q.lastGuard=clock
  if(perfect){
   if(advanced()&&q.id===9)q.riposte=clock+1.5
   q.parry=0;def.parries++;meter(q,q.id===9?30:14);q.guard=Math.min(100,q.guard+23)
   if(hasTech(q,0))q.hp=Math.min(100,q.hp+5)
   if(q.id===9){const prev=p.hp;hurt(p,4,true);def.damage+=prev-p.hp}
   p.atk=0;p.stun=p.hurtTime=.34;p.push=-dir*30;p.inputs=[];tell(q,'精准格挡')
   spark(e,'反制',0);return
  }
  q.guard=Math.max(0,q.guard-(sup?(p.id===9?84:46):special?30:heavy?23:13))
  q.guardLag=light?.064:.12
  if(advanced())frameRules.block(p,q)
  q.push=dir*(light?27:special?59:31)
  p.push=-dir*(light?19:special?30:12);meter(q,hasTech(q,14)?15:6);if(!special)meter(p,4)
  if(m?.minor){q.push=dir*10;p.push=-dir*6}
  if(q.guard<=0){
   q.stun=q.hurtTime=.68;q.block=false;q.guardLag=0;q.guardWait=1.6;tell(q,'防御崩溃')
   spark(e,'破防',2)
  }else{
   const prev=q.hp;hurt(q,sup?4:special?2:heavy?1:0,!sup);s.damage+=prev-q.hp
   spark(e,'格挡',0)
  }
  return
 }
 if(!second)milestoneTest(p,q,e)
 if(advanced()&&heavy&&p.id===4&&p.level)p.chargedLink=true
 const bonus=second?0:extraDamage(p,q,e)+onStrike(p,q,e)
 let damage=Math.max(1,Math.round(((m?.damage??arts[p.id][+sup].damage)+bonus)*(e.boost?1.3:1)*Math.max(.48,1-combo*.13)))
 if(blink&&!trade){
  if(second){damage=p.remainder;p.second=false}
  else {p.remainder=Math.ceil(damage/2);damage-=p.remainder;p.second=true}
 }else p.second=false
 if(q.barrier&&!grab){
  const absorb=Math.min(damage,q.barrier);damage-=absorb;q.barrier-=absorb
  tell(q,'吸收 '+absorb,.6)
 }
 const old=q.hp;hurt(q,damage);damage=old-q.hp
 s.hits++;s.damage+=damage
 if(grab)s.throws++
 if(special&&!q.hp)s.finishes++
 if(e.low)def.low++
 meter(q,second?0:modifier(4)?24:9)
 if(!special&&!second)meter(p,hasTech(p,7)?21:14)
 const absorbed=e.armor&&q.hp>0
 if(advanced()){duelRules.result(e,absorbed,trade);frameRules.impact(e,absorbed,trade)}
 if(!absorbed){
  const pursuit=q.bounce&&q.y>0&&!special
  q.atk=q.roll=q.recover=q.guardLag=q.parry=0;q.clean=false;q.second=false
  jumpMotion.interrupt(q)
  q.thrown=grab;q.stun=grab?.65:special?.92:heavy?.65:.28
  q.taken=light?q.taken+1:0
  q.walk=q.block=false;q.inputs.length=0;q.juggled=!!pursuit
  q.spin=0;q.bounce=q.down=false;q.flight=q.retreat=0
  q.v=0
  if(grab){
   q.v=m.velocity;q.bounce=true;q.stun=Math.max(.65,m.velocity/800+.11)
   const x=p.x;p.x=q.x;q.x=x;p.dir=-dir;q.dir=dir;q.spin=1
  }else if((heavy||special)&&!p.second){
   q.v=m?.minor?m.lift:Math.max(m?.lift||0,special?475:398);q.spin=special?1.12:.7;q.bounce=true
   if(special&&!m?.minor)q.flight=dir*Math.max(800,Math.abs((dir>0?1350:90)-q.x)/.41)
   slow=Math.max(slow,sup?.29:special?.17:.08);zoom=Math.max(zoom,sup?.145:.06);focus=(q.x+p.x)/2
  }else if(pursuit){q.v=180;q.bounce=true;q.spin=.84;q.stun=.53}
  else if(p.second){q.stun=.28;q.v=45}
  else if(light&&q.taken>=3){
   // Capped by victim state, independent of whether the attacker cancelled or completed a move.
   q.stun=.185
   // Stretch only the remaining animation. Changing the hit pose would replay its wind-up.
   if(p.atk>0&&p.atk<.385){p.total*=.385/p.atk;p.atk=.385}
   p.push=-dir*48
  }
  if(sup){flash=.145;shake=26}
  if(p.style==='blast'||p.style==='reversal')q.flight=dir*350
  if(e.dizzy)q.stun=Math.max(q.stun,.68)
  q.hurtTime=q.stun
  q.push=dir*(grab?-m.velocity*.38:heavy&&!p.second?80:special?125:q.taken>=3?70:m?.push??26)
  if(!trade){
   q.count=q.chain=0;q.chainKeys=''
   p.clean=true;p.afterHit=0;p.count=combo+1;p.chain=q.stun
   if(!second)p.chainKeys=(combo?p.chainKeys:'')+k
   p.comboDamage=(combo?p.comboDamage||0:0)+damage
   s.peak=Math.max(s.peak,p.comboDamage);s.max=Math.max(s.max,p.count)
  }
 }
 if(mode==='practice'&&!p.i&&lesson&&!lessonDone){
  if((lesson===1&&k==='j'&&clock-p.lastGuard<1.2)||(lesson===2&&grab)||(lesson===3&&p.chainKeys.endsWith('jki'))){
   lessonDone=true;tell(p,'练习达成',1.5);completeDrill()
  }
 }
 spark(e,(absorbed?'霸体 ':grab?'背投 ':'')+'−'+damage,special?3:heavy||grab?2:1)
}
function contacts(){
 let a=candidate(fighters[0]),b=candidate(fighters[1])
 const grab=a?.grab?a:b?.grab?b:null
 if(a?.grab&&b?.grab&&a.p.style&&b.p.style){
  for(const p of fighters){p.atk=0;p.hit=true;p.push=-p.dir*105;p.recover=.21;duelRules.hint(p,'投技相抵')}
  return
 }
 if(grab&&!grab.p.style&&!(grab.q.atk&&grab.q.style)&&((
    grab.q.type==='u'&&grab.q.atk>0&&!grab.q.hit&&
    Math.abs(grab.q.total*(1-grab.q.skill.at)-grab.q.atk)<.085)||
    advanced()&&clock<=grab.q.breakUntil&&!grab.q.roll)){
  for(const p of fighters){p.atk=0;p.hit=true;p.push=-p.dir*105;p.recover=.21;tell(p,'拆投')}
  spark(grab,'拆投',1);return
 }
 if(a?.grab&&b?.grab&&a.p.style!==b.p.style){if(b.p.style)a=null;else b=null}
 if(a&&b&&a.grab!==b.grab){if(a.grab)a=null;else b=null}
 const trade=!!(a&&b)
 if(a)resolveHit(a,trade)
 if(b)resolveHit(b,trade)
 if(trade)for(const p of fighters){p.count=p.chain=0;p.chainKeys='';p.clean=p.second=false;tell(p,'相打',.55)}
}
function practiceRecovery(){
 const p=fighters[0],q=fighters[1]
 if(lessonDone)return
 for(const f of fighters){
  f.hp=Math.max(1,f.hp);f.mp=150
  if(!f.stun&&!f.atk&&clock-(f.impactAt??-10)>1.25){f.hp=100;f.guard=100}
 }
 if(lesson&&(!p.stun&&!q.stun&&!p.atk&&!q.atk&&!p.y&&!q.y)&&Math.abs(p.x-q.x)>(lesson===1?165:205)){
  p.x=656;q.x=784;p.push=q.push=0;p.dir=1;q.dir=-1
 }
}
function tick(dt){
 if(paused||ended)return
 if(cuts.length){
  const s=cuts[0]
  if((s.t+=dt)>=s.length-1e-8){
   cuts.shift();resonance(s.p);focus=s.p.x;zoom=s.big?.16:.098;shake=s.big?21:10
   if(cuts.length)cue(cuts[0])
  }
  return
 }
 flash=Math.max(0,flash-dt);zoom*=Math.exp(-5*dt)
 if(freeze>0){freeze=Math.max(0,freeze-dt);return}
 if(slow>0){slow-=dt;dt*=.43}
 if(phase!=='fight'){
  if((delay-=dt)>0)return
  if(phase==='intro'){skipIntro();return}
  if(teamMode()){squads.next();return}
  if(Math.max(...wins)>=2||round===3||['survival','trial','daily','lab','mirror'].includes(mode)){ended=true;finishMatch();return}
  round++;setupRound();roundReady();return
 }
 if(mode==='practice'&&lessonDone)return
 if(modifier(1)&&clock%10>=8)dt*=.56
 clock+=dt;elapsed+=dt
 if(mode!=='practice')time=Math.max(0,time-dt)
 fighters.forEach(p=>prepare(p,dt))
 if(isCPU(1)){
  think(fighters[1],fighters[0])
  if(advanced()){
   duelRules.cpu(fighters[1],fighters[0])
   frameRules.respond(fighters[1],fighters[0])
  }
 }
 fieldStep(dt)
 for(const p of fighters)motion(p,dt)
 separate()
 if(cuts.length)return
 contacts()
 const [a,b]=fighters
 if(mode==='practice'){practiceRecovery();return}
 if(!a.hp||!b.hp||!time){
  const delta=a.hp/a.maxHP-b.hp/b.maxHP
  winner=Math.abs(delta)<1e-6?-1:delta>0?0:1
  if(winner>=0)wins[winner]++
  phase='result';delay=1.9;clearInputs();note(520,.64,.13,'triangle',130)
 }
}
