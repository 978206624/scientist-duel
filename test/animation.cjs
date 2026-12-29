// Exercise real input, geometry and poses in both directions. Render snapshots never
// modify controls, collision state, RNG, hit stop or progression.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const dt=1/120
 const oldMark=impactMark
 let intersections=0,attacks=0,knockouts=0
 const zones=new Set(),finishes=new Set()
 impactMark=(e,s,l)=>{
  const mark=oldMark(e,s,l)
  for(const b of [e.geometry.hit,e.geometry.body]){
   assert.ok(mark.x>=b.x-1e-6&&mark.x<=b.x+b.w+1e-6)
   assert.ok(mark.y>=b.y-1e-6&&mark.y<=b.y+b.h+1e-6)
  }
  intersections++;zones.add(mark.zone)
  return mark
 }
 function start(facing=1,health=100){
  resetStat();setupRound();skipIntro()
  const [a,b]=fighters
  a.x=720-70*facing;b.x=720+70*facing;a.dir=facing;b.dir=-facing
  a.mp=150;b.hp=health
  return fighters
 }
 function pose(p){
  const v=animator.sample(p),s=animator.sheet(p.id,v.key)
  assert.ok(s.group[p.id]&&s.W>0&&s.H>0)
  assert.ok([v.dx,v.lift,v.air,v.pitch,v.compress,v.tumble,v.down].every(Number.isFinite))
  return v
 }
 const state=()=>JSON.stringify([seed,clock,freeze,slow,phase,delay,activeRun,book,fighters,stat,time,wins])
 function draw(){
  const before=state()
  arena(0)
  assert.equal(state(),before,'render changed gameplay')
 }
 mode='local'
 for(let id=0;id<10;id++){
  pick=id;cpu=(id+1)%10;await begin();assert.equal(view,'fight')
  const outcome=[]
  for(const dir of [1,-1]){
   const commands=[...Object.keys(techniques[id]),'i','o']
   assert.equal(commands.length,23)
   for(const key of commands){
    const [p,q]=start(dir)
    const k=key.at(-1),direction=key.slice(0,-1)
    const button={前:dir>0?'d':'a',后:dir>0?'a':'d',上:'w',下:'s'}[direction]
    if(button)input(button,true)
    input(k,true);input(k,false)
    const cells=new Set()
    for(let n=0;n<410;n++){
     tick(dt)
     if(p.atk&&!cuts.length){
      const v=pose(p)
      assert.ok(v.strike);cells.add(v.key)
      const end=animator.arcEnd(p,v)
      if(end)assert.ok(end.every(Number.isFinite))
     }
     pose(q)
     if(!p.atk&&!cuts.length&&!p.inputs.length)break
    }
    assert.ok(cells.size>=2,roster[id]+' '+key+' has no transitions')
    if(key==='k'&&id===1){
     assert.ok(cells.has(44)&&cells.has(45))
     assert.equal(stat[0].hits,2)
    }
    if(key==='k'&&id===0)assert.ok(fx[0].y>505&&fx[0].y<570,'Newton descending strike')
    attacks++
   }
   for(const guard of ['normal','perfect']){
    const [a,b]=start(dir);input('l',true,1)
    if(guard==='normal')b.parry=0
    input('j',true)
    for(let n=0;n<55&&!fx.length;n++)tick(dt)
    assert.ok(fx[0].guard);assert.equal(fx[0].perfect,guard==='perfect'&&techniques[id].j.at*techniques[id].j.time<.125)
    draw()
   }
   for(const attackKey of ['k','o']){
    const [p,q]=start(dir,1);input(attackKey,true)
    for(let n=0;n<360&&phase==='fight';n++)tick(dt)
    assert.ok(phase==='result'&&q.hp===0&&winner===0)
    assert.equal(delay,1.9);assert.equal(pose(q).down,0)
    assert.ok(Math.abs(pose(q).pitch)<.25,'instant KO rotation')
    draw()
    let last=0,partway=false
    const motion=[]
    for(let n=0;n<300&&delay>.45;n++){
     tick(dt)
     const v=pose(q),w=pose(p)
     if(v.down>.1&&v.down<.9)partway=true
     assert.ok(v.down>=last,'backwards fall');last=v.down
     if(n%15===0){motion.push(w.key);draw()}
     for(const f of fx)f.t=Math.max(0,f.t-dt)
    }
    assert.ok(partway&&last>.99&&pose(p).win>.99)
    outcome.push(motion.join('/'))
    knockouts++
   }
  }
  finishes.add(outcome.join('-'))
  const [p,q]=start()
  input('d',true)
  for(let n=0;n<28;n++){tick(dt);pose(p)}
  input('d',false);input('h',true);tick(dt)
  assert.ok(p.roll);draw()
  for(let n=0;n<60;n++){tick(dt);pose(p)}
  start();input('k',true)
  let air=false,land=false,rise=false
  for(let n=0;n<215;n++){
   tick(dt)
   const b=fighters[1];pose(b)
   air||=!!b.y;land||=!!b.down;rise||=!!b.wake
  }
  assert.ok(air&&land&&rise,roster[id]+' launch and recovery')
  home()
 }
 assert.equal(finishes.size,10)
 assert.deepEqual([...zones].sort(),['body','head','leg'])
 console.log('OK · '+attacks+' attack sequences, '+intersections+' contacts in both boxes, '+knockouts+' KO curves, ten distinct victory sequences, guards, wake and render isolation')
 // A direction pressed during another player's cinematic remains held. The
 // stage and simulation are both frozen until the first subsequent live step.
 mode='local';pick=0;cpu=1;await begin()
 for(const key of ['i','o']){
  setupRound();skipIntro()
  const [a,b]=fighters
  b.mp=150
  input(key,true,1);tick(dt);input(key,false,1)
  assert.equal(cuts.length,1)
  const position=a.x,timeAtCut=clock
  input('a',true)
  for(let n=0;n<120&&cuts.length;n++){
   tick(dt);assert.equal(clock,timeAtCut);assert.equal(a.x,position);assert.ok(a.keys.a)
  }
  assert.equal(cuts.length,0)
  tick(dt);assert.ok(a.keys.a&&a.x<position)
  input('a',false);assert.ok(!a.keys.a)
 }
 home()
 console.log('OK · held movement on first live step after both lengths of cut-in')
 // Inspect the generated impact samples without requiring an audio device.
 const before=state(),savedSound={audioCtx,master,muted}
 for(const rate of [44100,48000]){
  const clips=[]
  master={gain:{value:1}}
  audioCtx={state:'running',sampleRate:rate,
   createBuffer(channels,count,hz){
    assert.equal(channels,1);assert.equal(hz,rate)
    const data=new Float32Array(count)
    return {getChannelData(){return data}}
   },
   createBufferSource(){return {
    connect(node){assert.equal(node,master)},
    start(){clips.push(this.buffer.getChannelData(0))}
   }}
  }
  muted=true;impactSound(3)
  muted=false;audioCtx.state='suspended';impactSound(1)
  assert.equal(clips.length,0)
  audioCtx.state='running'
  for(const level of [0,1,2,3]){
   impactSound(level)
   const clip=clips[level]
   assert.equal(clip.length,Math.ceil(rate*[.14,.12,.22,.34][level]))
   assert.ok(clip.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
   assert.ok(clip.some(x=>Math.abs(x)>.08))
  }
 }
 ;({audioCtx,master,muted}=savedSound)
 assert.equal(state(),before)
 console.log('OK · four impact sounds at 44.1/48 kHz, muted and suspended states, no clipped samples')
}).catch(e=>{console.error(e.stack?.slice(0,950));process.exitCode=1})
