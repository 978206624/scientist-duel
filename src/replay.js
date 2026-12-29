// An in-memory record of the most recent round, sampled every five simulation steps.
// Replays draw immutable state and never re-run AI, scoring, audio or progression.
let tape=[],sampleStep=0,playhead=0,playing=false,rate=1,inspectBoxes=false,stepHold=false
const tapeHz=24,maxFrames=tapeHz*180
let clipStart=0,highlight=false
function clearTape(){tape=[];sampleStep=0;stepHold=false}
function sampleRound(){
 if(mode==='practice'||view!=='fight'||sampleStep++%5)return
 const pair=fighters.map(p=>({...p,keys:{...p.keys},inputs:null,history:null,echo:p.echo?{...p.echo}:null}))
 pair.forEach((copy,i)=>{
  if(copy.leap)copy.leap={...copy.leap}
  tails.set(copy,healthTrail(fighters[i]))
  grappleArt.copy(fighters[i],copy)
 })
 const cut=cuts[0]
 const snapshot={pair,clock,time,phase,winner,delay,zoom,focus,shake,flash,
  fx:fx.slice(-9).map(f=>({...f})),stormX,stormTick,
  cut:cut?{...cut,p:pair[cut.p.i],captured:false}:null}
 if(tape.length>=maxFrames)tape.splice(0,tapeHz)
 tape.push(snapshot)
}
// Keep the source tape intact. The clip includes the KO freeze and victory.
function finishFrame(){
 return tape.findIndex(f=>f.phase==='result'&&f.pair.some(p=>p.hp<=0))
}
function openReplay(clip=false){
 if(!tape.length)return
 const at=clip===true?finishFrame():-1
 highlight=at>=0;clipStart=highlight?Math.max(0,at-4*tapeHz):0
 playhead=clipStart;rate=1;playing=true;openView('replay')
}
function toggleReplay(){
 if(playhead>=tape.length-1)playhead=clipStart
 playing=!playing
}
function seekReplay(n){
 playing=false;playhead=cap(Math.floor(playhead)+n,clipStart,tape.length-1)
}
function canRetryNow(){return !activeRun&&['vs','trial','local'].includes(mode)}
async function quickRetry(){
 if(!canRetryNow()||!['results','replay'].includes(view))return
 await begin()
 if(view==='fight'&&phase==='intro')skipIntro()
}
function paintPlayback(frame){
 const live={fighters,clock,time,phase,winner,delay,zoom,focus,shake,flash,fx,cuts,stormX,stormTick}
 try{
  ;({pair:fighters,clock,time,phase,winner,delay,zoom,focus,shake,flash,stormX,stormTick}=frame)
  fx=frame.fx.map(f=>({...f}));cuts=frame.cut?[{...frame.cut}]:[]
  arena(0)
  if(cuts.length)cinematic(cuts[0])
  else{
   rect(0,0,1440,160,grad(0,0,0,160,'#030916ef','#03091600'))
   fighters.forEach(playerHUD)
   roundDial(false)
   if(phase==='result')label(winner<0?'平局':names[winner]+' 胜利',720,310,57,gold)
  }
 }finally{
  ;({fighters,clock,time,phase,winner,delay,zoom,focus,shake,flash,fx,cuts,stormX,stormTick}=live)
 }
}
function replayFrame(wall){
 if(playing)playhead=Math.min(tape.length-1,playhead+wall*tapeHz*rate)
 if(playhead>=tape.length-1)playing=false
 paintPlayback(tape[Math.floor(playhead)])
 targets=[]
 rect(0,638,1440,172,'#080e21ef')
 const sec=n=>(n/tapeHz).toFixed(1)
 const elapsedFrames=playhead-clipStart,total=tape.length-1-clipStart
 textFit((highlight?'终结回放':'本局回放')+'    /    ROUND 0'+round,58,679,338,24,ice)
 textFit(sec(elapsedFrames)+'  /  '+sec(total)+' 秒',1380,679,340,22,dim,'right')
 gauge(406,665,652,7,elapsedFrames/Math.max(1,total),gold)
 const actions=[[playing?'暂停播放':'继续播放',toggleReplay],['− 5 秒',()=>seekReplay(-120)],['+ 5 秒',()=>seekReplay(120)],['逐帧',()=>seekReplay(1)],
  [rate+' ×',()=>{rate=rate===1?.5:rate===.5?.25:1}]]
 if(canRetryNow())actions.push(['快速再战',quickRetry])
 actions.push(['回到结算',()=>openView('results')])
 const space=1360/actions.length
 actions.forEach(([name,fn],i)=>button(46+space*i,700,space-12,82,name,fn,!i,25))
}
function trainingKey(code){
 if(mode!=='practice'||lessonDone)return false
 if(code==='F6'&&advanced()){dummy=(dummy+1)%dummies.length;restartTraining();return true}
 if(code==='F2')inspectBoxes=!inspectBoxes
 else if(code==='F3')stepHold=!stepHold
 else if(code==='F4'){stepHold=true;practiceStep(1/120);if(lessonDone)stepHold=false}
 else return false
 return true
}
function boxOverlay(){
 if(!inspectBoxes||mode!=='practice'||lessonDone)return
 for(const p of fighters){
  const q=fighters[1-p.i],g=contactModel.model(p,q)
  const frame=(b,C)=>{
   rect(b.x,b.y,b.w,b.h,C+'26');c.strokeStyle=C;c.lineWidth=2;c.strokeRect(b.x,b.y,b.w,b.h)
  }
  if(g.bodies){
   frame(contactModel.push(q),'#9fa5ff')
   for(const b of g.bodies)frame(b,b.part==='head'?'#48f7ed':b.part==='legs'?'#a7ef68':'#58ffbd')
  }else frame(g.body,'#58ffbd')
  if(p.atk&&!p.hit||p.second&&p.atk)frame(g.hit,p.type==='u'?'#ff79db':g.open?'#ff655e':'#ffd05d')
 }
}
function trainingPanel(){
 fieldButton(409,235,158,49,inspectBoxes?'隐藏框 F2':'判定框 F2',()=>trainingKey('F2'))
 fieldButton(581,235,138,49,stepHold?'播放 F3':'冻结 F3',()=>trainingKey('F3'))
 fieldButton(733,235,138,49,'单步 F4',()=>trainingKey('F4'))
 fieldButton(885,235,142,49,'重置',restartTraining)
 if(!inspectBoxes)return
 const p=fighters[0],g=contactModel.model(p,fighters[1])
 const steps=v=>Math.max(0,Math.ceil(v*120-1e-6))
 const phaseName=p.dizzyLock?'眩晕':p.stun?'受击':p.guardLag?'格挡中':p.recover?'硬直':!p.atk?'待机':p.hit&&!p.second?'已命中':g.open?'有效':g.t<g.at?'起手':'收招'
 if(advanced()&&p.frames){
  const f=p.frames,r=p.blockReport
  const signed=value=>(value>0?'+':'')+value
  const seen=r&&r.serial===p.serial
  const form=p.skill.direction||(p.band==='near'?'近':'远')
  const info='起 '+f.start+'   有效 '+f.active+'   收 '+f.end
  tile(369,292,702,43,'#040a18e8',edge)
  textFit(form+' · '+phaseName,390,321,135,22,ice)
  textFit(info,689,321,296,23,white,'center')
  textFit((seen?'本次防差 ':'基准防差 ')+signed(seen?r.edge:f.adv),1046,321,185,22,seen?gold:dim,'right')
  return
 }
 const info=p.atk?(p.band==='near'?'近身  ':p.band==='far'?'远身  ':'')+'起手 '+steps(g.at*p.total)+'   /   有效窗 '+steps(activeSpan(p)*p.total)+'   /   剩余 '+steps(p.atk):'绿框受击   ·   黄框预览   ·   红框有效'
 tile(357,292,728,42,'#040a18d9',edge)
 textFit('1P  '+phaseName+'      '+info+'     ·    120 步/秒',721,321,697,20,white,'center')
}
