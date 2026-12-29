// Three-fighter relay. A team is an exhibition and never consumes or changes
// campaign checkpoints, single-fighter rankings, or laboratory upgrades.
Object.assign(modeTitles,{squad:'团队对战',squad2:'双人团队战'})
const squads=(()=>{
 let sides=[[0,4,6],[1,5,9]],slot=0,out,record,carry
 function open(edit=false){
  if(!edit){
   sides=[[pick,(pick+4)%10,(pick+6)%10],[cpu,(cpu+3)%10,(cpu+8)%10]]
   mode='squad'
  }
  slot=0;paused=ended=false;rematch=null;activeRun=null;setCourse(0)
  openView('squads')
 }
 function choose(id){
  const side=Math.floor(slot/3),line=sides[side],at=slot%3,other=line.indexOf(id)
  if(other>=0)line[other]=line[at]
  line[at]=id
  slot=(slot+1)%6;dirty=true
 }
 function start(){
  out=[0,0];record=[];carry=null
  pick=sides[0][0];cpu=sides[1][0]
 }
 function next(){
  record.push([pick,cpu,winner])
  for(let i=0;i<2;i++)if(i!==winner)out[i]++
  wins=[out[1],out[0]]
  if(out.includes(3)){
   ended=true
   summary={victory:wins[0]>wins[1],result:Math.sign(wins[0]-wins[1]),complete:true}
   openView('results')
   return
  }
  carry=winner<0?null:{side:winner,hp:fighters[winner].hp,mp:fighters[winner].mp}
  pick=sides[0][out[0]];cpu=sides[1][out[1]]
  round++;setupRound()
  if(carry){
   const f=fighters[carry.side];f.hp=carry.hp;f.mp=carry.mp
  }
  roundReady()
 }
 function reserves(i){
  return sides[i].slice(out[i]+1).map(id=>roster[id]).join(' · ')||'最后一人'
 }
 function member(id,x,y,w,h,title,selected,tint,fn){
  const hot=hit(x,y,w,h,title,fn),col=selected?gold:hot?white:tint
  tile(x,y,w,h,selected?'#47351d':'#0b162be6',col,selected?4:1.5)
  c.save();c.clip()
  const size=Math.min(h,w)
  c.drawImage(menuPortrait(id),x+(w-size)/2,y+Math.max(0,(h-size-38)/2),size,size)
  rect(x,y+h-39,w,39,'#050a1ad9');c.restore()
  textFit(roster[id],x+w/2,y+h-10,w-8,upright?29:23,col===edge?white:col,'center')
 }
 function menu(){
  const v=upright,W=v?900:1440,H=v?canvas.height:810,x=v?30:70,w=(W-x*2)
  if(v)portraitTitle('团队对战')
  else header('团队对战','T E A M    /    3    V S    3')
  const top=v?139:147,spacing=v?108:69
  button(x,top,w*.26,spacing-12,twoPlayers()?'双人同屏':'人机对战',()=>{
   mode=twoPlayers()?'squad':'squad2';dirty=true
  },false,v?32:24)
  button(x+w*.27,top,w*.31,spacing-12,twoPlayers()?'2P 键盘 / 手柄':'难度  '+difficulty.name,()=>{
   if(twoPlayers())guide('squads');else setLevel((book.skill+1)%3)
  },false,v?32:24)
  ruleButton(x+w*.59,top,w*.41,spacing-12,v?32:23)
  const lineY=top+spacing+36,rowH=v?173:131,slotW=v?(w-22)/3:(w-108)/6
  for(let i=0;i<2;i++){
   const X=x+(v?0:i*(w/2+24)),Y=lineY+(v?i*(rowH+57):0),col=i?violet:ice
   textFit(i?twoPlayers()?'2P   /   出场顺序':'CPU   /   出场顺序':'1P   /   出场顺序',X,Y-11,400,v?29:21,col)
   sides[i].forEach((id,k)=>{
    const n=i*3+k,px=X+k*(slotW+10)
    member(id,px,Y,slotW,rowH,'第'+(i+1)+'队 · '+(k+1)+'号位',n===slot,col,()=>{slot=n;dirty=true})
    slant('0'+(k+1),px+slotW-12,Y+35,65,28,col,'right')
    if(n===slot)rect(px+7,Y+3,slotW-14,4,gold)
   })
  }
  const y=lineY+(v?2*rowH+57:rowH)+56,gap=v?11:14,cw=(w-gap*4)/5,ch=v?Math.min(240,163+(H-1600)*.32):96
  textFit('点队员选位置，再点下方头像替换或调换顺序',W/2,y-18,w,v?31:22,dim,'center')
  roster.forEach((name,id)=>member(id,x+id%5*(cw+gap),y+Math.floor(id/5)*(ch+10),cw,ch,name,false,
   sides[Math.floor(slot/3)].includes(id)?gold:edge,()=>choose(id)))
  textFit('胜者保留生命和能量，败者换下一人。先淘汰对方全队获胜。',W/2,H-(v?253:135),w,v?29:22,white,'center')
  button(x,H-(v?192:109),w*.28,v?122:77,'随机编队',()=>{
   sides=[0,1].map(()=>bag(10,Math.floor(artRandom()*0x7fffffff)).slice(0,3));dirty=true
  },false,v?34:24)
  button(x+w*.3,H-(v?192:109),w*.7,v?122:77,'开始团队战',begin,true,v?46:30)
 }
 function result(){
  header('团队战结算','R E L A Y    /    F I N A L',home)
  const title=summary.result===0?'平局':summary.victory?'1P 获胜':twoPlayers()?'2P 获胜':'对手获胜'
  slant(title,82,222,485,63,metal(140,100))
  textFit('淘汰人数    '+wins.join('   /   '),1355,214,535,39,gold,'right')
  record.forEach(([a,b,winner],i)=>{
   const y=262+i*78
   tile(75,y,1290,68,'#121e37cf',edge)
   textFit('0'+(i+1),111,y+45,82,26,dim)
   ;[a,b].forEach((id,side)=>{
    const X=side?1030:330
    c.drawImage(menuPortrait(id),X,y+1,66,66)
    textFit(roster[id],X+89,y+45,218,30,winner===side?gold:white)
   })
   textFit(winner<0?'双双出局':winner===0?'1P 胜出':twoPlayers()?'2P 胜出':'CPU 胜出',720,y+45,258,28,winner===0?ice:violet,'center')
  })
  ;[['再战一场',begin],['重新编队',()=>open(true)],['末局回放',()=>openReplay()],['主菜单',home]].forEach(([name,fn],i)=>
   button(74+i*326,701,310,79,name,fn,!i,25))
 }
 return {open,start,next,menu,result,reserves,roster:()=>sides.flat()}
})()
