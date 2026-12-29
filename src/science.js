// Combat data in simulation seconds, before cinematics. Each row is a different kit.
// [duration, contact fraction, damage, reach, hit window, description]
const arts=[
 [[.82,.43,13,570,.135,'在落点布置引力场，困住对手 4 秒。'],[1.14,.44,24,1150,.15,'坍缩已有引力场，额外造成 6 点伤害。']],
 [[.56,.32,11,465,.105,'闪近并留下 3 秒时标，按翻滚回到时标。'],[.90,.31,20,1260,.13,'命中后令对手移动和出招减速 3 秒。']],
 [[.92,.46,14,860,.12,'星体追落，远距离命中还会产生一次余震。'],[1.26,.45,22,1440,.16,'落地后追加两次带预警的陨石冲击。']],
 [[.75,.40,16,395,.17,'近身汲取 5 点生命，并积累一次适应。'],[1.05,.41,25,950,.17,'生命低于一半时获得 10 点恢复和适应护甲。']],
 [[.71,.36,12,675,.15,'布置延迟放电的线圈，电荷提高电击伤害。'],[1.02,.38,21,1360,.13,'释放全部电荷，每层追加 3 点伤害。']],
 [[.78,.39,10,760,.18,'施加 5 秒镭光，持续消耗生命。'],[1.17,.40,20,1280,.15,'引爆镭光，每秒剩余时间转为 2 点伤害。']],
 [[.94,.42,15,620,.16,'牵引对手并制造持续吸附的黑洞。'],[1.27,.42,24,1440,.18,'扩大牵引，命中后对手损失 25 能量。']],
 [[.60,.35,10,535,.13,'命中后复写一次攻击，完成指令可强化复写。'],[.96,.34,20,1210,.14,'消耗最近完成的指令，附加双重回声。']],
 [[.85,.40,15,495,.16,'拳标记引燃，脚标记使对手减速。'],[1.18,.39,24,1060,.16,'消耗元素标记，同时触发燃烧与迟滞。']],
 [[.77,.37,13,555,.14,'击中后获得一层可抵消 6 点伤害的护盾。'],[1.09,.37,22,1180,.14,'释放感应能量，破坏防御并建立强化护盾。']]
].map(row=>row.map(([time,at,damage,range,window,desc])=>({time,at,damage,range,window,desc})))
const experiments=[
 ['弹性碰撞','精准格挡后恢复 5 点生命。','守'],
 ['超导线圈','每场开局额外获得 45 能量。','能'],
 ['生物修复','每战胜利后再回复 16 点生命。','愈'],
 ['绝对零度','必杀命中令对手减速 3 秒。','控'],
 ['光子晶体','普通重击额外造成 3 点伤害。','攻'],
 ['磁场屏障','每场开局获得 14 点护盾。','守'],
 ['链式反应','第 3 段及后续连段基础伤害增加 4 点。','攻'],
 ['反应堆','普通攻击命中额外回复 7 能量。','能'],
 ['引力透镜','普通重击命中生成引力场。','控'],
 ['同位素','投技命中附加 4 秒持续伤害。','攻'],
 ['共振腔','超杀命中额外造成 8 点伤害。','攻'],
 ['临界质量','生命不高于 35 时基础伤害增加 5 点。','险'],
 ['相位迁移','翻滚冷却缩短至 0.5 秒。','闪'],
 ['形状记忆','倒地后起身回复 3 点生命。','愈'],
 ['热力循环','每次普通格挡额外增加 9 点能量。','能']
]
const hasTech=(p,id)=>!p.i&&mode==='lab'&&!!activeRun?.tech?.includes(id)
const contactAt=p=>p.second?.61:p.frames?.at??p.cast?.at??p.skill?.at??.4
const strikeRange=p=>p.cast?.range??p.skill?.range??0
const activeSpan=p=>p.frames?.window??p.cast?.window??(p.type==='u'?.11:isLight(p.type)?.135:.155)
function startCast(p,q){
 const big=p.type==='o'
 p.cast=arts[p.id][+big]
 if(p.id===1&&!big){
  p.anchor=p.x;p.returnTime=3
  p.x+=p.dir*Math.min(232,Math.max(0,Math.abs(p.x-q.x)-142))
 }
 if(p.id===7)p.hasCode=p.codeTime>0
 if(p.id===8)p.reagent=p.element
}
function shield(p,n){p.barrier=Math.max(n,p.barrier);tell(p,'护盾 +'+n)}
function gravityAt(p,x,len){p.zone=len;p.zx=x;tell(p,'引力场')}
function echo(p,q,label,amount,delay,radius,again=0){
 p.echo={target:q.i,x:q.x,t:delay,track:Math.max(.05,delay-.54),radius,label,amount,again}
}
function scientistBonus(p,q,e){
 if(!e.special||e.m?.minor)return 0
 let bonus=0
 const big=e.sup
 switch(p.id){
 case 0:
  if(big){if(q.trapped)bonus+=6;p.zone=0}
  else gravityAt(p,q.x,4)
  break
 case 1:if(big)q.chill=3;break
 case 2:if(big||e.d>205)echo(p,q,'陨石',big?6:4,1.57,133,big?1:0);break
 case 3:
  if(!big||p.hp<=p.maxHP/2){
   p.hp=Math.min(p.maxHP,p.hp+(big?10:5));p.level=big?3:Math.min(3,p.level+1);tell(p,'进化恢复')
  }break
 case 4:
  if(big)bonus+=p.level*3
  else echo(p,q,'放电',4+p.level*2,1.46,165)
  p.level=0;break
 case 5:
  if(big){bonus+=Math.ceil(q.poison)*2;q.poison=0}
  else {q.poison=5.05;q.dot=1}
  break
 case 6:
  if(big)meter(q,-25)
  else {p.vortex=3.45;p.vx=q.x}
  break
 case 7:
  echo(p,q,'复写',p.hasCode?7:4,1.44,122,big&&p.hasCode?1:0)
  p.codeTime=0;break
 case 8:
  if(p.reagent){
   if(big||p.reagent==='F'){q.poison=3.05;q.dot=1}
   if(big||p.reagent==='L')q.chill=3.6
   p.element=''
  }break
 case 9:shield(p,big?12:6);break
 }
 if(hasTech(p,3))q.chill=Math.max(q.chill,3)
 return bonus
}
function extraDamage(p,q,e){
 let bonus=scientistBonus(p,q,e)
 if(e.heavy&&hasTech(p,8))gravityAt(p,q.x,3)
 if(e.grab&&hasTech(p,9)){q.poison=4.05;q.dot=1}
 if(e.heavy&&hasTech(p,4))bonus+=3
 if(e.combo>=2&&hasTech(p,6))bonus+=4
 if(e.sup&&hasTech(p,10))bonus+=8
 if(p.hp<=35&&hasTech(p,11))bonus+=5
 return bonus
}
function physicsStep(p,q,dt){
 if(p.vortex>0&&!q.roll&&!q.thrown&&!q.wake){
  const dx=p.vx-q.x
  if(Math.abs(dx)<760)q.x+=cap(dx*2.25,-340,340)*dt
 }
 const r=p.echo
 if(!r)return
 r.t-=dt;r.track-=dt
 if(r.track>=0)r.x=q.x
 if(r.t>0)return
 if(Math.abs(q.x-r.x)<r.radius&&q.y<64&&!q.roll&&!q.wake&&!q.down){
  const old=q.hp
  hurt(q,q.block?1:r.amount,q.block)
  stat[p.i].damage+=old-q.hp
  tell(q,r.label+' −'+(old-q.hp))
  shake=Math.max(shake,7);impactSound(1)
 }else tell(q,'避开'+r.label,.48)
 if(r.again)echo(p,q,r.label,r.amount,1.12,r.radius,r.again-1)
 else p.echo=null
}
// Hit and hurt rectangles are shared by the resolver and the practice overlay.
function boxes(p,q){
 const at=contactAt(p),t=p.atk?1-p.atk/p.total:0
 const grab=p.type==='u',follow=p.linked&&q.bounce
 const arc=p.skill?.minor?p.skill.dy:p.skill&&!grab?trajectory(p.skill,Math.min(1.35,t/at)):0
 const reach=strikeRange(p)+(follow?50:0)
 const low=p.skill?.direction==='下'&&p.skill.foot
 const mid=low?572:grab?483:472
 const v=grab?3:follow?270:p.skill?.minor?(p.skill.direction==='下'?244:117):p.cast?202:141
 const h=grab?2:low?47:95
 const extent=reach-47
 return {at,t,open:!!p.atk&&t>=at&&t<=at+activeSpan(p)&&(!p.hit||p.second),
  hit:{x:p.x+(p.dir>0?0:-extent),y:mid-p.y+arc-v+h,w:extent,h:(v-h)*2},
  body:{x:q.x-47,y:mid-q.y-h,w:94,h:h*2}}
}
function overlap(a,b){
 return a.x+a.w>=b.x&&b.x+b.w>=a.x&&a.y+a.h>=b.y&&b.y+b.h>=a.y
}
function readRhythm(p,k){
 const dt=clock-(p.previousStart??-4)
 const recent=dt<1.4?p.series||'':''
 p.series=(recent+k).slice(-9)
 p.previousStart=clock
 const s=p.series
 p.routine=s.length>=4&&(/([jnkmio]{2,3})\1$/.test(s)||/[jn]{4}$/.test(s))
}
function milestoneTest(p,q,e){
 if(p.i||mode==='practice'||mode==='local')return
 const passed=[q.trapped&&e.sup,p.returnTime>0&&e.light,e.normal&&e.d>205,p.level===3&&e.heavy,
  p.level>=2&&e.heavy,q.poison>0&&e.sup,e.special&&e.d<300,p.level===2&&e.normal&&p.element!==(e.k==='n'||e.k==='m'?'L':'F'),
  p.element!==''&&!!p.element&&e.heavy&&p.element!==(e.k==='m'?'L':'F'),p.barrier>0&&e.normal]
 if(passed[p.id])stat[0].discovery=true
}
