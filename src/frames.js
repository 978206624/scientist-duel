// V2.7 applies only to grounded normals in advanced fights. All values use
// simulation ticks (120 Hz), independent of rendering, hit-stop and playback.
// J N K M: first active tick (one-based), active ticks, recovery, first block +/-.
// Recovery starts AFTER the last active tick. A reaction on the first free
// tick can connect on its startup tick, even if it was buffered during stop.
const frameRules=(()=>{
 const rows=[
  [[11,5,14, 1],[14,6,16,-3],[23,8,25,-11],[26,9,27,-13]], // Newton
  [[ 8,4,13, 0],[10,5,15,-4],[15,6,22, -9],[20,7,24, -9]], // Einstein
  [[11,5,15,-2],[14,7,18,-8],[21,8,25,-12],[25,9,28,-13]], // Galileo
  [[13,6,16, 1],[16,6,19,-6],[27,9,29,-14],[29,9,30,-14]], // Darwin
  [[10,4,15,-2],[13,6,17,-6],[22,7,25,-12],[24,8,26,-12]], // Tesla
  [[ 9,5,13, 2],[12,5,15,-3],[18,6,22, -9],[22,7,24,-10]], // Curie
  [[13,6,16,-4],[16,6,18,-8],[25,8,28,-14],[27,9,29,-13]], // Hawking
  [[ 7,4,13,-2],[10,5,16,-5],[15,6,23,-10],[19,7,24,-11]], // Turing
  [[14,6,17,-1],[17,7,20,-9],[28,9,30,-15],[30,10,31,-15]],// Mendeleev
  [[11,5,14, 0],[13,6,16,-4],[22,8,24,-10],[25,8,26,-12]] // Faraday
 ]
 // Extended reach and a committed forward dash cost time. A late contact
 // naturally improves advantage, since the remaining recovery is shorter.
 const variants={
  far:[[2,1,2,-3],[2,1,2,-2],[2,1,2,-2],[2,1,2,-2]],
  前:[[2,0,3,-5],[2,1,3,-4],[3,1,4,-5],[4,1,4,-5]],
  后:[[3,0,2,-2],[3,2,3,-3],[3,0,3,-2],[3,1,3,-2]],
  下:[[0,0,1,-1],[1,0,2,-3],[-3,2,6,-8],[1,2,5,-6]]
 }
 const ticks=seconds=>Math.max(0,Math.ceil(seconds*120-1e-7))
 const seconds=n=>(n-1e-7)/120
 const data=rows.map(row=>Object.fromEntries(['near',...Object.keys(variants)].map(dir=>[
  dir,Object.fromEntries(row.map((entry,i)=>{
   const [start,active,end,adv]=entry.map((v,n)=>v+(variants[dir]?.[i][n]||0))
   const length=start+active+end-1
   return ['jnkm'[i],Object.freeze({start,active,end,adv,length,time:length/120,
    at:(start-1e-7)/length,window:(active-1+2e-7)/length})]
  }))
 ])))
 function plan(id,key,form='near'){return data[id][form]?.[key]}
 function start(p){
  const m=p.skill
  if(!advanced()||!isNormal(p.type)||p.style||!m||m.direction==='上'||p.y||p.leap){
   delete p.frames;delete p.pressCount;delete p.pressUntil;return
  }
  p.frames=plan(p.id,p.type,m.direction||p.band)
  if(!isLight(p.type)||!(clock<=p.pressUntil))p.pressCount=0
  delete p.pressUntil
 }
 function remaining(p){
  if(!p.chill||p.linked)return ticks(p.atk)
  const slowSteps=Math.min(ticks(p.chill)-1,ticks(p.atk/.83))
  return slowSteps+ticks(p.atk-slowSteps*.83/120)
 }
 function block(p,q){
  // A fresh defensive input is required for each new contact.
  for(let i=q.inputs.length-1;i>=0;i--)if(q.inputs[i].reply)q.inputs.splice(i,1)
  delete q.pressUntil
  if(!q.guard){delete p.pressUntil;return}
  p.blocked=p.serial
  const f=p.frames
  if(!f)return
  const left=remaining(p)
  const light=isLight(p.type),pressure=light?p.pressCount:0
  // Continued light pressure gives the defender a larger opening. No guard,
  // damage, meter or knockback modifiers are attached to this adjustment.
  const lock=Math.max(8,f.active+f.end+f.adv-pressure*2)
  q.guardLag=seconds(lock)
  if(light){
   p.pressCount=Math.min(2,pressure+1)
   p.pressUntil=clock+left/120+.15
  }
  const edge=lock-(left+1)
  if(mode==='practice'){
   p.blockReport={edge,lock,serial:p.serial}
  }
  if(pressure&&edge<0)duelRules.hint(q,'抢招机会')
 }
 function reply(p,k,dir){
  if(!p.guardLag||!isLight(k)||p.stun||!advanced())return false
  // A held guard and a second finger can buffer ONE light at the end of
  // blockstun. It never shortens blockstun or spends meter.
  p.inputs.length=0
  if(combatStyle===2&&dir==='后')dir=''
  p.inputs.push({k,dir,reply:true,until:clock+p.guardLag+.06})
  return true
 }
 function exposure(q){
  if(q.stun||q.roll||q.down||q.wake)return ''
  if((q.atk||q.lastBlockedStep===clock)&&q.hit&&q.blocked===q.serial)return '确反'
  if(q.recover&&q.missed===q.serial||
     q.atk&&!q.hit&&1-q.atk/q.total>contactAt(q)+activeSpan(q))return '打空惩罚'
  return ''
 }
 function impact(e,absorbed,trade){
  const {p,q}=e
  delete q.pressUntil
  if(!absorbed&&!trade&&e.punish){
   duelRules.hint(p,e.punish)
   if(mode==='practice')p.punishReport={text:e.punish,serial:p.serial,until:clock+1.8}
  }
 }
 function respond(p,q){
  if(mode==='practice'&&dummy!==3){dummyStep(p);return}
  // Only a completed, visible block can start this response. Respect the same
  // reaction, reach and startup constraints as manual inputs. No free cancel.
  if(difficulty===difficulties[0]||!q.frames||q.blocked!==q.serial||!q.atk||
     !p.lastGuard||p.answered===p.lastGuard||p.escape||p.stun||p.recover||
     p.roll||p.guardLag||p.atk||p.y||p.jump||clock-p.lastGuard<difficulty.react)return
  p.answered=p.lastGuard
  const d=Math.abs(p.x-q.x),form=d<=168?'near':'far'
  for(const k of ['j','n']){
   const m=techniques[p.id][k],first=plan(p.id,k,form).start
   if(d<m.range&&first<=remaining(q)){
    p.keys={};p.intent='';p.action=k;delete p.specialInput;return
   }
  }
 }
 function dummyStep(p){
  // The counter dummy returns a single jab at the earliest legal opportunity.
  if(mode!=='practice'||dummy!==2||!advanced())return
  p.action='';p.intent='';p.keys={l:true}
  if(p.guardLag||p.stun||p.atk||p.roll||p.recover||p.lastGuard===undefined)return
  if(p.answered!==p.lastGuard&&clock-p.lastGuard<.4){
   p.answered=p.lastGuard;p.action='j';p.keys={}
  }
 }
 return {plan,start,block,reply,exposure,impact,respond,ticks,remaining}
})()
