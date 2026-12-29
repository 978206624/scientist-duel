require('./engine.cjs')(()=>{
 const assert=require('node:assert/strict')
 const step=n=>{while(n--)tick(1/120)}
 const tap=k=>{input(k,true);input(k,false)}
 const duel=(i,j=0)=>{
  init(i,j,37,'local')
  const [p,q]=fighters;p.x=645;q.x=795;p.mp=150
  return fighters
 }
 const proc=(k,d=150)=>{
  const [p,q]=fighters
  return onStrike(p,q,{k,d,heavy:isHeavy(k),light:isLight(k),normal:isNormal(k)})
 }
 let [a,b]=duel(0)
 tap('k');step(75);assert.ok(a.zone>0&&b.trapped)
 ;[a,b]=duel(1)
 tap('h');step(52);tap('j');step(1)
 assert.ok(a.total<techniques[1].j.time&&!a.ability)
 duel(2);assert.equal(proc('j',221),3);assert.equal(proc('j',204),0)
 duel(1,3);for(let i=0;i<3;i++)assert.equal(proc('j'),0)
 assert.equal(proc('k'),-5);assert.equal(fighters[1].level,0)
 duel(4);for(let i=0;i<4;i++)proc('n')
 assert.equal(proc('m'),6);assert.equal(proc('m'),0)
 ;[a,b]=duel(5);proc('k');step(377);assert.equal(b.hp,94)
 b.hp=2;proc('k');step(377);assert.equal(b.hp,1)
 ;[a,b]=duel(6);a.x=500;b.x=970;tap('i');step(22);assert.ok(b.x<870)
 duel(7);proc('j');proc('n');assert.equal(proc('j'),5)
 duel(8);proc('n');assert.equal(proc('k'),4)
 ;[a,b]=duel(0,9);input('l',true,1);tap('j');step(40)
 assert.equal(a.hp,96);assert.equal(b.mp,80)
 for(const i of roster.keys()){
  const [p,q]=duel(i,3)
  tap('j')
  for(let t=0;t<350;t++){
   if(p.clean&&!p.second&&!p.inputs.length&&p.type!=='o')tap(({j:'k',k:'i',i:'o'})[p.type])
   tick(1/120)
  }
  assert.ok(stat[0].max>=4&&p.type==='o'&&p.hit,'full chain '+i)
 }
 function startTrial(i){
  init(0,2,4,'trial');trial=i;setupRound();skipIntro()
  fighters[1].thinkAt=800
  return fighters
 }
 ;[a,b]=startTrial(0);input('w',true);step(60);assert.ok(a.y>180)
 startTrial(1);step(9*120);assert.ok(clock>8.5&&clock<8.6)
 ;[a,b]=startTrial(2);step(484);assert.equal(b.hp,93);assert.equal(a.hp,100)
 ;[a,b]=startTrial(3);step(60);assert.ok(a.x>455&&b.x<980)
 ;[a,b]=startTrial(4);assert.equal(a.mp,100);a.x=645;b.x=795;tap('j');step(30);assert.equal(b.mp,124)
 console.log('OK · 10 signature traits, all super chains and 5 experiments')
})
