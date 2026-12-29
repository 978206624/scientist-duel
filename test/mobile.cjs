// Regression cases measured against the V2.2 touch layout and post-match trainer.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const fail=[]
 prefs.assist=true
 for(const [id,keys] of [[0,'ko'],[5,'ko'],[7,'jnj'],[8,'jm']]){
  pick=id
  const available=touchLayout().map(b=>b.k)
  if(![...keys].every(k=>available.includes(k)))fail.push(roster[id]+' lacks '+keys)
 }
 for(const [i,k,value,want] of [[0,'low',2,4],[1,'throws',2,5],[0,'misses',4,6],[1,'blocks',3,2],[0,'max',1,3],[0,'max',4,1]]){
  mode='vs';activeRun=null;pick=0;cpu=1;await begin();skipIntro()
  wins=[0,2];stat[0].max=2;stat[i][k]=value;finishMatch()
  const tip=summary.tip
  await coachAfterLoss()
  const got=currentCourse()
  if(got!==want)fail.push(tip+' → '+got+' expected '+want)
  home()
 }
 assert.deepEqual(fail,[])
 prefs.control=1
 // Isolate a stationary opponent. Inputs, hit resolution and unlocks are real.
 think=()=>{}
 const advance=n=>{for(let i=0;i<n;i++)tick(1/120)}
 function tap(k){
  const b=touchLayout().find(o=>o.k===k)
  const event={pointerType:'touch',pointerId:2,button:0,clientX:b.x,clientY:b.y,preventDefault(){}}
  pointerDown(event);advance(2);pointerEnd(event)
 }
 for(const [id,keys] of ['io','ij','k','ok','jjk','io','i','jnj','jm','ij'].entries()){
  pick=id;cpu=id?0:3;mode='vs';await begin();skipIntro()
  const [p,q]=fighters
  q.x=id===2?800:1350;p.x=q.x-(id===2?290:126);p.mp=150
  if(id===3)p.hp=44
  for(const k of keys){
   tap(k)
   advance(k==='o'?360:k==='i'?310:160)
  }
  assert.ok(stat[0].discovery,roster[id]+' '+keys)
  wins=[2,0];finishMatch()
  assert.equal(readSave().research[id],1)
  home()
 }
 console.log('OK · all ten compact touch discoveries, saved unlocks, six loss triggers')
}).catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1})
