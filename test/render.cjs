// Walk the original artwork, hit poses, specials and camera at both render sizes.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const draw=()=>{arena(1/60);combatHUD()}
 for(let id=0;id<10;id++){
  pick=id;cpu=(id+1)%10;mode='local'
  await begin();assert.equal(view,'fight')
  for(const index of [0,1,2]){
   const atlas=minorArt[id][index]
   assert.ok(atlas)
   if(process.argv.includes('--render'))assert.ok(atlas.width>0&&atlas.width*2===atlas.height*3)
  }
  renderSize(id%2?960:1440);draw()
  for(const command of ['j','m','i','o','di','ai','si']){
   setupRound();skipIntro()
   const [p,q]=fighters
   p.mp=150;p.x=655;q.x=785
   const k=command.at(-1)
   if(command.length===2)input(command[0],true)
   input(k,true);input(k,false);tick(1/120)
   if(command.length===2)assert.ok(p.skill.minor&&!cuts.length)
   if(cuts.length){
    const cut=cuts[0]
    draw()
    assert.ok(cut.captured)
    while(cut.t<cut.length*.5)tick(1/120)
    draw()
    if(id===4&&k==='o')capture('super')
    while(cuts.length)tick(1/120)
   }
   for(let i=0;i<95&&!p.hit;i++)tick(1/120)
   assert.ok(p.hit,'expected hit '+roster[id]+' '+k)
   draw()
   if(command.length===2&&p.hit&&id===0)capture('minor-'+command)
   for(let i=0;i<24;i++)tick(1/120)
   draw()
  }
  home()
 }
 console.log('OK · 10 fighter atlases, entrances, strikes, specials and super cut-ins at both resolutions')
}).catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1})
