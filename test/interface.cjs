// Upright selection / stage handoff and post-match actions share the live input routing.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 function rotate(w,h){
  window.innerWidth=w;window.innerHeight=h
  document.querySelector('#viewport').getBoundingClientRect=()=>({width:w-54,height:h-26})
  handlers.resize()
 }
 function checkTargets(){
  renderMenu()
  const W=upright?900:1440,H=upright?canvas.height:810
  for(const t of targets){
   const {x,y,w,h}=t,name=view+' / '+t.name
   assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=W+.001&&y+h<=H+.001,name)
   assert.equal(targets[atTarget(x+w/2,y+h/2)],t,name)
  }
 }
 function tap(name){
  renderMenu()
  const t=targets.find(t=>t.name===name)
  assert.ok(t,name)
  const e={pointerId:2,pointerType:'touch',button:0,preventDefault(){},
   clientX:(t.x+t.w/2)*1440/900,clientY:(t.y+t.h/2)*810/canvas.height}
  pointerDown(e);pointerEnd(e)
 }
 for(const size of [[320,568],[390,844],[430,932],[768,830]]){
  rotate(...size)
  home();checkTargets()
  assert.ok(upright&&canvas.width===900&&canvas.height>=1600)
  for(const m of ['vs','arcade','lab','survival','local','practice','trial','mirror']){
   chooseMode(m);checkTargets()
   for(const sheet of ['level','venue','trial','lesson']){
    openSheet(sheet);checkTargets();goBack();assert.equal(pickerSheet,'')
   }
   renderMenu();assert.ok(roster.every(name=>targets.some(t=>t.name===name)))
  }
  openView('courses');checkTargets()
 }
 chooseMode('vs');tap('爱因斯坦');tap('切换至对手');tap('伽利略')
 assert.deepEqual([pick,cpu],[1,2])
 tap('难度 普通');tap('困难');assert.equal(book.skill,2)
 tap('舞台 自动');tap('星环擂台');assert.equal(venue,1)
 rotate(844,390)
 assert.ok(!upright&&canvas.width===1440&&canvas.height===810)
 assert.deepEqual([pick,cpu,book.skill,venue],[1,2,2,1])
 rotate(390,844);checkTargets();capture('upright')
 await begin()
 assert.equal(view,'fight');assert.ok(!upright)
 assert.equal(stageNo,1);assert.ok(scenery.orrery)
 skipIntro();const p=fighters[0]
 assert.equal(healthTrail(p),100);p.hp=61
 assert.equal(healthTrail(p),100);clock+=.51;assert.equal(healthTrail(p),61)
 for(const assist of [false,true])for(const leftHand of [true,false]){
  Object.assign(prefs,{control:1,assist,leftHand})
  arena(0);combatHUD()
  assert.equal(buttons.length,assist?8:11)
  assert.ok(buttons.find(b=>b.k==='u'))
 }
 stat[0].max=6;wins=[2,0]
 sampleRound();phase='result';fighters[1].hp=0;sampleStep=0;sampleRound()
 finishMatch()
 const old=JSON.stringify([summary,book,stat,wins])
 checkTargets()
 assert.equal(displayGrade(summary),'S')
 for(const name of ['快速再战','再战一局','主菜单','重新选人','本局回放','终结回放'])assert.ok(targets.some(t=>t.name===name),name)
 assert.equal(JSON.stringify([summary,book,stat,wins]),old)
 capture('results')
 console.log('OK · 4 upright sizes, 8 modes, modal focus, portrait taps, rotation, gauges, both layouts, results and score isolation')
}).catch(e=>{console.error(e.stack?.slice(0,680));process.exitCode=1})
