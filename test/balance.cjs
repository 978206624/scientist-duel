// Same nine cases, start seeds and tap timing as the original review.
// Add --extra for rapid kicks and opt-in auto-repeat. Add --pairs for CSV output.
require('./engine.cjs')(()=>{
 const times=Number(process.argv.slice(2).find(x=>/^\d+$/.test(x))||10)
 const cases=[[2,'j',0],[2,'n',0],[2,'k',0],[2,'m',0],[2,'j',4],[2,'j',3],[2,'j',2],[1,'n',0],[0,'n',0]]
 if(process.argv.includes('--extra'))cases.push([2,'n',4],[2,'n',6],[2,'j',0,true],[2,'n',0,true])
 const rows=['难度,按键,输入,我方,对手,胜,平,回合,最高连击']
 for(const [level,k,hz,repeat=false] of cases){
  prefs.repeat=repeat
  const kind=repeat?'辅助连发':hz?hz+'次/秒':'长按'
  let won=0,draw=0,perfect=0,peak=0,count=0,sweeps=0
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if(i!==j){
   let wins=0,draws=0,max=0
   for(let n=1;n<=times;n++){
    init(i,j,((i*10+j+1)*19349663+n*73856093)>>>0,'vs',level)
    if(!hz)input(k,true)
    let step=0
    while(phase==='fight'&&step<48000){
     if(hz&&step%(120/hz)===0)input(k,true)
     if(hz&&step%(120/hz)===4)input(k,false)
     tick(1/120);step++
    }
    if(phase!=='result'||!fighters.every(p=>[p.x,p.y,p.hp,p.mp].every(Number.isFinite)))throw Error([i,j,n,k])
    count++;if(winner===0){wins++;won++;if(fighters[0].hp===100)perfect++}
    if(winner<0){draw++;draws++}
    max=Math.max(stat[0].max,max)
    if(isLight(k)&&max>3)throw Error('light chain '+[i,j,n,k,max])
   }
   if(wins===times)sweeps++
   peak=Math.max(max,peak)
   rows.push([difficulties[level].name,k.toUpperCase(),kind,roster[i],roster[j],wins,draws,times,max].join(','))
  }
  console.log(difficulties[level].name,k,kind,won+'/'+count,(100*won/count).toFixed(1)+'%','满血',perfect,'平局',draw,'最高连击',peak,'全胜组合',sweeps)
 }
 if(process.argv.includes('--pairs')){
  const fs=require('node:fs')
  fs.mkdirSync('dist',{recursive:true})
  fs.writeFileSync('dist/matchups.csv','\ufeff'+rows.join('\r\n')+'\r\n')
 }
})
