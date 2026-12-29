// One source per physical key/button/pointer, so a release never cancels another device.
const held=new Map(),pointers=new Map()
let padHistory=new Map(),stickId=null,padWarn=false,hoverId=-1
function clearControls(){
 held.clear();pointers.clear();stickPos=[0,0];stickId=null;buttons=[];hoverId=-1
}
function pressSource(source,k,i=0){
 if(held.has(source))return
 held.set(source,{k,i})
 input(k,true,i)
}
function releaseSource(source){
 const data=held.get(source)
 if(!data)return
 held.delete(source)
 if(![...held.values()].some(o=>o.i===data.i&&o.k===data.k))input(data.k,false,data.i)
}
function activate(index=cursor){
 const t=targets[index]
 if(!t)return
 t.fn();dirty=true
}
function nav(dx,dy){
 if(!targets.length)return
 const pos=t=>[t.x+t.w*.5,t.y+t.h*.5]
 const a=pos(targets[cursor]||targets[0])
 let best=-1,score=Infinity
 targets.forEach((t,i)=>{
  const [x,y]=pos(t),d=(x-a[0])*dx+(y-a[1])*dy,cross=Math.abs((x-a[0])*dy-(y-a[1])*dx)
  const s=d+cross*2.35
  if(d>1&&s<score){best=i;score=s}
 })
 if(best>=0){cursor=best;dirty=true}
}
function menuKey(code){
 if(code==='KeyR'&&['results','replay'].includes(view)&&canRetryNow()){quickRetry();return}
 if(view==='replay'&&code==='Space'){toggleReplay();return}
 if(code==='Enter'||code==='NumpadEnter'||code==='Space'){activate();return}
 if(code==='Escape'){goBack();return}
 if(code==='Tab'){cursor=(cursor+1)%Math.max(targets.length,1);dirty=true;return}
 if(view==='select'&&!pickerSheet){
  if(code==='KeyR'&&!fixedPair()){cpu=randomRival();dirty=true;return}
  if(/^Digit[123]$/.test(code)&&mode!=='local'&&mode!=='mirror'){setLevel(+code.at(-1)-1);return}
  if(code==='KeyQ'||code==='KeyE'){const step=code==='KeyQ'?-1:1
   if(mode==='trial')cycleTrial(step)
   if(mode==='vs'||mode==='local')cycleVenue(step)
   return}
  if(code==='KeyF'&&!fixedPair()){selectionSide^=1;dirty=true;return}
  if(['KeyA','KeyD','KeyW','KeyS'].includes(code)){
   const n=selectionSide?cpu:pick
   chooseFighter((n+10+({KeyA:-1,KeyD:1,KeyW:-5,KeyS:5})[code])%10);return
  }
 }
 if(['ArrowUp','KeyW'].includes(code))nav(0,-1)
 if(['ArrowDown','KeyS'].includes(code))nav(0,1)
 if(['ArrowLeft','KeyA'].includes(code))nav(-1,0)
 if(['ArrowRight','KeyD'].includes(code))nav(1,0)
}
function bindKey(code){
 if(code==='Escape'){binding=null;dirty=true;return}
 if(!allowedKey(code))return
 const side=subpage-2,old=mapping[side][binding]
 for(const row of mapping){const j=row.indexOf(code);if(j!==-1)row[j]=old}
 mapping[side][binding]=code;binding=null;persist();dirty=true
}
function keyboard(e){
 if(view==='feed'||view==='load'){
  if(['Enter','Space','Tab'].includes(e.code)||e.code?.startsWith('Arrow'))e.preventDefault()
  return
 }
 const code=e.code,source='kb'+code
 if(e.type==='keyup'){releaseSource(source);return}
 if(!code||e.metaKey||e.altKey||e.ctrlKey)return
 if(code.startsWith('Arrow')||code==='Space'||code==='Tab'||code==='Enter')e.preventDefault()
 if(e.repeat)return
 if(mapping.some(row=>row.includes(code))&&view==='fight')e.preventDefault()
 if(binding!==null){bindKey(code);return}
 if(code==='KeyT'){toggleSound();return}
 if(view!=='fight'||lessonDone){menuKey(code);return}
 if(code==='Escape'){pauseMatch();return}
 if(trainingKey(code)){e.preventDefault();return}
 if(phase==='intro'){skipIntro();return}
 if(mode==='practice'&&code==='Enter'){restartTraining();return}
 for(const i of mode==='local'?[0,1]:[0]){
  const index=mapping[i].indexOf(code)
  if(index>=0){pressSource(source,actions[index],i);return}
 }
 if(mode!=='local'&&code.startsWith('Arrow')){
  const k={ArrowLeft:'a',ArrowRight:'d',ArrowDown:'s',ArrowUp:'w'}[code]
  if(k)pressSource(source,k)
 }
}
function loc(e){
 const b=canvas.getBoundingClientRect()
 let u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height
 if(upright)return [u*900,v*canvas.height]
 return window.innerHeight>=window.innerWidth?[v*1440,(1-u)*810]:[u*1440,v*810]
}
function atTarget(x,y){return targets.findIndex(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)}
function stick(x,y){
 const pad=buttons[0];if(!pad)return
 const dx=(x-pad.x)/pad.r,dy=(y-pad.y)/pad.r
 const m=Math.max(1,Math.hypot(dx,dy))
 stickPos=[dx/m,dy/m]
 // An engaged up direction gets a small dead band for diagonal thumb drift.
 const up=held.has('joyw')?.34:.48
 const dir={a:dx/m<-.3,d:dx/m>.3,w:dy/m<-up,s:dy/m>.46}
 for(const k in dir)if(!dir[k])releaseSource('joy'+k)
 for(const k in dir)if(dir[k])pressSource('joy'+k,k)
}
function pointerDown(e){
 if(e.button>0)return
 e.preventDefault();canvas.focus({preventScroll:true})
 if(e.pointerType==='touch')touchSeen=true
 const [x,y]=loc(e),id=e.pointerId
 if(view==='layout'&&beginMove(e,x,y))return
 if(view!=='fight'||lessonDone){
  if(binding!==null){binding=null;dirty=true;return}
  const j=atTarget(x,y)
  if(j>=0){cursor=j;activate(j)}
  return
 }
 const menuIndex=atTarget(x,y)
 if(menuIndex!==-1){activate(menuIndex);return}
 if(phase==='intro'){skipIntro();return}
 if(!touchOn())return
 if(!buttons.length)buttons=touchLayout()
 for(const b of buttons){
  if(Math.hypot(x-b.x,y-b.y)>b.hit)continue
  if(b.k==='pad'&&stickId!==null)return
  canvas.setPointerCapture(id);pointers.set(id,b.k)
  if(b.k==='pad'){stickId=id;stick(x,y)}
  else pressSource('ptr'+id,b.k)
  return
 }
}
function pointerEnd(e){
 if(view==='layout'){endMove(e);return}
 const id=e.pointerId
 if(stickId===id){
  for(const k of 'adws')releaseSource('joy'+k)
  stickId=null;stickPos=[0,0]
 }
 pointers.delete(id);releaseSource('ptr'+id)
}
function pointerMove(e){
 if(view==='layout'&&drag){moveControl(e);return}
 const [x,y]=loc(e)
 if(e.pointerId===stickId){stick(x,y);return}
 if(e.pointerType==='touch')return
 const idx=atTarget(x,y)
 if(idx!==hoverId){
  hoverId=idx
  canvas.style.cursor=idx>=0?'pointer':'default'
  if(idx>=0&&(view!=='fight'||lessonDone)){cursor=idx;dirty=true}
 }
}
function hookInput(){
 window.addEventListener('resize',()=>{
  if(view!=='select'&&view!=='home'&&view!=='courses')return
  pickerSheet='';cursor=0;renderMenu();syncAccess()
 })
 window.addEventListener('keydown',keyboard)
 window.addEventListener('keyup',keyboard)
 window.addEventListener('blur',()=>{if(drag){drag=null;dirty=true}pauseMatch()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(drag){drag=null;dirty=true}pauseMatch()}})
 canvas.addEventListener('pointerdown',pointerDown)
 canvas.addEventListener('pointermove',pointerMove)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,pointerEnd)
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
}
const padKeys={0:'n',1:'m',2:'j',3:'k',4:'l',5:'u',6:'h',7:'i',10:'b',11:'o',12:'w',13:'s',14:'a',15:'d'}
function pollPads(){
 if(!navigator.getGamepads||padWarn)return
 let pads=[]
 try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected&&p.mapping==='standard')}catch{padWarn=true;return}
 if(padTotal!==pads.length){
  if(view==='fight'&&pads.length<padTotal)pauseMatch()
  for(const src of held.keys())if(src.startsWith('pad'))releaseSource(src)
  padTotal=pads.length;padHistory.clear();dirty=true
 }
 for(let j=0;j<Math.min(2,pads.length);j++){
  const p=pads[j],side=mode==='local'?(pads.length===1?1:j):0
  const x=p.axes[0]||0,y=p.axes[1]||0
  const axis={12:y<-.57,13:y>.57,14:x<-.43,15:x>.43}
  for(let i=0;i<16;i++){
   const src='pad'+p.index+'-'+i,down=!!(p.buttons[i]?.pressed||axis[i])
   if(down===!!padHistory.get(src))continue
   padHistory.set(src,down)
   if(!down){releaseSource(src);continue}
   if(binding!==null){if(i===1)goBack();continue}
   if(i===9&&view==='pause'){resumeMatch();continue}
   if(view!=='fight'||lessonDone){
    const key={0:'Enter',1:'Escape',9:'Enter',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'}[i]
    if(key)menuKey(key)
   }else if(i===9)pauseMatch()
   else if(padKeys[i]&&(mode==='local'||!j))pressSource(src,padKeys[i],side)
  }
 }
}
