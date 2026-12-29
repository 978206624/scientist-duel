// No opponent state is read by the input script, including when the AI crosses sides.
require('./engine.cjs')(()=>{
 const repeat=Number(process.argv[2]||10)
 prefs.lite=process.argv.includes('--lite')
 const all=[['j',0,false],['jn',0,false],['jki',0,false],['jki',1,false],['jn',0,true]]
 const rows=['模式,顺序,按右,角色,对手,胜,平,回合']
 for(const [keys,move,final] of process.argv.includes('--boss')?all.slice(-1):all){
  const runs=repeat*(final?10:1)
  let count=0,wins=0,draws=0,peak=0,sweeps=0,by=Array(10).fill(0)
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if(i!==j&&(!final||j===6)){
   let w=0,d=0
   for(let n=1;n<=runs;n++){
    init(i,j,((i*10+j+1)*19349663+n*73856093)>>>0,'vs',2)
    if(final){
     mode='arcade';boss=true;activeRun={index:4,level:2};setupRound();skipIntro()
    }
    if(move)input('d',true)
    for(let t=0;phase==='fight'&&t<48000;t++){
     const k=keys[Math.floor(t/30)%keys.length]
     if(t%30===0)input(k,true)
     if(t%30===4)input(k,false)
     tick(1/120)
    }
    if(phase!=='result'||!fighters.every(f=>[f.hp,f.mp,f.y,f.x].every(Number.isFinite)))throw Error([keys,i,j,n])
    if(winner===0){by[i]++;wins++;w++}
    if(winner===-1){d++;draws++}
    peak=Math.max(peak,stat[0].max);count++
   }
   if(w===runs)sweeps++
   rows.push([final?'街机首领':'困难',keys,move,roster[i],roster[j],w,d,runs].join(','))
  }
  console.log(final?'BOSS':'CPU',keys,move,wins+'/'+count,draws+' draws','max chain',peak,'sweeps',sweeps,'by',by.join('/'))
 }
 if(process.argv.includes('--csv')){
  const fs=require('node:fs');fs.mkdirSync('dist',{recursive:true})
  fs.writeFileSync('dist/patterns.csv','\ufeff'+rows.join('\r\n')+'\r\n')
 }
})
