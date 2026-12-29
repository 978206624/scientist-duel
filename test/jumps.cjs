// Fixed-step input and rendering checks, with no dependence on real time.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const dt=1/120,steps=[44,48,66,74],peaks=[85.65,93.1965,133,152.1]
 const tickN=n=>{while(n-->0)tick(dt)}
 const key=(code,down=true)=>keyboard({code,type:down?'keydown':'keyup',preventDefault(){}})
 const tap=k=>{input(k,true);input(k,false)}
 function reset(side=0,dir=1){
  clearControls();resetStat();setupRound();skipIntro();clearTape()
  const p=fighters[side],q=fighters[1-side]
  p.dir=dir;q.dir=-dir
  p.x=dir===1?300:1140;q.x=dir===1?1320:120
  return p
 }
 const down=(k,side=0)=>key(mapping[side][actions.indexOf(k)])
 const up=(k,side=0)=>key(mapping[side][actions.indexOf(k)],false)
 const signatures=new Set()
 mode='local'
 let count=0
 for(let id=0;id<10;id++)for(const side of [0,1]){
  pick=side?(id+1)%10:id;cpu=side?id:(id+1)%10
  await begin()
  for(const dir of [-1,1])for(let i=0;i<4;i++){
   const p=reset(side,dir),x0=p.x
   if(i%2){down('s',side);tickN(3);up('s',side)}
   const arrow=dir===1?'d':'a'
   down(arrow,side);down('w',side);tick(dt)
   assert.ok(p.leap&&p.v>0&&!p.block)
   up(arrow,side)
   const pose=[],ys=[],old=JSON.stringify(stat)
   for(let n=0;n<steps[i];n++){
    if(n===6&&i<2)up('w',side)
    assert.ok(p.leap,'premature landing')
    assert.ok(!n||p.y>0)
    const v=animator.sample(p)
    assert.ok(Number.isFinite(v.pitch+v.dx+v.compress)&&animator.sheet(id,v.key).W>0)
    pose.push([v.key,v.pitch,v.compress])
    sampleRound();tick(dt);ys.push(p.y)
   }
   if(i>=2)up('w',side)
   assert.equal(p.touchdown.kind,i)
   assert.equal(p.leap,undefined);assert.equal(p.y,0);assert.equal(p.v,0)
   assert.ok(Math.abs(Math.max(...ys)-peaks[i])<1e-6)
   assert.equal(ys.filter((v,n)=>n&&v===ys[n-1]).length,0,'no hover')
   const distance=(p.x-x0)*dir
   assert.ok(Math.abs(distance-[139.33,260,218,387.92][i])<.01,'distance '+distance)
   assert.equal(stat[side].damage,0);assert.equal(p.hp,100);assert.equal(p.mp,50)
   assert.equal(JSON.stringify(stat),old)
   assert.ok(animator.sample(p).compress>0)
   if(i===3)signatures.add(JSON.stringify(pose))
   const saved=tape[0].pair[side].leap
   assert.equal(saved.age,0);assert.equal(saved.kind,i%2)
   assert.notEqual(saved,tape[1].pair[side].leap)
   const bytes=JSON.stringify(tape)
   if(side===0&&dir===1)for(const f of tape.slice().reverse())paintPlayback(f)
   assert.equal(JSON.stringify(tape),bytes)
   down('j',side);tick(dt);assert.ok(p.atk&&p.type==='j'&&!p.skill.direction,'immediate grounded strike')
   count++
  }
 }
 assert.equal(signatures.size,10)
 console.log('OK · '+count+' keyboard jumps, both players and facings, ten distinct pose tracks, 44/48/66/74 steps, replay and immediate strike')
 pick=0;cpu=1;await begin()
 for(const [frames,kind] of [[0,0],[6,0],[11,0],[14,2],[40,2]]){
  const p=reset()
  down('w');tickN(frames);up('w');tickN(steps[kind]+1-frames)
  assert.equal(p.touchdown?.kind,kind)
 }
 // A fresh edge works just before landing. An early second press and held up
 // must never create another flight or extend a previously shortened jump.
 let p=reset();tap('w');tickN(19);tap('w');tickN(27);assert.equal(p.y,0);assert.ok(!p.leap)
 p=reset();tap('w');tickN(40);tap('w');tickN(6);assert.ok(p.leap&&p.y>0)
 p=reset();down('w');tickN(72);assert.ok(!p.leap&&!p.y)
 p=reset();tap('s');tickN(27);tap('w');tickN(45);assert.equal(p.touchdown.kind,0)
 p=reset();tap('s');clearInputs();tap('w');tickN(45);assert.equal(p.touchdown.kind,0)
 p=reset();down('l');tap('s');tap('w');tickN(8);assert.ok(!p.leap&&p.block)
 p=reset();p.recover=.07;tap('w');tickN(15);assert.ok(!p.leap)
 for(const hold of [false,true]){
  p=reset();tap('d');down('d');tickN(3);assert.ok(p.run)
  down('w');tickN(4);if(!hold)up('w')
  tickN(steps[hold?3:1]-3);assert.equal(p.touchdown.kind,hold?3:1)
 }
 p=reset();down('w');tickN(20);const air=p.y;paused=true;tickN(15)
 assert.equal(p.y,air);paused=false;up('w');tap('k');tick(dt)
 assert.ok(p.leap.dive&&p.v===-480&&p.skill.direction==='上');tickN(36)
 assert.ok(!p.leap&&!p.y)
 p=reset();tap('w');tap('j');tick(dt);assert.equal(p.skill.direction,'上');assert.ok(p.leap)
 p=reset();tap('w');tickN(45);down('l');tick(dt);assert.ok(p.block)
 p=reset();tap('a');tap('a');tick(dt)
 assert.ok(!p.leap&&p.retreat===-1&&p.y>0,'backstep keeps its original physics')
 p=reset();fighters[1].x=p.x+138;tap('w');input('j',true,1);input('j',false,1)
 tickN(19);assert.ok(p.hp<100&&p.stun&&!p.leap,'a real hit interrupts the arc')
 tickN(70);assert.ok(!p.y&&!p.leap&&!p.touchdown)
 p=reset();fighters[1].zone=2;fighters[1].zx=p.x;down('w');tickN(46)
 assert.ok(!p.y&&!p.leap&&p.trapped)
 mode='trial';trial=0;p=reset();fighters[1].thinkAt=5;down('w');tickN(68);assert.ok(p.y>0);tickN(34);assert.ok(!p.leap)
 mode='local'
 console.log('OK · tap, hold, no auto-repeat, landing buffer, run, block, pause, dive, recovery, gravity field and low gravity')
 const touch=(pad,dx,dy,id=7)=>({pointerId:id,pointerType:'touch',button:0,preventDefault(){},
  clientX:pad.x+pad.r*dx,clientY:pad.y+pad.r*dy})
 touchSeen=true
 let stickChecks=0
 for(const leftHand of [false,true])for(const assist of [false,true])for(const kind of [0,1,2,3]){
  prefs.leftHand=leftHand;prefs.assist=assist;p=reset();buttons=touchLayout()
  const pad=buttons[0],target=touch(pad,.56,-.71)
  if(kind%2){pointerDown(touch(pad,0,.72));tickN(5);pointerMove(target)}
  else pointerDown(target)
  tickN(4);pointerMove(touch(pad,.7,-.41))
  assert.ok(p.keys.w,'diagonal thumb drift')
  if(kind<2)pointerEnd(target)
  tickN(steps[kind]-3);if(kind>=2)pointerEnd(target)
  assert.equal(p.touchdown?.kind,kind);assert.equal(held.size,0);assert.ok(!p.y&&p.x>425)
  stickChecks++
 }
 p=reset();buttons=touchLayout()
 const hand=touch(buttons[0],.49,-.7),attackBtn=touch(buttons.find(b=>b.k==='j'),0,0,9)
 pointerDown(hand);tickN(15);pointerDown(attackBtn);tick(dt)
 assert.ok(p.leap&&p.atk&&p.skill.direction==='上')
 pointerEnd(hand);pointerEnd(attackBtn);tickN(62);assert.equal(held.size,0);assert.equal(p.y,0)
 console.log('OK · '+stickChecks+' full/compact × left/right stick jumps and simultaneous touch attack')
 mode='practice';prefs.assist=false;prefs.leftHand=false
 setCourse(5)
 for(pick=0;pick<10;pick++)for(cpu=0;cpu<10;cpu++){
  await begin();restartTraining()
  for(let t=0;t<270&&!lessonDone;t++){
   if(t===117)tap('w')
   practiceStep(dt)
  }
  assert.ok(lessonDone&&fighters[0].lastJump?.kind===0&&!stat[1].hits,'hop evades throw '+pick+'/'+cpu)
 }
 console.log('OK · 100 throw-evasion lessons cleared by jumping')
}).catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1})
