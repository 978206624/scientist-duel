let ruleReturn='select',rulePage=0,footPad=false
function openRules(from){
 ruleReturn=from;rulePage=0;openView('rulebook')
}
function ruleButton(x,y,w,h,size){
 button(x,y,w,h,'规则  /  '+duelRules.names[combatStyle]+'  ›',()=>openRules(view),false,size)
}
function ruleMenu(){
 const v=upright,W=v?900:1440,H=v?canvas.height:810,x=v?30:70,w=W-2*x
 const readonly=ruleReturn==='guide'
 if(v)portraitTitle('对战规则')
 else header('对战规则','V 2 . 7    /    C O M B A T')
 const y=v?149:157
 if(!readonly){
  const width=(w-24)/3
  duelRules.names.forEach((name,i)=>button(x+i*(width+12),y,width,v?99:62,name,()=>{
   book.combatStyle=combatStyle=i;persist();dirty=true
  },combatStyle===i,v?30:24))
 }else{
  textFit('在选人或编队时点「规则」即可切换。比赛途中沿用开局设置。',x,y+41,w,v?30:24,ice)
 }
 const note=['沿用旧版攻防规则和格挡键。也包含落地判定修复。','格挡挡住正反两侧，蹲防挡低扫。适合触屏。','向后防上段，斜后下防低扫。对手越身时及时换向。'][combatStyle]
 textFit(note,x,y+(v?159:105),w,v?30:23,gold)
 const tabY=y+(v?211:137)
 ;['进阶攻防','十人追击','帧数攻防'].forEach((title,i)=>button(x+i*(w+12)/3,tabY,(w-24)/3,v?85:53,title,()=>{rulePage=i;dirty=true},i===rulePage,v?35:23))
 const start=tabY+(v?123:72)
 if(rulePage===2){frameGuide(x,start,w,H,v);return}
 if(!rulePage){
  const lines=[
   ['拉开距离','远近身自动切换。近拳贴身打，远拳伸到前方。'],
   ['跳入对空','下＋重拳对空。下落中踢腿能打背，落地即收跳攻。'],
   ['击飞','按住格挡再按重拳，或点「击飞」。地面、空中均可。'],
   ['格挡取消','挡住后立刻按翻滚脱身，或按重拳反击。各花 50 能量。'],
   ['投与拆投','投技能抓翻滚。被抓瞬间按投技拆解普通投，跳起可避。'],
   ['特殊投技','达尔文、霍金、门捷列夫用下＋投技，可抓地面且不能拆。'],
   ['空中投技','双方腾空时，爱因斯坦、达尔文、图灵、法拉第可按投技。'],
   ['破招与眩晕','打断起手可追击。连续三次被破招会眩晕，间隔六秒清零。'],
   ['落地受身','被击飞后触地前按翻滚快速起身。投技和强制倒地除外。']
  ]
  const step=(H-start-(v?165:87))/lines.length
  lines.forEach(([name,tip],i)=>{
   const Y=start+step*i
   textFit(name,x+3,Y+(v?35:step*.68),v?w:207,v?33:22,ice)
   textFit(tip,x+(v?3:225),Y+(v?79:step*.68),w-(v?6:228),v?29:21,white)
   line(x,Y+step-5,W-x,Y+step-5,edge)
  })
 }else{
  const gap=v?0:18,width=v?w:(w-gap)/2,row=(H-start-(v?154:70))/(v?10:5)
  const key=s=>s[0]+(s[1]==='m'?'重脚':'重拳')
  duelRules.routes.forEach(([a,b,name,tip],i)=>{
   const X=x+(v?0:Math.floor(i/5)*(width+gap)),Y=start+(v?i:i%5)*row
   tile(X,Y,width,row-8,'#112039e8',edge)
   const d=row-8
   c.drawImage(menuPortrait(i),X+2,Y+2,d-4,d-4)
   textFit(roster[i]+'   /   '+name,X+d+8,Y+d*.41,width*.45,v?29:21,ice)
   textFit(key(a)+'  →  '+key(b),X+width-18,Y+d*.41,width*.39,v?29:20,gold,'right')
   textFit(tip,X+d+8,Y+d*.84,width-d-19,v?26:18,white)
  })
 }
 const foot=rulePage?'贴近后等第一招命中再出第二招。每套连招只可追加一次专属追击。':
  '键盘  '+['j','k','n','m','l','h','u'].map(k=>keyName(k)+' '+keyNames[actions.indexOf(k)]).join('   ')
 textFit(foot,x,H-(v?110:42),w,v?25:20,dim)
 if(v)textFit('点击左上角返回，选择自动保存',x,H-52,w,26,dim)
}
function battlePad(){
 const list=touchLayout()
 if(!advanced()||!prefs.assist||!footPad)return list
 for(const b of list){
  if(b.slot==='j')b.k='n'
  if(b.slot==='k')b.k='m'
  if(b.slot==='*')b.k='o'
 }
 return list
}
function proButtons(){
 const p=fighters[0],x=prefs.leftHand?30:1246
 const onGuard=p.guardLag>0&&p.mp>=50
 fieldButton(x,201,164,134,onGuard?'防反 50':'击飞',()=>{
  if(!advanced()||paused||phase!=='fight'||p.keys.k)return
  if(p.guardLag&&p.mp>=50){input('k',true);input('k',false)}
  else duelRules.blast(p)
 })
 if(prefs.assist)fieldButton(x+(prefs.leftHand?175:-175),201,164,134,footPad?'切回拳':'切换脚',()=>{footPad=!footPad;buttons=battlePad()})
}
function showMechanics(p,q){
 if(phase!=='fight'||!advanced())return
 const col=colors[p.i]
 if(p.dizzyLock&&p.stun){
  for(let i=0;i<3;i++){
   const t=clock*8+i*pi*2/3
   oval(p.x+48*Math.cos(t),311-p.y+11*Math.sin(t),8,6,gold)
  }
 }
 if(p.cloudUntil>clock){
  c.save();c.globalAlpha=.55
  oval(p.cloudX,618,150,18,'#56ffbd2c','#81ffc3',2)
  for(let j=0;j<8;j++)oval(p.cloudX-116+33*j,608-(clock*55+j*29)%67,3,4,'#9effd5')
  c.restore()
 }
 if(p.atk&&p.coat===p.serial)oval(p.x,491-p.y,106,146,null,gold,3)
 if(!p.atk)return
 if(p.id===2&&p.skill?.direction==='后'&&p.type==='n'&&!p.hit){
  const g=contactModel.model(p,q),orb=g.projectile
  if(orb&&g.t<g.at+activeSpan(p)){
   const x=orb.x+orb.w/2,y=orb.y+orb.h/2
   glow(x,y,50,col+'ae');oval(x,y,14,14,white,col,6);atom(x,y,30,col)
  }
 }
 if(p.style==='blast'||p.style==='reversal'){
  const r=cap((1-p.atk/p.total)/contactAt(p),0,1.5)
  if(r>.52&&r<1.5){
   c.save();c.globalAlpha=Math.sin(pi*(r-.52)/.98)
   oval(p.x+p.dir*126*r,485-p.y,41*r,113*r,null,col,5,-p.dir*.25);c.restore()
  }
 }
}

let frameKey=0,frameForm=0
function frameGuide(x,y,w,H,v){
 const titles=['轻拳','轻脚','重拳','重脚'],stances=['近身','远身','前','后','下']
 const columns=v?1:2,gap=v?0:24,half=(w-gap)/columns
 const choices=(list,X,Y,selected,set)=>{
  const width=(half+9)/list.length
  list.forEach((title,i)=>button(X+i*width,Y,width-9,v?84:53,title,()=>{set(i);dirty=true},i===selected,v?30:22))
 }
 choices(titles,x,y,frameKey,i=>frameKey=i)
 choices(stances,x+(v?0:half+gap),y+(v?98:0),frameForm,i=>frameForm=i)
 const top=y+(v?205:68),bottom=H-(v?214:98),lineH=(bottom-top)/(v?11:6)
 const widths=[.05,.41,.56,.71,.89]
 const cell=(value,X,Y,i,col,size)=>{
  textFit(String(value),X+half*widths[i],Y,i?half*.14:half*.29,size,col,i?'center':'left')
 }
 for(let side=0;side<columns;side++){
  const X=x+side*(half+gap)
  ;['角色','起手','有效','收招','防差'].forEach((title,i)=>cell(title,X,top+lineH*.66,i,dim,v?28:21))
 }
 const form=['near','far','前','后','下'][frameForm],key='jnkm'[frameKey]
 roster.forEach((name,id)=>{
  const X=x+(!v&&id>=5?half+gap:0),Y=top+(1+id%(v?10:5))*lineH
  const f=frameRules.plan(id,key,form),tint=f.adv>0?'#6ff1c4':f.adv<0?'#ffbe80':white
  tile(X,Y,half,lineH-4,id===pick?'#30314c':'#101d35',id===pick?gold:edge)
  const d=Math.min(lineH-6,half*.1)
  c.drawImage(menuPortrait(id),X+5,Y+1,d,d)
  textFit(name,X+d+13,Y+lineH*.64,half*.31-12,v?30:22,id===pick?gold:white)
  ;[f.start,f.active,f.end,(f.adv>0?'+':'')+f.adv].forEach((n,i)=>cell(n,X,Y+lineH*.65,i+1,i===3?tint:white,v?34:24))
 })
 const a='进阶规则  ·  每秒 120 步。防差为正，你先动。为负，对手先动。'
 const b='连防轻击会让出先手。训练按 F2 看本次防差，F6 切换木桩。'
 textFit(a,720*(v?.625:1),H-(v?138:57),w,v?29:22,ice,'center')
 textFit(b,720*(v?.625:1),H-(v?76:24),w,v?28:20,dim,'center')
}
