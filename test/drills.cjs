require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const step=()=>practiceStep(1/120)
 let n=0
 mode='practice'
 for(let i=0;i<10;i++){
  for(let j=0;j<10;j++){
   pick=i;cpu=j;setCourse(4);await begin()
   for(const id of [4,5,6]){
    setCourse(id);restartTraining()
    let tapped=false
    if(id===4)input('s',true)
    if(id===6)input('d',true)
    for(let t=0;t<335&&!lessonDone;t++){
     if(id===5&&t===99){input('h',true);input('h',false)}
     if(id===6&&!tapped&&fighters[1].x-fighters[0].x<147){
      input('d',false);input('j',true);input('j',false);tapped=true
     }
     step()
    }
    assert.ok(lessonDone,[i,j,id,clock,exerciseHint(),JSON.stringify(stat)].join(' '));n++
   }
  }
 }
 assert.equal(book.drills&56,56)
 const certificate=milestones.find(m=>m[0]==='结业证书')[2]
 assert.equal(certificate(book),false)
 book.drills|=7;persist()
 assert.ok(certificate(readSave()),'special courses retain original certificate')
 for(const id of [4,5,6]){
  setCourse(id);restartTraining()
  for(let i=0;i<890;i++)step()
  assert.equal(lessonDone,false,'idle cannot earn a lesson')
 }
 assert.equal(book.played,0)
 console.log('OK · '+n+' extra drills, retries, no passive wins, no ranking change')
}).catch(e=>{console.error(e.stack?.slice(0,1150));process.exitCode=1})
