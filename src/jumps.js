// A voluntary jump is the only movement driven by this controller. Backsteps,
// throws, knockbacks, wall bounces and retreats keep their original integrator.
const jumpMotion=(()=>{
 const names=['小跳','中跳','普通跳','大跳']
 // 120 Hz durations, ascending steps, horizontal units/s. Two heights × two takeoffs.
 const arcs=[[44,23,380],[48,25,650],[66,36,400],[74,40,625]]
 const gate=12/120,dipWindow=.20,buffer=7/120
 const axis=p=>+!!p.keys.d-!!p.keys.a
 const primed=p=>p.dipAt!==undefined&&clock-p.dipAt<=dipWindow+1e-8
 function press(p,key){
  if(key==='s'&&!p.y&&!p.atk&&!p.stun&&!p.roll&&!p.recover&&!p.guardLag)p.dipAt=clock
  if(key==='w'){
   p.jump=true
   p.jumpAxis=axis(p)
   // A fresh press near contact with the ground can carry through the landing.
   // Holding up never repeats, and recovery/stun are not bypassed.
   if(p.leap&&!p.atk&&!p.stun&&!p.recover)p.jumpUntil=clock+buffer
  }else if(p.jump&&(key==='a'||key==='d'))p.jumpAxis=axis(p)
 }
 function clear(p){
  delete p.dipAt;delete p.jumpAxis;delete p.jumpUntil
 }
 function release(p){
  if(p.leap&&p.leap.age<gate-1e-8)p.leap.held=false
 }
 function interrupt(p){
  if(p.leap||p.touchdown){delete p.leap;delete p.touchdown}
  if(p.jumpUntil!==undefined||p.dipAt!==undefined||p.jumpAxis!==undefined)clear(p)
 }
 function launch(p,attack=false,running=p.run){
  const powered=running||primed(p)
  const dir=axis(p)||p.jumpAxis||(powered?p.dir:0)
  const trap=p.trapped?(attack?445:450)/695:1
  const gravity=modifier(0)?1600/1070:1
  const kind=powered?1:0
  const held=!!p.keys.w
  p.leap={kind,dir,held,origin:p.x,age:0,scale:trap*gravity,height:trap*trap*gravity,
   speed:powered?902:860,cut:false,dive:false}
  p.v=p.leap.speed*trap
  p.block=p.crouch=false;p.run=false;p.land=0
  delete p.touchdown
  clear(p)
  if(!attack)p.dust=clock
 }
 function dive(p){
  if(p.leap)p.leap.dive=true
  p.v=-480
 }
 // Shared launch segment: upwards motion starts immediately. There is no input
 // wait and no position reset at the tap/hold decision. The fall is steeper.
 function vertical(p,dt){
  const j=p.leap
  if(!j||j.dive){
   p.y=Math.max(0,p.y+p.v*dt)
   p.v=p.y?p.v-(modifier(0)?1070:1600)*dt:0
   if(j)j.age+=dt
   return
  }
  j.age+=dt
  const t=j.age/j.scale
  if(!j.cut){
   if(!p.keys.w)j.held=false
   if(j.age+1e-8>=gate||t+1e-8>=gate){
    j.cut=true
    if(j.held)j.kind+=2
   }
  }
  const [length,apex]=arcs[j.kind],end=length/120,top=apex/120
  const base=gate*(j.speed-1300*gate),rise=top-gate
  const launch=(j.speed-2600*gate)*(j.kind<2?.46:1)
  const peak=base+.5*rise*launch
  let y,v
  if(t+1e-8>=end){p.y=p.v=0;return}
  if(t<gate){
   y=t*(j.speed-1300*t);v=j.speed-2600*t
  }else if(t<top){
   const u=(t-gate)/rise
   y=base+launch*rise*u*(1-.5*u);v=launch*(1-u)
  }else{
   const u=(t-top)/(end-top)
   y=peak*(1-u*u);v=-2*peak*u/(end-top)
  }
  p.y=y*j.height;p.v=v*j.height/j.scale
 }
 function land(p){
  if(!p.leap)return
  const {kind,dir,dive}=p.leap
  p.touchdown={kind,dir,dive,x:p.x}
  if(mode==='practice')p.lastJump={kind,dive,age:p.leap.age,at:clock}
  delete p.leap
 }
 function takeoff(p,ground,running){
  if(p.dipAt!==undefined&&!primed(p))delete p.dipAt
  if(p.touchdown&&!p.land)delete p.touchdown
  if(p.jumpUntil!==undefined&&clock>p.jumpUntil+1e-8)delete p.jumpUntil
  if((p.jump||p.jumpUntil!==undefined)&&ground&&!p.atk&&!p.guardLag&&!p.roll&&!p.leap&&
     (!p.block||!p.keys.l&&primed(p)))launch(p,false,running)
  p.jump=false
  if(p.jumpUntil===undefined&&p.jumpAxis!==undefined)delete p.jumpAxis
 }
 function travel(p,move,dt){
  const j=p.leap
  if(!j||p.stun||p.atk&&p.skill?.direction!=='上')return
  // Releasing the stick preserves the jump's momentum. Opposite input can brake.
  const drift=j.dir?j.dir*(move===-j.dir?.46:1):move*.66
  const speed=arcs[j.kind][2]
  p.x+=drift*speed*dt*(p.atk?.5:1)*(p.trapped?.54:1)*(p.chill?.56:1)
 }
 return {names,arcs,primed,press,release,clear,interrupt,launch,dive,vertical,land,takeoff,travel}
})()
