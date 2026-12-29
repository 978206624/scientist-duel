// V2.5 allowed all 40 late jump normals to hit crouch after touchdown.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const dt=1/120,step=n=>{while(n-->0)tick(dt)}
 const tap=k=>{input(k,true);input(k,false)}
 let attempts=0,ghosts=0,locks=0
 mode='local'
 for(combatStyle=0;combatStyle<3;combatStyle++)for(pick=0;pick<10;pick++){
  cpu=(pick+1)%10;await begin()
  for(const k of 'jknm')for(const guard of ['s','l']){
   clearControls();resetStat();setupRound();skipIntro()
   const [p,q]=fighters;p.x=400;q.x=550
   if(combatStyle===2)input('d',true,1)
   input(guard,true,1);tap('w');step(41)
   assert.ok(p.y>0&&p.v<0)
   tap(k);step(4)
   assert.equal(p.y,0)
   if(p.atk)locks++
   step(82)
   if(stat[0].hits||stat[1].blocks||q.hp<100||p.mp!==50)ghosts++
   attempts++
  }
  clearControls();resetStat();setupRound();skipIntro()
  input('w',true);step(68);tap('j');step(3)
  assert.equal(fighters[0].y,0)
  assert.ok(fighters[0].atk&&!fighters[0].skill.direction)
 }
 console.log({attempts,ghosts,locks})
 assert.equal(attempts,240);assert.equal(ghosts,0);assert.equal(locks,0)
}).catch(e=>{console.error(e.stack.slice(0,350));process.exitCode=1})
