require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const step=(n=1)=>{while(n-->0){tick(1/120);sampleRound()}}
 const tap=k=>{input(k,true);input(k,false)}
 function checkTargets(){
  renderMenu()
  const W=upright?900:1440,H=upright?canvas.height:810
  for(const t of targets){
   const {x,y,w,h}=t,name=view+' / '+t.name
   assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=W+.001&&y+h<=H+.001,name)
   assert.equal(targets[atTarget(x+w/2,y+h/2)],t,name)
  }
 }
 function choose(name){
  renderMenu()
  const t=targets.find(t=>t.name===name)
  assert.ok(t,name);t.fn()
 }
 function unique(){
  for(const i of [0,3])assert.equal(new Set(squads.roster().slice(i,i+3)).size,3)
 }
 const save=JSON.stringify(book)
 for(const [width,height] of [[320,568],[390,844],[430,932],[768,830],[844,390],[1366,768]]){
  window.innerWidth=width;window.innerHeight=height
  document.querySelector('#viewport').getBoundingClientRect=()=>({width:width-54,height:height-26})
  handlers.resize()
  squads.open();checkTargets()
  assert.ok(!twoPlayers()&&isCPU(1)&&advanced())
  const flip=()=>{
   const old=upright,ids=squads.roster()
   ;[window.innerHeight,window.innerWidth]=[window.innerWidth,window.innerHeight]
   handlers.resize()
   assert.notEqual(old,upright);assert.deepEqual(squads.roster(),ids)
   assert.equal(canvas.width,upright?900:1440)
  }
  flip();flip()
  openRules('squads');checkTargets();rulePage=1;checkTargets();flip();flip()
  assert.equal(rulePage,1);choose('帧数攻防');choose('重脚');choose('下')
  assert.equal(rulePage,2);checkTargets();flip();checkTargets();flip()
  assert.equal(frameKey,3);assert.equal(frameForm,4);goBack()
  assert.equal(view,'squads')
  choose('随机编队');unique()
  const ids=squads.roster()
  choose('第1队 · 1号位');choose(roster[ids[2]])
  assert.deepEqual(squads.roster().slice(0,3),[ids[2],ids[1],ids[0]])
  unique();choose('人机对战')
  assert.ok(twoPlayers()&&!isCPU(1))
 }
 squads.open(true)
 for(const id of [3,5,9,1,4,6])choose(roster[id])
 const lineup=squads.roster()
 assert.deepEqual(lineup,[3,5,9,1,4,6])
 for(const results of [[0,1,0,1,0],[1,1,1],[-1,-1,-1],[1,-1,0,-1]]){
  await begin()
  assert.ok(lineup.every(i=>atlases[i]));assert.equal(round,1)
  let indices=[0,0]
  for(const i of results){
   assert.deepEqual([pick,cpu],[lineup[indices[0]],lineup[3+indices[1]]])
   assert.equal(phase,'intro')
   skipIntro();step(8)
   for(let j=0;j<2;j++){
    fighters[j].hp=j===i?58:0;fighters[j].mp=84
    if(j!==i)indices[j]++
   }
   step(1);assert.equal(phase,'result')
   step(230)
   assert.deepEqual(wins,indices.slice().reverse())
   if(!indices.includes(3)){
    assert.equal(view,'fight')
    for(let j=0;j<2;j++){
     assert.equal(fighters[j].hp,j===i?58:100)
     assert.equal(fighters[j].mp,j===i?84:50)
     assert.ok(!fighters[j].stun&&!fighters[j].atk)
    }
   }
  }
  assert.equal(round,results.length)
  assert.equal(view,'results');checkTargets()
  assert.equal(summary.result,Math.sign(wins[0]-wins[1]))
  const final=JSON.stringify([fighters,wins,recordState(),stat])
  function recordState(){return [pick,cpu,summary,clock]}
  choose('末局回放');assert.equal(view,'replay')
  for(const f of [tape[0],tape.at(-1)])paintPlayback(f)
  assert.equal(JSON.stringify([fighters,wins,recordState(),stat]),final)
  goBack();choose('重新编队');assert.deepEqual(squads.roster(),lineup)
 }
 // The first team advances with real attacks. No HP, timer or score overrides.
 await begin()
 for(let t=0;t<120*99*3&&!ended;t++){
  if(phase==='intro')skipIntro()
  if(phase==='fight'&&t%35===0){
   const [p,q]=fighters
   input('a',false);input('d',false)
   if(Math.abs(q.x-p.x)>157)input(q.x>p.x?'d':'a',true)
   else tap(t%70?'k':'m')
  }
  step()
 }
 assert.equal(view,'results');assert.equal(round,3);assert.deepEqual(wins,[3,0])
 assert.equal(JSON.stringify(book),save)
 console.log('OK · six viewports, live rotation, roster swaps, 3v3 carry, draws, 5-match relay, replay, 3 real KOs and unchanged save')
}).catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1})
