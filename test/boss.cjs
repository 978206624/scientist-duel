// Independently check the packaged game through the keyboard handler.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 let total=0,won=0
 for(const i of [0,1,2,3,4,5,7,8,9]){
  mode='arcade';book.skill=2;activeRun={kind:mode,index:4,player:i,next:6,level:2,health:100,seconds:0}
  await begin()
  assert.ok(view==='fight'&&boss&&!prefs.lite&&fighters[1].hp===125)
  const key=(code,type)=>keyboard({type,code,preventDefault(){}})
  let w=0
  for(let n=1;n<=100;n++){
   seed=((i*10+6+1)*19349663+n*73856093)>>>0
   round=1;wins=[0,0];resetStat();setupRound();clearControls()
   key('Space','keydown');key('Space','keyup')
   for(let t=0;t<48000&&phase==='fight';t++){
    const code=t%60<30?'KeyJ':'KeyN'
    if(t%30===0)key(code,'keydown')
    if(t%30===4)key(code,'keyup')
    tick(1/120)
   }
   assert.equal(phase,'result')
   if(winner===0)w++
  }
  total+=100;won+=w;console.log(roster[i],w+'/100')
  assert.ok(w<80,'Blind two-key repetition is beating the boss too often')
 }
 console.log('Boss rounds via keyboard',won,total)
}).catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
