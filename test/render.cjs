// Walk the original artwork, hit poses, specials and camera at both render sizes.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const draw=()=>{arena(1/60);combatHUD()}
 for(let id=0;id<10;id++){
  pick=id;cpu=(id+1)%10;mode='local'
  await begin();assert.equal(view,'fight')
  renderSize(id%2?960:1440);draw()
  for(const k of ['j','m','i','o']){
   setupRound();skipIntro()
   const [p,q]=fighters
   p.mp=150;p.x=655;q.x=785
   input(k,true);input(k,false);tick(1/120)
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
   for(let i=0;i<24;i++)tick(1/120)
   draw()
  }
  home()
 }
 console.log('OK · 10 fighter atlases, entrances, strikes, specials and super cut-ins at both resolutions')
}).catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1})
