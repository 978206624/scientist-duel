// Complete real matches by feeding 1P commands only, with no HP, meter or clock shortcuts.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const tap=k=>{input(k,true);input(k,false)}
 function control(){
  const [p,q]=fighters
  if(phase!=='fight'||cuts.length||freeze>0||p.stun)return
  const d=Math.abs(q.x-p.x),forward=q.x>p.x?'d':'a'
  if(p.atk){
   if(!p.clean||p.second||p.inputs.length)return
   if(isLight(p.type))tap('k')
   else if(isHeavy(p.type)&&p.mp>=50)tap('i')
   else if(p.type==='i'&&p.mp>=100)tap('o')
   return
  }
  if(p.inputs.length||p.roll||p.recover)return
  for(const k of ['a','d','l','s'])if(p.keys[k])input(k,false)
  if(q.roll||q.wake||q.down)return
  if(q.atk&&!q.hit&&d<300&&q.type!=='u'&&(1-q.atk/q.total)>.12){
   input(q.skill?.direction==='下'&&q.skill?.foot?'s':'l',true);return
  }
  if(q.block&&d<150){tap('u');return}
  if(d<183&&!q.block){tap('j');return}
  if(d>350&&p.mp>=100){tap('o');return}
  if(d<298&&!q.block){input(forward,true);tap('n');return}
  input(forward,true)
 }
 let count=0,rounds=0,won=0
 function complete(){
  assert.equal(view,'fight')
  for(let i=0;i<70000&&view==='fight';i++){
   if(i%7===0)control()
   tick(1/120)
   if(i%120===0)for(const f of fighters)assert.ok([f.hp,f.mp,f.x,f.y,f.atk].every(Number.isFinite))
  }
  assert.equal(view,'results')
  assert.ok(stat[0].hits+stat[1].hits>0)
  renderMenu()
  count++;rounds+=round;won+=+summary.victory
 }
 for(let i=0;i<10;i++)for(let lv=0;lv<3;lv++){
  chooseMode('vs');pick=i;cpu=(i+1+lv)%10;setLevel(lv)
  await begin();seed=541+i*3+lv;complete()
 }
 for(let i=0;i<5;i++){
  chooseMode('trial');trial=i;pick=i;cpu=9-i;setLevel(1)
  await begin();seed=431+i;complete()
 }
 assert.equal(book.played,count)
 console.log('OK · '+count+' matches / '+rounds+' rounds, including every difficulty, character and trial. Scripted player won '+won+'.')
 chooseMode('arcade');setLevel(0);pick=4
 activeRun={kind:mode,player:pick,next:routeId(0,pick),index:0,health:100,level:book.skill,seconds:0}
 book.run={...activeRun}
 for(let i=0;i<25;i++){
  activeRun={...book.run}
  await begin();seed=981+i;complete()
  if(summary.complete)break
 }
 assert.equal(book.crowns,1);assert.equal(book.run,null)
 console.log('OK · a full five-stage campaign cleared in '+(count-35)+' attempts, including the boss')
 const last=count
 chooseMode('lab');setLevel(0);pick=4
 activeRun=labRun(pick,0,90210)
 book.run={...activeRun}
 await begin()
 for(let stage=0;stage<6;stage++){
  assert.equal(activeRun.index,stage)
  complete()
  assert.ok(summary.victory,'expedition stage '+stage)
  if(stage<5){
   resumeRun();assert.equal(view,'draft')
   takeResearch(book.run.offer[0])
   for(let wait=0;wait<300&&view==='loading';wait++)await new Promise(r=>setTimeout(r,8))
  }
 }
 assert.equal(count-last,6);assert.equal(book.expeditions,1)
 assert.equal(book.run,null)
 console.log('OK · one complete 6-fight expedition via player commands and 5 research choices')
}).catch(e=>{console.error(e.stack?.slice(0,1100));process.exitCode=1})
