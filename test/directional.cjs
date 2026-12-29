require('./engine.cjs')(()=>{
 const assert=require('node:assert/strict')
 const step=()=>tick(1/120)
 function until(fn,msg){
  for(let i=0;i<400;i++){if(fn())return;step()}
  assert.fail(msg)
 }
 function tap(k,i=0){input(k,true,i);input(k,false,i)}
 function setup(id,d,sign){
  init(id,7,3,'local')
  const [p,q]=fighters
  p.mp=150;p.dir=sign;q.dir=-sign;p.x=720-sign*d/2;q.x=720+sign*d/2
  return fighters
 }
 for(const id of roster.keys())for(const dir of '前后下'){
  const m=directional[id][dir],sign=id%2?-1:1
  const key=dir==='下'?'s':(dir==='前')===(sign>0)?'d':'a'
  function fire(){input(key,true);tap('i');input(key,false)}
  let [p,q]=setup(id,dir==='前'?350:dir==='后'?410:150,sign)
  p.mp=29;fire();step();assert.ok(!p.atk&&p.mp===29)
  ;[p,q]=setup(id,dir==='前'?350:dir==='后'?410:150,sign)
  p.mp=30
  if(dir==='下'){q.y=190;q.v=160}
  fire();step();assert.equal(p.skill,m);assert.equal(p.mp,0)
  until(()=>p.clean,m.name+' hit')
  assert.equal(q.hp,100-m.damage,m.name)
  ;[p,q]=setup(id,138,sign)
  q.keys.l=true;fire()
  until(()=>q.guardLag,m.name+' guard')
  p.keys.l=true;tap('j',1)
  until(()=>q.clean,m.name+' reply')
  assert.ok(p.stun&&p.hp<100)
  ;[p,q]=setup(id,135,sign)
  tap('j');until(()=>p.clean,'J');tap('k')
  until(()=>p.clean&&p.type==='k'&&!p.second,'K');fire()
  until(()=>p.clean&&p.skill===m,m.name+' cancel');tap('o')
  until(()=>p.clean&&p.type==='o',m.name+' super')
  assert.equal(p.chainKeys,'jkio')
 }
 for(const id of roster.keys())for(const dir of '前后下'){
  const counts=[0,0,0]
  for(const level of [0,1,2])for(let i=1;i<=100;i++){
   init(1,id,i*41939,'vs',level)
   const [q,p]=fighters
   p.mp=30;p.thinkAt=-1;p.x=920;q.x=p.x-({前:330,后:directional[id].后.range-8,下:150})[dir]
   if(dir==='下'){jumpMotion.launch(q,true);q.y=100;q.v=220}
   step()
   if(p.skill===directional[id][dir])counts[level]++
  }
  assert.ok(counts[0]>0&&counts[0]<counts[1]&&counts[1]<counts[2],dir+counts)
 }
 console.log('OK · 30 directional specials, meter, hits, punish, J K I O and CPU difficulty')
})
