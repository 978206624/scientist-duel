// Run with: node test/balance.cjs [trials per matchup]
require('./engine.cjs')(()=>{
 const times=Number(process.argv[2]||10)
 for(const [level,k,hz] of [[2,'j',0],[2,'n',0],[2,'k',0],[2,'m',0],[2,'j',4],[2,'j',3],[2,'j',2],[1,'n',0],[0,'n',0]]){
  let won=0,draw=0,perfect=0,peak=0,count=0
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if(i!==j)for(let n=1;n<=times;n++){
   init(i,j,((i*10+j+1)*19349663+n*73856093)>>>0,'vs',level)
   if(!hz)input(k,true)
   let step=0
   while(phase==='fight'&&step<48000){
    if(hz&&step%(120/hz)===0)input(k,true)
    if(hz&&step%(120/hz)===4)input(k,false)
    tick(1/120);step++
   }
   if(phase!=='result'||!fighters.every(p=>[p.x,p.y,p.hp,p.mp].every(Number.isFinite)))throw Error([i,j,n,k])
   count++;if(winner===0){won++;if(fighters[0].hp===100)perfect++}
   if(winner<0)draw++
   peak=Math.max(stat[0].max,peak)
  }
  console.log(difficulties[level].name,k,hz||'长按',won+'/'+count,(100*won/count).toFixed(1)+'%','满血',perfect,'平局',draw,'最高连击',peak)
 }
})
