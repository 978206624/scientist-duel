let lastT=0,accumulator=0,badFrames=0,lastAccess='',access=document.querySelector('#access')
function syncAccess(){
 const key=view+'|'+targets.map(t=>t.name).join('|')
 if(lastAccess===key)return
 lastAccess=key
 access.replaceChildren()
 targets.forEach(({name},i)=>{
  const btn=document.createElement('button');btn.textContent=name
  btn.addEventListener('focus',()=>{cursor=i;dirty=true})
  btn.addEventListener('click',()=>activate(i))
  access.appendChild(btn)
 })
}
function mainFrame(now){
 const wall=lastT?Math.min(.1,Math.max(0,(now-lastT)/1000)):0
 lastT=now
 if(view==='feed'||view==='load'){
  if(view==='feed')feedDemo.update(wall,now,1/120)
  requestAnimationFrame(mainFrame);return
 }
 pollPads()
 if(view==='fight'&&!paused&&!ended){
  if(prefs.quality===0&&canvas.width>960){
   badFrames=wall>.025?badFrames+1:Math.max(0,badFrames-1)
   if(badFrames>29){renderSize(960);badFrames=0}
  }
  if(prefs.quality===2&&canvas.width!==960)renderSize(960)
  if(prefs.quality===1&&canvas.width!==1440)renderSize(1440)
  accumulator=mode==='practice'&&stepHold?0:accumulator+wall
  while(accumulator>=1/120&&view==='fight'&&!ended&&!paused){
   practiceStep(1/120);sampleRound();accumulator-=1/120
  }
  if(view==='fight'){
   commentaryStep();arena(wall)
   combatHUD();syncAccess()
  }
 }
 if(view==='replay'){accumulator=0;replayFrame(wall);syncAccess()}
 else if(view!=='fight'){
  accumulator=0;badFrames=0
  if(resultAnimating)dirty=true
  if(dirty){renderMenu();syncAccess()}
 }
 requestAnimationFrame(mainFrame)
}
function boot(){
 document.querySelector('#hint').hidden=true
 hookInput();requestAnimationFrame(mainFrame);loadRoster()
}
boot()
