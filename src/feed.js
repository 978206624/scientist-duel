// 信息流演示只驱动临时的一局，不走 startRun / begin / 结算或回放写入。
const feedDemo=(()=>{
const $=s=>document.querySelector(s)
const feed=$('#feed'),duel=$('#duel'),viewport=$('#viewport'),cover=$('#coverArt')
const screen=document.createElement('canvas'),ctx=screen.getContext('2d',{alpha:false})
const crest=document.createElement('canvas'),plate=document.createElement('canvas')
const lives=Array.from(feed.querySelectorAll('.side'),el=>({value:el.querySelector('b'),bar:el.querySelector('i')}))
let inFeed=true,ready=false,feedStage=null,frame,feedTap,secondTap,enterPending=false
let fadeIn=0,feedQuality=1,resizePending=false,framesSeen=0,sampleStart=0
const initial={pick,cpu,difficulty,seed}
const pixelRatio=()=>window.devicePixelRatio||1
// A cut-in pauses the fight. Retain that small stage until the cut or layout changes.
const frozen=document.createElement('canvas')
let frozenCut=null
const faces=[]
function portrait(id){
 if(faces[id])return faces[id]
 const img=faces[id]=document.createElement('canvas')
 img.width=img.height=320
 img.getContext('2d').drawImage(portraits[id],0,0,320,320)
 return img
}
cover.addEventListener('load',()=>{if(inFeed)resizePending=true})

function demoStep(step){
 // 1P 也使用原 AI，动作通过普通输入队列处理。2P 由 tick 内部驱动。
 if(!cuts.length&&freeze<=0&&phase==='fight'){
  const [p,q]=fighters
  think(p,q)
  if(p.action){
   p.inputs.length=0
   p.inputs.push({k:p.action,dir:p.intent||'',until:clock+step})
   p.action=''
  }
 }
 tick(step)
}
function demoRound(){
 round=1;wins=[0,0];resetStat();setupRound();skipIntro()
 // 预演到第一次真实接触，沿用原有物理步长、伤害、特效和动作进度。
 for(let i=0;i<480&&!fx.length;i++)demoStep(1/120)
}
function draw(dt){
 const prev=c
 c=ctx
 try{
  const cut=cuts[0]
  if(cut&&cut===frozenCut)ctx.drawImage(frozen,0,0)
  else{
   arena(dt,true)
   if(cut){
    if(frozen.width!==screen.width||frozen.height!==screen.height){
     frozen.width=screen.width;frozen.height=screen.height
    }
    frozen.getContext('2d',{alpha:false}).drawImage(screen,0,0)
   }
   frozenCut=cut
  }
  feedHud()
 }finally{c=prev}
}
function openFeed(){
 feed.hidden=false;viewport.hidden=true
 inFeed=ready=true
 muted=true;mode='vs';pick=0;cpu=1;difficulty=difficulties[1];seed=210
 openView('feed')
 if(enterPending){enterSelect();return}
 // An image load event need not mean its pixels are ready. Decode only the
 // active pair's upcoming poses and portraits, without holding up first paint.
 for(const group of [actionArt,motionArt,atlases,portraits]){
  for(const id of [0,1])group[id]?.decode?.().catch(()=>{})
 }
 feed.prepend(plate,screen,crest)
 // Bound the first frame on high-DPI phones. Static art stays at native density.
 if(pixelRatio()>=1.8&&Math.min(window.innerWidth,window.innerHeight)<520)feedQuality=.85
 demoRound();backdrop();layoutFeed()
 if(frame)draw(0)
 if(window.requestIdleCallback)window.requestIdleCallback(()=>{if(inFeed&&ready){portrait(0);portrait(1)}})
 lastT=accumulator=0
}
function fail(){
 inFeed=ready=enterPending=false
 feed.hidden=true;viewport.hidden=false
}
function enterSelect(){
 if(!inFeed)return
 if(!ready){enterPending=true;return}
 inFeed=ready=false
 feed.hidden=true;viewport.hidden=false
 faces.length=0
 for(const layer of [plate,screen,crest,frozen]){layer.remove();layer.width=layer.height=1}
 cover.removeAttribute('src')
 feedStage=frame=feedTap=frozenCut=null
 // 恢复原来的选择与设置，未结算挑战由 book.run 继续管理。
 muted=!prefs.sound;pick=initial.pick;cpu=initial.cpu;difficulty=initial.difficulty;seed=initial.seed
 phase='intro';round=1;wins=[0,0];winner=-1;time=99;focus=720
 accumulator=lastT=clock=beat=freeze=shake=flash=zoom=slow=delay=0
 fighters=[];cuts=[];fx=[];resetStat();clearTape()
 menuArt();chooseMode('vs');renderMenu();syncAccess()
}

// 背景、人物立绘和渐变只在载入、转屏或调整分辨率时合成。
function layoutFeed(reframeOnly=false){
 const {width:w,height:h}=feed.getBoundingClientRect()
 const r=$('#feedUI').getBoundingClientRect(),cx=r.left+r.width/2
 if(!w||!h||!r.width||!r.height)return
 const portrait=h>=w,compact=portrait&&w/h>=2/3
 const ground=r.top+r.height*(portrait?(compact ? .711 : .672):.717)
 // 仅重绘擂台，不让整幅立绘、星空和底部按钮参与每帧重采样。
 const lite=feedQuality<=.75
 const width=lite?Math.min(Math.round(r.width*.935),portrait?310:454)
                 :Math.min(w,Math.max(496,Math.round(r.height*.962)),720)
 const ox=Math.max(0,Math.round(cx-width/2))
 const stageUp=lite?Math.min(249,r.height*(portrait ? .308 : .47)):Math.min(337,r.height*(portrait ? .38 : .51))
 const oy=Math.round(ground-stageUp)
 const height=Math.round(ground+Math.min(lite?46:66,r.height*.081))-oy
 const high=Math.min(pixelRatio()||1,2,Math.sqrt((feedQuality<1?158000:284000)/(width*height)))
 const density=lite?1:Math.max(1,high)
 const pixels=Math.min(pixelRatio()||1,2,Math.sqrt(1750000/(w*h)))
 frozenCut=null
 screen.width=Math.round(width*density);screen.height=Math.round(height*density)
 // 高倍屏降档时只对演示动作层做像素对齐。立绘与文字仍按设备分辨率显示。
 const pixelFit=lite&&pixelRatio()>=1.8
 ctx.imageSmoothingEnabled=!pixelFit
 screen.style.imageRendering=pixelFit?'pixelated':''
 Object.assign(screen.style,{left:ox+'px',top:oy+'px',width:width+'px',height:height+'px'})
 const room=Math.min(r.width,width-(width<w?(lite?20:46):0))
 frame={r,cx,ground,portrait,compact,density,center:720,scale:0,ox,oy,room,stageUp}
 if(!reframeOnly){
  plate.width=Math.round(w*pixels);plate.height=Math.round(h*pixels)
  const g=plate.getContext('2d',{alpha:false})
  g.scale(pixels,pixels)
  const wash=(y,end,...colors)=>{
   const grad=g.createLinearGradient(0,y,0,end)
   colors.forEach((col,j)=>grad.addColorStop(j/(colors.length-1),col))
   g.fillStyle=grad;g.fillRect(0,y,w,end-y)
  }
  g.fillStyle='#09061c';g.fillRect(0,0,w,h)
  crest.hidden=!portrait
  if(portrait){
   const s=Math.max((w+Math.abs(2*cx-w))/1440,Math.min(w/520,r.height*.55/623))
   const y=ground-623*s
   g.drawImage(bg,cx-720*s,y,1440*s,810*s)
   wash(y,y+165*s,'#09061c','#09061c00')
   wash(ground+28*s,ground+187*s,'#09061c00','#09061c')
   const hud=$('#vitals').getBoundingClientRect()
   const edge=hud.bottom+r.height*.042
   crest.width=plate.width;crest.height=Math.ceil(edge*pixels);crest.style.height=edge+'px'
   const art=crest.getContext('2d')
   art.scale(pixels,pixels)
   art.drawImage(bg,0,0,1440,408,0,0,w,edge)
   art.fillStyle='#08051a88';art.fillRect(0,0,w,edge)
   // 封面保留原图。用双人特写装饰实机画面，血条和开始按钮独立交互。
   const hasCover=cover.complete&&cover.naturalWidth===977&&cover.naturalHeight===1610
   feed.classList.toggle('coverReady',hasCover)
   if(hasCover){
    const titleWidth=Math.min(r.width*1.16,r.height*.49)
    const titleBottom=r.top+titleWidth*191/977
    const span=hud.top-titleBottom+18
    const width=Math.min(Math.max(w+Math.abs(2*cx-w),r.width*1.28),span*2.92)
    const height=width*395/977,top=hud.top-height+13
    // 只在进入或转屏时合成。透明边缘让不同屏宽下的特写自然接到擂台。
    const strip=(sourceY,rows,y,destWidth,fadeTop,fadeBottom)=>{
     const tile=document.createElement('canvas')
     tile.width=977;tile.height=rows
     const g=tile.getContext('2d')
     g.drawImage(cover,0,sourceY,977,rows,0,0,977,rows)
     g.globalCompositeOperation='destination-in'
     const masks=[[g.createLinearGradient(0,0,977,0),.125,.875],[g.createLinearGradient(0,0,0,rows),fadeTop,fadeBottom]]
     for(const [fill,lo,hi] of masks){
      fill.addColorStop(0,'#fff0');fill.addColorStop(lo,'white')
      fill.addColorStop(hi,'white');fill.addColorStop(1,'#fff0')
      g.fillStyle=fill;g.fillRect(0,0,977,rows)
     }
     art.drawImage(tile,cx-destWidth/2,y,destWidth,destWidth*rows/977)
    }
    art.fillStyle='#08051bbd';art.fillRect(0,0,w,edge)
    strip(289,395,top,width,.155,.735)
    // The live title now matches the menu. Keep the original cover file intact.
   }else{
    const size=Math.min(r.height*(compact ? .232 : .282),r.width*.71)
    const hi=hud.top-size*.715
    const face=document.createElement('canvas')
    face.width=face.height=Math.ceil(size*pixels)
    const ink=face.getContext('2d'),side=face.width
    for(let i=0;i<2;i++){
     const axis=cx+(i?1:-1)*r.width*.276
     const halo=art.createRadialGradient(axis,hi+size*.47,0,axis,hi+size*.47,size*.6)
     halo.addColorStop(0,i?'#9138f5':'#e66f19');halo.addColorStop(1,'#28135200')
     art.fillStyle=halo;art.fillRect(0,0,w,edge)
     ink.globalCompositeOperation='copy'
     ink.drawImage(portraits[i],0,0,side,side)
     ink.globalCompositeOperation='destination-in'
     for(const edge of [ink.createLinearGradient(0,0,0,side),ink.createLinearGradient(0,0,side,0)]){
      edge.addColorStop(0,'#fff0');edge.addColorStop(.095,'white')
      edge.addColorStop(.905,'white');edge.addColorStop(1,'#fff0')
      ink.fillStyle=edge;ink.fillRect(0,0,side,side)
     }
     art.drawImage(face,axis-size*(i ? .47 : .55),hi,size,size)
    }
    const shade=art.createLinearGradient(0,0,0,edge)
    for(const [stop,col] of [[0,'#04031af7'],[.17,'#09051bd7'],[.39,'#09051b00'],[.63,'#09051b00'],[.86,'#08051cf2'],[1,'#08051c']])shade.addColorStop(stop,col)
    art.fillStyle=shade;art.fillRect(0,0,w,edge)
   }
   const fade=art.createLinearGradient(0,hud.bottom-6,0,edge)
   fade.addColorStop(0,'white');fade.addColorStop(1,'#ffffff00')
   art.globalCompositeOperation='destination-in'
   art.fillStyle=fade;art.fillRect(0,0,w,edge)
  }else{
   const s=(ground+10)/623
   g.drawImage(bg,0,-10,w,810*s)
   wash(0,h*.29,'#04031bf0','#0b082180','#09061c00')
   wash(ground,h,'#06041900','#080619')
  }
  // 延伸底部星空，保持按键背后干净。
  for(let n=0;n<Math.round(w*.32);n++){
   const y=ground+Math.abs(Math.sin(n*14.23))*(h-ground)
   g.fillStyle=n%5?'#dfd4ff58':'#ffc8768f';g.fillRect((n*151.37)%w,y,n%3?1:2,1)
  }
 }
 feedStage=document.createElement('canvas')
 feedStage.width=screen.width;feedStage.height=screen.height
 feedStage.getContext('2d',{alpha:false}).drawImage(plate,-ox*density,-oy*density,w*density,h*density)
 // 把画布边缘的过渡预先烘成四条窄边，避免每帧做全屏遮罩。
 const sw=screen.width,sh=screen.height
 frame.rims=[]
 for(const [dx,dy] of [[0,1],[0,-1],...(width<w?[[1,0],[-1,0]]:[])]){
  const edge=Math.round(Math.min(sw,sh)*.069),x=dx<0?sw-edge:0,y=dy<0?sh-edge:0
  const border=document.createElement('canvas')
  border.width=dx?edge:sw;border.height=dy?edge:sh
  const d=border.getContext('2d')
  d.drawImage(feedStage,-x,-y)
  d.globalCompositeOperation='destination-in'
  const fade=d.createLinearGradient(dx<0?edge:0,dy<0?edge:0,dx>0?edge:0,dy>0?edge:0)
  fade.addColorStop(0,'white');fade.addColorStop(1,'#fff0')
  d.fillStyle=fade;d.fillRect(0,0,border.width,border.height)
  frame.rims.push({border,x,y})
 }
 resizePending=false
}
function feedCamera(dt){
 const {r,cx,ground,portrait,compact,density,ox,oy,room}=frame
 // 让出受击后仰、冲刺残影和镜头震动的空间，按安全区跟随双方。
 const [a,b]=fighters,x=p=>p.x+(p.lag||0)
 const pad=p=>p.stun||p.roll||p.spin&&p.y?198:148
 const left=Math.min(x(a)-pad(a),x(b)-pad(b)),right=Math.max(x(a)+pad(a),x(b)+pad(b))
 const mid=(left+right)*.5,range=right-left,rise=Math.max(a.y,b.y)
 const maxHeight=Math.min(frame.stageUp*.9,r.height*(portrait?(compact ? .375 : .328):.436))
 const wanted=Math.min(maxHeight/(355+rise),room/range)
 const smooth=1-Math.exp(-11*dt)
 if(!frame.scale){frame.center=mid;frame.scale=wanted}
 frame.scale+=(wanted-frame.scale)*smooth
 const z=prefs.shake&&zoom>.001?zoom:0
 const scale=Math.min(frame.scale,room/((range-18)*(1+z)),maxHeight/(320+rise)/(1+z))
 frame.center+=(mid-frame.center)*smooth
 const slack=Math.max(0,(room/(scale*(1+z))-range+18)/2)
 frame.center=Math.max(mid-slack,Math.min(mid+slack,frame.center))
 const cameraX=frame.center+(frame.center-focus)*z
 c.resetTransform();c.drawImage(feedStage,0,0)
 c.scale(density,density);c.translate(-ox,-oy)
 c.translate(cx-cameraX*scale,ground-(623+183*z)*scale)
 c.scale(scale,scale)
}
function feedHud(){
 const {r,cx,ground,density,ox,oy,room}=frame
 c.save();c.scale(density,density);c.translate(-ox,-oy)
 if(cuts.length){
  const size=Math.min(room/1440,frame.stageUp/810)
  c.save();c.translate(cx-720*size,ground-770*size);c.scale(size,size)
  cinematic(cuts[0]);c.restore()
 }
 for(const p of fighters){
  const life=lives[p.i]
  if(life.value.textContent!==String(p.hp)){
   life.value.textContent=p.hp;life.bar.style.transform='scaleX('+p.hp/100+')'
  }
 }
 const veil=phase==='result'?Math.min(1,Math.max(0,(1.57-delay)/.32)):fadeIn
 c.restore()
 for(const {border,x,y} of frame.rims)c.drawImage(border,x,y)
 // Blend into the same cached plate without changing the page's layer tree.
 if(veil>0){c.save();c.globalAlpha=veil;c.drawImage(feedStage,0,0);c.restore()}
}
function updateFeed(dt,t,step){
 if(!ready||document.hidden)return
 if(resizePending)layoutFeed()
 if(!frame)return
 // 慢设备只收紧演示的活动绘图区，保持原物理步长和每帧动作。
 if(feedQuality>.75){
  const samples=pixelRatio()>1.1?10:22
  if(!framesSeen)sampleStart=t
  if(++framesSeen===samples){
   if(t-sampleStart>(samples-1)*17.8){feedQuality=.75;layoutFeed(true)}
   framesSeen=0
  }
 }
 accumulator+=dt
 while(accumulator>=step){
  demoStep(step)
  // 在原回合切换前重开演示，禁止进入正式结算。
  if(phase==='result'&&delay<=1.24){
   demoRound()
   frame.scale=0;fadeIn=1
  }
  accumulator-=step
 }
 fadeIn=Math.max(0,fadeIn-dt*3.5)
 draw(dt)
}
window.addEventListener('resize',()=>{if(inFeed){resizePending=true;feedTap=null;framesSeen=0}})
document.addEventListener('visibilitychange',()=>{if(inFeed){lastT=performance.now();framesSeen=accumulator=0;feedTap=null}})

// 入口仅接受同一个主指针在按钮内完成的短按。移出、取消、多指均作废。
function cancelGesture(e){if(e.cancelable)e.preventDefault()}
for(const type of ['contextmenu','dragstart','gesturestart','gesturechange','gestureend','dblclick','wheel','touchmove'])
 document.addEventListener(type,cancelGesture,{capture:true,passive:false})
document.addEventListener('touchstart',e=>{
 if(e.touches.length>1)feedTap=null
 if(inFeed||e.target===canvas)cancelGesture(e)
},{capture:true,passive:false})
document.addEventListener('pointerdown',e=>{
 if(!inFeed){
  if(secondTap&&e.timeStamp-secondTap.t<330&&Math.hypot(e.clientX-secondTap.x,e.clientY-secondTap.y)<38){
   cancelGesture(e);e.stopPropagation()
  }
  return
 }
 feedTap=null
 if(e.button!==0||!e.isPrimary||!duel.contains(e.target))return
 feedTap={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
 duel.setPointerCapture(e.pointerId)
},{capture:true})
function isTap(e){
 return feedTap&&e.pointerId===feedTap.id&&Math.hypot(e.clientX-feedTap.x,e.clientY-feedTap.y)<=9
}
// 部分 WebView 在捕获生效前会把首次移动派发给按钮外层。
document.addEventListener('pointermove',e=>{
 if(feedTap&&(!isTap(e)||e.getCoalescedEvents?.().some(sample=>!isTap(sample))))feedTap=null
},{capture:true,passive:true})
document.addEventListener('touchmove',e=>{
 const touch=e.touches?.[0]
 if(feedTap&&touch&&Math.hypot(touch.clientX-feedTap.x,touch.clientY-feedTap.y)>9)feedTap=null
},{capture:true,passive:true})
duel.onpointercancel=duel.onlostpointercapture=()=>{feedTap=null}
duel.onpointerup=e=>{
 const tap=feedTap,valid=isTap(e)
 feedTap=null
 if(!valid||e.timeStamp-tap.t>380||!duel.contains(document.elementFromPoint(e.clientX,e.clientY)))return
 cancelGesture(e)
 if(e.pointerType==='touch')touchSeen=true
 secondTap={t:e.timeStamp,x:e.clientX,y:e.clientY}
 enterSelect()
}

return {portrait,open:openFeed,fail,update:updateFeed,camera:feedCamera}
})()
