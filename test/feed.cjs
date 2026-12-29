// Start with an existing V2 save at the choice of a new experiment.
const saved={version:2,skill:2,chosen:4,won:12,crowns:1,played:15,prefs:{sound:true,repeat:true},
 run:{kind:'lab',player:4,deck:[1,3,2,5,7,8],index:2,next:2,key:42,health:63,seconds:80,level:2,tech:[3],offer:[0,1,5]}}
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const before=localStorage.getItem(saveKey),snapshot=JSON.stringify(book)
 const target=document.querySelector('#duel')
 assert.equal(view,'feed')
 assert.deepEqual([portraits,atlases,motionArt,actionArt,pics].map(a=>a.filter(Boolean).length),[2,2,2,2,0])
 assert.ok(portraits[0]&&portraits[1])
 assert.ok(muted&&fx.length&&fighters.some(p=>p.hp<100))
 assert.deepEqual([pick,cpu],[0,1])
 const base={target,pointerType:'touch',pointerId:11,isPrimary:true,button:0,clientX:55,clientY:76,timeStamp:42,preventDefault(){}}
 const down=()=>dispatchDoc('pointerdown',base)
 const up=(timeStamp=140)=>target.onpointerup({...base,timeStamp})
 down();up(520)
 down();dispatchDoc('pointermove',{...base,clientY:111});up()
 down();target.onpointercancel();up()
 down();dispatchDoc('pointerdown',{...base,pointerId:12,isPrimary:false});up()
 keyboard({type:'keydown',code:'KeyT'})
 keyboard({type:'keydown',code:'Enter',preventDefault(){}})
 assert.ok(view==='feed'&&muted&&prefs.sound)
 const strikes=[false,false]
 let loops=0,previous=clock
 for(let n=0;n<1500;n++){
  mainFrame(1+n*100)
  if(previous>clock)loops++
  previous=clock
  for(const p of fighters)if(p.hp<100)strikes[p.i]=true
  assert.equal(view,'feed');assert.ok(muted&&!ended&&!paused&&!activeRun)
 }
 assert.ok(loops>1&&strikes.every(Boolean))
 assert.equal(tape.length,0)
 assert.equal(localStorage.getItem(saveKey),before)
 assert.equal(JSON.stringify(book),snapshot)
 down();up()
 assert.deepEqual([view,mode,pick,cpu,difficulty,muted],['select','vs',4,5,difficulties[2],false])
 assert.ok(!held.size&&!fighters.length&&!fx.length&&!clock&&touchOn())
 assert.equal(localStorage.getItem(saveKey),before)
 let blocked=false
 dispatchDoc('pointerdown',{...base,timeStamp:249,cancelable:true,stopPropagation(){blocked=true}})
 assert.ok(blocked)
 assert.ok(targets.some(t=>t.name==='全部模式'))
 assert.equal(targets[0].name,'开始对战')
 await Promise.all(requests.values())
 assert.equal(portraits.filter(Boolean).length,10)
 assert.equal(pics.filter(Boolean).length,0)
 targets.find(t=>t.name==='继续挑战').fn();assert.equal(view,'draft')
 assert.deepEqual(activeRun.offer,[0,1,5]);assert.equal(activeRun.health,63)
 assert.equal(localStorage.getItem(saveKey),before)
 console.log('OK · feed gesture filters, silent AI vs AI, '+loops+' resets, retained V2 save and draft')
},{feed:true,save:saved}).catch(e=>{console.error(e);process.exitCode=1})
