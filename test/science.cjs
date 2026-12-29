require('./engine.cjs')(()=>{
 const assert=require('node:assert/strict')
 const step=n=>{for(let i=0;i<n;i++)tick(1/120)}
 const tap=k=>{input(k,true);input(k,false)}
 const idle=id=>{
  init(id,0,37,'local');const [a,b]=fighters
  a.x=645;b.x=795;a.mp=150
  return fighters
 }
 const cast=(id,k,before=()=>{})=>{
  const [p,q]=idle(id);before(p,q);tap(k)
  for(let t=0;t<155&&!p.hit;t++)tick(1/120)
  assert.ok(p.hit,roster[id]+k)
  assert.equal(p.cast,arts[id][+(k==='o')])
  return [p,q]
 }
 const stamp=new Set()
 for(let i=0;i<10;i++)for(const k of ['i','o']){
  const [a,b]=cast(i,k)
  const data=arts[i][+(k==='o')]
  stamp.add([data.time,data.at,data.range].join())
  assert.equal(a.mp,k==='o'?50:100);assert.equal(100-b.hp,data.damage)
  const g=boxes(a,b);assert.ok(overlap(g.hit,g.body))
 }
 assert.equal(stamp.size,20)
 let [a,b]=cast(0,'i');assert.ok(a.zone>=3.9)
 ;[a,b]=cast(0,'o',p=>{p.zone=3;p.zx=795});assert.equal(b.hp,70)
 ;[a,b]=cast(1,'i',(p,q)=>{p.x=440;q.x=857});const old=a.anchor;step(65);tap('h');step(35)
 assert.equal(a.x,old);assert.equal(a.returnTime,0)
 ;[a,b]=cast(1,'o');assert.equal(b.chill,3)
 ;[a,b]=cast(2,'i',p=>{p.x=345});assert.equal(a.echo.label,'陨石')
 ;[a,b]=cast(2,'o');assert.equal(a.echo.again,1)
 ;[a,b]=cast(3,'o',p=>p.hp=25);assert.equal(a.hp,35);assert.equal(a.level,3)
 ;[a,b]=cast(4,'i',p=>{p.ability=3;p.level=2});assert.equal(a.echo.amount,8);assert.equal(a.level,0)
 ;[a,b]=cast(4,'o',p=>{p.ability=3;p.level=3});assert.equal(b.hp,70)
 ;[a,b]=cast(5,'i');assert.ok(b.poison>4.9)
 ;[a,b]=cast(5,'o',(p,q)=>{q.poison=3;q.dot=1});assert.equal(b.poison,0);assert.equal(b.hp,74)
 ;[a,b]=cast(6,'i');assert.ok(a.vortex>3)
 ;[a,b]=cast(6,'o');assert.equal(b.mp,34)
 ;[a,b]=cast(7,'o',p=>p.codeTime=3);assert.equal(a.echo.again,1);assert.equal(a.echo.amount,7)
 ;[a,b]=cast(8,'o',p=>{p.ability=3;p.element='L'});assert.ok(b.chill&&b.poison)
 ;[a,b]=cast(9,'o');assert.equal(a.barrier,12)
 ;[a,b]=idle(0)
 echo(a,b,'星落',8,.35,130);step(10);b.x=1100;step(60);assert.equal(b.hp,100)
 echo(a,b,'星落',8,.35,130);step(60);assert.equal(b.hp,92)
 mode='lab';activeRun={index:0,health:48,tech:experiments.map((v,i)=>i)}
 setupRound();skipIntro();[a,b]=fighters
 assert.equal(a.hp,48);assert.equal(a.mp,95);assert.equal(a.barrier,14)
 assert.ok(experiments.every((v,i)=>hasTech(a,i)&&!hasTech(b,i)))
 mode='local';assert.ok(experiments.every((v,i)=>!hasTech(a,i)))
 console.log('OK · 20 distinct casts, follow-ups, armor, meter, dodgeable warnings and mode separation')
})
