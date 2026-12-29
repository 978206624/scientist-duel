require('./engine.cjs')(()=>{
 const assert=require('node:assert/strict')
 const fails=[]
 for(const i of roster.keys())for(const j of roster.keys())for(const task of [1,2,3]){
  init(i,j,17,'practice');lesson=task;setupRound();skipIntro()
  const tap=k=>{input(k,true);input(k,false)}
  if(lesson===3){tap('j');tap('k');tap('i')}
  if(lesson===2)tap('u')
  if(lesson===1)input('l',true)
  let hit=false
  for(let t=0;t<440&&!lessonDone;t++){
   tick(1/120)
   if(task===1&&!hit&&stat[0].blocks){hit=true;input('l',false);tap('j')}
  }
  if(!lessonDone)fails.push([i,j,task,stat[0].max,stat[0].misses])
 }
 assert.equal(fails.length,0,JSON.stringify(fails.slice(0,12)))
 console.log('OK · all 300 training combinations (10 × 10 × 3)')
})
