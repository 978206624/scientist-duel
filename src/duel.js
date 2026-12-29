// Advanced rules are local to free fights, versus, free practice and team play.
// A challenge, lesson, or the feed always uses the original balance table.
let combatStyle=1
const teamMode=()=>mode==='squad'||mode==='squad2'
const twoPlayers=()=>mode==='local'||mode==='squad2'
function advanced(){
 return view!=='feed'&&combatStyle>0&&(mode==='vs'||mode==='local'||teamMode()||
  mode==='practice'&&!lesson&&!(typeof drill!=='undefined'&&drill))
}
const duelRules=(()=>{
 const names=['经典','进阶 · 辅助防御','进阶 · 方向防御']
 // Unique confirmed heavy links. No extra damage entries or meter multipliers.
 // The two strings are the direction and button of each move.
 const routes=[
  ['下k','前k','重力回落','升拳命中后，前重拳将对手压入引力场'],
  ['前k','后k','时标穿身','追击时穿过对手，交换站位'],
  ['后m','前m','星轨追射','后轻脚射出弧线飞弹，远处也能牵制'],
  ['下m','前k','突变冲撞','向下投技不能拆，跳起后可以空投'],
  ['前m','下k','雷霆放电','蓄电时可从重招改接升拳'],
  ['后k','下m','镭光扩散','镭区内可从重招改接低扫'],
  ['前k','下k','奇点牵引','向下投技拉近，追击能把对手拉回'],
  ['下k','后m','逆序指令','复写就绪时可用拳脚交替追击'],
  ['前m','后k','重铅反应','后重拳蓄势时可消耗元素抵一次打断'],
  ['后m','下k','电磁反制','精准格挡后可用重招改接升拳']
 ]
 const command=id=>[3,6,8].includes(id)
 const airThrow=id=>[1,3,7,9].includes(id)
 const axis=p=>+!!p.keys.d-!!p.keys.a
 const ground=p=>!p.y&&!p.leap&&p.v<=0
 function hint(p,text){
  p.readout=text;p.readoutUntil=clock+.65
 }
 function clear(p){
  delete p.escape;delete p.techAt;delete p.breakUntil
 }
 function record(p,text){
  if(mode==='practice')p.history=[...p.history.slice(-6),'@'+text]
 }
 function blast(p){
  if(p.atk||p.stun||p.roll||p.guardLag||p.recover||p.inputs.length>=3)return
  const air=p.y||p.leap||p.jump
  p.inputs.push({k:'k',dir:air?'上':'前',style:'blast',until:clock+.18})
  record(p,air?'空中击飞':'击飞')
 }
 function button(p,k){
  const q=fighters[1-p.i]
  if(k==='h'&&p.bounce&&p.y>0&&p.v<0&&!p.thrown&&!p.hardFall){
   p.techAt=clock;record(p,'受身');return true
  }
  if((k==='h'||k==='k')&&p.guardLag&&p.mp>=50&&!p.stun&&ground(p)){
   p.escape=k;record(p,k==='h'?'防闪':'防反');return true
  }
  if(k==='u'&&q.atk&&q.type==='u'&&!p.stun&&!p.atk&&!p.roll&&!p.recover&&!p.guardLag&&ground(p))
   p.breakUntil=clock+.085
  if(k==='k'&&p.keys.l&&!p.guardLag&&!p.atk&&!p.stun&&!p.roll&&!p.recover){
   blast(p)
   return true
  }
  if(k==='u'){
   const style=p.leap&&p.y>0&&airThrow(p.id)?'air':p.keys.s&&command(p.id)?'command':''
   if(style){
    record(p,style==='air'?'空中投':'指令投')
    if(p.inputs.length<3)p.inputs.push({k,dir:'',style,until:clock+.16})
    return true
   }
  }
  return false
 }
 function escape(p){
  const k=p.escape
  delete p.escape
  // The button edge was sampled in blockstun, possibly on its last tick.
  if(p.mp<50||p.stun||p.roll||p.atk||!ground(p)||p.recover)return false
  p.guardLag=0;p.block=p.crouch=false;p.parry=0;p.inputs.length=0
  if(k==='h'){
   p.roll=.41;p.rollCD=.74;p.rdir=axis(p)||-p.dir;p.dust=clock
  }else if(!attack(p,'k','前','reversal'))return false
  meter(p,-50)
  hint(p,k==='h'?'防闪  −50':'防反  −50')
  return true
 }
 function canTech(p){
  return p.techAt!==undefined&&clock-p.techAt<=.12&&!p.thrown&&!p.hardFall
 }
 function recover(p){
  p.bounce=p.thrown=p.down=false;p.stun=p.hurtTime=p.spin=0
  p.roll=.32;p.rdir=axis(p)||-p.dir;p.dust=clock;p.queuedRise=false
  p.taken=0;p.juggled=false
  delete p.techAt;hint(p,'受身')
 }
 function guard(p,q,move){
  if(combatStyle!==2)return p.keys.s||p.keys.l
  if(isCPU(p.i))return (p.keys.s||p.keys.l)&&(!p.turnDelay||clock>=p.turnDelay)
  // The actual side of the opponent determines back, even before the next turn.
  return move===(Math.sign(p.x-q.x)||-p.dir)&&(p.keys.s||p.keys.l||q.atk)
 }
 function canLink(p,q,k,dir){
  if(!isHeavy(p.type)||!isHeavy(k)||p.followed||p.style||p.second||q.juggled||p.count>=4||!ground(p))return false
  const from=(p.skill.direction||'')+p.type,to=dir+k,[a,b]=routes[p.id]
  if(!dir||from===to||dir==='上')return false
  if(from===a&&to===b)return true
  if(p.counterLink||q.x<=96||q.x>=1344)return to===b
  if(p.id===4&&p.chargedLink)return to==='下k'
  if(p.id===5&&p.cloudUntil>clock&&Math.abs(q.x-p.cloudX)<150)return to==='下m'
  if(p.id===7&&p.codeTime)return k!==p.type
  return p.id===9&&p.riposte>clock&&to==='下k'
 }
 function started(p,q,style,follow,linked){
  if(style)p.style=style
  else delete p.style
  if(!linked){
   delete p.followed;delete p.counterLink;delete p.chargedLink
  }
  if(p.type==='u'&&style){
   hint(p,style==='air'?'空中投':'指令投')
   if(style==='command'&&p.id===6&&ground(q)&&!q.stun&&!q.wake&&!q.guardLag){
    const gap=(q.x-p.x)*p.dir
    if(gap>128&&gap<=strikeRange(p)+26)q.x-=p.dir*Math.min(26,gap-128)
   }
  }
  if(style==='blast')hint(p,p.y?'空中击飞':'击飞')
  if(!p.skill)return
  if(p.id===8&&p.element&&p.type==='k'&&p.skill.direction==='后'){
   p.coat=p.serial+1;p.element='';hint(p,'元素护甲')
  }
  if(follow){
   p.followed=true;hint(p,routes[p.id][2])
   if(p.id===1&&q.x+p.dir*128>=90&&q.x+p.dir*128<=1350){
    p.x=q.x+p.dir*128;p.dir*=-1;p.aim=p.dir
   }
   if(p.id===6)q.x=p.x+p.dir*Math.min(145,Math.abs(q.x-p.x))
  }
 }
 function result(e,absorbed,trade){
  const {p,q,grab,counter,anti,heavy,combo}=e
  if(q.coat===q.serial&&q.atk&&absorbed)delete q.coat
  if(absorbed||trade||!q.hp)return
  delete q.escape;delete q.techAt;delete q.breakUntil
  if(p.style==='blast'||p.style==='reversal'){
   q.hardFall=p.style==='blast'
  }else if(grab&&p.style==='command')q.hardFall=true
  if(p.id===5&&heavy&&q.poison){p.cloudX=q.x;p.cloudUntil=clock+q.poison}
  if(anti||counter){
   p.counterLink=true
   hint(p,anti?'对空':'破招')
  }else if(e.cross)hint(p,'逆向')
  if(counter&&!combo&&!grab&&!q.dizzyLock){
   q.daze=(clock<q.dazeUntil?q.daze:0)+1;q.dazeUntil=clock+6
   if(q.daze>=3){
    q.daze=0;q.dizzyLock=true
    e.dizzy=true
    hint(q,'眩晕')
   }
  }
 }
 function prepare(p,q){
  if(!p.stun&&!p.down&&!p.bounce){
   delete p.dizzyLock;delete p.hardFall
  }
  if(p.daze&&clock>=p.dazeUntil)p.daze=0
  if(!p.atk&&p.style)delete p.style
  if(combatStyle===2&&isCPU(p.i)&&p.dir*(q.x-p.x)<0&&!p.atk&&!p.roll)p.turnDelay=clock+.09
 }
 // Use only visible attacks, guard pressure and relative distance. Do not
 // inspect a player's buffer, or consume extra random numbers from the old AI.
 function cpu(p,q){
  if(mode==='practice'&&dummy!==3)return
  const d=Math.abs(q.x-p.x)
  if(difficulty===difficulties[0])return
  const [first,second]=routes[p.id]
  if(p.atk&&p.clean&&!p.followed&&!p.action&&p.afterHit>.052&&p.afterHit<.066&&
     p.skill&&first===p.skill.direction+p.type&&p.count<3){
   p.intent=second[0];p.action=second[1]
  }
  if(p.guardLag&&p.mp>=50&&p.guard<=48&&!p.escape&&!p.atk){
   p.escape=d>210||p.x<165||p.x>1275?'h':'k'
  }else if(p.y&&p.bounce&&!p.thrown&&p.v<0&&p.y<31&&p.hp<60)p.techAt=clock
  else if(!p.atk&&!p.stun&&!p.roll&&!p.recover&&!p.guardLag&&!p.action){
   if(p.leap&&q.leap&&airThrow(p.id)&&d<135&&Math.abs(p.y-q.y)<65){
    p.action='u';p.specialInput='air'
   }else if(!p.y&&q.leap&&q.y>65&&q.v>0&&d<210&&!p.keys.l){
    p.intent='下';p.action='k'
   }else if(!p.y&&q.roll>.24&&d<156&&command(p.id)){
    p.action='u';p.specialInput='command'
   }
  }
 }
 return {names,routes,command,airThrow,hint,clear,button,blast,escape,canTech,recover,guard,canLink,started,result,prepare,cpu}
})()
