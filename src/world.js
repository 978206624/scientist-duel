// Static architecture is cached once per arena. Only the hands, currents and dust move.
const skyTones=['#f5c677','#81ffe4','#ff906b','#ffcf86','#55ddeb','#d4a2ff']
function starLayer(n){
 for(let j=0;j<n;j++){
  const h=rollInt(j+77)
  const x=h%1440,y=rollInt(h)%564,s=j%19?1:2
  oval(x,y,s,s,j%4?'#e6faff6e':'#ffe2bd8c')
  if(!(j%73))glow(x,y,18,'#9dd6ff55')
 }
}
function cog(x,y,r,t,C){
 c.save();c.translate(x,y);c.rotate(t)
 for(let i=0;i<32;i++){
  c.rotate(pi/16);rect(-r*.048,r*.86,r*.096,r*.14,C)
  if(i%4===0)rect(-r*.045,0,r*.09,r*.84,C)
 }
 for(const [ratio,w] of [[.8,.19],[.16,.13],[.89,.009]])oval(0,0,r*ratio,r*ratio,null,C,w*r)
 c.restore()
}
function clockTower(){
 rect(0,0,1440,560,grad(0,0,0,552,'#100f24','#5d3641','#fe9a57'))
 starLayer(420);glow(720,318,492,'#ffcc8a87')
 for(let i=0;i<24;i++){
  const x=i*67,y=320+(i*331%173),h=i%4?30:108
  rect(x,y,69,580-y,'#1f1832')
  poly([x,y,x+33,y-h,x+69,y],'#1f1832')
  for(let k=0;k<5;k++)rect(x+8+k*11,y+24,5,13,k%2?'#edab644b':'#eba46899')
 }
 for(const s of [-1,1]){
  cog(720+s*406,356,193,.27,'#26192d')
  cog(720+s*658,258,116,.13,'#3d2534')
  for(let i=0;i<6;i++)rect(720+s*(320+i*32),0,4,560,'#23162c99')
 }
 const x=720,y=309
 oval(x,y,238,238,'#261b31','#c7805a',8)
 oval(x,y,215,215,grad(x,91,x,533,'#ffe8b1','#ffae5d','#a94836'),'#fce8ba',4)
 for(let i=0;i<60;i++){
  const a=pi2*i/60
  c.save();c.translate(x,y);c.rotate(a)
  rect(-2,-211,4,i%5?9:22,'#642e2a');c.restore()
  if(i%5===0)label(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],
   x+163*Math.sin(a),y+10-163*Math.cos(a),29,'#4c2730')
 }
 for(const r of [125,131,187,210])oval(x,y,r,r,null,'#673125',2)
 cog(720,309,115,.1,'#7a342d62')
}
function abyss(){
 rect(0,0,1440,563,grad(0,0,0,560,'#259faa','#104164','#071b37','#070e24'))
 for(let i=0;i<30;i++){
  const x=(i*341)%1700
  poly([x,0,x+35+i%8*17,0,x-274,560,x-439,560],grad(0,36,0,558,'#87faff11','#58bbff00'))
 }
 for(let j=0;j<6;j++){
  const x=-180+j*360
  oval(x,389,276,337,null,'#03142de6',34)
  oval(x,389,255,325,null,'#6ee4fb77',3)
 }
 for(let j=0;j<80;j++){
  const x=j*721%1457,y=390+j*91%136,h=8+j%9*5
  rect(x,y,h,568-y,'#041427')
  rect(x+h*.33,y-13,4,13,'#041427')
  oval(x+h*.33+2,y-11,2,2,'#5affe9')
  if(j%6===0)glow(x,y,48,'#00ecd939')
 }
 for(let x=0;x<1440;x+=72){
  rect(x,521,6,38,'#0e1c32');rect(x+6,531,26,3,'#95fbed88')
 }
 rect(0,517,1440,4,'#3eabc7')
}
function horizon(){
 rect(0,0,1440,560,grad(0,0,0,554,'#06071a','#351c4d','#100e23'));starLayer(1450)
 const x=720,y=316
 glow(x,y,552,'#ff925dbb')
 c.save();c.translate(x,y);c.rotate(-.16)
 for(let j=0;j<90;j++){
  const r=145+j*8
  oval(0,0,r,r*.096,null,j<12?'#ffdb9caa':j%3?'#fa964c29':'#bd9dec38',j%4+1)
 }
 oval(0,0,141,141,'#020410','#fff1cc',5)
 for(let j=0;j<22;j++)oval(0,0,144+j*1.6,144+j*1.6,null,j<5?'#ffecd082':'#feb16a32',2)
 for(let j=0;j<18;j++){
  const r=155+j*22
  c.beginPath();c.ellipse(0,0,r,9+j*1.5,0,0,pi)
  c.lineWidth=j<5?5:3;c.strokeStyle=j<5?'#ffe4bb':'#ffba7770';c.stroke()
 }
 c.restore()
 for(const s of [-1,1]){
  const x=720+640*s
  poly([x-120,540,x,189,x+122,540],'#0d1121','#8b67c779',3)
  line(x,200,x,538,'#b99aff',2);glow(x,218,60,'#bd9bff66')
  for(let n=1;n<=5;n++)oval(x,200+n*43,n*18,7,null,'#c6a0ff77',3)
 }
}
function cityExtras(){
 for(const s of [-1,1]){
  const x=720+s*500
  poly([x-77,553,x-21,219,x,124,x+20,219,x+77,553],'#0b1630','#60dcd076',3)
  for(let i=0;i<21;i++){
   const w=18+i*2.3;rect(x-w,226+i*15,w*2,4,i%4?'#419699':'#a0fff4')
  }
  line(x,126,x,250,'#aefff8',3);glow(x,136,82,'#89fff4b8')
  for(let j=0;j<3;j++)oval(x,235+j*26,74+j*21,9,null,'#79ffefa4',2)
 }
}
function peakExtras(){
 glow(720,270,292,'#ff9a4d77')
 oval(720,265,119,119,grad(0,146,0,399,'#fff9d4','#ff5a4f'))
 for(let i=0;i<23;i++)rect(500+i*71%240,283+i*4,120,1,'#982f5666')
 for(const s of [-1,1])for(let j=0;j<7;j++){
  const x=720+s*(j*117+232),y=452-(j*293)%131
  poly([x-153,554,x,y,x+180,554],'#231331','#e2857366')
  poly([x-61,y+40,x,y,x+78,y+44,x+21,y+22,x+5,y+33,x-10,y+15],'#e6c2b0ad')
 }
}
function environmentFX(){
 const C=skyTones[stageNo-1],t=clock
 if(stageNo===4){
  for(const [r,a] of [[89,.9+t*.028],[139,-1.6+t*.22]]){
   c.save();c.translate(720,309);c.rotate(a);poly([-7,24,-4,-r+26,0,-r,6,-r+27,8,24],'#21182d');c.restore()
  }
  oval(720,309,15,15,'#21182d',gold,3)
 }else if(stageNo===5){
  for(let i=0;i<48;i++){
   const x=(i*233+30*Math.sin(t+i))%1440,y=520-(i*51+t*(16+i%5*9))%518
   oval(x,y,3+i%6,3+i%6,null,'#adffff66',1.5)
  }
  for(let i=0;i<14;i++){
   const x=1540-(t*49+i*87)%1670,y=237+i*31%88+9*Math.sin(i+t*2)
   oval(x,y,18,5,'#06142785');poly([x+11,y,x+27,y-6,x+27,y+6],'#06142785')
  }
 }else if(stageNo===6){
  for(let j=0;j<37;j++){
   const a=t*(.26+(j%5)*.11)+j*8,r=215+j*91%501,x=r*Math.cos(a)
   oval(720+x,316+.13*r*Math.sin(a)-x*.16,2+j%5,2,'#ffe9b5b0')
  }
 }else if(stageNo===1){
  for(let j of [-1,1]){
   const a=t*.8*j,x=720+308*Math.cos(a),y=331+j*99*Math.cos(a)+47*Math.sin(a)
   glow(x,y,32,'#ffdaa2');oval(x,y,5,5,'#fff9d9')
  }
 }
 for(let n=0;n<38;n++){
  const x=(n*313+16*Math.sin(t+n)+18)%1440,y=625-(t*26+n*121)%470
  oval(x,y,1+n%3*.52,1.8,C+'ad')
 }
}
function fieldSignals(p){
 const col=colors[p.i]
 if(p.returnTime){
  oval(p.anchor,621,65,13,'#103555aa',ice,2)
  atom(p.anchor,543,19,ice);label(p.returnTime.toFixed(1),p.anchor,593,18,white)
 }
 if(p.echo){
  const r=p.echo,x=r.x
  const warn=r.track<=0
  const C=warn?'#ff9977':col
  rect(x-r.radius,205,r.radius*2,412,grad(0,205,0,617,C+'00',C+'59'))
  oval(x,618,r.radius,23,C+'35',C,3)
  oval(x,618,r.radius*cap(r.t/.55,.06,1),13,null,white,2)
  const pos=cap(x,161,1279)
  tile(pos-106,219,212,45,'#0a1022ee',C,2)
  textFit(r.label+'   '+r.t.toFixed(1)+'s',pos,250,190,23,C,'center')
 }
 if(p.vortex){
  glow(p.vx,520,142,'#9e7af599')
  for(let n=0;n<4;n++)oval(p.vx,520,77+n*8,14+n*6,null,'#c7b2ffb6',2,clock*1.95+n*.57)
  oval(p.vx,520,39,39,'#080623','#dac6ff',3)
 }
 if(p.barrier)oval(p.x,478-p.y,128,165,'#6bc8ff10','#8cdfffaa',3)
 if(p.chill)oval(p.x,622-p.y,111,13,'#88edff4d',ice,2)
 if(p.cast&&p.atk&&!p.hit&&1-p.atk/p.total<contactAt(p)){
  const progress=cap((1-p.atk/p.total)/contactAt(p),0,1)
  const end=cap(p.x+p.dir*p.cast.range,55,1385),from=Math.min(p.x,end),w=Math.abs(end-p.x)
  rect(from,607,w,6,col+'70');rect(p.x,607,(end-p.x)*progress,6,col)
  poly([end-6,601,end,587,end+6,601],col)
 }
}
function actor(p){
 c.save()
 const alt=book.skins[p.id]&&skinAvailable(p.id)&&(!p.i||mode==='local')||mode==='mirror'&&p.i
 if(alt&&'filter' in c)c.filter='hue-rotate(153deg) saturate(1.4)'
 if(alt)oval(p.x,621,110,17,null,ice,3)
 if(p.stun&&clock-p.impactAt<.21&&!p.down&&!p.thrown){
  const recoil=Math.sin(pi*(clock-p.impactAt)/.21)*(p.impactWeight||0)
  c.translate(0,620);c.transform(1,0,p.dir*recoil,1-recoil*.18,0,0);c.translate(0,-620)
 }
 if(p.roll&&canvas.width>960){
  for(let n=2;n>=1;n--){
   c.save();c.translate(-p.rdir*36*n,0);c.globalAlpha=.19/n;fighter(p);c.restore()
  }
 }
 fighter(p);c.restore()
 if(p.deflected&&clock-p.impactAt<.2){
  const t=(clock-p.impactAt)/.2
  c.save();c.globalAlpha=1-t
  for(let i=0;i<2;i++)oval(p.x+p.dir*69,458-p.y,26+t*42+i*11,55+t*86+i*22,null,ice,4-i*2,p.dir*.12)
  c.restore()
 }
 if(p.down&&p.stun>.16){
  const t=cap(1-p.stun/.36,0,1)
  c.save();c.globalAlpha=1-t
  oval(p.x,621,40+174*t,11+21*t,null,'#ffdda0',3);c.restore()
 }
 if(p.finisher&&phase==='result'&&delay>1.22){
  const a=1.9-delay
  for(let j=0;j<24;j++){
   const angle=j*2.4,r=114+a*700
   line(p.x+Math.sin(angle)*r,456+Math.cos(angle)*r,p.x+Math.sin(angle)*(r+68),456+Math.cos(angle)*(r+68),'#ffdf9b91',3)
  }
 }
}
