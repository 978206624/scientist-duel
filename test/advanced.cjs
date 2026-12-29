// Full 120 Hz input, collision, guard and stun, including hit-stop and player order.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const step=(n=1)=>{while(n-->0)tick(1/120)}
 const tap=(k,i=0)=>{input(k,true,i);input(k,false,i)}
 function until(done,event,limit=140){
  for(let n=0;n<limit&&!done();n++)step()
  assert.ok(done(),event)
 }
 function setup(a=0,b=1,gap=140,dir=1,i=0){
  clearControls();resetStat();pick=i?b:a;cpu=i?a:b
  setupRound();skipIntro();clearTape()
  const p=fighters[i],q=fighters[1-i]
  p.x=720-dir*gap/2;q.x=720+dir*gap/2;p.dir=dir;q.dir=-dir
  return [p,q]
 }
 function move(p,seq){
  const [dir,k]=seq,d=dir==='下'?'s':(dir==='前')===(p.dir===1)?'d':'a'
  input(d,true,p.i);tap(k,p.i);input(d,false,p.i)
 }
 mode='local';await begin()
 assert.equal(combatStyle,1)
 for(const i of [0,1])for(const dir of [1,-1])for(let id=0;id<10;id++){
  const [p,q]=setup(id,(id+1)%10,140,dir,i),[a,b]=duelRules.routes[id]
  move(p,a);until(()=>p.clean,'starter '+id)
  move(p,b);step(105)
  assert.ok(p.followed&&stat[i].hits===2&&stat[i].max===2,'link '+[i,dir,id])
  if(id===1)assert.ok((q.x-p.x)*dir<0)
  if(id===5)assert.ok(p.cloudUntil>clock)
  if(id===6)assert.ok(Math.abs(q.x-p.x)<250)
 }
 for(const gap of [140,215]){
  const [p,q]=setup(0,1,gap);tap('j');step()
  assert.equal(p.band,gap<168?'near':'far')
  assert.deepEqual(contactModel.model(p,q).bodies.map(x=>x.part),['head','chest','legs'])
  assert.equal(p.skill,techniques[p.id].j)
 }
 const [u,v]=setup(0,1,350)
 move(u,duelRules.routes[0][0]);step(14);move(u,duelRules.routes[0][1]);step(40)
 assert.ok(!u.followed&&v.hp===100)
 // A left/right guard decision is made at contact. Delay the direction key
 // until the side is established so walking cannot change the tested side.
 for(const style of [1,2])for(const d of [153,360])for(const correct of [true,false]){
  combatStyle=style
  const [p,q]=setup(0,1,d)
  tap('s');input('w',true);step(49);input('w',false);tap('n');step(11)
  const back=d===153?'a':'d'
  input(style===1?correct?'l':'s':correct?back:back==='a'?'d':'a',true,1)
  until(()=>p.hit,'jump kick '+[style,d,correct])
  assert.ok(p.y>0&&(p.x>q.x)===(d===153))
  assert.equal(stat[1].blocks,Number(correct),'guard '+[style,d,correct])
 }
 combatStyle=1
 // Here the attacker actually passes the opponent AFTER starting the kick.
 for(const dir of [1,-1])for(const at of [44,49]){
  const [p,q]=setup(0,1,284,dir)
  tap('s');input('w',true);step(at);input('w',false);tap('n')
  assert.ok((q.x-p.x)*dir>0)
  if(at===44){
   until(()=>p.hit,'rear hit')
   assert.equal(p.dir,dir);assert.equal(p.readout,'逆向')
   assert.ok((q.x-p.x)*dir<0&&p.y>0)
  }else{
   // Same arc, later button: travelled past the rear hit area.
   step(40);assert.equal(q.hp,100);assert.equal(stat[0].misses,1)
  }
 }
 const [upper,jumper]=setup();input('w',true,1);step(20);move(upper,'下k')
 until(()=>upper.hit,'anti-air')
 assert.equal(upper.readout,'对空');assert.ok(jumper.bounce&&upper.counterLink)
 for(const style of [1,2])for(const low of [true,false]){
  combatStyle=style
  const [p]=setup()
  if(style===2)input('d',true,1)
  if(low)input('s',true,1)
  else if(style===1)input('l',true,1)
  move(p,'下m');until(()=>p.hit,'sweep');assert.equal(stat[1].blocks,Number(low))
 }
 combatStyle=1
 for(const k of ['h','k'])for(const mp of [0,50])for(const late of [true,false]){
  const [p]=setup();p.mp=mp
  input('l',true);step(18);tap('j',1);until(()=>p.guardLag,'block')
  if(late)until(()=>p.guardLag<=1/120,'last tick')
  const charge=p.mp;tap(k)
  if(mp){
   until(()=>p.mp<charge,'guard cancel')
   assert.equal(p.mp,charge-50)
   assert.ok(k==='h'?p.roll>0:p.atk&&p.style==='reversal')
   step(70);assert.equal(stat[0].hits,k==='h'?0:1)
  }else{
   step(10);assert.ok(!p.style&&!p.roll&&p.mp===charge)
  }
 }
 console.log('OK · 40 confirmed routes, range, body parts, anti-air, both guard schemes, two guard cancels')

 for(const id of [0,3,6,8])for(const cmd of [false,true]){
  const [p,q]=setup(id,0)
  if(cmd)input('s',true)
  tap('u');step()
  const hitAt=Math.ceil(p.skill.time*p.skill.at*120-1e-7)
  step(hitAt-3);tap('u',1);step(4)
  if(cmd&&id!==0)assert.ok(q.hp<100&&q.thrown&&q.hardFall,'command '+id)
  else assert.ok(p.hp===100&&q.hp===100&&p.recover&&q.recover,'break '+id)
 }
 const duel=setup(3,3)
 for(const f of duel){input('s',true,f.i);tap('u',f.i)}
 step(28)
 assert.ok(duel.every(f=>f.hp===100&&f.recover&&f.readout==='投技相抵'))
 const [,far]=setup(6,0,750),before=far.x
 input('s',true);tap('u');step(30);assert.equal(far.x,before)
 const [grabber,roller]=setup()
 grabber.x=1200;roller.x=1340
 input('d',true,1);tap('h',1);tap('u')
 until(()=>roller.thrown,'roll vulnerable to throw')
 for(let id=0;id<10;id++){
  const [p,q]=setup(id,0)
  input('w',true,1);input('w',true);step(23);tap('u');step(30)
  assert.equal(!!q.thrown,[1,3,7,9].includes(id),'air '+id)
  assert.ok(!q.thrown||p.y>0&&q.y>0)
 }
 for(const blast of [false,true])for(const timed of [false,true]){
  const [p,q]=setup()
  if(blast)input('l',true)
  tap('k');until(()=>q.bounce&&q.v<0,'knockdown')
  if(blast)assert.ok(q.hardFall&&q.flight)
  if(timed)until(()=>q.y<26,'recovery window')
  tap('h',1);until(()=>!q.y,'landing')
  assert.equal(!!q.roll,!blast&&timed,'recovery '+[blast,timed])
  assert.equal(!!q.down,blast||!timed)
 }
 const [fast,slowFighter]=setup(7,0)
 for(let j=0;j<3;j++){
  fast.x=400;slowFighter.x=540;tap('j');tap('k',1)
  until(()=>fast.hit&&slowFighter.stun,'counter')
  assert.equal(fast.readout,'破招')
  assert.equal(!!slowFighter.dizzyLock,j===2)
  if(j===2)assert.ok(slowFighter.stun>=.68)
  step(91)
 }
 assert.ok(!slowFighter.dizzyLock)
 const [metal,puncher]=setup(8,7)
 metal.element='L';metal.ability=2;move(metal,'后k');tap('j',1);step(1)
 assert.equal(metal.coat,metal.serial)
 until(()=>puncher.hit,'coat')
 assert.ok(metal.hp<100&&!metal.stun&&metal.atk&&metal.coat===undefined)
 const [late]=setup(1,0)
 tap('w');step(41);tap('u');tap('u');step(5)
 assert.ok(!late.atk&&!late.inputs.length)
 combatStyle=0
 const [classic]=setup();input('l',true);tap('k');step()
 assert.ok(!advanced()&&!classic.style&&!classic.atk)
 combatStyle=1
 for(mode of ['arcade','lab','daily','mirror','survival','trial'])assert.ok(!advanced())
 mode='practice';setCourse(1);assert.ok(!advanced());setCourse(0);assert.ok(advanced())
 console.log('OK · throw windows, 3 command / 4 aerial throws, rolls, knockdown, recovery, stun, armor and mode isolation')
}).catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
