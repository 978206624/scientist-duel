// Verify editor gestures at the canvas boundary, persistence, training navigation,
// and that replay and guidance never grant a second result or bypass a challenge.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const tap=name=>{
  renderMenu()
  const t=targets.find(t=>t.name===name)
  assert.ok(t,view+' / '+name);return t.fn()
 }
 const at=(x,y)=>({clientX:x,clientY:y,pointerType:'touch',pointerId:1,button:0,preventDefault(){}})
 const move=(key,x,y,type='pointerup')=>{
  const b=touchLayout(editor,editor.map).find(b=>b.k===key)
  pointerDown(at(b.x,b.y));pointerMove(at(x,y))
  pointerEnd({...at(x,y),type})
  assert.ok(!drag)
 }
 for(const assist of [false,true]){
  prefs.assist=assist
  const name=layoutName(),map=homeLayout(name)
  assert.ok(validLayout(map,name))
  for(const leftHand of [true,false])for(const offset of [0,1,2])for(const scale of [0,1,2]){
   const keys=touchLayout({leftHand,offset,scale},map)
   assert.equal(keys.length,assist?8:11)
   for(const b of keys){
    assert.ok(b.hit*2*266/810>=44&&b.x>=b.hit&&b.x+b.hit<=1440&&b.y+b.hit<=810)
    for(const a of keys)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.hit+b.hit)
   }
  }
 }
 settings('home');tap('触屏与辅助');tap('自定义触屏布局');tap('右手出招')
 const original=homeLayout('compact')
 move('j',1440-original.k[0],original.k[1])
 assert.deepEqual(editor.map.j,original.k);assert.deepEqual(editor.map.k,original.j)
 move('j',740,250);assert.deepEqual(editor.map.j,original.k)
 move('pad',1250,519,'pointercancel');assert.deepEqual(editor.map.pad,original.pad)
 move('pad',1250,519);assert.deepEqual(editor.map.pad,[190,519])
 renderMenu();capture('layout')
 tap('保存布局')
 const saved=readSave()
 assert.equal(saved.prefs.leftHand,true)
 assert.deepEqual(book.layouts,saved.layouts)
 assert.deepEqual(readLayouts({full:original,compact:{...original,k:original.j}}),{})
 assert.deepEqual(readLayouts({compact:{...original,pad:[null,1]}}),{})
 assert.ok(previewBackup(JSON.stringify(book)));assert.deepEqual(pendingSave.layouts,saved.layouts)
 cancelRestore();settings('home');tap('触屏与辅助')
 tap('自定义触屏布局');tap('恢复默认');tap('取消')
 assert.deepEqual(book.layouts,saved.layouts)
 tap('自定义触屏布局');tap('恢复默认');tap('保存布局')
 assert.deepEqual(readSave().layouts.compact,original);assert.ok(!prefs.leftHand)
 home();chooseMode('practice');tap('专项训练   ›');goBack()
 assert.equal(view,'select')
 await begin();pauseMatch();tap('专项训练   ›');goBack();assert.equal(view,'pause')
 tap('重新选人');tap('专项训练   ›')
 renderMenu();capture('special-courses')
 tap('开始练习')
 for(let n=0;n<100&&view==='loading';n++)await new Promise(r=>setTimeout(r,10))
 assert.ok(view==='fight'&&currentCourse()===4&&!paused&&!lessonDone)
 pauseMatch();tap('专项训练   ›');tap('开始练习')
 assert.ok(view==='fight'&&currentCourse()===4&&!paused)
 home();chooseMode('vs');pick=0;cpu=1;await begin();skipIntro()
 assert.equal(liveHint().key,'d')
 const before=JSON.stringify([fighters,stat])
 prefs.tips=2;assert.equal(liveHint(),undefined)
 prefs.tips=1;liveHint();assert.equal(JSON.stringify([fighters,stat]),before)
 for(let i=0;i<620;i++){tick(1/120);sampleRound()}
 wins=[1,0];fighters[1].hp=0
 for(let i=0;i<710&&view==='fight';i++){tick(1/120);sampleRound()}
 assert.equal(view,'results');assert.ok(finishFrame()>96)
 const originalTape=tape.length,earned=JSON.stringify(book)
 renderMenu();capture('result-clip')
 tap('终结回放')
 assert.equal(clipStart,finishFrame()-96)
 seekReplay(-120);assert.equal(playhead,clipStart)
 seekReplay(500);toggleReplay();assert.equal(playhead,clipStart)
 replayFrame(1/60);capture('clip')
 goBack();tap('本局回放')
 assert.ok(clipStart===0&&!highlight&&playhead===0)
 assert.equal(tape.length,originalTape);assert.equal(JSON.stringify(book),earned)
 keyboard({code:'KeyR',type:'keydown',preventDefault(){}})
 for(let n=0;n<100&&view==='loading';n++)await new Promise(r=>setTimeout(r,10))
 assert.ok(view==='fight'&&phase==='fight'&&!tape.length)
 assert.deepEqual([pick,cpu,...wins],[0,1,0,0]);assert.equal(JSON.stringify(book),earned)
 prefs.tips=0;assert.equal(liveHint(),undefined)
 sampleRound();time=0;tick(1/120)
 for(let i=0;i<20;i++){tick(1/120);sampleRound()}
 assert.equal(finishFrame(),-1,'no KO on time-out')
 for(mode of ['daily','survival','lab','mirror','arcade','practice'])assert.ok(!canRetryNow())
 for(mode of ['vs','trial','local'])assert.ok(canRetryNow())
 console.log('OK · layout, gestures, backup, training navigation, hints, KO and quick replay')
}).catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1})
