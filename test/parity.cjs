// Node 24. Run the real game, then optionally repeat with only the V2.4 jump
// hooks restored. The latter must match the old full-state trace byte for byte.
require('./harness.cjs')(async()=>{
 // Replay historical traces with V2.8 direction selection disabled only in this process.
 const current=process.argv.includes('--v28')
 if(!current){
  specialDirection=()=>''
  tacticalSpecial=()=>false
 }
 const before=process.argv.includes('--v25')
 const classic=process.argv.includes('--classic')
 const legacy=process.argv.includes('--legacy-jumps')
 if(legacy||before||classic)combatStyle=0
 if(legacy||before){
  // Replay the old state sequence, including the old late jump strike bug,
  // only in this isolated process. The shipped game has no compatibility hook.
  landStrike=()=>{}
  directionOf=p=>{
   const k=p.keys,x=+!!k.d-!!p.keys.a
   return p.y||p.v>0||k.w||p.jump?'上':k.s?'下':x?x*p.dir>0?'前':'后':''
  }
 }
 if(legacy){
  const noop=()=>{}
  Object.assign(jumpMotion,{
   clear:noop,release:noop,interrupt:noop,land:noop,
   press(p,key){if(key==='w')p.jump=true},
   launch(p){p.v=p.trapped?445:695},
   dive(p){p.v=-480},
   vertical(p,dt){
    p.y=Math.max(0,p.y+p.v*dt)
    p.v=p.y?p.v-(modifier(0)?1070:1600)*dt:0
   },
   takeoff(p,ground){
    if(p.jump&&ground&&!p.block&&!p.atk&&!p.guardLag&&!p.roll){p.v=p.trapped?450:695;p.rising=true;p.dust=clock}
    p.jump=false
    if(p.rising&&(!p.keys.w||p.v<=0||p.stun)){
     if(!p.stun)p.v=Math.min(p.v,410)
     p.rising=false
    }
   }
  })
 }
 const guard=require('node:crypto').createHash('sha256')
 let frames=0
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){
  if(i===j)continue
  mode='vs';pick=i;cpu=j;book.skill=(i+j)%3
  await begin();skipIntro();seed=(i*10+j+11)*56211
  for(let n=0;n<840&&phase==='fight';n++){
   const [a,b]=fighters,forward=a.dir===1?'d':'a'
   if(n%24===0){
    if(Math.abs(a.x-b.x)>190){input(forward,true);input(forward,false);input(forward,true)}
    const k='jknimluhob'[Math.floor(n/24+i+j)%10]
    input(k,true);if(k!=='l')input(k,false)
   }
   if(n%24===19)for(const k of ['d','a','l'])input(k,false)
   practiceStep(1/120)
   // Compare every fighter field, including AI observation, attack timers, physics
   // and all buffers, on the same simulated step. Exclude only presentation state.
   const snapshot=JSON.stringify([fighters,stat,freeze,phase,delay,winner,ended,paused,elapsed,time,slow,seed,round,wins,cuts.map(x=>[x.p.i,x.t,x.length,x.big])])
   guard.update(snapshot+'\n');frames++
   if(n%2===1)arena(1/60)
  }
  home()
 }
 const actual=guard.digest('hex')
 const assert=require('node:assert/strict')
 assert.equal(frames,75600)
 assert.equal(actual,current?'a310cfa6760fd6ba1c4c318be842854f377ca023efa66eec88f81cdb8ef3f226':legacy?'2a87dfe3c2d0716c2972bc0f5672336fe7018f595df924a8b830a6a7101da092'
  :classic?'75b8f1493898c1374e6cc8eaa3524794e101d1beabc61fe3166ba695f71c7226':!before?'bc80e3a867206e996c4403f4a29c52f5a42e7e2dc0827284a950436686987c52':'bae4ebd9f7da2080f59680decf2d24e8d858299debc612cc939dc79e0f8cd26b')
 console.log('OK · 90 ordered pairs, '+frames+' fixed-step states match '+(current?'V2.8':legacy?'V2.4 with legacy jumps':before?'V2.5':classic?'V2.6 classic':'V2.7 advanced'))
}).catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1})
