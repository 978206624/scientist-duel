// The trace covers all 100 attacker/defender pairs, both facings, and both input slots.
// Baseline collected on 2c137d6 (V2.3), using the same 120 Hz input sequence.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const digest=require('node:crypto').createHash('sha256')
 const profilesSeen=new Set(),hits=new Set()
 const dt=1/120
 let total=0
 function reset(dir,side,d=140){
  clearControls();resetStat();setupRound();skipIntro();seed=77661;clearTape()
  const a=fighters[side],b=fighters[1-side]
  a.dir=dir;b.dir=-dir;a.x=720-dir*d/2;b.x=720+dir*d/2
  return [a,b]
 }
 const snapshot=()=>JSON.stringify([fighters,stat,clock,freeze,time,phase,slow,winner,seed])
 mode='local'
 for(let id=0;id<10;id++)for(let target=0;target<10;target++){
  for(const side of [0,1]){
   pick=side?target:id;cpu=side?id:target
   await begin()
   for(const dir of [1,-1]){
    const [a,b]=reset(dir,side)
    const states=[],frames=new Map()
    input('u',true,side);input('u',false,side)
    let lift=false,land=false,slide=false,posture=false
    for(let n=0;n<191;n++){
     tick(dt);sampleRound()
     const snap=snapshot()
     digest.update(snap+'\n');total++
     if(b.thrown)lift=true
     if(b.down)land=true
     if(!grappleArt.current(b))continue
     const va=animator.sample(a),vb=animator.sample(b)
     for(const v of [va,vb])assert.ok([v.slide??0,v.dx,v.pitch,v.compress,v.tumble,v.air,v.lift].every(Number.isFinite))
     if(!slide){
      assert.equal(a.x+va.slide,b.x)
      assert.equal(b.x+vb.slide,a.x)
      slide=true
     }
     if(b.thrown&&Math.abs(vb.tumble)>.38)posture=true
     if(b.thrown&&a.atk)states.push([va.key,va.dx,va.pitch,va.compress,va.slide,va.lift])
     if(id===target&&side===0&&dir===1&&n%5===0){
      const frame=tape.at(-1)
      frames.set(frame,JSON.stringify([va,vb]))
      if(n%20===0){arena(0);combatHUD();assert.equal(snapshot(),snap,'draw modified simulation')}
     }
    }
    assert.ok(lift&&land&&!b.thrown&&!b.down&&stat[side].throws===1)
    assert.ok(slide&&posture&&states.length>=8)
    assert.ok(!grappleArt.current(a)&&!grappleArt.current(b))
    hits.add(techniques[a.id].u.name)
    if(side===0&&target===0&&dir===1)profilesSeen.add(JSON.stringify(states.slice(0,17)))
    if(frames.size){
     const pair=fighters,at=clock
     for(const [frame,expect] of [...frames].reverse()){
      fighters=frame.pair;clock=frame.clock
      assert.equal(JSON.stringify(fighters.map(animator.sample)),expect,'replay cue/pose divergence')
     }
     fighters=pair;clock=at
    }
   }
   home()
  }
 }
 assert.equal(digest.digest('hex'),'ce616a461f094894691777620be2d936e0e607ad23a130efa560407e902d68ae')
 assert.equal(profilesSeen.size,10);assert.equal(hits.size,10)
 for(let id=0;id<10;id++){
  pick=cpu=id;await begin()
  for(const gap of [140,600]){
   const [a,b]=reset(1,0,gap)
   input('u',true)
   if(gap===140)input('u',true,1)
   for(let n=0;n<77;n++){tick(dt);assert.ok(!grappleArt.current(a)&&!grappleArt.current(b))}
   assert.equal(a.hp+b.hp,200)
   if(gap===140)assert.ok(fx.some(f=>f.s==='拆投'))
  }
  home()
 }
 // Under the low-gravity trial a fighter may still be falling when hit stun expires.
 // Use the actual trial and combat resolver with a stationary defender.
 const ai=think
 think=()=>{}
 try{
  mode='trial';trial=0
  for(let id=0;id<10;id++){
   pick=id;cpu=(id+1)%10;await begin()
   const [a,b]=reset(1,0)
   input('u',true);input('u',false)
   let seen=false
   for(let n=0;n<210;n++){
    tick(dt)
    if(b.y>0&&b.bounce){
     const pose=animator.sample(b)
     assert.ok(grappleArt.current(b)&&pose.hurt&&Number.isFinite(pose.air))
    }
    if(b.down){seen=true;break}
   }
   assert.ok(seen&&stat[a.i].throws===1)
   home()
  }
 }finally{think=ai}
 console.log('OK · 10 low-gravity landings')
 console.log('OK · 400 throws, '+total+' V2.3 states, ten distinct pose tracks, reverse seek, 10 breaks and 10 whiffs')
}).catch(e=>{console.error(e.stack?.slice(0,850));process.exitCode=1})
