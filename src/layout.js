// Touch geometry uses the same 1440×810 space as loc(). The 134-wide targets
// remain 44 CSS px across on a 320-wide portrait viewport with 54 px of insets.
function compactKey(id){return id===7?'n':id===8?'m':'o'}
const slots={full:'hljkoubnmi',compact:'hlu*jki'}
const layoutName=()=>prefs.assist?'compact':'full'
let editor=null,drag=null
function homeLayout(name){
 const map={pad:[168,670]}
 const keys=slots[name],cols=name==='full'?5:4
 for(let i=0;i<keys.length;i++){
  const row=i>=cols?1:0
  const col=i%cols+(row&&name==='compact' ? .5 : 0)
  map[keys[i]]=[1360-(cols-1-col)*136,592+136*row]
 }
 return map
}
function validLayout(map,name){
 if(!map||typeof map!=='object')return false
 const used=[]
 for(const key of ['pad',...slots[name]]){
  const point=map[key]
  if(!Array.isArray(point)||point.length!==2||!point.every(Number.isInteger))return false
  const [x,y]=point,isPad=key==='pad',r=isPad?120:67
  if(x<r+5||x>1435-r||y<386+r||y>806-r)return false
  // Keep the hint area, training controls and upper HUD clear on both hands.
  if(y+r>684&&x+r>321&&x-r<714)return false
  if(used.some(b=>Math.hypot(x-b.x,y-b.y)<r+b.r+2))return false
  used.push({x,y,r})
 }
 return true
}
function readLayouts(source){
 const safe={}
 for(const name of Object.keys(slots)){
  if(!validLayout(source?.[name],name))continue
  safe[name]=Object.fromEntries(['pad',...slots[name]].map(k=>[k,source[name][k].slice()]))
 }
 return safe
}
function touchLayout(config=prefs,map=book.layouts[layoutName()]||homeLayout(layoutName())){
 return ['pad',...slots[layoutName()]].map(slot=>{
  const pad=slot==='pad',[x,y]=map[slot]
  return {slot,k:slot==='*'?compactKey(pick):slot,x:config.leftHand?1440-x:x,y:y-24*config.offset,
   r:pad?111:[44,53,62][config.scale],hit:pad?120:67}
 })
}
function startLayout(){
 const name=layoutName()
 editor={name,map:readLayouts(book.layouts)[name]||homeLayout(name),
  leftHand:prefs.leftHand,offset:prefs.offset,scale:prefs.scale,message:''}
 drag=null;openView('layout')
}
function closeLayout(save){
 if(save&&editor){
  book.layouts[editor.name]=editor.map
  const {leftHand,scale,offset}=editor
  Object.assign(prefs,{leftHand,scale,offset});persist()
 }
 drag=editor=null;openView('settings');subpage=1
}
function beginMove(e,x,y){
 if(drag)return true
 const b=touchLayout(editor,editor.map).find(b=>Math.hypot(x-b.x,y-b.y)<=b.hit)
 if(!b)return false
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,slot:b.slot,dx:b.x-x,dy:b.y-y,x:b.x,y:b.y}
 editor.message='';dirty=true
 return true
}
function moveControl(e){
 if(!drag||drag.id!==e.pointerId)return
 const [x,y]=loc(e)
 drag.x=Math.round(x+drag.dx);drag.y=Math.round(y+drag.dy)
 const pos=[editor.leftHand?1440-drag.x:drag.x,drag.y+24*editor.offset]
 const map={...editor.map},key=drag.slot
 const over=Object.keys(map).find(k=>k!==key&&k!=='pad'&&key!=='pad'&&Math.hypot(map[k][0]-pos[0],map[k][1]-pos[1])<64)
 if(over)[map[over],map[key]]=[map[key],map[over]]
 else map[key]=pos
 drag.proposed=validLayout(map,editor.name)?map:null
 editor.message=!drag.proposed?'位置太近或超出可放置区域':over?'松开互换位置':'松开放置'
 dirty=true
}
function endMove(e){
 if(!drag||e.pointerId!==drag.id)return
 if(e.type==='pointerup'){
  moveControl(e)
  if(drag.proposed)editor.map=drag.proposed
  editor.message=drag.proposed?'已放置，保存后生效':'位置不可用，已复原'
 }else editor.message=''
 drag=null;dirty=true
}
function layoutMenu(){
 const change=(key,n)=>{if(drag)return;editor[key]=n?(editor[key]+1)%n:!editor[key];editor.message=''}
 const name=editor.name
 label('调整按键',74,85,45,white,'left')
 textFit(name==='full'?'全键布局   /   10 键':'精简布局   /   6 + 1',329,82,361,27,ice)
 button(1110,33,260,81,'保存布局',()=>{if(!drag)closeLayout(true)},true,28)
 button(900,33,190,81,'取消',()=>closeLayout(false),false,26)
 button(72,140,300,78,editor.leftHand?'左手出招':'右手出招',()=>change('leftHand'),false,26)
 button(390,140,310,78,'大小  /  '+['小','中','大'][editor.scale],()=>change('scale',3),false,26)
 button(718,140,310,78,'位置  /  '+['靠下','标准','靠上'][editor.offset],()=>change('offset',3),false,26)
 button(1046,140,323,78,'恢复默认',()=>{
  if(!drag)Object.assign(editor,{map:homeLayout(name),leftHand:false,offset:0,scale:1,message:'默认布局，保存后生效'})
 },false,26)
 textFit(editor.message||'拖动摇杆或按键，拖到另一按键上可以互换。虚线圈内均可点按。',720,279,1274,26,drag&&!drag.proposed?'#ff957f':gold,'center')
 line(28,309,1412,309,edge)
 textFit('战斗提示区',editor.leftHand?922:518,745,350,25,dim,'center')
 for(const b of touchLayout(editor,editor.map)){
  const selected=drag?.slot===b.slot
  c.setLineDash([7,7]);oval(b.x,b.y,b.hit,b.hit,'#62b9ff0d',selected?gold:'#85cbff66',2);c.setLineDash([])
  const x=selected?drag.x:b.x,y=selected?drag.y:b.y,C=selected?drag.proposed?gold:'#ff8e84':b.slot==='*'?gold:ice
  oval(x,y,b.r,b.r,'#102944',C,3)
  textFit(b.k==='pad'?'移动':keyNames[actions.indexOf(b.k)],x,y+10,b.r*1.7,31,C,'center')
 }
}
