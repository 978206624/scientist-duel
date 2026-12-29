// The same protocol can be run on V2.6 by copying this file into that checkout
// and using --baseline. Both versions use real input queues, no forced attacks.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict'),fs=require('node:fs')
 const baseline=process.argv.includes('--baseline'),full=process.argv.includes('--full')
 const step=(n=1)=>{while(n-->0)tick(1/120)}
 const tap=(k,i)=>{input(k,true,i);input(k,false,i)}
 const rows=['防御,场地,间距,按键,出招者,被挡,确反,挥空']
 let attempts=0
 mode='local';await begin()
 for(const style of [1,2])for(const pos of full?[140,185,215,245,-140]:[140]){
  combatStyle=style
  const wall=pos<0,gap=Math.abs(pos),results=[]
  for(const k of 'jnkm'){
   let punished=0,blocks=0,misses=0
   for(let a=0;a<10;a++){
    let per=0,def=0,whiff=0
    for(let b=0;b<10;b++){
     let expected
     for(let i=0;i<2;i++)for(const dir of [-1,1]){
      pick=i?b:a;cpu=i?a:b;resetStat();clearControls();setupRound();skipIntro();clearTape()
      const p=fighters[i],q=fighters[1-i],front=dir===1?'d':'a',back=dir===1?'a':'d'
      q.x=wall?(dir===1?1350:90):720+dir*gap/2;p.x=q.x-dir*gap
      p.dir=dir;q.dir=-dir
      // Establish regular guard before the strike. The attacker tries to
      // block as soon as the move ends. No perfect guard or paid counter.
      input('l',true,q.i);if(style===2)input(front,true,q.i)
      step(21);tap(k,p.i);step();input('l',true,p.i);if(style===2)input(back,true,p.i)
      for(let t=0;t<160&&p.atk&&!stat[q.i].blocks;t++)step()
      attempts++
      assert.equal(stat[p.i].hits,0)
      assert.equal(stat[q.i].parries,0)
      let outcome='miss'
      if(!stat[q.i].blocks){whiff++;misses++}
      else{
       blocks++;def++
       input('l',false,q.i);if(style===2)input(front,false,q.i)
       tap('j',q.i)
       for(let n=0;n<110&&!q.hit;n++)step()
       assert.ok(q.serial===1&&q.type==='j')
       if(stat[q.i].hits){
        outcome='punish';per++;punished++
        if(!baseline)assert.equal(q.readout,'确反',[style,pos,k,a,b,i,dir])
       }else outcome=stat[p.i].blocks?'guard':'short'
      }
      if(!baseline&&expected)assert.equal(outcome,expected,'side/order drift '+[style,pos,k,a,b,i,dir])
      expected=outcome
     }
    }
    rows.push([style===1?'辅助':'方向',wall?'墙角':'中场',gap,k,roster[a],def,per,whiff].join(','))
   }
   assert.equal(blocks+misses,400)
   results.push(punished)
   if(gap===140)assert.equal(blocks,400)
  }
  console.log('style',style,'position',pos,'J N K M',results.join('/'))
  if(pos===140)assert.deepEqual(results,baseline?[304,328,372,352]:[0,20,172,300])
 }
 if(full&&process.argv.includes('--csv')){
  fs.mkdirSync('dist',{recursive:true})
  fs.writeFileSync('dist/pressure.csv','\ufeff'+rows.join('\r\n')+'\r\n')
 }
 console.log('OK · '+attempts+' first-available jab responses, both facings and player slots')
}).catch(e=>{console.error(e.stack.slice(0,570));process.exitCode=1})
