// Golden trace shared by the unmodified V2.1 and V2.2 standalones, using Node 24.
// Run with node test/parity.cjs --packed on the same JS runtime.
require('./harness.cjs')(async()=>{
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
 assert.equal(actual,'2a87dfe3c2d0716c2972bc0f5672336fe7018f595df924a8b830a6a7101da092')
 console.log('OK · 90 ordered pairs, '+frames+' fixed-step states identical to V2.2')
}).catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1})
