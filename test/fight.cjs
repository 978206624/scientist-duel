require('./engine.cjs')(()=>{
 const assert=require('node:assert/strict')
 const advance=n=>{while(n--&&phase==='fight')tick(1/120)}
 const tap=(k,i=0)=>{input(k,true,i);input(k,false,i)}
 function close(id=0,enemy=7,flip=false){
  init(id,enemy,1,'local')
  const [a,b]=fighters;a.dir=flip?-1:1;b.dir=-a.dir
  a.x=720-a.dir*75;b.x=720+a.dir*75;return fighters
 }
 for(const flip of [true,false])for(const [id,other] of [[0,7],[7,0],[0,0],[7,7]]){
  const [a,b]=close(id,other,flip)
  const steps=[id,other].map(i=>advanced()?frameRules.plan(i,'j').start:Math.ceil(120*techniques[i].j.at*techniques[i].j.time-1e-8))
  for(let i=Math.max(...steps);i>=1;i--){
   if(steps[0]===i)tap('j')
   if(steps[1]===i)tap('j',1)
   advance(1)
  }
  assert.deepEqual([a.hp,b.hp],[95,95],'symmetric trades')
 }
 {
  const [a,b]=close(0,0);a.hp=b.hp=1;tap('j');tap('j',1);advance(70)
  assert.equal(winner,-1);assert.equal(phase,'result')
 }
 for(const id of roster.keys()){
  for(const key of ['j','n','mix']){
   const [p,q]=close(id,0)
   p.x=1190;q.x=1350
   for(let t=0;t<780;t++){
    if(t%14===0)tap(key==='mix'?t%28?'j':'n':key)
    advance(1)
   }
   assert.ok(stat[0].max<=3,'max three lights: '+id+'/'+key+' '+stat[0].max)
  }
  const [a,b]=close(id,0);a.mp=150
  tap('j');tap('k');tap('i')
  advance(180)
  assert.ok(stat[0].max>=3,'J → K → I '+id+' got '+stat[0].max)
 }
 for(const [block,dir,k,hits] of [['l','下','n',true],['s','下','n',false],['s','上','j',true],['l','上','j',false],['l','','u',true]]){
  const [a,b]=close(0,7);input(block,true);advance(20);attack(b,k,dir);advance(70)
  assert.equal(a.hp<100,hits,[block,dir,k].join(' '))
 }
 {
  const [a,b]=close();tap('u');tap('u',1);advance(60)
  assert.ok(a.hp===100&&b.hp===100,'throw tech')
 }
 {
  const [a,b]=close(0,0);input('l',true);tap('j',1);advance(40)
  assert.equal(stat[0].parries,1)
  tap('n');clearInputs();assert.equal(a.inputs.length,0)
 }
 console.log('OK · trades, double KO, light caps, J K I, guards, throw, parry and input reset')
})
