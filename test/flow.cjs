require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const menuSnap=(name)=>{renderMenu();syncAccess();capture(name)}
 const snap=name=>{arena(1/60);combatHUD();capture(name)}
 const down=code=>keyboard({code,type:'keydown',preventDefault(){}})
 const up=code=>keyboard({code,type:'keyup',preventDefault(){}})
 const type=code=>{down(code);up(code)}
 const click=name=>{
  renderMenu()
  const target=targets.find(t=>t.name===name);assert.ok(target,'missing '+view+' / '+name)
  pointerDown({clientX:target.x+target.w/2,clientY:target.y+target.h/2,button:0,pointerId:5,preventDefault(){}})
 }
 const next=async()=>{
  if(view==='chapter'){menuSnap('chapter');click('进入战斗')}
  for(let n=0;n<200&&view==='loading';n++)await new Promise(r=>setTimeout(r,12))
  assert.equal(view,'fight')
 }
 const step=n=>{for(let j=0;j<n&&view==='fight';j++)tick(1/120)}
 assert.equal(view,'home')
 menuSnap('home')
 click('自由对战');menuSnap('select')
 click('图灵');click('切换至对手');click('牛顿');click('困难');click('开始对战');await next()
 assert.deepEqual([pick,cpu],[7,0]);snap('intro')
 type('Space');step(15);snap('arena')
 type('Escape');assert.equal(view,'pause');menuSnap('pause')
 click('查看出招表');menuSnap('manual');click('专属招式');menuSnap('skills')
 type('Escape');click('游戏设置');menuSnap('settings')
 click('2P 键位');menuSnap('keyboard');click('Num 1');type('KeyZ');assert.equal(readSave().mapping[1][4],'KeyZ')
 type('Escape');click('继续比赛');assert.equal(view,'fight')
 prefs.control=1;snap('touch')
 type('Escape');click('回到主菜单');click('科学家档案');menuSnap('archive');type('Escape')
 click('战绩与勋章');menuSnap('records');type('Escape')
 click('训练场');click('必杀连段');click('进入训练');await next()
 snap('lesson');type('KeyJ');type('KeyK');type('KeyI');step(240)
 assert.equal(lessonDone,true);snap('pass');assert.ok(readSave().drills&4)
 restartTraining();lesson=1;restartTraining();down('KeyL')
 for(let n=0;n<300&&!stat[0].blocks;n++)step(1)
 up('KeyL');type('KeyJ');step(100);assert.ok(lessonDone,'guard punish')
 lesson=2;restartTraining();type('KeyU');step(100);assert.ok(lessonDone,'throw')
 assert.equal(readSave().drills,7);home()
 click('街机挑战');click('开始对战');await next()
 for(let i=0;i<5;i++){
  assert.equal(activeRun.index,i);assert.equal(readSave().run.index,i)
  assert.equal(fighters[1].hp,i===4?125:100)
  for(let r=1;r<=2;r++){
   skipIntro();fighters[1].hp=0;step(375)
   if(r===1)assert.equal(round,2)
  }
  assert.equal(view,'results')
  if(i===0){menuSnap('result');home();menuSnap('continue');click('继续挑战');await next()}
  else if(i<4){click('下一战   ›');await next()}
 }
 assert.ok(summary.complete);assert.equal(readSave().run,null);assert.equal(book.crowns,1)
 menuSnap('win');home()
 click('街机挑战');click('开始对战');await next()
 for(let r=1;r<=2;r++){skipIntro();fighters[0].hp=0;step(375)}
 assert.equal(view,'results');menuSnap('defeat')
 const saved=readSave().run
 click('针对练习');await next();assert.equal(mode,'practice')
 type('KeyJ');type('KeyK');type('KeyI');step(240);assert.ok(lessonDone)
 snap('retry');const btn=targets.find(t=>t.name==='返回再战');assert.ok(btn);btn.fn();await next()
 assert.equal(mode,'arcade');assert.deepEqual(readSave().run,saved)
 home()
 click('生存挑战');click('开始对战');assert.equal(view,'confirm')
 click('保留进度');assert.deepEqual(readSave().run,saved);click('开始对战');click('开始新挑战');await next();skipIntro();fighters[0].hp=52;fighters[1].hp=0;step(375)
 assert.equal(book.run.health,67);click('下一战   ›');await next();assert.equal(fighters[0].hp,67)
 skipIntro();fighters[0].hp=0;step(375);assert.equal(book.run,null);home()
 click('科学试炼');click('›');menuSnap('trials');click('开始对战');await next()
 skipIntro();step(60);assert.ok(modifier(1));home()
 click('本地双人');click('开始对战');await next();skipIntro()
 type('KeyZ');step(2);assert.equal(fighters[1].type,'j')
 down('ArrowLeft');step(60);up('ArrowLeft');assert.ok(fighters[1].x<1010);home()
 console.log('OK · modes, lessons, settings, remap, selection, pause, survival, arcade, continue and final boss')
}).catch(e=>{console.error(e.stack?.slice(0,1400));process.exitCode=1})
