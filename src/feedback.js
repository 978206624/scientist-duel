// All marks are output data. Sample the actual overlapping region before the
// resolver swaps a throw, cancels an attack or advances a two-part punch.
function impactMark(e,msg,level){
 grappleArt.remember(e,level)
 const {hit,body}=e.geometry,{p,q,dir,m}=e
 const X=Math.max(hit.x,body.x),Y=Math.max(hit.y,body.y)
 const w=Math.max(0,Math.min(hit.x+hit.w,body.x+body.w)-X)
 const h=Math.max(0,Math.min(hit.y+hit.h,body.y+body.h)-Y)
 const x=X+w*(dir>0?.24:.76),y=Y+h*(e.low?.72:e.high?.26:.5)
 const zone=e.low||y+q.y>531?'leg':e.high||y+q.y<435?'head':'body'
 return {x,y,t:.46,s:msg,level,dir,theme:p.id,minor:m?.minor?m.direction:null,foot:m?.foot,zone,
  guard:e.guard,perfect:e.perfect,grab:e.grab,super:e.sup,finish:q.hp===0,
  target:q.i,serial:p.serial,at:clock,angle:Math.atan2(y-(460-p.y),Math.max(84,e.d))}
}
// Use only the existing render clock and the original shake envelope.
// Mirror on player side. The overscan keeps the rear plane inside the viewport.
function stageCamera(dt,demo){
 if(!prefs.shake){shake=0;return}
 if(zoom>.001){
  c.translate(-focus*zoom,-440*zoom)
  c.scale(1+zoom,1+zoom)
 }
 if(shake<=.3)return
 const f=fx[fx.length-1],age=f?Math.max(0,.46-f.t):.03
 const dir=f?f.dir:1,s=shake*(demo?.55:1)
 const amplitude=Math.min(16,s+(f?.minor&&!f.guard?2*Math.max(0,1-age*12):0)),kick=amplitude*(.72*Math.cos(age*57)+.28*Math.cos(age*89))
 const dx=dir*kick,dy=-Math.min(8,s*.55)*Math.sin(age*72+.65)
 const pad=amplitude/680
 c.translate(dx-720*pad,dy-405*pad)
 c.scale(1+pad,1+pad)
 shake*=Math.exp(-17*dt)
}
function drawImpact(f){
 const slam=f.grab&&f.level===2
 const u=cap(1-f.t/.46,0,1),L=f.level,B=f.guard&&L===0
 const C=f.minor&&!B?minorColor(f.theme,f.minor):f.perfect?'#a9faff':B?'#56bdff':f.theme===0?'#ff9c26':f.theme===1?'#5cdeff':palette[f.theme]
 const angle=f.grab?-.48:f.angle
 const fade=Math.max(0,1-u*1.52),small=prefs.lite||view==='feed'||canvas.width<1200
 if(fade>0){
  c.save();c.translate(f.x,f.y);c.scale(f.dir,1);c.rotate(angle)
  const force=(B?.75:.67+.23*L)*(f.finish?1.13:1)
  c.scale(force,force)
  c.globalAlpha=fade
  if(prefs.flash&&(!f.minor||!minorReduced()))glow(0,0,86+u*83,C+'bd')
  if(B){
   // A small shield on block, a second rim and four pointed facets on perfect guard.
   const r=40+105*u
   oval(9,0,r*.45,r,C+'28','#efffff',4)
   oval(8,0,r*.45+8,r+10,null,C,2)
   if(f.perfect){
    for(let n=0;n<4;n++){c.rotate(pi/2);poly([0,-6,9,0,0,r+48,-9,0],'#e8ffff',C,2)}
    oval(0,0,r*1.25,r*1.25,null,'#d8ffff',3)
   }
  }else if(f.minor){
   minorImpact(f,u,C)
  }else{
   // Silhouette first, bright enamel core second. Keep the contact readable on bright stages.
   const reach=1+u*.74,burst=cap(1-u*3,0,1)
   if(burst){
    c.save();c.globalAlpha*=burst
    c.scale(reach,reach)
    const points=[-90,0,-20,-8,-49,-38,-6,-17,5,-56,17,-14,68,-48,36,-9,116,1,34,9,65,42,13,17,4,56,-9,17,-58,39,-24,8]
    poly(points,C,'#1a1023c0',4)
    if(prefs.flash){c.scale(.72,.72);poly(points,'#fffee6')}
    c.restore()
   }
   if(L>=2||f.grab){
    const a=Math.sqrt(u),r=26+91*a
    oval(u*25,0,r*.58,r*1.18,null,C,4*(1-u),-.24)
    oval(u*25,0,r*.58+9,r*1.18+9,null,'#fff7d6',1.8,-.24)
   }
   const count=small?6+2*L:9+L*4
   for(let i=0;i<count;i++){
    const a=2.4*i+f.theme*.42,w=(1-u)*(2+i%4),d=24+(i%5)*17+164*u
    c.save();c.translate(65*u,179*u*u);c.rotate(a)
    poly([d*(.36+u),0,d,-w,d+20*(1-u),0,d,w],i%3?C:'#fff5c1')
    c.restore()
   }
   if(f.super&&!prefs.lite)signature(f.theme,0,0,54+u*97,u*1.6,C)
  }
  c.restore()
 }
 // Offset overlapping damage numbers in a chain without moving the point of impact.
 c.save()
 const pad=slam?121:67
 const a=Math.min(1,f.t*6),x=cap(f.x+f.dir*(15+u*32)*(f.serial%2?1:-1),pad,1440-pad)
 // Keep the names in the fighter's move label, away from the throw silhouette.
 const y=cap(Math.min(f.y-48,slam?302:353)-102*Math.sqrt(u)-(f.serial%2)*12,185,470)
 const message=slam?f.s.replace('背投 ',''):f.s
 c.globalAlpha=a;c.translate(x,y);c.rotate(-.075)
 const size=31+L*5+8*Math.max(0,1-u*6)
 c.font='italic 900 '+size+'px Arial,"Noto Sans CJK SC",sans-serif'
 c.textAlign='center';c.lineJoin='round';c.strokeStyle='#150e28';c.lineWidth=5
 c.strokeText(message,0,0)
 c.fillStyle=B?'#d5fbff':L===3?'#ffe195':'#fffbed';c.fillText(message,0,0)
 c.restore()
}
// Theme motifs shared by the super contact, winner gesture and knockout backdrop.
function signature(id,x,y,r,t,col){
 const sin=Math.sin,cos=Math.cos
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round'
 c.scale(r/60,r/60)
 const pen=(xy,col,w=2)=>{
  c.beginPath()
  for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
  paint(null,col,w)
 }
 switch(id){
 case 0:{
  for(let i=0;i<3;i++)oval(0,9+i*9,39-i*8+sin(7*t+i)*4,8,null,col,2)
  const y=-15-14*Math.sin(t*4)
  c.save();c.translate(0,y);c.rotate(-.27+.24*sin(t*4))
  for(let i of [-1,1])oval(7*i,0,13,17,grad(0,-18,0,17,'#ffe172','#f43520','#930f2a'),'#ffd974',1.4,-i*.25)
  pen([0,-12,4,-23],'#73371b',3);oval(11,-21,10,4,'#a4fb56',null,1,-.41)
  oval(-8,-6,3,4,'#fff2af');c.restore()
  break
 }
 case 1:{
  oval(0,0,43,43,'#08183799',col,3);oval(0,0,38,38,null,'#d3ffff',1)
  for(let i=0;i<12;i++){c.rotate(pi/6);pen([0,-36,0,-(i%3?31:28)],col,2)}
  pen([19,9,0,0,30*cos(t*10),30*sin(t*10)],'#e4feff',3);oval(0,0,4,4,col)
  break
 }
 case 2:
  for(let i=0;i<2;i++){
   const a=t*3+i*pi
   c.rotate(i?1.3:-.67);oval(0,0,59,18,null,col,2)
   oval(59*cos(a),18*sin(a),6,6,'#fff4bd',col,2)
  }
  glow(0,0,32,'#ffeb83');oval(0,0,10,10,'#ffe58c')
  break
 case 3:
  for(let i=0;i<9;i++){
   const a=i*.72+t*1.8,d=16+i*4
   c.save();c.rotate(a);c.translate(d,0);c.rotate(.51)
   poly([-13,0,0,-6,15,-2,6,6,-5,7],i%2?col:'#d7fc8d','#244934',1)
   pen([-10,0,10,-1],'#fffede',1);c.restore()
  }
  break
 case 4:
  for(let i=0;i<5;i++){
   c.rotate(pi2/5)
   const dx=12*sin(13*i+31*t)
   const path=[0,0,12,dx,21,-dx,25,dx*.6,44,-dx,65,0]
   pen(path,col,6);pen(path,'#f0ffff',2)
  }
  oval(0,0,9,9,'#edffff')
  break
 case 5:
  for(let i=0;i<3;i++){
   c.rotate(pi/3);oval(0,0,53,17,null,col,2)
   const a=t*6+i*2
   oval(53*cos(a),17*sin(a),5,5,'#fff9e7',col,1)
  }
  glow(0,0,39,col);oval(0,0,7,7,'white')
  break
 case 6:
  c.rotate(-.35);glow(0,0,70,col)
  oval(0,0,31,31,'#0b071a','#fff3ce',2)
  for(let i=0;i<4;i++)oval(0,2+i,63-4*i,12+3*i,null,i===2?'#fff1b8':col,2)
  for(let i=0;i<7;i++)oval(59*cos(i+t*3),16*sin(i+t*3),2,2,'white')
  break
 case 7:
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){
   const u=(t*.68+i*.23+k*.333)%1
   label((i+k+Math.floor(t*7))%2,-30+i*20,92*u-38,16,k===1?'#e1ffea':col)
  }
  break
 case 8:
  for(let i=0;i<3;i++){
   const a=i*pi2/3+t*1.6,x=36*cos(a),y=34*sin(a)
   rect(x-18,y-19,36,36,'#170d22');c.strokeStyle=col;c.lineWidth=2;c.strokeRect(x-18,y-19,36,36)
   label(['Fe','Au','H'][i],x,y+5,17,'#ffedbc')
  }
  break
 case 9:
  c.rotate(t*1.7)
  for(let i=0;i<5;i++){
   oval(0,0,55,21,null,i%2?col:'#ffe2a8',2,i*.63)
   oval(54*cos(i*.63),54*sin(i*.63),4,4,col)
  }
  break
 }
 c.restore()
}
function finishBackdrop(seconds){
 if(winner<0||time<=0)return
 const w=fighters[winner],q=fighters[1-winner],col=palette[w.id]
 const t=cap(seconds/.62,0,1),superFinish=w.atk&&w.type==='o'&&w.hit
 c.save()
 if(!prefs.lite){
  const blend=Math.sin(pi*t)
  c.globalAlpha=blend*(superFinish?.54:.29);rect(0,0,1440,810,'#070617')
  if(superFinish&&blend>.01){
   c.globalAlpha=blend*.65
   signature(w.id,q.x,464-q.y,142+94*t,t,col)
  }
 }
 if(seconds>.48){
  const u=cap((seconds-.48)/.55,0,1)
  c.globalAlpha=u*.6
  glow(w.x,442,294,col+'87')
  for(let k=0;k<2;k++)oval(w.x,621,112+36*u+k*11,18+k*4,null,col,3-k)
 }
 c.restore()
}
