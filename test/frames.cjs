require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const step=(n=1)=>{while(n-->0)tick(1/120)}
 const tap=(k,i=0)=>{input(k,true,i);input(k,false,i)}
 function until(fn,msg,n=160){
  while(n--&&!fn())step()
  assert.ok(fn(),msg)
 }
 function setup(id=0,other=7,gap=140){
  pick=id;cpu=other;clearControls();resetStat();setupRound();skipIntro();clearTape()
  const [p,q]=fighters;p.x=610;q.x=p.x+gap
  return fighters
 }
 const next=(k,on=true)=>keyboard({code:k,type:on?'keydown':'keyup',preventDefault(){}})
 const pointer=(key,id)=>{
  const b=buttons.find(x=>x.k===key)
  return {pointerId:id,clientX:b.x,clientY:b.y,pointerType:'touch',button:0,preventDefault(){}}
 }
 mode='local';await begin()
 let count=0
 for(const id of roster.keys())for(const form of ['near','far','前','后','下'])for(const k of 'jnkm'){
  const [p,q]=setup(id,7,form==='far'?184:140)
  q.wake=2 // keep the strike live through its entire window
  const key=({前:'d',后:'a',下:'s'})[form]
  if(key)input(key,true)
  tap(k)
  const f=frameRules.plan(id,k,form),active=[]
  assert.ok(f.start>=6&&f.end>=12&&f.active>=4)
  for(let n=1;n<=f.length;n++){
   step()
   assert.equal(p.frames,f)
   const g=contactModel.model(p,q)
   if(g.open)active.push(n)
   if(n<f.length)assert.ok(p.atk>0)
  }
  assert.equal(p.atk,0)
  assert.equal(p.recover,isLight(k)?.105:.09)
  assert.deepEqual(active,Array.from({length:f.active},(_,i)=>f.start+i))
  assert.equal(f.length-active.at(-1),f.end)
  assert.ok(!stat[0].hits&&stat[0].misses===1);count++
 }
 console.log('OK · '+count+' timings measured from simulation, full active windows, recovery and miss penalties')
 // Stagger startups so both moves become active on exactly the same tick.
 let trades=0
 for(const dir of [1,-1])for(const a of roster.keys())for(const b of roster.keys())for(const k of 'jnkm'){
  const [p,q]=setup(a,b)
  p.x=720-70*dir;q.x=720+70*dir;p.dir=dir;q.dir=-dir
  const start=fighters.map(f=>frameRules.plan(f.id,k).start)
  for(let t=Math.max(...start);t>=1;t--){
   for(const f of fighters)if(t===start[f.i])tap(k,f.i)
   step()
  }
  assert.deepEqual(stat.map(s=>s.hits),[1,1],'trade '+[dir,a,b,k]);trades++
 }
 assert.equal(trades,800)
 console.log('OK · '+trades+' matched active ticks, both fighters hit')
 // Each blocked jab costs two ticks of advantage up to four, with a fresh
 // exchange restoring the original value. A gap must exist even at the wall.
 for(const id of roster.keys()){
  const [p,q]=setup(id);input('l',true,1);step(18)
  for(let n=0;n<4;n++){
   p.x=1210;q.x=1350;p.push=q.push=0
   tap('j');until(()=>stat[1].blocks===n+1,'block '+[id,n])
   const f=p.frames,hold=frameRules.ticks(q.guardLag)
   assert.equal(hold,f.active+f.end+f.adv-2*Math.min(2,n))
   assert.ok(hold-frameRules.remaining(p)-1<f.start)
   until(()=>!p.atk,'recover')
  }
  step(36);p.x=1210;p.push=q.push=0;tap('j')
  until(()=>stat[1].blocks===5,'reset')
  assert.equal(p.pressCount,1)
 }
 // Never bypass guard recovery with a backstep or a second light input.
 for(const style of [1,2])for(const target of ['j','n']){
  combatStyle=style
  const [p,q]=setup(7,8,132)
  input('l',true);if(style===2)input('a',true)
  step(19);tap('k',1);until(()=>p.guardLag>0,'regular guard')
  const cost=p.mp
  if(style===1){tap('a');tap('a');assert.ok(!p.retreat&&!p.v)}
  tap('n');tap(target)
  assert.ok(p.inputs.length===1&&p.inputs[0].reply)
  while(p.guardLag>0){assert.ok(!p.atk);step()}
  assert.ok(p.atk&&!p.skill.direction&&p.type===target&&p.mp===cost)
  step(105);assert.equal(p.serial,1)
 }
 combatStyle=1
 // Edge-only contact must not hit. At a body seam the impact goes to the
 // largest overlapping region. A rising target must clear a low sweep.
 {
  const [p,q]=setup()
  tap('j');step(2)
  p.atk=p.total*(1-contactAt(p))
  const g=contactModel.model(p,q)
  q.x=g.hit.x+g.hit.w+47
  assert.equal(contactModel.model(p,q).valid,false)
  q.x-=.5
  assert.equal(contactModel.model(p,q).valid,true)
  q.x=p.x+123
  assert.equal(contactModel.pushOverlap(p,q),false)
  q.x-=.5
  assert.equal(contactModel.pushOverlap(p,q),true)
  q.y=110
  assert.equal(contactModel.pushOverlap(p,q),false)
 }
 {
  const [p,q]=setup()
  input('s',true);tap('n');step(1)
  p.atk=p.total*(1-contactAt(p))
  assert.equal(contactModel.model(p,q).body.part,'legs')
  q.y=121;assert.equal(contactModel.model(p,q).valid,false)
 }
 // A missed attack can be punished but not confused with a blocked one.
 {
  const [p,q]=setup(0,7,415)
  tap('m');until(()=>p.recover>0,'miss')
  q.x=p.x+140;tap('j',1);until(()=>q.hit,'whiff punish')
  assert.equal(q.readout,'打空惩罚')
 }
 // Do not spend energy or skip hit-stop. Test a human guard with the same
 // two physical inputs on left/right, full/compact, then keyboard.
 for(const left of [true,false])for(const compact of [true,false]){
  const [p,q]=setup(7,0,132)
  prefs.leftHand=left;prefs.assist=compact;buttons=battlePad()
  const guard=pointer('l',41),jab=pointer('j',42)
  pointerDown(guard);step(20);tap('k',1);until(()=>p.guardLag>0,'touch block')
  pointerDown(jab);pointerEnd(jab)
  assert.ok(freeze>0&&p.inputs[0].reply&&p.keys.l&&!p.atk)
  until(()=>p.hit,'touch response')
  assert.ok(p.readout==='确反'&&q.hp<100)
  pointerEnd(guard);assert.equal(held.size,0)
 }
 const [p]=setup(7,0,132)
 next('KeyL');step(21);tap('k',1);until(()=>p.guardLag,'keyboard block')
 next('KeyJ');next('KeyJ',false);until(()=>p.hit,'keyboard response')
 assert.equal(p.readout,'确反');next('KeyL',false)
 console.log('OK · pressure decay/reset, held guard replies, whiff punish, two fingers, both hands and keyboard')
 mode='practice';setCourse(0,0);pick=0;cpu=7;await begin()
 next('F6');next('F6');assert.equal(dummy,2);next('F2')
 for(const k of ['j','k']){
  restartTraining()
  const [p,q]=fighters
  tap(k);step();input('l',true);step(99)
  assert.equal(q.serial,1)
  assert.equal(p.blockReport.edge,k==='j'?1:-11)
  if(k==='j')assert.ok(stat[0].blocks&&!stat[1].hits)
  else assert.equal(q.punishReport.text,'确反')
  const state=JSON.stringify(fighters)
  trainingPanel();boxOverlay();combatHUD()
  assert.equal(JSON.stringify(fighters),state)
 }
 console.log('OK · F2/F6, counter dummy attacks once, +1 and -11 block reports, read-only HUD')
}).catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
