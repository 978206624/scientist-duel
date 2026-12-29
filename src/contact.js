// Geometry in arena coordinates, independent of draw rate, costume and effects.
// The hurt volumes follow the stance. Only the colliding pair is sent to impactMark.
const contactModel=(()=>{
 const {abs,min,max}=Math
 function push(p){return {x:p.x-61.5,y:513-p.y,w:123,h:110}}
 function pushOverlap(a,b){
  const u=push(a),v=push(b)
  return u.x+u.w>v.x&&u.x<v.x+v.w&&u.y+u.h>v.y&&u.y<v.y+v.h
 }
 function parts(p){
  const floor=623-p.y
  const crouch=p.crouch||p.atk&&p.skill?.direction==='下'&&p.type!=='k'
  const seated=p.id===6,tuck=p.leap&&abs(p.v)<250&&!p.atk
  const top=floor-(seated?224:crouch?189:tuck?229:285)
  const waist=floor-(crouch||tuck?63:94),neck=top+(seated?61:crouch?50:70)
  const lean=p.dir*(crouch?12:p.atk?6:p.run?10:0)
  return [
   {part:'head',x:p.x+lean-38,y:top,w:76,h:neck-top},
   {part:'chest',x:p.x-47,y:neck,w:94,h:waist-neck},
   {part:'legs',x:p.x-47,y:waist,w:94,h:floor-waist}
  ]
 }
 function model(p,q){
  const g=boxes(p,q)
  if(!advanced())return g
  const m=p.skill,grab=p.type==='u',air=m?.direction==='上'
  const rise=m?.direction==='下'&&p.type==='k',sweep=m?.direction==='下'&&m.foot
  const bodies=parts(q),reach=strikeRange(p),dir=p.dir
  const follow=p.linked&&q.bounce
  const t=cap(g.t/Math.max(.01,g.at),0,1)
  // Rear active area belongs to descending kicks only. A jump can also
  // naturally change sides before a move has started.
  const cross=air&&m.foot&&p.v<0&&dir*(q.x-p.x)<0
  let hit=g.hit
  if(grab){
   const width=Math.max(0,reach-47)
   hit={x:p.x+(dir<0?-width:0),y:450-p.y,w:width,h:112}
  }else if(m&&!follow&&!p.cast){
   const flight=p.id===2&&p.type==='n'&&m.direction==='后'
   const far=p.band==='far',heavy=isHeavy(p.type)
   const arc=trajectory(m,t),r=m.foot?34:heavy?38:30
   const riseY=rise?485-111*t:0
   let y=(sweep?cap(538+arc*.39,536,593):rise?riseY:air?466+arc:466+arc*.76)-p.y
   let a=far?Math.max(26,reach-167):12,b=Math.max(a+12,(reach-47)*(.42+.58*t))
   if(flight){
    const f=cap(g.t/(g.at+activeSpan(p)),0,1)
    b=40+(reach-87)*f;a=b-64;y=481-p.y-80*Math.sin(Math.PI*f)
   }
   if(cross){a=-Math.min(98,b);b=8}
   hit={x:p.x+(dir===1?a:-b),y:y-r,w:b-a,h:2*r}
   if(rise)hit.h+=77
   if(flight)g.projectile=hit
  }
  // A zero-area graze should not catch the edge of a hurtbox. Select the
  // most exposed region rather than assigning every seam to the head first.
  let body,area=0
  if(grab)body=bodies.find(b=>overlap(hit,b))
  else for(const b of bodies){
   if(sweep&&b.part!=='legs')continue
   const w=min(b.x+b.w,hit.x+hit.w)-max(b.x,hit.x)
   const h=min(b.y+b.h,hit.y+hit.h)-max(b.y,hit.y)
   if(w>0&&h>0&&w*h>area){area=w*h;body=b}
  }
  // All supers and confirmed airborne pursuits keep their original swept volumes.
  if((p.cast||follow)&&!grab){
   const accepted=overlap(g.hit,g.body)
   return {...g,bodies,valid:accepted,cross:false}
  }
  return {...g,hit,body:body||bodies[1],bodies,valid:!!body,cross}
 }
 return {model,parts,push,pushOverlap}
})()
