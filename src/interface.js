// UI surfaces are independent of the stage. A change of orientation never restarts a match.
let upright=false,pickerSheet=''
function responsiveMenu(){return ['select','home','courses','squads','rulebook'].includes(view)}
function sizeScreen(){
 const vertical=responsiveMenu()&&window.innerHeight>window.innerWidth
 const main=document.querySelector('main')
 if(vertical!==upright){main.classList.toggle('upright',vertical);upright=vertical}
 if(vertical){
  const box=document.querySelector('#viewport').getBoundingClientRect()
  const h=cap(Math.round(900*box.height/box.width),1600,2040)
  if(canvas.height!==h||canvas.width!==900){
   main.style.setProperty?.('--page-height',String(h))
   canvas.width=900;canvas.height=h
  }
 }else if(canvas.width===900||view!=='fight'&&canvas.width!==1440)renderSize(1440)
}
const violet='#ce9aff',amber='#ffbd4b'
function metal(y,h,kind=0){
 return grad(0,y,0,y+h,...(kind===1?['#fff3ff','#e6baff','#b078fa','#7f43df']:
  kind===2?['#fff6b4','#ffc449','#ff9227','#e95a15']:['#ffffee','#fff3bf','#ffcf5f','#ef8e25']))
}
function slant(t,x,y,w,h,col=white,align='left',lean=.125){
 c.save();c.translate(x,y);c.transform(1,0,-lean,1,0,0)
 c.font='900 '+h+'px Arial,"Noto Sans CJK SC","Microsoft YaHei",sans-serif'
 c.textAlign=align;c.lineJoin='round';c.strokeStyle=col;c.fillStyle=col;c.lineWidth=Math.max(.4,h*.022)
 c.strokeText(t,0,0,w);c.fillText(t,0,0,w);c.restore()
}
function orbitDial(x,y,r,col,tilt=-.32){
 c.save();c.translate(x,y);c.rotate(tilt)
 oval(0,0,r,r*.31,null,col,1.65)
 oval(0,0,r*.87,r*.87,null,col+'53',1.6)
 for(let j=0;j<60;j++){
  c.rotate(pi/30);rect(-1,r*.87,1.8,r*(j%5?.029:.07),col+'88')
 }
 for(const s of [-1,1]){
  glow(s*r,0,r*.35,col+'cc');oval(s*r,0,r*.04,r*.04,white,col,1)
 }
 c.restore()
}
function drawVS(x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.11)
 glow(0,0,128,'#ff9c29a0');c.shadowColor='#461600';c.shadowBlur=7;c.shadowOffsetY=6
 const g=metal(-78,152)
 poly([-105,-38,-45,-62,-50,-44,-54,17,12,-67,48,-73,-37,51,-81,67,-73,-36],g,'#ffefa1',2)
 poly([115,-61,83,-26,52,-28,31,-16,67,-12,84,4,55,38,2,62,-41,72,8,39,43,13,6,7,-4,-8,29,-43,67,-56],g,'#fff1ad',2)
 c.restore()
}
function actionFace(x,y,w,h,title,hot=false,size=35,arrow=true,active=true){
 const C=active?ink:hot?gold:white
 const cut=Math.min(h*.26,30)
 const path=[x+cut,y,x+w,y,x+w,y+h-cut,x+w-cut,y+h,x,y+h,x,y+cut]
 c.save()
 if(active){
  c.shadowBlur=hot?22:12;c.shadowColor='#ff9e3166';c.shadowOffsetY=4
  poly(path,grad(x,y,x+w,y+h,'#ffc141','#ffe591','#ffb73b','#ffda70'),hot?'#fffcea':'#ffe7a3',3)
  c.shadowBlur=0;c.shadowOffsetY=0
  poly([x+cut+7,y+4,x+w*.87,y+4,x+w*.52,y+h-4,x+10,y+h-4], '#fff9bb26')
  for(let i=0;i<2;i++){
   line(x+4+i*6,y+cut+12,x+cut+10+i*6,y+5,'#a8591699',3)
   line(x+w-4-i*6,y+h-cut-12,x+w-cut-10-i*6,y+h-5,'#a8591699',3)
  }
 }else poly(path,grad(x,y,x+w,y+h,hot?'#42315a':'#1a233c','#0d1429'),hot?gold:'#81609e',2)
 slant(title,x+w/2-(arrow?h*.25:0),y+h*.5+size*.355,w-h*(arrow?1.7:.5),size,C,'center')
 if(arrow)for(let i=0;i<2;i++){
  const X=x+w*.5+Math.min(w*.325,size*2.2)+i*h*.14,Y=y+h/2,r=h*.132
  poly([X-r*.6,Y-r,X,Y-r,X+r*.85,Y,X,Y+r,X-r*.6,Y+r,X+r*.26,Y],C)
 }
 c.restore()
}
// Normalized vector glyphs allow small, large and mirrored controls without bitmap labels.
function emblem(k,x,y,r,C){
 c.save();c.translate(x,y);c.scale(r/24,r/24);c.lineCap='round';c.lineJoin='round'
 const pen=(pts,w=3,col=C)=>poly(pts,null,col,w)
 const solid=pts=>poly(pts,C)
 const bg='#13213a'
 switch(k){
 case 'h':case 'retry':
  c.beginPath();c.arc(0,2,16,k==='h'?pi*.96:pi*.33,1.92*pi);paint(null,C,6)
  solid([6,0,22,-9,18,11]);break
 case 'l':
  poly([0,-21,18,-14,15,3,9,14,0,21,-9,14,-15,3,-18,-14,0,-21],null,C,3.8)
  solid([-11,-10,0,-14,11,-10,8,3,0,14,-8,3]);break
 case 'u':
  c.rotate(.38);pen([-14,15,-16,-3,-21,-10],6);solid([-15,21,-15,-6,-7,-12,11,-8,12,8,4,20])
  for(let i=0;i<4;i++)pen([-11+i*7,1,-9+i*7,-[13,21,19,12][i]],5)
  pen([9,4,21,-4],6);break
 case 'j':case 'k':
  c.rotate(k==='j'?.45:-.6);if(k==='j')c.scale(.87,.87)
  solid([-17,3,-16,-14,14,-14,17,2,11,14,10,20,-10,20,-12,12])
  for(let i=0;i<4;i++){
   c.beginPath();c.moveTo(-13+i*8,-1);c.lineTo(-13+i*8,-14-(i===1?3:i===3?-2:0));paint(null,bg,11);paint(null,C,8)
  }
  pen([-15,9,-18,1,-12,-4,1,0,-1,5,-8,4],9,bg)
  pen([-15,8,-18,1,-12,-4,1,0],5)
  pen([-11,14,10,14],2,bg);break
 case 'n':case 'm':
  c.rotate(k==='m'?-.6:-.27)
  solid([-17,-18,0,-18,2,-2,18,6,21,15,-18,15,-15,1])
  pen([-19,10,20,10],2.7,bg);pen([-6,2,2,-3],2.5,bg);pen([-1,5,7,0],2.5,bg);break
 case 'i':atom(0,0,22,C);break
 case 'b':solid([3,-23,-17,4,-3,4,-10,23,17,-7,4,-7,14,-23]);break
 case 'o':case 'combo':
  {const points=[];for(let i=0;i<20;i++){const a=pi*i/10,s=i%2?9:i%4?25:19;points.push(s*Math.sin(a),s*Math.cos(a))}
  solid(points);break}
 case 'damage':
  c.beginPath();c.moveTo(-4,20);c.bezierCurveTo(-30,7,-3,-6,-6,-23)
  c.quadraticCurveTo(4,-21,4,1);c.lineTo(13,-12);c.bezierCurveTo(24,18,5,19,2,20);paint(C)
  break
 case 'play':tile(-20,-15,40,30,null,C,3);solid([-6,-9,9,0,-6,9]);break
 case 'house':pen([-22,-1,0,-19,22,-1,0,-19]);pen([-16,-5,-16,18,-5,18,-5,3,5,3,5,18,16,18,16,-5,0,-17]);break
 case 'person':oval(0,-9,8,8,null,C,3);pen([-17,18,-15,8,-7,3,7,3,15,8,17,18]);break
 }
 c.restore()
}
