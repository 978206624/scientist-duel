// Choreography consumes confirmed contacts only. A WeakMap keeps visual state
// out of both the physics objects and save data. Replay copies share frozen cues.
const grappleArt=(()=>{
 const cues=new WeakMap()
 const {sin,cos,min,max}=Math
 const smooth=t=>{t=cap(t,0,1);return t*t*(3-2*t)}
 const mix=(a,b,t)=>a+(b-a)*t
 // Time to pivot, lift at pivot, initial tuck, angular travel, impact weight.
 // The four pose beats are catch, load, release, recoil. Each entry specifies
 // the atlas key (6 low, 7 coil, 8 guard), body pitch, compression and reach.
 const tracks=[
  [.174,86,.12,1,1.15,[[2,.10,.04,22],[6,.24,.17,9],[3,-.32,-.04,4],[5,.25,.13,19]]], // 引力坠投
  [.100,47,.19,-1,.69,[[2,-.04,.03,15],[7,-.29,.04,-13],[3,.11,-.01,26],[4,-.06,.04,8]]], // 瞬时换位
  [.191,73,.10,1,.82,[[2,.11,.04,22],[1,.31,.11,24],[4,-.4,-.04,-4],[3,-.18,0,14]]], // 抛物线投
  [.235,96,.22,1,1.32,[[2,.21,.1,26],[6,.43,.22,32],[3,-.21,-.05,13],[4,.38,.18,33]]], // 巨猿摔
  [.147,62,.15,-1,.9,[[2,.09,.03,14],[8,.17,.14,5],[4,-.25,0,9],[3,.19,.06,28]]], // 磁暴投
  [.137,81,.23,1,.76,[[2,.03,.04,19],[1,-.16,.09,-11],[3,.34,.08,18],[5,-.14,-.02,-6]]], // 回身背摔
  [.187,39,.06,0,1.02,[[2,.08,.03,9],[7,-.16,.01,-9],[3,-.09,.02,8],[4,.09,.04,22]]], // 惯性甩投
  [.125,52,.18,-1,.86,[[2,.16,.04,12],[4,.03,.07,21],[1,-.27,.04,-13],[3,.17,.1,23]]], // 逆序背投
  [.232,63,.22,0,1.42,[[6,.26,.11,29],[2,.47,.24,27],[4,-.29,-.03,4],[6,.38,.24,29]]], // 抱腿摔
  [.202,78,.16,1,1.07,[[2,.24,.04,20],[1,-.19,.08,-7],[4,-.34,.02,17],[3,.25,.1,28]]] // 涡流旋投
 ]
 function remember(e,level){
  if(!e.grab||level!==2||!e.q.thrown||!e.q.hp)return
  const {p,q,m,dir}=e
  // The resolver has already swapped roots. Capture both starting anchors.
  const cue=Object.freeze({id:p.id,i:p.i,serial:p.serial,at:clock,dir,from:q.x,to:p.x,
   velocity:m.velocity,gravity:modifier(0)?1070:1600,recovery:p.atk})
  cues.set(p,cue);cues.set(q,cue)
 }
 function copy(live,frame){
  const cue=cues.get(live)
  if(cue&&clock-cue.at<1.6)cues.set(frame,cue)
 }
 function current(p){
  if(phase!=='fight')return
  const cue=cues.get(p)
  if(!cue||clock<cue.at||clock-cue.at>1.6)return
  if(p.i===cue.i)return p.serial===cue.serial&&p.atk&&p.type==='u'&&!p.stun?cue:null
  return p.impactAt===cue.at&&(p.down||p.thrown||p.y>0&&p.bounce&&!p.atk)?cue:null
 }
 function pose(p,v,m){
  const cue=current(p)
  if(!cue){
   if(v.strike?.throwing&&!p.hit){
    const pre=v.strike.pre,load=sin(Math.PI*cap(pre,0,1))
    const wind=tracks[p.id][5][1]
    v.pitch+=wind[1]*load*.48;v.compress+=wind[2]*load*.62
    v.dx+=wind[3]*load*.38
   }
   return
  }
  const age=clock-cue.at,id=cue.id
  const [pivot,lift,tuck,turns,weight,beats]=tracks[id]
  const t=cap(age/pivot,0,1),cross=smooth(t),arch=sin(Math.PI*t)
  if(p.i===cue.i){
   const phase=age<pivot?t*2:2+2*cap((age-pivot)/max(.04,cue.recovery-pivot),0,1)
   const k=min(3,Math.floor(phase)),morph=smooth(phase-k)
   const A=beats[k],B=beats[k+1]||[0,0,0,0]
   const idx=morph<.5?A[0]:B[0]
   v.key=idx<6?m.u[idx]:[m.low,m.coil,m.guard][idx-6]
   v.pitch=mix(A[1],B[1],morph)
   v.compress=mix(A[2],B[2],morph)
   v.dx=mix(A[3],B[3],morph)
   v.slide=(cue.from-p.x)*(1-cross)
   v.face=t<.54?cue.dir:p.dir
   v.narrow=1-arch*tuck
   v.lift+=arch*[4,13,8,2,6,11,0,3,0,8][id]
   if(id===6)v.wheel=cue.dir*cross*4.6
   if(id===1||id===4||id===7||id===9)v.trail=.8*arch
   return
  }
  if(p.down){
   const u=cap((.36-p.stun)/.36,0,1)
   const bounce=sin(Math.PI*min(1,u/.59))
   v.lift=weight*bounce*(p.id===6?5:16)
   v.compress+=.125*weight*cos(u*13)*Math.exp(-u*6)
   v.pitch-=.085*weight*bounce
   return
  }
  // Follow the actual vertical velocity through the apex, including low gravity.
  const flight=cap((cue.velocity-p.v)/(2*cue.velocity),0,1)
  const rise=smooth(flight/.5),drop=smooth((flight-.5)*2)
  const tight=sin(Math.PI*flight)
  v.slide=(cue.to-p.x)*(1-cross)
  v.face=t<.39?-cue.dir:p.dir
  v.hurt=true
  v.air=p.y+lift*arch
  v.compress=tuck*arch-.035*rise*(1-drop)
  v.narrow=1-.12*arch
  v.pitch=.125*arch-.07*drop
  v.key=p.id<2?57:flight<.35?m.hurt[0]:m.hurt[1]
  const spin=smooth((flight-.045)/.84)
  v.tumble=p.id===6?-.61*rise+.14*drop:
   -2*Math.PI*turns*spin-.58*arch-1.42*drop+([0,.35,.11,-.3,.19,-.21,.35,.2,-.47,-.31][id])*tight
  if(t<.39)v.tumble=-v.tumble
  if(id===1||id===7)v.trail=.64*arch
 }
 function landing(p){
  const cue=current(p)
  return cue&&cue.i!==p.i&&p.down?cap((.36-p.stun)/.24,0,1):1
 }
 function camera(){
  if(!prefs.shake||prefs.lite||view==='feed'||phase!=='fight')return
  for(const p of fighters){
   const u=landing(p)
   if(u>=1)continue
   const weight=tracks[cues.get(p).id][4]
   const k=sin(Math.PI*u)*Math.exp(-u*3)*weight
   const scale=.056*k
   c.translate(-720*scale,(-405*scale+17*k*sin(u*14)))
   c.scale(1+scale,1+scale)
  }
 }
 function paintThrow(p){
  const cue=current(p)
  if(!cue||cue.i===p.i||view==='feed')return
  const {id,dir}=cue,[pivot,lift,,,weight]=tracks[id]
  const age=clock-cue.at,col=palette[id],u=landing(p)
  const lite=prefs.lite||canvas.width<1200
  if(p.down){
   if(u>=1)return
   const r=(38+165*Math.sqrt(u))*weight
   c.save();c.translate(p.x,620);c.globalAlpha*=1-u
   oval(0,0,r,r*.147,col+'22',col,4)
   oval(0,0,r*.84,r*.104,null,'#fff5ca',2)
   if(!lite)for(let j=0;j<16;j++){
    const x=(j%2?1:-1)*(24+r*(.48+j%7*.13))
    const y=-(17+j%5*23)*4*u*(1-u)
    poly([x*.86,y*.79,x,y-5,x*1.03,y+3],j%3?col:'#fff3d2')
   }
   c.restore();return
  }
  const t=cap(age/pivot,0,1),a=sin(Math.PI*t)
  const x=mix(cue.to,p.x,smooth(t)),y=481-p.y-lift*a
  const flight=cap(age*cue.gravity/(2*cue.velocity),0,1)
  c.save();c.translate(x,y);c.scale(dir,1)
  c.globalAlpha*=.9*sin(Math.PI*flight)
  if(!lite){
   const r=130+35*a
   switch(id){
   case 0:
    for(let j=0;j<3;j++)oval(0,70+j*26,140-j*16,20,null,col,3)
    break
   case 1:case 7:
    for(let j=0;j<3;j++){
     const X=102+j*39
     if(id===1)oval(X,0,34,138,null,col,3)
     else for(let n=-3;n<=3;n++)rect(X,n*34,13+10*((n+j)%2),22,col)
    }
    break
   case 2:
    for(let j=-7;j<8;j++)oval(j*26,j*j*2-116,4,4,col)
    break
   case 3:
    for(let j=-1;j<2;j++)trace(10,n=>[-109+n*22,14*j-125+1.5*n*n],col,5)
    break
   case 4:
    for(let j=0;j<2;j++)trace(15,n=>[-148+n*21,97*(2*j-1)+19*sin(35*n+age*50)],j?ice:col,3)
    break
   case 5:case 9:
    for(let j=-1;j<2;j++)oval(0,j*35,r,46,null,col,2.5,(id===5?j*.8:.28)+age*3)
    break
   case 6:
    oval(0,0,r,55,'#1a124655',col,4,-.4)
    oval(0,0,r+18,62,null,'#deceff',2,-.4)
    break
   case 8:
    for(let j=0;j<6;j++){c.rotate(Math.PI/3);line(-58,110,58,110,col,5)}
    break
   }
  }
  signature(id,115,-72,54,age,col)
  c.restore()
 }
 return {remember,copy,current,pose,camera,paintThrow}
})()
