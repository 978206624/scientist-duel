function oval(x,y,r,h,col,edge,w=1,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,pi*2);paint(col,edge,w)}
function paint(col,s,w){if(col){c.fillStyle=col;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function poly(p,col,s,w=1){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(col,s,w)}
function grad(x,y,X,Y,...cs){let g=c.createLinearGradient(x,y,X,Y);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function label(t,x,y,size,f='white',a='center',font='bold'){c.font=font+' '+size+'px Arial,"Noto Sans CJK SC",sans-serif';c.textAlign=a;c.fillStyle=f;c.fillText(t,x,y)}
const halos=new Map()
function glow(x,y,r,col){
 let img=halos.get(col)
 if(!img){
  img=document.createElement('canvas');img.width=img.height=160
  const ctx=img.getContext('2d'),g=ctx.createRadialGradient(80,80,0,80,80,80)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(0,0,160,160)
  if(halos.size<128)halos.set(col,img)
 }
 c.drawImage(img,x-r,y-r,2*r,2*r)
}
function backdrop(){
const cOld=c;c=bg.getContext("2d");
rect(0,0,1440,810,grad(0,0,0,600,'#060517','#191338','#61427a','#16132e'))
for(let i=0;i<2000;i++){let x=artRandom()*1440,y=artRandom()*560;oval(x,y,artRandom()*1.6,1,'#fff9')}
glow(720,330,305,'#ffb986');glow(720,330,157,'#fff4bd')
if(stageNo>1){
 let city=stageNo===2,C=city?'#58ffe2':'#ff9861'
 rect(0,150,1440,405,grad(0,150,0,555,'#13152a00',city?'#168c99':'#bd453c'))
 for(let x=0;x<1440;x+=36){
 let h=80+Math.sin(x*.014)*54+(x*73%101)
 if(city){rect(x,554-h,36,h,'#102339');for(let y=561-h;y<553;y+=13)for(let a=4;a<32;a+=10)if(Math.sin(y*a)>0)rect(x+a,y,5,4,C+'88')}
 else poly([x-180,553,x,500-h,x+165,553],'#261733','#fa806544')
 }
}else for(let i=0;i<2;i++){c.save();if(i){c.translate(1440,0);c.scale(-1,1)}
let b=document.createElement('canvas');b.width=610;b.height=650;let d=b.getContext('2d');let n=i?cpu:pick;d.globalAlpha=.47;if(n===i)d.drawImage(pics[i],-5,-22,600,1066);else{if([4,7].includes(n)){d.translate(600,0);d.scale(-1,1)}d.drawImage(portraits[n],0,38,570,570)};d.globalAlpha=1;d.globalCompositeOperation='destination-in';d.fillStyle=grad(200,0,585,0,'white','#ffffffad','#fff0');d.fillRect(0,0,610,650);c.drawImage(b,0,0);c.restore()}
rect(0,0,1440,650,grad(0,0,0,650,'#060516','#09061b22','#0d09225a','#090619'))
for(let i=0;i<4;i++)oval(720,331,185+i*26,178+i*25,null,'#ffdf9680')
for(let j=0;j<120;j++){let a=j*pi/60;let r=j%5?198:210;poly([720+188*Math.cos(a),331+188*Math.sin(a),720+r*Math.cos(a),331+r*Math.sin(a)],null,'#ffe399aa',2)}
oval(720,331,116,116,grad(690,200,800,450,'#05051a','#221535','#823e51'),'#ffefbd',4)
for(let i of [-1,1])oval(720,331,325,49,null,'#ffe3a397',1.7,i*.31)
glow(643,244,65,'#fff3ab');oval(643,244,6,6,'white')
rect(0,553,1440,257,grad(0,553,0,810,'#594769','#211935','#080719','#050512'))
for(let i=-30;i<=30;i++)poly([720+i*58,553,720+i*130,810],null,'#cf9eff44')
for(let y of [555,577,611,662,737])rect(0,y,1440,2,'#c4acff44')
for(let r of [380,560,590,813,824])oval(720,641,r,r*.16,null,grad(0,0,1440,0,'#ffc764','#fff5cb','#bd77ff'),r==590?4:1)
rect(0,551,1440,4,grad(0,0,1440,0,...colors));rect(0,620,1440,190,grad(0,620,0,800,'#08071b00','#070617eb'))
c=cOld;scaledStage=null}
const frameRects=[[[3,3,126,188,63.0,1.6316],[243,3,125,192,62.5,1.6316],[483,3,124,195,62.0,1.6316],[723,3,123,188,61.5,1.6316],[963,3,172,191,86.0,1.6316],[1203,3,105,188,60.0,1.6316],[1443,3,84,189,46.0,1.6316],[1683,3,135,187,64.0,1.6316],[3,227,84,189,44.0,1.6316],[243,227,79,189,38.0,1.6316],[483,227,122,192,60.5,1.6316],[723,227,126,192,62.5,1.6316,95,-232],[963,227,162,192,66.5,1.6316,148,-245],[1203,227,127,192,63.0,1.6316],[1443,227,131,191,65.0,1.6316],[1683,227,151,184,81.0,1.6316,75,-219],[3,451,180,184,82.0,1.6316,150,-232],[243,451,146,191,72.5,1.6316,112,-232],[483,451,126,191,62.5,1.6316],[723,451,114,194,57.0,1.6316],[963,451,110,195,68.0,1.6316,60,-168],[1203,451,150,196,60.0,1.6316,139,-198],[1443,451,102,196,64.0,1.6316],[1683,451,125,182,62.5,1.6316],[3,675,110,192,67.0,1.6316,62,-202],[243,675,182,192,79.0,1.6316,158,-263],[483,675,180,189,80.0,1.6316,155,-129],[723,675,127,192,63.5,1.6316],[963,675,150,188,88.0,1.6316],[1203,675,176,188,115.5,1.6316],[1443,675,145,186,73.5,1.6316],[1683,675,143,182,71.5,1.6316],[3,899,128,192,63.5,1.6316],[243,899,134,190,66.5,1.6316],[483,899,134,190,66.5,1.6316,91,-237],[723,899,145,190,66.5,1.6316,120,-246],[963,899,134,190,66.5,1.6316],[1203,899,140,156,70.0,1.6316],[1443,899,134,137,67.0,1.6316],[1683,899,143,182,71.5,1.6316]],[[3,3,128,195,64.0,1.6316],[243,3,127,187,63.5,1.6316],[483,3,121,169,60.5,1.6316],[723,3,127,193,63.5,1.6316],[963,3,164,188,80.5,1.6316],[1203,3,98,188,56.0,1.6316],[1443,3,73,188,34.0,1.6316],[1683,3,140,185,69.0,1.6316],[3,227,84,184,48.0,1.6316],[243,227,77,188,39.0,1.6316],[483,227,129,194,64.0,1.6316],[723,227,131,191,63.5,1.6316,100,-214],[963,227,161,191,61.0,1.6316,155,-225],[1203,227,128,192,63.5,1.6316],[1443,227,151,191,75.0,1.6316],[1683,227,158,189,76.0,1.6316,126,-224],[3,451,207,183,75.0,1.6316,207,-201],[243,451,177,188,79.5,1.6316,151,-220],[483,451,138,192,68.5,1.6316],[723,451,128,195,64.0,1.6316],[963,451,104,197,62.0,1.6316,60,-139],[1203,451,154,195,55.0,1.6316,153,-200],[1443,451,97,195,63.0,1.6316],[1683,451,131,165,65.5,1.6316],[3,675,104,191,70.0,1.6316,47,-179],[243,675,175,193,80.0,1.6316,147,-282],[483,675,177,195,81.0,1.6316,147,-135],[723,675,138,187,69.0,1.6316],[963,675,135,191,67.0,1.6316],[1203,675,154,188,89.5,1.6316],[1443,675,155,187,87.5,1.6316],[1683,675,139,190,69.0,1.6316],[3,899,135,190,67.0,1.6316],[243,899,142,191,70.5,1.6316],[483,899,142,191,70.5,1.6316,104,-224],[723,899,152,191,70.5,1.6316,125,-237],[963,899,142,191,70.5,1.6316],[1203,899,135,162,67.5,1.6316],[1443,899,129,155,64.5,1.6316],[1683,899,128,182,64.0,1.6316]],[[3,3,232,279,116.0,1],[303,3,259,219,129.5,1],[603,3,267,242,133.5,1],[903,3,294,227,147.0,1],[3,303,249,272,124.5,1],[303,303,251,241,125.5,1],[603,303,202,226,101.0,1],[903,303,293,279,146.5,1],[3,603,294,224,147.0,1],[303,603,294,200,147.0,1],[603,603,294,236,147.0,1],[903,603,294,147,147.0,1],[3,903,287,270,143.5,1],[303,903,223,294,111.5,1],[603,903,294,276,147.0,1],[903,903,294,258,147.0,1]],[[3,3,227,286,113.5,1],[303,3,241,222,120.5,1],[603,3,276,244,138.0,1],[903,3,294,206,147.0,1],[3,303,245,263,122.5,1],[303,303,258,250,129.0,1],[603,303,237,233,118.5,1],[903,303,294,245,147.0,1],[3,603,294,243,147.0,1],[303,603,292,218,146.0,1],[603,603,245,292,122.5,1],[903,603,294,184,147.0,1],[3,903,257,283,128.5,1],[303,903,244,294,122.0,1],[603,903,287,292,143.5,1],[903,903,294,262,147.0,1],[3,1203,290,294,145.0,1],[303,1203,237,294,118.5,1],[603,1203,289,294,144.5,1],[903,1203,294,289,147.0,1]],[[3,3,206,291,103.0,1],[303,3,233,226,116.5,1],[603,3,269,242,134.5,1],[903,3,288,230,144.0,1],[3,303,262,279,131.0,1],[303,303,244,266,122.0,1],[603,303,227,218,113.5,1],[903,303,294,256,147.0,1],[3,603,188,294,94.0,1],[303,603,274,274,137.0,1],[603,603,260,294,130.0,1],[903,603,241,294,120.5,1],[3,903,283,261,141.5,1],[303,903,284,290,142.0,1],[603,903,277,294,138.5,1],[903,903,277,294,138.5,1]],[[3,3,214,286,107.0,1],[303,3,205,231,102.5,1],[603,3,268,247,134.0,1],[903,3,294,208,147.0,1],[3,303,259,269,129.5,1],[303,303,281,248,140.5,1],[603,303,197,222,98.5,1],[903,303,294,243,147.0,1],[3,603,284,285,142.0,1],[303,603,276,264,138.0,1],[603,603,281,285,140.5,1],[903,603,294,244,147.0,1],[3,903,294,213,147.0,1],[303,903,263,294,131.5,1],[603,903,294,267,147.0,1],[903,903,294,217,147.0,1],[3,1203,279,294,139.5,1],[303,1203,265,294,132.5,1],[603,1203,294,221,147.0,1],[903,1203,294,292,147.0,1]],[[3,3,221,286,110.5,1],[303,3,212,236,106.0,1],[603,3,240,253,120.0,1],[903,3,280,244,140.0,1],[3,303,277,282,138.5,1],[303,303,215,288,107.5,1],[603,303,207,235,103.5,1],[903,303,228,294,114.0,1],[3,603,255,274,127.5,1],[303,603,284,272,142.0,1],[603,603,259,260,129.5,1],[903,603,269,276,134.5,1],[3,903,257,294,128.5,1],[303,903,292,274,146.0,1],[603,903,275,287,137.5,1],[903,903,277,294,138.5,1]],[[3,3,206,294,103.0,1],[303,3,227,231,113.5,1],[603,3,256,267,128.0,1],[903,3,294,248,147.0,1],[3,303,245,280,122.5,1],[303,303,262,247,131.0,1],[603,303,211,228,105.5,1],[903,303,282,280,141.0,1],[3,603,258,284,129.0,1],[303,603,267,285,133.5,1],[603,603,288,278,144.0,1],[903,603,270,282,135.0,1],[3,903,214,293,107.0,1],[303,903,294,269,147.0,1],[603,903,294,277,147.0,1],[903,903,289,290,144.5,1]],[[3,3,266,280,133.0,1],[303,3,249,232,124.5,1],[603,3,266,253,133.0,1],[903,3,290,236,145.0,1],[3,303,286,275,143.0,1],[303,303,271,269,135.5,1],[603,303,215,212,107.5,1],[903,303,287,265,143.5,1],[3,603,275,262,137.5,1],[303,603,285,264,142.5,1],[603,603,272,266,136.0,1],[903,603,288,290,144.0,1],[3,903,239,238,119.5,1],[303,903,234,264,117.0,1],[603,903,233,281,116.5,1],[903,903,238,174,119.0,1],[3,1203,238,271,119.0,1],[303,1203,294,163,147.0,1],[603,1203,211,294,105.5,1],[903,1203,236,294,118.0,1],[3,1503,294,226,147.0,1]],[[3,3,221,294,110.5,1],[303,3,215,228,107.5,1],[603,3,277,258,138.5,1],[903,3,282,273,141.0,1],[3,303,254,285,127.0,1],[303,303,264,258,132.0,1],[603,303,187,215,93.5,1],[903,303,287,273,143.5,1],[3,603,285,276,142.5,1],[303,603,287,267,143.5,1],[603,603,262,292,131.0,1],[903,603,258,292,129.0,1],[3,903,277,267,138.5,1],[303,903,286,283,143.0,1],[603,903,275,235,137.5,1],[903,903,294,294,147.0,1],[3,1203,271,294,135.5,1],[303,1203,274,294,137.0,1],[603,1203,294,227,147.0,1],[903,1203,294,146,147.0,1]]]
const dojo=[null,null,
 [10,9,11,12,13,8,14,15],
 [8,9,11,12,13,16,14,10],
 [9,10,11,12,13,8,14,15],
 [9,8,10,12,13,16,11,15],
 [3,9,10,11,12,14,13,15],
 [10,9,11,12,13,8,14,15],
 [9,8,11,12,13,17,15,16],
 [9,10,14,12,16,8,18,15]
]
function dojoHeight(id,key){
 const heights=[null,null,[200,172,178,275],[154,154,109,206],[204,183,62,222],[178,177,49,238],[171,124,79,93],[203,194,119,215],[184,228,72,175],[191,207,165,236]]
 return heights[id]['jknm'.indexOf(key)]||177
}
function dojoFrame(p,id,progress,contact){
 const moveset=dojo[id],key=p.type,beat=Math.sin(clock*styles[id][1]*2.5+p.i)
 if(p.stun||phase==='result'&&winner===1-p.i)return p.down&&p.stun<.1?1:4
 if(p.block||p.roll)return 5
 if(!p.atk){
  if(phase==='intro'&&delay>.48||phase==='result')return moveset[7]
  if(p.y||p.v>0)return 6
  if(p.walk)return [2,3,2,1][Math.floor(Math.abs(p.cycle||0)*.85)%4]
  return beat<-.78?1:0
 }
 const stage=progress/contact,tail=(progress-contact)/(1-contact)
 if(key==='u'&&[3,5,8].includes(id))return moveset[5]+(stage<1?0:tail<.29?1:id===8?3:tail<.68?2:id===3?3:2)
 if('io'.includes(key))return stage<.83?moveset[7]:moveset[6]
 if(tail>.79)return 1
 if(id===6&&key==='n'&&stage>.29&&tail<.52)return stage<.75?7:tail<.2?14:11
 if(id===9&&key==='m')return stage<.37?19:stage<.61?8:stage<.83?13:tail<.28?16:tail<.54?17:19
 if(id===5&&'km'.includes(key)&&stage>.32&&stage<.83)return 17
 if(id===8&&key==='k'&&p.skill.direction==='前')return stage<.68?14:stage<.91?19:20
 if(id===2&&key==='k'&&p.skill.direction==='前')return stage<.8?7:14
 if(stage<.76)return key==='j'?id===7?8:0:key==='m'?id===4?8:6:7
 if(key==='j')return moveset[p.lights===2?1:0]
 if(id===2&&key==='m'&&tail>.3)return 12
 if(id===9&&key==='n'&&p.skill.direction==='前')return 11
 if(id===8&&key==='k'&&tail>.31)return 10
 if(id===6&&key==='j'&&tail>.3)return 8
 if(id===3&&key==='k'&&tail>.32)return 15
 if(key==='m'&&id===5&&tail>.36)return 19
 if(key==='n'&&id===9&&p.skill.direction==='下')return 19
 return moveset['knmu'.indexOf(key)+2]
}
function dojoDraw(p,id,cell,progress,contact,pre,force,highlight){
 const [left,top,width,height]=frameRects[id][cell],color=palette[id],key=p.type,
  chair=id===6,activeMove=p.atk&&!highlight,foot=activeMove&&p.skill?.foot,
  circular=activeMove&&(foot||[5,9].includes(id)),running=p.walk&&!p.y&&!p.atk,
  pulse=activeMove?Math.max(0,1-Math.abs(progress-contact)*(id===7?5:3.75)):0,
  beat=Math.sin(clock*styles[id][1]*2.5+p.i),idle=!p.atk&&!p.stun&&!p.block&&!p.walk&&!p.y,
  scale=Math.min(331/height,356/width,cell===1?1.15:cell===6?1.1:1.21),
  wide=width*scale,tall=height*scale,tip=activeMove?dojoHeight(id,key):195,
  sway=idle?(chair?2:id===2?14:7)*beat:0,steps=running?Math.abs(Math.sin((p.cycle||0)*1.4)):0,
  reach=Math.abs(p.x-fighters[1-p.i].x)/builds[id][0],
  lead=force*Math.max(-42,Math.min(57,reach-wide*.55-10))-pre*(id===7?9:28),edge=wide*.5+lead,
  flight=chair?0:running?steps*15:cell===6&&p.atk?16:activeMove&&id===9&&[14,18].includes(cell)?55:0
 c.save();c.translate(sway,-flight)
 if(p.down)c.scale(.88,.88)
 c.transform(1+pulse*(chair?.05:.105),0,pre*.13-force*.06,1-pre*.095-(idle?(chair?.013:.048)*(1-beat):0)+(idle&&cell===1?.12:0),0,0)
 const stamp=offset=>c.drawImage(atlases[id],left,top,width,height,lead-wide/2+offset,-tall,wide,tall)
 const trails=p.run||p.retreat?.72:pulse
 if(trails){
  for(let step=3;step>0;step--){
   c.globalAlpha=trails*(4-step)*.092
   stamp((p.retreat?1:-1)*step*(id===7?52:chair?48:33))
  }
  c.globalAlpha=trails*.77
  for(let index=0;index<10;index++){
   const pos=-55-index*19%83,level=-39-(index*71)%211
   if(id===7)label((index+Math.floor(clock*24))%2,pos-10*index,level,19,color)
   else poly([pos,level,pos-48-index*11,level+13,pos,level+4],color)
  }
 }
 c.globalAlpha=1;stamp(0)
 if(highlight){c.globalCompositeOperation='lighter';c.globalAlpha=.65;stamp(0)}
 if(chair&&cell!==14){
  const radius=wide*.24,wheelX=lead-wide*.225,wheelY=-tall*.245
  c.save();c.translate(wheelX,wheelY);c.rotate((p.cycle||0)+progress*18)
  c.globalAlpha=Math.min(1,(running?.7:0)+pulse)
  for(let spoke=0;spoke<10;spoke++){
   c.rotate(pi/5);poly([0,0,radius,0,radius,3],color)
  }
  oval(0,0,radius,radius,null,'#f0e3ff',4);c.restore()
 }
 if(pulse&&!'io'.includes(key)){
  c.globalCompositeOperation='lighter';c.globalAlpha=pulse*.82
  c.save();c.translate(edge-166,-tip);c.rotate((progress-contact)*(circular?5:1))
  for(let band=-1;band<=1;band++){
   const radius=152+band*14,paintColor=band?color:'#fff8db'
   if(circular||key==='k'||id===3||id===4){
    const arc=id===9?3.8:id===5?2.8:id===3?1.1:1.85
    c.beginPath();c.arc(0,0,radius,-arc,.16);c.arc(0,0,radius-(band?3:7),.16,-arc,true);paint(paintColor)
   }else poly([163,band*10,73,band*15+5,-115,band*21+8,79,band*15-2],paintColor)
   if(id===4){c.beginPath();for(let point=0;point<14;point++)c.lineTo(176-point*16,band*20+18*Math.sin(point*21+clock*57));paint(null,paintColor,3)}
  }
  c.restore();glow(edge,-tip,48,color+'a8')
 }
 c.restore();return [edge,-tip-flight]
}

function motionFrame(p,id){
 if(phase==='result'&&winner>=0)return winner===p.i?36:29
 if(phase==='intro'&&delay>.48)return delay>1.05?32:35
 if(p.roll)return 32
 if(p.stun)return 28+Math.min(2,Math.floor(3*(1-p.stun/p.hurtTime)))
 if(p.atk){
  const at=p.skill?.at??.40,progress=1-p.atk/p.total,after=(progress-at)/(1-at),
   offset=({j:10,k:14,n:19,m:23,u:14,i:33,o:33})[p.type],heavy=offset===14||offset===23
  if(progress<at)return offset+(progress>=at*.51?1:0)
  return offset+(heavy?(after<.29?2:after<.63?3:4):after<.46?2:3)
 }
 if(p.y||p.v>0)return 37+(p.v>365?0:p.v>-245?1:2)
 if(p.block||p.brace>.35)return p.brace>.72?32:31
 if(p.walk&&p.gait>.08)return 4+Math.floor(((p.cycle||0)/(2*pi)%1+1)%1*6)
 return Math.floor((clock*(3+styles[id][1]*.42)+p.i*2)%4)
}
// 待机倾角、呼吸频率、起伏、步幅、轻拳/重拳/必杀的拳端落差、后仰、格挡倾角、蓄力、出手时刻
function fighter(p,highlight){
 const {i,x,y,dir,atk,type,block,stun}=p,id=i?cpu:pick,C=colors[i],
 [sx,sy]=builds[id],[lean,hz,,step,jab,heavy,cast,kick,guard,wind,start]=styles[id],
 S=Math.sin,K=Math.cos,t=clock*hz+i,b=S(t),r=atk?1-atk/p.total:0,
 kicking=!!atk&&p.skill?.foot,move=kicking?0:type==='j'?1:type==='k'?2:5,
 contact=p.skill?.at??.40,
 launch=contact*(.49+start*.6),
 ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},
 ramp=(a,z)=>ease((r-a)/(z-a)),
 snap=ramp(launch,contact),settle=Math.max(0,(r-contact-.15)/(.85-contact)),
 pre=atk?ramp(0,launch)*(1-snap):0,
 spring=Math.sin(settle*12)*Math.exp(-5*settle),
 force=atk?snap*(1-ease(settle*1.65)):0,
 drive=force*(1+.09*ramp(launch,contact)*(1-ramp(contact,contact+.1)))-.34*spring,
 roll=p.roll?1-p.roll/.43:0,tuck=ease(roll/.21)*ease((1-roll)/.22),
 land=p.land?Math.sin((.24-p.land)*34)*Math.exp(-12*(.24-p.land)):0,
 brace=p.brace||0,walk=p.gait||0,cycle=p.cycle||0,
 stride=walk*S(cycle),chair=id===6,
 age=clock-(p.impactAt??-5),pulse=Math.exp(-9*age)*K(31*age),recoil=stun?.48*ease(stun/.16)+.68*pulse:0,
 pose=phase==='result'?(winner<0?0:winner===i?5:3):phase==='intro'&&delay>.48?(delay>1.05?4:5):p.roll?4:stun?3:atk?move:brace?4:0,
 lift=chair?0:id===1?(1+b)*2+force*9:0,
 reach=pose===1?jab:pose===2?heavy:cast,
 strike=!!atk&&snap>.16&&force>.18,
 slope=strike&&p.skill?trajectory(p.skill,Math.min(1.35,r/contact))*force:strike?force*(reach+(id===9?42*S(r*2*pi-.43*2*pi):0)+(id===4?6*S(clock*57):0)):0
 oval(x,621,111*sx,14,'#060416cb');glow(x,516-y,174,C+'45')
 if(armored(p)){
  const hot=age<.14
  glow(x,465-y,225,hot?'#fff8b8ff':'#ffb52199')
  for(let j=0;j<3;j++)oval(x,613-y-j*6,127+j*9+S(clock*16)*5,17+j*3,null,hot?'#fffbd4':'#ffce55cc',3)
  for(let j=0;j<18;j++){
   let u=(clock*1.6+j*.381)%1,X=x+K(j*17)*(123-34*u),Y=611-y-320*u
   poly([X-2,Y,X+3,Y,X+9,Y-42*(1-u)],'#ffe58bee')
  }
 }
 c.save();c.translate(x+(p.lag||0),623-y-lift);c.scale(dir*sx,sy)
 if(id>=2&&p.down&&stun){c.translate(0,-86);c.rotate(-1.48*Math.min(1,stun/.11));c.translate(0,149)}
 if(p.spin&&stun){c.translate(0,-145);c.rotate(-p.spin*Math.sin(Math.min(1,.12+.88*age/p.hurtTime)*pi)**.55);c.translate(0,145)}
 if(p.stun&&p.thrown&&p.y){c.translate(0,-155);c.rotate(2*pi*(1-p.stun/p.hurtTime));c.translate(0,155)}
 if(p.roll){c.scale(1-.32*tuck,1-.39*tuck);c.translate(0,-155);c.rotate(p.rdir*dir*2*pi*ease(roll));c.translate(0,155)}
 if(phase==='result'&&winner>=0&&winner!==i)c.rotate(-1.38*Math.min(1,(2.35-delay)*3))
 const frame=id<2?motionFrame(p,id):dojoFrame(p,id,r,contact),[left,top,width,height,anchor,scale,tipX,tipY]=frameRects[id][frame],
  dx=drive*(chair&&kicking?33:step*.4)-pre*wind*.25-recoil*6,
  tilt=(lean*.35+b*.48-pre*1.5+drive*1.3+stride*.8-kick*.23*recoil+brace*guard*.25)/57
 c.translate(dx,0);c.transform(1,0,-tilt,1-land*.022,0,0)
 if(prefs.flash&&stun>.16&&Math.floor(clock*23)%2)glow(0,-165,145,'#fffbd58a')
 let X=(width-anchor)*scale-12,Y=(pose===2?-222:-248)+slope
 if(kicking){
  const m=p.skill,sweep=m.direction==='下',angle=sweep?.46:m.direction==='上'?(m.heavy?.62:.34):-.23+m.dy*.007,
   arc=1.19+(angle-1.19)*force+(sweep?0:slope*.003),length=(m.range-65)*force
  X=chair?105+length*.45:19+length*K(arc)
  Y=chair?-33-22*force:(-109+length*S(arc))*(sweep?1-.24*force:1)
 }
 if(tipX!=null){X=tipX;Y=tipY}
 if(strike&&p.skill?.direction&&!chair&&!(id<2&&kicking&&p.skill.direction==='下')){
  const pivot=kicking?-109:-222
  c.translate(0,pivot);c.rotate(Math.atan2(slope,215)*(kicking?.62:.42));c.translate(0,-pivot)
 }
 const sample=id<2&&!highlight&&phase==='fight'
 const sweep=sample&&atk&&p.skill?.direction==='下'&&kicking
 const custom=id<2&&atk&&!highlight&&!p.skill?.direction&&'jknmio'.includes(type)
 if(id>=2){
  const tip=dojoDraw(p,id,frame,r,contact,pre,force,highlight)
  X=tip[0];Y=tip[1]
 }else if(sample&&(sweep||!atk&&!p.roll&&!(stun&&(p.thrown||!p.down&&!p.bounce&&Math.abs(p.spin||0)<.4))&&(!p.walk||p.run||y||stun)&&(!block||p.crouch))){
  const beat=clock*(id?13:10)+i,bob=.5+.5*S(beat),run=p.run&&!stun&&!y
  const cell=sweep?(r<contact*.77||r>.78?4:6):stun?(p.down?(stun<.095?4:8):7):y||p.v>0?5:p.crouch?4:run?[0,1,2,1][Math.floor(clock*16)%4]:3
  const size=[310,312,391,321,277,291,404,345,386][cell]
  c.save()
  if(cell===3){c.translate(5*S(beat-.6),-4*bob);c.transform(1+.025*(1-bob),0,-.036*S(beat),.91+.08*bob,0,0)}
  if(cell===5)c.rotate(p.retreat?.23:-.12)
  if(cell===6)c.translate(53*force,0)
  if(run)c.translate(0,-12*Math.abs(S(clock*13)))
  for(let trail=run||p.retreat&&!stun?3:0;trail>=0;trail--){
   c.globalAlpha=trail?.085*(4-trail):1
   c.drawImage(motionArt[id],cell%3*320,Math.floor(cell/3)*320,320,320,-size/2+(p.retreat?1:-1)*trail*37,-size+2,size,size)
  }
  c.restore()
 }else if(custom){
  const power='io'.includes(type),foot='nm'.includes(type),second=id===1&&type==='k'&&r>.48
  const hit=second?.61:contact,delta=r-hit
  const key=power?8:foot?6:type==='j'?(p.lights===2?2:1):second?5:4
  let cell=delta<-.065||r>.84?(power?7:type==='k'?3:0):key
  if(!id&&type==='k'&&r>.59&&r<.84)cell=5
  const size=320,col=id?'#66eaff':'#ffb439',burst=Math.max(0,1-Math.abs(delta)*3.7)
  c.transform(1+burst*(type==='n'?-.12:.075),0,pre*.14-drive*.045,1-pre*.13,0,0)
  const up=cell===6?(type==='n'?8:48):cell===5&&id?52:cell===4?22:0
  const leftEdge=cell===0||cell===7?-142:-145+burst*30
  function stamp(offset){
   c.drawImage(actionArt[id],cell%3*size,Math.floor(cell/3)*size,size,size,leftEdge+offset,-350-up,350,350)
  }
  c.save()
  if(burst){
   for(let j=3;j;j--){c.globalAlpha=burst*(4-j)*.105;stamp(-j*(id?55:34))}
   if(power||'km'.includes(type))for(let j=0;j<13;j++){
    const y=-35-(j*53)%244,x=-85+((j*73)%150)
    poly([x,y,x-100-j*11*burst,y+8,x,y+3],col)
   }
  }
  c.globalAlpha=1;stamp(0)
  if(burst&&!power){
   c.globalAlpha=burst
   if(foot||type==='k'){
    c.save();c.translate(24,-164)
    const a=foot?-.72:id?-.95:.38
    for(let j=0;j<3;j++){
     let rad=179+j*12
     c.beginPath();c.arc(0,0,rad,a-1.95,a);c.arc(0,0,rad-3-j*2,a,a-1.95,true);paint(j===1?'#fffde1':col)
    }
    if(!id){
     let angle=a+Math.min(0,delta*7)
     c.translate(202*K(angle),202*S(angle));glow(0,0,45,'#ff7b17')
     for(let j of [-1,1])oval(j*6,0,12,16,grad(0,-17,0,16,'#ffaf52','#f72222','#830929'),'#fff1b7',1,j*.22)
     oval(5,-19,10,4,'#acff59',null,1,-.6)
    }
    c.restore()
   }else{
    const h=cell===2?-128:-218
    oval(138,h,88,16,grad(50,h,226,h,col+'00',col+'99','#ffffff16'),null,1,-.08)
   }
  }
  c.restore()
 }
else if(highlight){
  if(!highlight.sprite){
   const sprite=document.createElement('canvas')
   sprite.width=width+64;sprite.height=height+64
   const ctx=sprite.getContext('2d')
   ctx.shadowBlur=22/scale;ctx.shadowColor=C
   ctx.drawImage(atlases[id],left,top,width,height,32,32,width,height)
   highlight.sprite=sprite
  }
  c.save()
  c.translate(-anchor*scale,-height*scale);c.scale(scale,scale)
  c.drawImage(highlight.sprite,-32,-32)
  c.globalCompositeOperation='lighter'
  for(let gain=.35+1.8*(1-highlight.t/highlight.length);gain>0;gain--){
   c.globalAlpha=Math.min(1,gain);c.drawImage(highlight.sprite,-32,-32)
  }
  c.restore()
 }else c.drawImage(atlases[id],left,top,width,height,-anchor*scale,-height*scale,width*scale,height*scale)
 c.globalCompositeOperation='lighter';c.lineCap='round'
 function line(points,col,width=2){
  c.beginPath();for(let [a,z] of points)c.lineTo(a,z);c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 if(id<2&&strike&&p.skill&&!custom){
  c.globalAlpha=force
  if(kicking){
   const sweep=p.skill.direction==='下',sign=p.skill.direction==='上'?-1:1
   for(let n=-1;n<=1;n++)line(Array.from({length:25},(_,j)=>{
    const t=j/24
    return [X-(sweep?184:139)*t,Y+sign*(sweep?26:118)*Math.sin(t*2.4)+n*16*t]
   }),n?C+'ab':'#fff3ca',n?3:p.skill.heavy?9:5)
  }else for(let n=-1;n<=1;n++)line(Array.from({length:15},(_,j)=>{
   let u=j/14;return [X-u*(pose===2?138:87),Y+n*(9+13*u)-slope+trajectory(p.skill,Math.min(1.35,r/contact)*(1-u))*force]
  }),C+'94',n?2:5)
  glow(X,Y,pose===2?51:31,C+'ac')
 }
 if(block){
  let a=chair?114:76,z=chair?-176:-190
  oval(a,z,33+id*2,94+guard,C+'24',C+'ad',2,guard/44)
 }
 c.globalAlpha=stun?.6:block||strike?.96:.53
 const ax=strike?X:block?(chair?114:76):chair?42:53,ay=strike?Y:block?-190:-232,
 R=block?67:strike?38:22,T=clock*3
 c.translate(ax,ay)
 switch(id){
 case 0:
  for(let k=0;k<3;k++)oval(0,R*(k*.52-.5+(T%1)*.4),R*(.5+k*.22),R*.14,null,C+'bc',2)
  break
 case 1:
  for(let k=-1;k<=1;k++)line(Array.from({length:29},(_,j)=>[(j-14)*R/11,k*10+R*.48*S(j*.32+T+k)]),C+'ac')
  break
 case 2:
 case 5:
 case 9:
  for(let k=0;k<(id===2?1:3);k++){
   let a=(id===2?-.45:id===5?k*pi/3:T+k*.53),v=T+k*2.1
   c.save();c.rotate(a);oval(0,0,R*1.35,R*.46,null,C+'bb',1.6)
   oval(R*1.35*K(v),R*.46*S(v),3,3,'white');c.restore()
  }break
 case 3:
  for(let k=-1;k<=1;k++)poly([-R,k*14+R*.6,R,k*14-R*.6,-R*.35,k*14+R*.4+4],C+'c2')
  break
 case 4:
  for(let k=0;k<3;k++)line(Array.from({length:17},(_,j)=>{
   let a=k*2.09+j*.09+T,r=R*(j/11+.28*S(11*j+Math.floor(clock*21)+k))
   return [r*K(a),r*S(a)]
  }),k?C:'#edffff',k?2:3)
  break
 case 6:
  oval(0,0,R,R*.42,null,C,3,-.34)
  for(let k=0;k<9;k++)oval(R*K(T+k*.7),R*.48*S(T+k*.7)-R*.3*K(T+k*.7),2,2,'white')
  break
 case 7:
  for(let k=0;k<8;k++)label((k+Math.floor(T*3))%2,-R+(k%4)*R*.6,k<4?-14:22,14,C)
  break
 case 8:
  for(let k=0;k<3;k++){let a=T+k*2*pi/3;c.strokeStyle=C;c.strokeRect(R*K(a)-11,R*S(a)-11,22,22);label(['H','Fe','Au'][k],R*K(a),R*S(a)+4,12,'white')}
 }
 c.restore()
}
function cinematic({p,big,length,t,right}){
 const n=p.i?cpu:pick,C=colors[p.i],u=t/length,side=right?-1:1
 const slide=(1-Math.min(1,u*4))**3-Math.max(0,u*4-3)**3
 c.save()
 c.save()
 c.translate(right?1440:0,0);c.scale(side,1)
 for(let j=0;j<68;j++){
  const x=(j*263+u*1290)%1900-300,y=(j*137)%810
  poly([x,y,x+130+j%6*48,y-23,x,y+1+j%4],C+(j%3?'50':'bb'))
 }
 c.restore()
 if(!big){
  fighter(p,cuts[0])
  c.translate((right?925:515)-side*920*slide,207);c.rotate(-.048)
  poly([-435,-52,435,-52,354,52,-516,52],'#080b20f5',C,4)
  poly([-435,-52,-170,-52,-251,52,-516,52],C)
  label('必 杀',-335,19,44,'#101026','center','italic 900')
  label(moves[p.i],79,24,65,'white','center','italic 900')
 }else{
  c.translate(-side*1550*slide,0)
  c.save()
  if(right){c.translate(1440,0);c.scale(-1,1)}
  poly([-5,154,1450,78,1450,643,-5,724],grad(0,0,1440,0,C,'#131331','#06081c'),C,5)
  c.clip()
  for(let j=0;j<9;j++)oval(1010,383,290,96,null,C+'39',2,j*.35+u)
  for(let j=0;j<100;j++)oval(j*157%1440,j*j*29%810,1+j%3,1+j%3,C+'88')
  poly([-10,0,862,0,513,810,-10,810],null,C,23);c.clip()
  let w=785+u*64
  c.drawImage(portraits[n],366-w/2,421-w/2,w,w)
  rect(0,500,805,220,grad(0,500,0,720,'#05082000','#050820da'))
  c.restore()
  const x=right?416:1024
  label(formulas[n],x,218,48,C+'98','center','italic bold')
  label(roster[n]+'    /    '+en[n],x,324,33,C)
  c.save();c.translate(x,0);c.rotate(-.055)
  c.shadowColor=C;c.shadowBlur=22
  label(supers[n],0,467,110,'#fffdf4','center','italic 900')
  c.restore()
  rect(x-233,554,466,2,C)
  label('超 必 杀     /     S U P E R',x,601,26,C,'center','italic bold')
 }
 c.restore()
}

function ultimate(p){
 const n=p.i?cpu:pick,q=fighters[1-p.i],t=1-p.atk/p.total,
 C=['#ffac37','#9bdfff','#68baff','#93ff66','#48deff','#47ffbc','#bb83ff','#54ff98','#ffd162','#ff8752'][n],
 D=Math.abs(q.x-p.x),Y=p.y-q.y,u=Math.min(1,t/.43),hit=Math.max(0,(t-.43)/.57),
 A=Math.min(94,D*.44),B=A+(D-A)*u,X=D-40,S=Math.sin,K=Math.cos
 c.save();c.globalAlpha=Math.min(1,t*9,(1-t)*5)

 c.save();c.translate(p.x,455-p.y);c.scale(q.x>=p.x?1:-1,1)
 c.lineCap='round';c.lineJoin='round'
 function path(f,count,col=C,w=3){
 c.beginPath();for(let i=0;i<=count;i++)c.lineTo(...f(i/count))
 paint(null,col+'42',w*3);paint(null,col,w);if(w>=3)paint(null,'#ffffff',w*.36)}
 function spark(x,y,r,col=C){
 glow(x,y,r*3,col+'99');poly([x-r,y,x-r*.16,y-r*.16,x,y-r*1.4,x+r*.16,y-r*.16,x+r,y,x+r*.16,y+r*.16,x,y+r*1.4,x-r*.16,y+r*.16],'white')}
 function glyph(l,x,y,size,col='white'){c.save();c.translate(x,y);if(q.x<p.x)c.scale(-1,1);label(l,0,size*.34,size,col);c.restore()}
 glow(A,0,115,C+'aa');glow(B,Y*u,165,C+'77')
 if(n<2&&t>.23){
 const span=Math.max(230,D+150)*Math.min(1,(t-.23)*5)
 if(n===1){
 poly([74,0,span,-165,span,165],grad(74,0,span,0,'#faffffff','#42dfff24'))
 for(let sign of [-1,1])path(a=>[74+(span-74)*a,sign*165*a],1,C,5)
 }else for(let j=0;j<4;j++){
 let v=(t*2+j/4)%1
 oval(95+span*v,0,18+24*v,40+135*v,null,'#ffdf85',5-4*v)
 }
}
 switch(n){
 case 0:
 if(p.type==='i'){
  const wave=Math.max(120,B),radius=55+u*72
  for(let band of [-1,1])path(v=>[80+(wave-80)*v,band*radius*Math.sin(v*pi)*.35+Y*v*u],24,'#ffbc43',4)
  for(let ring=0;ring<3;ring++)oval(wave,Y*u,23+ring*11,radius+ring*10,null,ring?'#ffc155':'#fff8d2',4,-.16)
  for(let shard=0;shard<16;shard++){
   const angle=shard*2.4+t*6
   spark(wave+K(angle)*radius*.52,Y*u+S(angle)*radius,3+shard%4)
  }
  break
 }
 for(let j=0;j<4;j++)oval(D,Y+135,48+44*j,10+j*8,null,C,2)
 for(let j=-3;j<=3;j++){
 let x=D+j*49,y=Y-330+455*Math.min(1,(t/(.43+.07*Math.abs(j)))**2),r=j?21:43
 if(j)y-=120*hit*Math.abs(j)
 rect(x-r*.5,y-180,r,180,grad(x,y-180,x,y,'#ff990000','#ffb624cc'))
 glow(x,y,2*r,'#ffab22');c.save();c.translate(x,y);c.rotate(.3*j+t)
 for(let k of [-1,1])oval(k*r*.34,0,r*.68,r,grad(0,-r,0,r,'#ff9457','#f01b24','#800622'),'#ffbf65',1,k*.21)
 oval(0,-r*1.1,3,r*.36,'#70331e');oval(r*.33,-r*1.22,r*.43,r*.19,'#acff55',null,1,-.5);oval(-r*.52,-r*.43,r*.12,r*.24,'white');c.restore()}
 break
 case 1:
 for(let j=0;j<30;j++){
 let v=(j*.618+t*3)%1,h=(j-15)*10
 path(a=>[A+(B-A)*(v+a*.34),Y*v+h*(1.3-v)],1,j%3?C:'#ffeab2',1+j%3)}
 for(let j=0;j<6;j++){let v=(j/6+t*2)%1;oval(A+(B-A)*v,Y*v,12+v*22,122-v*60,null,C,3,-.22)}
 path(v=>[A+(B-A)*v,Y*u*v],1,'#fff1ad',13);glyph('E = mc²',(A+B)/2,Y/2-122,38);break
 case 2:
 for(let j=0;j<5;j++){
 c.save();c.translate(X,Y);c.rotate(j*.68+t)
 let r=148+15*j,a=t*8+j*4,col=['#ffc45c',C,'#e8aaff','#75fff8','#ff9977'][j]
 oval(0,0,r,58,null,col+'aa',2)
 path(v=>[r*K(a-v*1.6),58*S(a-v*1.6)],35,col,4)
 let x=r*K(a),y=58*S(a);glow(x,y,52,col);oval(x,y,17,17,grad(x-10,y-12,x+10,y+12,'white',col,'#252350'));oval(x,y,28,6,null,col,2,.3);c.restore()}break
 case 3:
 for(let j=0;j<32;j++){let v=j/32,a=v*15-t*10,x=A+(B-A)*v,y=Y*v,h=82*S(a)
 path(z=>[x,y+h*(2*z-1)],1,C,1.5)
 oval(x,y+h,12,5,'#cff95a',null,1,a);oval(x,y-h,13,6,'#4be986',null,1,-a)}
 for(let k of [-1,1])path(v=>[A+(B-A)*v,Y*v+k*82*S(v*15-t*10)],90,k>0?C:'#ffdc61',5)
 break
 case 4:
 for(let j=0;j<7;j++){
 let bolt=v=>[j<4?A+(B-A)*v:B+(j-5)*119*(1-v)+34*S(v*95+j)*S(pi*v),
 Y*u*v+(j<4?0:-320*(1-v))+S(pi*v)*(55*(j%4-1.5)+48*S(v*134+j*23+Math.floor(t*22)))]
 path(bolt,23,j%2?C:'#939cff',j===1?8:3)
 let [x,y]=bolt(.52);path(v=>[x+112*v,y-90*v+17*S(v*72)],11,C,2)}
 break
 case 5:
 for(let j=-4;j<=4;j++)path(v=>[A+(B-A)*v,Y*u*v+j*32*v+14*S(pi*v)*S(15*t+j)],24,j%2?C:'#cdff63',j?2:16)
 for(let j=0;j<3;j++)oval(A,0,66,29,null,C,3,t*5+j*pi/3)
 glow(A,0,60,'#ffffff');glyph('Ra',A,-95,34);break
 case 6:{
 let r=98*(.3+.7*u)*(1-hit**3)
 c.save();c.translate(X,Y);c.rotate(-.28);glow(0,0,245,'#934aff')
 for(let j=0;j<85;j++){let a=j*2.4+t*6,d=r+((j*.618+3-t*2)%1)*185;spark(d*K(a),d*S(a)*.65,2+j%5)}
 oval(0,0,r,r,'#03000b','#ffedca',6)
 for(let j=0;j<12;j++){let a=j*2.2+t*7;path(v=>[(r+64+j*6)*K(a+v*4),(.18*r+j*2)*S(a+v*4)],60,j%3?C:'#ffbb6d',2)}
 c.restore();break}
 case 7:
 for(let j=0;j<17;j++)for(let k=0;k<11;k++){
 let y=((t*640+j*137)%460)-190-k*21
 if(y>-260&&y<170)glyph((j*7+k*3+Math.floor(t*14))%2,B+(j-8)*24,Y+y,19,k?C+'bb':'white')}
 glyph('> DECODE_',B,Y-194,31);break
 case 8:
 for(let j=0;j<8;j++){let a=j*pi/4+t*2,r=142+hit*74,x=X+r*K(a),y=Y+r*S(a)*.86,col=[C,'#ff728f','#71efff','#94ff8a'][j%4]
 glow(x,y,59,col+'99');tile(x-29,y-33,58,66,'#14112eee',col,2)
 glyph(['H','He','C','O','Na','Fe','Ag','Au'][j],x,y+6,25,col);glyph([1,2,6,8,11,26,47,79][j],x,y-21,12)}
 break
 case 9:
 for(let k of [-1,1])for(let j=1;j<=5;j++){
 let f=v=>[A+(B-A)*v-42*S(2*pi*v),Y*v+k*(34*j*S(pi*v)+21)]
 path(f,60,k>0?C:'#54caff',2);spark(...f((t*3+j*.18)%1),9)}
 path(v=>[A+(B-A)*v+22*K(v*52),Y*v+49*S(v*52)],210,'#ffbf69',5)
 for(let k of [-1,1]){oval(A,k*32,26,26,k>0?'#f34c35':'#2169fa','white',2);glyph(k>0?'N':'S',A,k*32,26)}
 }
 for(let j=0;j<32;j++){let a=j*2.4,r=hit?(40+hit*(160+j%7*28)):90*(1-u);spark(B+r*K(a),Y*u+r*S(a),3+j%6)}
 c.restore();c.restore()
}
const frozenStage=document.createElement('canvas')
frozenStage.width=1440;frozenStage.height=810
const stageContext=frozenStage.getContext('2d',{alpha:false})
let scaledStage=null
function trace(count,point,color,width=2){
 c.beginPath()
 for(let j=0;j<=count;j++)c.lineTo(...point(j))
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
const atoms='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' ')
function entrance(p,front){
 const id=p.i?cpu:pick,C=palette[id],t=(1.65-delay)/1.65,a=Math.min(1,t*9,delay*3),S=Math.sin,K=Math.cos
 c.save();c.translate(p.x,623);c.scale(p.dir,1);c.globalAlpha=a
 function textAt(str,x,y,size,color=C){
  c.save();c.translate(x,y);c.scale(p.dir,1);label(str,0,0,size,color);c.restore()
 }
 if(!front){
  glow(0,-166,270,C+'88')
  oval(0,0,142+86*t,22+12*t,null,C,3)
  if(id===3){
   for(let j=0;j<3;j++){
    c.save();c.globalAlpha=a*(.54+.45*Math.max(0,1-Math.abs(5*t-j-1)*2))
    c.translate(-306+j*81,0);let h=85+53*j
    c.scale(.75,h/200);c.rotate(.46-j*.22)
    oval(16,-165,22,26,C);oval(-6,-110,34,48,C)
    for(let s of [-1,1]){
     trace(2,k=>[[0,-80],[s*26+17,-42],[s*43,0]][k],C,19)
     trace(2,k=>[[0,-130],[s*45,-112],[s*65,-58-j*26]][k],C,13)
    }c.restore()
   }
  }
  if(id===6){
   c.translate(0,-160);let r=177*Math.min(1,t*3)
   glow(0,0,r*1.65,C);oval(0,0,r,r,'#060219','#fff4df',6)
   for(let j=0;j<12;j++)oval(0,0,r*(1.05+j*.035),r*(.21+j*.015),null,j%4?C+'99':'white',2,-.35+.08*S(t*8+j*.3))
  }
  if(id===7)for(let j=0;j<20;j++)for(let k=0;k<9;k++){
   let y=(t*610+j*127)%490-490-k*22
   if(y>-440)textAt((j+k+Math.floor(t*14))%2,(j-9.5)*27*(1-t**3),y,20,k?C:'white')
  }
  if(id===8)for(let j=0;j<54;j++){
   let row=j/18|0,col=j%18
   if(row===0&&col&&col!==17||row&&col>=2&&col<12)continue
   let d=Math.max(0,1-t*3.8+(j*7%11)*.08),x=(col-8.5)*33+S(j)*d*340,y=-354+row*36-d*260
   rect(x-16,y-23,32,32,'#240e21');c.strokeStyle=C;c.strokeRect(x-16,y-23,32,32)
   textAt(atoms[row?row*8-6+(col<2?col:col-10):+!!col],x,y,17)
  }
  if(id===2){
   let x=172+103*S(10*t),y=-420+Math.sqrt(189**2-(x-172)**2)
   trace(1,j=>j?[x,y]:[172,-420],'#fff1bc',4);glow(x,y,46,C);oval(x,y,19,19,C,'white',3)
  }
 }else{
  if(id===0){
   let y=-244-150*(1-Math.min(1,t/.39)**2)+4*S(Math.max(0,t-.39)*19)
   c.save();c.globalAlpha*=Math.min(1,Math.max(0,(.71-t)*12));c.translate(105,y)
   glow(0,0,58,C);oval(-7,0,15,19,'#fc3030');oval(7,0,15,19,'#da1527');oval(-8,-6,4,6,'white');oval(6,-21,12,5,'#aaff65',null,1,-.6);c.restore()
  }
  if(id===1){
   let f=Math.sin(pi*Math.min(1,t*1.45))
   for(let j=0;j<19;j++){
    let u=pi+j*pi/18,x=K(u),y=S(u)
    poly([x*42,-275+y*36,x*(49+35*f),-275+y*(45+29*f),x*37+8,-269+y*36],'#fffce8cc')
   }
   rect(103,-232,27,6,'white');textAt('E = mc²',160,-235,49,'#fffbef')
  }
  if(id===2){
   c.translate(103,-171);c.rotate(-.48+t*t*1.8);c.scale(Math.max(.01,1-t**3),1)
   for(let j=0;j<3;j++) {rect(j*42,-9-j*3,45,18+j*6,'#704325');rect(j*42,-7-j*3,42,6,'#ffe0a0')}
  }
  if(id===4||id===9)for(let j=0;j<7;j++){
   if(id===4)trace(48,k=>[158*K(k*.115+t*9+j)+12*S(k*28+t*106),-259+j*39+k*.5+13*S(k*11+t*79)],j%2?C+'cc':'#ffffffaa',2.4)
   else oval(0,-156,210,25+j*11,null,j%3?C+'aa':'white',2,t*4+j*.4)
  }
  if(id===5){
   c.translate(95,-132);c.rotate(.43);glow(0,0,65+50*S(t*3),C)
   rect(-10,-42,20,59,C);rect(-7,-39,14,27,'#124759');rect(-13,-44,26,5,'white');oval(0,15,10,10,'white')
   for(let j=0;j<12;j++)oval(S(j*31+t*4)*25,-(j*31+220*t)%160,3,3,'white')
  }
  c.restore();c.save();c.globalAlpha=a;c.translate(p.x-p.dir*220*(1-Math.min(1,t*5))**3,0)
  tile(-179,155,358,62,'#08091df2',C,2);rect(-154,215,308,3,C)
  label(roster[id],-150,199,34,'white','left');label(en[id],150,196,19,C,'right','italic bold')
 }
 c.restore()
}
function burst(p){
 const id=p.i?cpu:pick,C=colors[p.i],big=p.type==='o',t=1-p.atk/p.total,S=Math.sin,K=Math.cos,
 x=p.x,y=442-p.y,r=80+970*t,F=big?1:.77
 c.save();c.globalAlpha=F*Math.min(1,(1-t)*4)
 rect(-80,-60,1600,940,big?'#02011bce':'#06031da8')
 c.globalAlpha*=.57
 for(let j=0;j<6;j+=canvas.width<=800?2:1){
  let Y=155+j*100,X=(j%2)*-160+t*140
  if([0,1,7,8].includes(id))for(let k=0;k<9;k++){
   let v=X+k*211
   if(id===8){c.strokeStyle=C;c.strokeRect(v-44,Y-51,88,75)}
   label(id===8?atoms[(j*7+k)%18]:id===7?(j+k)%2?'011010':'101101':id?['E = mc²','Δt′ = γΔt','c²t² − x²'][(j+k)%3]:['F = ma','GmM / r²','Σ F = 0'][(j+k)%3],v,Y,34,C,'center','italic bold')
  }
  else if(id===4)trace(55,k=>[k*28,Y+31*S(k*47+j*13+Math.floor(t*22))+54*S(k*.21+j)],C,3)
  else if(id===3){
   for(let s of [-1,1])trace(80,k=>[k*19,Y+s*48*S(k*.35+t*9+j)],C,3)
   for(let k=0;k<80;k+=2)rect(k*19,Y-48*S(k*.35+t*9+j),2,96*S(k*.35+t*9+j),C)
  }else{
   let a=id===2?-.35+j*.12:id===5?j*pi/3+t:id===6?-.26:j*.53+t
   oval(720,410,390+j*108,65+j*(id===6?13:35),null,C,3,a)
   if(id===5||id===2)glow(720+K(a)*(390+j*108)*K(t*7+j)-S(a)*(65+j*35)*S(t*7+j),410+S(a)*(390+j*108)*K(t*7+j)+K(a)*(65+j*35)*S(t*7+j),32,C)
  }
 }
 c.globalAlpha=F*Math.min(1,(1-t)*4);glow(x,y,430,C+'99')
 for(let j=0;j<(big?4:2);j++){
  let R=r*(1-j*.16)
  oval(x,y,R,R,null,j?C+'88':'#fffcecbb',j?3:7)
  oval(x,618,R*.86,R*.105,null,j?C:'white',4)
 }
 let count=(big?164:96)*(canvas.width/1440)**1.6
 for(let j=0;j<count;j++){
  let a=j*2.4,L=(t*1700+13*j)%920,w=12+j%8*11
  poly([x+L*K(a),y+L*S(a),x+(L+w)*K(a),y+(L+w)*S(a),x+L*K(a)-S(a)*4,y+L*S(a)+K(a)*4],j%4?C:'white')
 }
 c.restore()
}

function arena(dt){
if(cuts[0]?.captured){c.drawImage(frozenStage,0,0);return}
if(cuts.length)dt=0
c.save()
if(prefs.shake&&zoom>.001){c.translate(-focus*zoom,-440*zoom);c.scale(1+zoom,1+zoom)}
if(!prefs.shake)shake=0
if(prefs.shake&&shake>.3){
 const dx=shake*Math.sin(shake*7),dy=shake*.55*Math.cos(shake*4)
 c.translate(dx,dy);shake*=Math.exp(-15*dt)
 c.translate(-18,-11);c.scale(1.026,1.028)
}
if(canvas.width===1440)c.drawImage(bg,0,0)
else{
 if(scaledStage?.width!==canvas.width){
  scaledStage=document.createElement('canvas');scaledStage.width=canvas.width;scaledStage.height=canvas.height
  scaledStage.getContext('2d',{alpha:false}).drawImage(bg,0,0,canvas.width,canvas.height)
 }
 c.drawImage(scaledStage,0,0,1440,810)
}
for(let j of [-1,1]){
 let t=clock*.8*j,x=720+308*Math.cos(t),y=331+j*99*Math.cos(t)+47*Math.sin(t)
 glow(x,y,32,'#ffdaa2');oval(x,y,5,5,'#fff9d9')
}
for(let n=0;n<56;n++){
let x=(n*313+Math.sin(clock+n)*12)%1440,y=625-(clock*26+n*121)%470
oval(x,y,1+n%3*.52,1.8,colors[+(x>720)]+'ad')}
let casting=fighters.filter(p=>p.atk&&'io'.includes(p.type))
drawFields();if(phase==='intro')for(let p of fighters)entrance(p,false)
if(!prefs.lite)for(let p of casting)burst(p)
for(let p of casting) if(p.type==='o')glow(p.x,406,310,colors[p.i]+'80')
const order=fighters[0].atk?[fighters[1],fighters[0]]:fighters
for(let p of order){
 if(p.boost){glow(p.x,480-p.y,218,'#ff6b24bb');for(let j=0;j<5;j++)oval(p.x,623-(clock*240+j*59)%295-p.y,115,17,null,'#ffdd7588',3)}
 if(clock-p.wall<.32){
  const u=(clock-p.wall)/.32
  c.save();c.globalAlpha=1-u;c.translate(p.wallX,472-p.y)
  glow(0,0,234,colors[1-p.i])
  for(let j=0;j<26;j++)trace(4,k=>[k*(16+u*42)*Math.cos(j*7)+12*Math.sin(k*j),k*(19+u*51)*Math.sin(j*7)],j%3?colors[1-p.i]:'white',3)
  c.restore()
 }
 if(clock-p.dust<.32){
 const u=(clock-p.dust)/.32
 for(let j=-7;j<=7;j++)oval(p.x+j*(9+19*u),620-42*u*(1-u)*(j*j%5),12+19*u,5+12*u,'rgba(255,222,172,'+(.45*(1-u))+')')
 }
 if(phase==='intro'){
  let id=p.i?cpu:pick,h=Math.sin(pi*delay/1.65)
  c.save();c.translate(p.x,623)
  if(id===3)c.transform(1,0,-.21*p.dir*h,1-.29*h,0,0)
  if(id===5)c.transform(1+.08*h,0,.11*Math.sin(delay*7)*h,1,0,0)
  c.translate(-p.x,-623);fighter(p);c.restore();entrance(p,true)
 }else fighter(p)
}
if(pick===cpu&&phase==='fight'){
 for(const p of fighters){
  const y=Math.max(175,258-p.y)
  tile(p.x-37,y,74,33,ink,colors[p.i],2)
  label(p.i?mode==='local'?'2P':'CPU':'1P',p.x,y+24,20,colors[p.i])
 }
}
if(!prefs.lite)for(let p of casting){

 c.save()
 if(p.type==='o'){
  const q=fighters[1-p.i],x=p.x+(q.x-p.x)*Math.min(1,(1-p.atk/p.total)/.43)
  c.translate(x,455-p.y);c.scale(1.32,1.32);c.translate(-x,p.y-455)
 }
 ultimate(p);c.restore()
}
for(let f of fx){
 f.t-=dt
 const u=1-f.t/.46,k=.68+f.level*.29,C=!f.level?'#72eaff':f.theme>=2?palette[f.theme]:f.theme===1?'#42cfff':f.theme===0&&f.foot?'#ff572a':'#ffaf38'
 c.save();c.translate(f.x,f.y);c.scale(f.dir*k,k);if(f.theme>=2)c.scale(.84,.84)
 c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,1-u*1.55)
 glow(0,0,f.theme>=2?57:92,C)
 if(f.theme===1){
  for(let sign of [-1,1])poly([-128,sign*64,0,-7,128,-sign*64,0,7],C+'99','#efffff',2)
 }else if(f.theme===0){
  for(let ring=0;ring<3;ring++)oval(0,0,42+u*135+ring*13,13+u*48,null,C,3,ring*1.05)
 }else oval(0,0,15+u*120,15+u*120,null,C,3)
 for(let j=0;j<(f.theme>=2?10+f.level*4:12+f.level*6);j++){
  const a=j*2.4,r=(12+u*250)*(.5+(j*47%31)/30),w=(1-u)*(2+j%5)
  c.save();c.translate(u*66,u*u*155);c.rotate(a)
  poly([r*.48,0,r,w,r+36*(1-u),0,r,-w],j%3?C:'#fff6cd')
  c.restore()
 }
 c.restore();c.save();c.globalAlpha=Math.min(1,Math.max(0,f.t*6))
 c.shadowColor='#150923';c.shadowBlur=6
 label(f.s,f.x,f.y-62-u*(f.theme>=2?170:104),32+f.level*5,'#fffbe8','center','italic 900');c.restore()
}
c.restore()
fx=fx.filter(f=>f.t>0)
if(cuts.length){
 // Reuse the same frame throughout the cut-in. The HUD draws the overlay only once.
 stageContext.drawImage(canvas,0,0,1440,810)
 cuts[0].captured=true
}
}
function renderSize(w){
 canvas.width=w;canvas.height=w*9/16;c.setTransform(w/1440,0,0,w/1440,0,0)
}
