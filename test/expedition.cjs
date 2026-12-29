require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const snap=name=>{renderMenu();capture(name)}
 const hitMenu=name=>{
  renderMenu();const el=targets.find(t=>t.name===name)
  assert.ok(el,view+' / '+name)
  el.fn()
 }
 const hitField=name=>{const el=targets.find(t=>t.name===name);assert.ok(el,name);el.fn()}
 const ready=async()=>{
  for(let i=0;view==='loading'&&i<500;i++)await new Promise(r=>setTimeout(r,5))
  assert.equal(view,'fight')
 }
 const settle=(won=true)=>{
  skipIntro();fighters[won?1:0].hp=0
  for(let i=0;i<350&&view==='fight';i++)tick(1/120)
  assert.equal(view,'results')
 }
 const tap=k=>{input(k,true);input(k,false)}
 const old={...fresh(),version:1,won:27,skill:0}
 localStorage.setItem('scientist-duel.star.v1',JSON.stringify(old))
 assert.equal(readSave().won,27);assert.equal(readSave().version,2)
 hitMenu('科研远征');snap('departure');hitMenu('开始远征');await ready()
 const deck=activeRun.deck
 assert.equal(new Set(deck).size,6);assert.ok(!deck.includes(pick))
 for(let i=0;i<6;i++){
  assert.equal(activeRun.index,i);assert.equal(activeRun.tech.length,i)
  assert.equal(cpu,deck[i]);assert.equal(boss,i===5)
  const left=fighters[0].hp
  assert.equal(left,activeRun.health)
  fighters[0].hp=42;settle()
  if(i===5)break
  hitMenu('选择科研成果');assert.equal(view,'draft')
  const offer=[...book.run.offer]
  assert.equal(new Set(offer).size,3)
  if(i===0){
   snap('draft');hitMenu('保存并返回');book=readSave();prefs=book.prefs;mapping=book.mapping
   hitMenu('继续挑战');assert.deepEqual(book.run.offer,offer)
  }
  hitMenu(experiments[offer[0]][0]);await ready()
  assert.ok(activeRun.tech.includes(offer[0]))
  assert.ok(fighters[0].hp===64||fighters[0].hp===80)
 }
 assert.ok(summary.complete);assert.equal(book.expeditions,1);assert.equal(countResearch(),5)
 assert.equal(book.run,null);assert.ok(mirrorReady());assert.equal(readSave().ranks.length,1)
 snap('labwin');hitMenu('主菜单');hitMenu('研究所');snap('hub');hitMenu('个人课题');snap('missions')
 hitMenu('镜像密室');hitMenu('选择科学家');hitMenu('挑战镜像');await ready()
 assert.ok(boss&&cpu===pick);settle();assert.equal(readSave().mirrors,1)
 home();hitMenu('每日挑战');snap('daily');hitMenu('开始挑战');await ready()
 const first=[pick,cpu,trial,seed];assert.ok(modifier(trial))
 settle();hitMenu('再战一局');await ready();assert.deepEqual([pick,cpu,trial,seed],first)
 settle();assert.equal(book.days,1);assert.ok(book.today>0)
 home();hitMenu('本地排行');hitMenu('每日挑战');snap('leaderboard');home()
 chooseMode('practice');await begin();inspectBoxes=true;tap('k');tick(1/120)
 trainingKey('F3');assert.equal(stepHold,true)
 const now=clock;mainFrame(40);mainFrame(57);assert.equal(clock,now)
 trainingKey('F4');assert.ok(clock>now)
 arena(0);combatHUD();capture('frame');home()
 chooseMode('vs');await begin();skipIntro()
 for(let i=0;i<200;i++){if(i===3)tap('i');tick(1/120);sampleRound()}
 assert.equal(tape.length,40)
 wins=[1,0];settle()
 const state=JSON.stringify([book,fighters,stat,clock,seed,wins])
 hitMenu('本局回放');replayFrame(.05);capture('review');hitField('暂停播放')
 hitField('逐帧');assert.equal(playhead,2);hitField('1 ×');assert.equal(rate,.5)
 seekReplay(3);replayFrame(.03);seekReplay(300);replayFrame(.03)
 hitField('回到结算');assert.equal(view,'results')
 assert.equal(JSON.stringify([book,fighters,stat,clock,seed,wins]),state)
 home();chooseMode('lab');startRun();await ready();settle(false);assert.equal(book.run,null)
 assert.equal(JSON.parse(localStorage.getItem('scientist-duel.star.v1')).won,27)
 const before=JSON.stringify(book)
 openView('records')
 assert.ok(!previewBackup('{"version":2}'));assert.equal(JSON.stringify(book),before)
 assert.ok(previewBackup(before));cancelRestore();assert.equal(JSON.stringify(book),before)
 const changed={...book,won:121,played:321}
 assert.ok(previewBackup(JSON.stringify(changed)));applyBackup()
 assert.equal(view,'home');assert.equal(readSave().won,121)
 console.log('OK · backup preview, cancel, restore and invalid data')
 console.log('OK · 6-stage expedition, draft save, upgrades, mirror, daily seed, records, V1 import, frame controls, replay isolation')
}).catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
