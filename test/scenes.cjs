require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const snap=name=>{renderMenu();capture(name)}
 chooseMode('local');pick=4;cpu=6
 menuKey('KeyQ');assert.equal(venue,6);renderMenu()
 await begin();assert.equal(stageNo,6);skipIntro()
 for(let n=1;n<=6;n++){
  stageNo=n;backdrop();clock=2.7
  arena(.012);combatHUD();capture('environment-'+n)
 }
 book.research[4]=1;switchSkin(4)
 for(const p of fighters){p.mp=150;input('i',true,p.i)}
 for(let j=0;j<220;j++){
  tick(1/120)
  if(j%20===0){arena(.012);combatHUD()}
 }
 const [a,b]=fighters
 echo(a,b,'放电',6,.48,158)
 fieldSignals(a);arena(.012);combatHUD();capture('signal')
 assert.ok(a.echo)
 home();pick=4;guide('home');subpage=4;snap('analysis')
 home();chooseMode('arcade');startRun();chapterEnd=true;snap('ending')
 assert.equal(view,'chapter')
 console.log('OK · six stages, alternate colors, countdown telegraph, abilities and story')
}).catch(e=>{console.error(e.stack.slice(0,1600));process.exitCode=1})
