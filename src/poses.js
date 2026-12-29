// V2.2. A pose is sampled from the fighter state. No animation advances the simulation.
// IDs 0–39: original atlas. For Newton and Einstein, 40–48: action sheet, 50–58: motion sheet.
const animator=(()=>{
const extra=[[[3,48,314,270],[323,54,314,264],[643,76,314,242],[24,338,271,300],[323,378,313,260],[643,420,314,218],[3,684,314,274],[323,693,314,265],[643,708,314,250],null,[34,28,253,288],[325,22,310,294],[644,112,313,205],[30,340,260,296],[350,384,260,252],[690,385,221,251],[3,785,314,172],[324,715,312,242],[643,884,314,73]],[[15,34,289,284],[324,48,312,270],[644,79,312,239],[4,390,312,247],[329,338,303,300],[693,339,214,299],[4,704,312,254],[323,696,314,262],[649,658,302,300],null,[19,20,284,296],[356,19,249,298],[643,58,314,260],[52,340,216,296],[363,378,234,258],[684,351,234,285],[3,786,313,171],[340,660,282,296],[643,875,314,81]]]
const ease=x=>{x=cap(x,0,1);return x*x*(3-2*x)}
const ramp=(x,a,b)=>ease((x-a)/(b-a))
const lerp=(a,b,t)=>a+(b-a)*t
const {sin,cos,abs,min,max}=Math
// Six authored keys: set, load, extend, contact, follow through, recover.
// A separate sequence after a linked jab keeps the lead hand alternating.
// centre, tempo, stance width, weight transfer and characteristic victory gesture
// are independent of combat parameters.
const cast=[
 { // Newton: gather, lift, drop the full weight into the floor.
  idle:53,low:54,guard:31,coil:40,jump:[37,55,39],hurt:[28,57,29],run:[50,51,52,51],
  walk:[4,5,6,7,8,9],victory:[45,43,34,35,36],hand:[115,-217],
  j:[53,40,40,41,41,40],jab:[40,40,42,42,42,40],k:[40,43,43,44,45,40],
  n:[19,20,20,21,22,19],m:[23,24,24,46,26,27],sweep:[53,54,54,56,56,54],
  front:[14,14,15,16,17,18],u:[53,40,34,35,17,54],
  i:[53,47,34,48,48,40],o:[40,43,43,44,45,54],
  weight:1.1,breath:2.6,step:4,lead:24
 },
 { // Einstein: quick shoulder feint, crossing uppercut, after-image.
  idle:53,low:54,guard:31,coil:40,jump:[37,55,39],hurt:[28,57,30],run:[50,51,52,51],
  walk:[4,5,6,7,8,9],victory:[43,45,48,34,36],hand:[108,-212],
  j:[53,40,40,41,41,40],jab:[40,43,42,42,42,40],k:[40,43,43,44,44,43],
  n:[19,20,20,21,22,19],m:[23,24,24,46,26,27],sweep:[53,54,54,56,56,54],
  front:[14,14,15,16,17,18],u:[40,34,47,48,43,54],
  i:[53,43,44,45,45,40],o:[53,47,47,48,48,40],
  weight:.7,breath:4.2,step:7,lead:31
 },
 { // Galileo: compact thrust and long pendulum extension.
  idle:0,low:1,guard:5,coil:7,jump:[2,6,1],hurt:[4,4,1],run:[2,6,3,2],walk:[0,2,1,2],
  victory:[1,7,8,15,8],hand:[146,-206],
  j:[0,1,8,10,10,8],jab:[8,1,8,9,9,1],k:[1,7,7,11,11,9],
  n:[0,6,6,12,12,1],m:[1,6,12,13,12,1],sweep:[1,7,6,12,12,1],
  front:[1,7,7,14,14,9],u:[0,7,8,9,14,7],
  i:[0,15,7,8,9,1],o:[1,7,15,14,14,1],
  weight:.92,breath:2.8,step:4,lead:28
 },
 { // Darwin: raking claws, shoulder drive, landing on one hand.
  idle:0,low:1,guard:5,coil:7,jump:[2,6,13],hurt:[17,4,1],run:[2,3,11,2],walk:[0,2,1,2],
  victory:[19,14,10,16,8],hand:[127,-245],
  j:[0,7,10,8,8,1],jab:[1,14,8,9,9,19],k:[1,7,3,11,11,19],
  n:[1,6,6,12,12,1],m:[1,6,12,13,12,19],sweep:[1,6,6,12,12,19],
  front:[1,7,14,9,9,19],u:[7,8,8,16,18,19],
  i:[1,14,10,8,9,19],o:[1,17,18,16,14,19],
  weight:1.32,breath:2.3,step:6,lead:22
 },
 { // Tesla: elbow combinations with a low sliding sweep.
  idle:0,low:1,guard:5,coil:7,jump:[2,6,8],hurt:[4,4,1],run:[2,3,6,2],walk:[0,2,1,2],
  victory:[14,7,10,15,15],hand:[82,-268],
  j:[0,7,7,9,9,5],jab:[5,8,8,10,10,1],k:[1,7,8,11,11,14],
  n:[1,8,11,12,12,1],m:[1,8,11,13,12,14],sweep:[1,8,11,12,12,14],
  front:[0,7,2,3,9,1],u:[7,8,9,11,12,14],
  i:[1,7,7,14,14,1],o:[14,7,15,15,10,14],
  weight:.89,breath:3.7,step:4,lead:26
 },
 { // Curie: turn through the back, open palm and a full skirt arc.
  idle:0,low:1,guard:5,coil:8,jump:[2,6,15],hurt:[4,4,15],run:[2,3,6,2],walk:[0,2,1,2],
  victory:[15,17,19,16,9],hand:[142,-235],
  j:[0,8,8,9,9,5],jab:[5,8,10,10,10,1],k:[1,8,17,11,14,15],
  n:[1,8,7,12,12,15],m:[1,17,19,13,19,18],sweep:[1,7,7,12,12,15],
  front:[0,17,8,14,11,15],u:[8,10,16,17,18,15],
  i:[1,8,16,9,14,1],o:[15,17,19,16,14,15],
  weight:.77,breath:2.4,step:5,lead:22
 },
 { // Hawking: rear axle is the pivot. The front wheel lifts without a leg animation.
  idle:0,low:1,guard:5,coil:8,jump:[2,6,10],hurt:[4,4,1],run:[1,2,3,2],walk:[0,1,2,1],
  victory:[1,8,9,15,13],hand:[119,-208],
  j:[0,1,2,3,3,1],jab:[1,8,9,9,9,0],k:[1,8,10,10,3,1],
  n:[1,7,14,11,11,1],m:[1,7,11,12,11,10],sweep:[1,7,14,11,11,10],
  front:[0,8,2,3,10,1],u:[1,9,13,14,7,1],
  i:[0,1,9,13,13,0],o:[1,7,14,15,13,1],
  weight:1.07,breath:2.1,step:0,lead:14
 },
 { // Turing: straight-line alternating strikes and a two-palm release.
  idle:0,low:1,guard:5,coil:8,jump:[2,6,12],hurt:[4,4,1],run:[2,3,6,2],walk:[0,2,1,2],
  victory:[1,8,14,15,8],hand:[137,-194],
  j:[0,8,8,10,10,8],jab:[8,8,9,9,9,1],k:[1,7,8,11,14,8],
  n:[1,12,12,13,13,1],m:[1,6,12,13,13,12],sweep:[1,7,12,13,13,1],
  front:[0,8,2,3,10,1],u:[7,8,11,14,11,1],
  i:[8,7,8,14,14,8],o:[1,15,11,14,14,1],
  weight:.72,breath:3.4,step:3,lead:29
 },
 { // Mendeleev: an overhead hammer with a two-handed follow-through.
  idle:0,low:1,guard:5,coil:10,jump:[2,6,15],hurt:[4,4,1],run:[2,3,17,2],walk:[0,2,1,2],
  victory:[20,15,14,16,16],hand:[94,-273],
  j:[0,10,10,9,9,1],jab:[1,7,8,8,8,10],k:[1,10,11,11,8,15],
  n:[1,6,6,12,12,1],m:[1,6,12,13,12,15],sweep:[1,10,6,12,12,15],
  front:[15,14,19,20,20,15],u:[7,10,15,17,18,20],
  i:[1,10,14,15,15,1],o:[15,14,19,20,20,15],
  weight:1.38,breath:2.1,step:5,lead:19
 },
 { // Faraday: plant, handstand, scissor and return to the same supporting foot.
  idle:0,low:1,guard:5,coil:7,jump:[2,6,19],hurt:[4,4,1],run:[2,3,6,2],walk:[0,2,1,2],
  victory:[19,8,11,15,9],hand:[127,-206],
  j:[0,7,7,9,9,1],jab:[1,7,10,10,10,1],k:[1,7,11,14,18,19],
  n:[1,6,11,12,12,1],m:[1,8,13,16,17,19],sweep:[1,8,19,18,18,19],
  front:[1,7,10,10,9,1],u:[1,9,8,14,18,19],
  i:[1,8,11,18,18,19],o:[7,13,16,17,18,19],
  weight:.94,breath:3.2,step:6,lead:28
 }
]
// Using atlas bounds (including the transparent crop of each 320 px cell)
// lets the lower edge meet the same floor across all sheets and skins.

const cache=[]
function sheet(id,key){
 const row=cache[id]??=[]
 if(row[key])return row[key]
 const rect=key<40?frameRects[id][key]:extra[id][key-40]
 const [x,y,w,h]=rect,scale=key>=40?(key===56?1.25:key===58?1.17:key===53?1.058:key===54?1.015:1.105)
  :id<2?rect[5]:min(331/h,356/w,key===1?1.13:key===6?1.1:1.21)
 const [sx,sy]=builds[id]
 const W=w*scale*sx,H=h*scale*sy
 return row[key]={x,y,w,h,W,H,group:key<40?atlases:key<50?actionArt:motionArt}
}
// A cascade from a previous attack begins on its retraction instead of returning
// to a neutral pose for one frame. All windows are read-only fractions of p.atk.
function sequence(p,m,key){
 const direction=p.skill?.direction
 if(p.skill?.minor)return direction==='前'?m.front:direction==='后'?m.i:m.k
 if(direction==='下'&&p.skill.foot)return m.sweep
 if((direction==='前'||p.band==='far')&&key==='k')return m.front
 if(key==='j'&&p.lights===2)return m.jab
 return m[key]
}
function strikePose(p,v,m){
 const key=p.type,kick=p.skill?.foot,dir=p.skill?.direction
 const power=isSpecial(key),heavy=isHeavy(key)||power,throwing=key==='u'
 const dash=dir==='前',sweep=kick&&dir==='下',air=dir==='上'
 const r=cap(1-p.atk/p.total,0,1)
 let at=p.frames?.at??p.skill?.at??p.cast?.at??contactAt(p)
 const combo=p.linked&&p.chainKeys,frames=sequence(p,m,key)
 const double=p.id===1&&key==='k'&&!dir
 const second=double&&r>=.48&&(p.second||p.clean)
 if(second)at=.61
 const pre=second?(r-.48)/.13:r/at,tail=(r-at)/(1-at)
 const drive=ramp(pre,heavy?.51:.39,1)*(1-ramp(tail,.085,heavy?.72:.63))
 const engage=ramp(pre,0,.53)*(1-ramp(pre,.56,1))
 const settle=sin(pi*ramp(tail,.44,.98)),reach=power?.52:heavy?1:.82
 let k=pre<.33?0:pre<.69?1:pre<.94?2:tail<.215?3:tail<.48?4:tail<.82?5:6
 if(!heavy&&p.total<.25&&k===2)k=1
 v.key=k===6?m.idle:frames[k]
 if(k===0&&combo){
  const previous=m[combo[combo.length-1]]
  if(previous)v.key=previous[4]
 }
 if(p.id<2&&key==='j'&&dir){
  v.key=[10,10,11,12,13,13,m.idle][k]
 }
 if(p.id===9&&key==='n'&&dash&&k===3)v.key=11
 if(p.id===8&&key==='k'&&dash&&pre>.74&&pre<.92)v.key=19
 if(double){
  if(second)v.key=pre<.45?43:pre<.83?44:tail<.38?45:tail<.66?40:m.idle
  else if(r>.405&&r<.48&&p.second)v.key=43
 }
 // An upward knee load, a short sweep, and a grounded lunge have different bases.
 const low=dir==='下'&&!kick
 v.dx+=(m.lead+(dash?8:dir==='后'?-9:0))*reach*drive-(12+(heavy?9:0))*engage*(combo?.48:1)
 v.pitch+=(drive*(kick?-.033:.058)-engage*(power?.04:.059))*(p.id===6?.54:1)
 v.compress+=(heavy?.052:.026)*engage+.022*settle+(low?.115:0)*drive
 if(!p.y&&!sweep){
  if(p.id===1&&key==='k'&&!dir)v.lift+=(second?51:25)*drive
  if(kick&&key==='m'&&[0,1,3,5].includes(p.id))v.lift+=25*drive
  if(p.id===9&&[10,14,18].includes(v.key))v.lift+=drive*31
  if(p.id===8&&[18,19].includes(v.key))v.lift+=sin(pi*min(1,pre))*44
 }
 if(p.id===6)v.pitch+=drive*(kick?-.115:.036)
 if(p.id===2&&key==='m')v.pitch+=.15*sin(pi*min(1,pre))
 if(p.id===3&&key==='k')v.pitch+=.065*drive
 if(p.id===4&&key==='j')v.dx+=7*drive
 if(p.id===5&&v.key===17)v.dx-=15
 if(p.id===7&&key==='j')v.pitch*=.45
 if(p.id===8&&[14,19].includes(v.key))v.pitch-=.09*engage
 if(sweep&&p.id>1&&p.id!==6){
  v.compress+=.12*drive
  v.pitch+=.16*drive
 }
 if(!throwing&&!power&&!sweep&&dir){
  const slope=trajectory(p.skill,min(1.35,r/at))
  v.pitch+=cap(slope/535,-.19,.19)*drive
 }
 if(air&&p.y>16){v.lift=0;v.pitch+=drive*.065}
 if(throwing&&p.hit){
  v.dx-=13*drive
  v.pitch-=sin(pi*cap(tail*1.45,0,1))*.16
 }
 if(p.skill?.minor){
  if(dash){v.pitch+=.16*drive;v.trail=.8*drive}
  else if(low){v.lift+=(p.id===6?48:83)*drive;v.pitch-=.24*drive;v.compress+=.16*engage-.11*drive}
  else {v.dx-=29*drive;v.pitch-=.13*drive}
 }
 if(power)v.pitch+=sin(pi*min(1,pre))*(key==='o'?-.1:-.035)
 if(p.band==='far'){v.dx+=11*drive;v.pitch+=.041*drive}
 if(p.style==='blast'||p.style==='reversal'){v.trail=.61*drive;v.pitch+=.062*drive}
 v.strike={drive,pre,tail,at,heavy,kick,sweep,throwing,power,r}
}
// Model the existing hit stop with a compact contact pose, then use the actual
// velocity to pitch on ascent, at the apex and on the way down.
function hurtPose(p,v,m){
 const age=max(0,clock-(p.impactAt??clock))
 let mark
 for(let j=fx.length-1;j>=0;j--){
  if(fx[j].target===p.i&&fx[j].at===p.impactAt){mark=fx[j];break}
 }
 const leg=mark?.zone==='leg',high=mark?.zone==='head',mass=m.weight
 const hard=p.impactWeight>=.09,ordinary=!p.bounce&&!p.thrown
 const recoil=(hard?1.2:.74)*min(1,p.stun/.088)*(1-ramp(age,.05,.25))
 const rise=ramp(age,.007,.086)
 v.hurt=true
 if(p.down){
  const t=cap((.36-p.stun)/.36,0,1)
  v.down=1-ramp(t,.51,1)
  v.key=t>.79?m.low:m.hurt[1]
  v.lift=sin(pi*min(1,t/.49))*13
  v.dust=t
  return
 }
 if(p.thrown){
  // Fallback for a fighter state without a recorded grapple.
  const progress=cap(1-p.stun/p.hurtTime,0,1)
  v.key=p.id<2?57:m.hurt[0]
  v.tumble=(p.id===6?-.72:-pi2)*ramp(progress,.015,.82)
  v.pitch=-.12
 }else if(!ordinary){
  const air=ramp(age,.018,.19)
  v.key=age<.095?m.hurt[0]:m.hurt[1]
  v.pitch-=.04+.15*rise
  v.tumble=-air*(.28+min(1.15,abs(p.spin||0))*.55+cap(-p.v/585,0,1)*.44)
  if(p.id===6)v.tumble*=.56
  if(p.wall!==undefined&&clock-p.wall<.195){
   const t=ramp(clock-p.wall,0,.195)
   v.tumble+=sin(pi*t)*.54;v.key=m.hurt[0]
   v.compress+=.06*sin(pi*t)
  }
 }else{
  v.key=leg?(age<.085?m.low:m.hurt[2]):high?m.hurt[1]:m.hurt[0]
  if(p.stun<.083)v.key=p.id<2?30:leg?m.low:m.guard
  v.pitch+=(leg?.115:high?-.16:-.07)*recoil
  v.compress+=(leg?.09:.046)*recoil
  v.dx-=(leg?9:15)*recoil/mass
 }
 v.flash=mark&&!mark.guard&&prefs.flash?max(0,1-age/.093)*.38:0
}
// Lift, tuck, extend, plant, takeoff pitch, landing compression and tuck time.
// All ten share collision geometry and timing. These samples only affect the art.
const jumps=[
 [37,55,39,54,.071,.093,.32], // Newton
 [37,55,39,40,.038,.081,.37], // Einstein
 [ 2, 6, 1, 1,.114,.089,.34], // Galileo
 [ 2, 6,13,19,.099,.109,.42], // Darwin
 [ 2, 6, 8, 1,.064,.068,.29], // Tesla
 [ 2, 6, 1,15,.044,.082,.36], // Curie
 [ 2, 6,10, 1,-.146,.049,.39], // Hawking
 [ 2, 6,12, 1,.085,.071,.30], // Turing
 [ 2, 6, 1,15,.123,.122,.43], // Mendeleev
 [ 2, 6, 1, 1,.092,.078,.35]  // Faraday
]
function jumpPose(p,v){
 const j=p.leap,[lift,tuck,extend,,tilt,,fold]=jumps[p.id]
 const [length,apex]=jumpMotion.arcs[j.kind]
 // The two arcs in a pair share the first 100 ms, including their pose.
 const t=j.age/j.scale,top=apex/120,end=length/120
 const r=t<.1?t*2.5:t<top?.25+.25*(t-.1)/(top-.1):.5+.5*(t-top)/(end-top)
 const dive=j.dive,boost=j.kind%2,chair=p.id===6,way=j.dir*p.dir
 const set=ramp(r,.014,.15),folded=ramp(r,fold-.09,fold+.085)
 const drop=dive?1:ramp(r,.56,.82),brace=ramp(r,.87,1)
 v.key=r<fold?lift:r<(boost?.72:.68)&&!dive?tuck:extend
 v.pitch=tilt*(1-folded)+drop*(chair?.073:-.057)+way*(boost?.048:.021)*Math.sin(pi*r)
 v.dx=way*(boost?11:6)*(set-brace)
 v.compress=(chair?.056:.108)*(1-set)-.044*(set-folded)+.035*(folded-drop)+.045*brace
 if(chair)v.wheel=(p.x-j.origin)*p.dir/43
 if(boost&&way)v.trail=.38*(1-ramp(r,.19,.77))
}
function landingPose(p,v,u){
 if(p.atk||p.roll||p.wake||p.guardLag||p.recover||p.block||p.v)return
 const {kind,dir,dive}=p.touchdown,[,,,plant,,depth]=jumps[p.id]
 const force=dive?1.18:[.72,.86,1,1.12][kind]
 const t=cap(u/(.73+.22*force),0,1),sink=(.53+.47*ramp(t,0,.14))*(1-ramp(t,.14,.53))
 const bounce=sin(pi*ramp(t,.47,1)),weight=p.walk?.42:1
 if(!p.walk&&t<.42)v.key=plant
 v.compress+=depth*force*weight*(sink-.24*bounce)
 v.pitch+=(p.id===6?.04:.067)*force*weight*(sink-.3*bounce)
 v.dx+=dir*p.dir*force*weight*(8*sink-2*bounce)
}
function groundedPose(p,v,m){
 const id=p.id,theta=clock*m.breath+p.i,cycle=p.cycle||0
 if(phase==='intro'){
  const t=1.65-delay
  v.key=t<.37?m.victory[2]:t<.83?m.victory[3]:t<1.16?m.coil:m.idle
  v.pitch-=.055*sin(pi*min(1,t/.85))
  v.compress+=.044*sin(pi*ramp(t,.83,1.44))
  return
 }
 if(p.roll){
  const t=cap(1-p.roll/.41,0,1),u=ramp(t,0,.2)*(1-ramp(t,.74,1))
  v.key=t<.16||t>.81?m.low:id===6?14:m.jump[1]
  v.tumble=p.rdir*p.dir*(id===6?-.23*u:pi2*ramp(t,.1,.89))
  v.compress=.14*u;v.lift=21*u;v.roll=u
  return
 }
 if(p.stun){hurtPose(p,v,m);return}
 if(p.atk){strikePose(p,v,m);return}
 if(p.leap){jumpPose(p,v);return}
 if(p.wake>0){
  const t=1-p.wake/.18
  v.key=t<.51?m.low:t<.79?m.guard:m.idle;v.compress=.054*(1-t)
  v.pitch=.066*(1-t);return
 }
 if(p.block||p.guardLag||p.brace>.35&&!p.y&&!p.walk){
  v.key=p.crouch?m.low:m.guard
  v.dx-=p.guardLag?7:0
  v.compress+=p.crouch?.044:.014
  v.pitch+=p.parry?.062:-(p.guardLag||0)*.68
  return
 }
 if(p.y||p.v>0){
  v.key=m.jump[p.v>300?0:p.v>-192?1:2]
  v.pitch=cap(p.v/4200,-.13,.12)+(p.retreat?-.14:0)
  v.dx+=p.retreat?-6:2
  v.trail=p.retreat?.46:0
  return
 }
 if(p.walk){
  // Distance, not wall time, drives the foot phase (including chill and reverse).
  const gait=p.run?m.run:m.walk
  const phase=((cycle/pi2)%1+1)%1,step=phase*gait.length
  v.key=gait[Math.floor(step)%gait.length]
  if(id===6){v.key=p.run?2:1;v.wheel=cycle;v.dx=1.9*sin(cycle)}
  else{
   const plant=sin(2*cycle)
   v.lift=m.step*(p.run?2:1)*abs(plant)
   v.dx-=sin(step*pi2)*(p.run?6:4)
   v.pitch=(p.run?.047:.017)*p.stepDir+plant*.015
  }
  v.trail=p.run?.51:0
  return
 }
 // Shift the guard about a planted base. Only use a second stance at the
 // bottom of a breath when a matching upright drawing exists.
 v.key=m.idle
 const breath=.5-.5*cos(theta)
 v.dx+=sin(theta)*([0,2,4,7].includes(id)?5:2.6)
 v.compress+=(id===6?.006:.012+.006/m.weight)*breath
 v.pitch+=.012*sin(theta-.65)
 if(p.recover){v.key=m.low;v.pitch+=min(.12,p.recover)*.94}
 if(p.land>.11&&!p.touchdown&&id!==6)v.key=m.low
}
function roundPose(p,v,m){
 // The V2.1 clock starts at 1.9, and is held during the KO hit stop.
 const t=max(0,1.9-delay),tie=winner<0,ko=p.hp<=0
 v.finish=t
 if(ko){
  const fall=ramp(t,.035,.44),bounce=sin(pi*ramp(t,.44,.59))
  v.key=fall<.26?m.hurt[0]:m.hurt[1]
  v.hurt=true;v.down=fall
  v.lift=sin(pi*fall)*38+11*bounce
  v.air=p.y*(1-fall)
  v.dx-=min(65,38*m.weight)*fall
  if(t>=.44&&t<.8)v.dust=(t-.44)/.36
  if(p.id===6&&t>.6)v.key=1
  return
 }
 if(tie||winner!==p.i){
  v.air=p.y*(1-ramp(t,0,.37));v.key=t<.28?m.idle:m.low
  v.pitch=.08*ramp(t,.25,.6)
  return
 }
 v.air=p.y*(1-ramp(t,0,.32))
 if(t<.17&&p.atk){
  strikePose(p,v,m)
  const settle=1-ramp(t,.035,.18)
  v.dx*=settle;v.lift*=settle;v.pitch*=settle
  return
 }
 v.key=m.victory[t<.34?0:t<.53?1:t<.76?2:t<1.14?3:4]
 v.pitch=.12*sin(pi*ramp(t,.19,.55))-.04*ramp(t,.49,.7)
 v.dx+=sin(pi*ramp(t,.3,.73))*11
 v.compress=.065*sin(pi*ramp(t,.17,.51))
 v.win=ramp(t,.52,.86)
}
function sample(p){
 const m=cast[p.id]
 const v={key:m.idle,dx:0,lift:0,air:p.y,pitch:0,compress:0,tumble:0,down:0,trail:0}
 if(phase==='result')roundPose(p,v,m)
 else groundedPose(p,v,m)
 if(phase==='fight')grappleArt.pose(p,v,m)
 if(p.land&&phase==='fight'&&!p.stun&&!p.down){
  const u=1-p.land/.22
  if(p.touchdown)landingPose(p,v,u)
  else v.compress+=.062*sin(u*pi2)*Math.exp(-u*2.5)
 }
 if(v.down){
  if(p.id<2&&v.down>.91){
   v.key=58
   v.prone=true
  }else if(p.id===6){
   v.pitch-=(v.finish>.6?.21:.53)*v.down
  }else{
   v.pitch-=1.47*v.down
   v.narrow=1-.37*v.down
  }
 }
 return v
}
// Attack trails live in the world frame. Even a missed swing follows the actual
// trajectory. On contact the trail terminates at the saved strike, never at a
// newly displaced opponent or the post-throw location.
function arcEnd(p,v){
 const a=v.strike
 if(!a||a.power||a.throwing||a.drive<.035)return null
 const q=fighters[1-p.i]
 let mark
 for(let j=fx.length-1;j>=0;j--){
  if(fx[j].target===q.i&&fx[j].serial===p.serial){mark=fx[j];break}
 }
 const d=p.skill.range,low=a.sweep
 const naturalY=(low?572:472)+trajectory(p.skill,min(1.35,a.r/a.at))-p.y
 const x=p.x+p.dir*(45+(d-70)*a.drive)
 const y=lerp((a.kick?521:426)-p.y,naturalY,a.drive)
 if(mark&&a.pre>=.95&&a.tail<.4){
  const fade=ramp(a.tail,.16,.4)
  return [lerp(mark.x,x,fade),lerp(mark.y,y,fade)]
 }
 return [x,y]
}
function swing(p,v,end,col){
 const {drive,heavy,kick,sweep,pre,tail}=v.strike
 const lift=p.skill.direction==='下'&&!kick
 const arc=sweep?24:kick?119:lift?94:heavy?-68:p.id===7?0:-18
 const length=drive*(heavy?163:109)
 c.save();c.translate(end[0],end[1]);c.scale(p.dir,1)
 c.rotate((1-drive)*(kick?-.46:.21))
 c.globalAlpha*=drive*(1-ramp(tail,.1,.5))
 c.lineJoin='round';c.lineCap='round'
 const hue=grad(-length,0,0,0,col+'00',col+'88',col)
 // A tapered crescent is easier to read than a full ring covering both fighters.
 for(let lane=-1;lane<=1;lane++){
  c.beginPath()
  for(let n=0;n<=12;n++){
   const u=n/12
   const x=-length*u,y=arc*sin(u*2.08)+lane*(6+13*u)
   if(n)c.lineTo(x,y);else c.moveTo(x,y)
  }
  paint(null,lane?hue:'#fff2ca',lane?2:heavy?5:3)
 }
 if(p.id===4){
  c.beginPath();c.moveTo(0,0)
  for(let n=1;n<12;n++)c.lineTo(-n*length/11,sin(n*2.45+clock*19)*12+arc*sin(n/11*2.08))
  paint(null,'#86faff',2)
 }
 if(p.id===0&&heavy&&pre<.98&&!prefs.lite)signature(0,-17,0,27,pre,col)
 if(prefs.flash)glow(0,0,heavy?50:30,col+'99')
 c.restore()
}
function dust(x,t,intensity,col){
 if(!(t>=0&&t<1))return
 const f=1-t
 c.save();c.translate(x,624);c.globalAlpha*=f*intensity
 oval(0,0,35+144*t,5+12*t,null,col,1.9)
 for(let j=-4;j<=4;j++){
  const n=abs(j),side=Math.sign(j)
  const dx=side*(25+n*13+t*((n*31)%105+26))
  const y=-4*t*f*(6+(n*13)%31)
  oval(dx,y,5+n*2+7*t,3+n*.8,'#ffcb8649',null,1,-side*t*.51)
 }
 c.restore()
}
function draw(p,highlight){
 const id=p.id,m=cast[id],v=sample(p),a=v.strike
 const {x,y,w,h,W,H,group}=sheet(id,v.key)
 const col=colors[p.i],lite=prefs.lite||canvas.width<1200||view==='feed'
 const air=v.air+v.lift,dir=v.face||p.dir
 const end=arcEnd(p,v),t=clock-p.impactAt
 const anchor=p.x+(v.slide||0)
 let root=anchor+(p.lag||0)+dir*v.dx
 // Faint secondary poses and residual motion are purely optical.
 let trail=v.trail
 if(a&&!a.throwing)trail=max(trail,(a.heavy?.49:.27)*a.drive)
 if(end&&a.drive>.18){
  const dist=(end[0]-root)*dir
  root+=dir*cap(dist-W*.42,-22,34)*a.drive
 }
 const floor=623-air
 const narrow=v.narrow||1
 const contactWidth=W*narrow
 const angle=v.pitch
 const groundAdjust=sin(abs(angle))*contactWidth*(v.down?.425:id===6?.23:.24)
 if(v.down&&id!==6){
  // Keep the body on the stage even for a corner KO. Resolve the resting
  // horizontal extent about the hip rather than spinning about the feet.
  const laid=v.prone?1:v.down
  const span=(v.prone?W:H)*.45
  const centre=cap(p.x-dir*51*laid,span+7,1440-span-7)
  root=lerp(root,centre,laid)-(v.prone?0:dir*H*.5*sin(angle))
 }
 if(!highlight){
  const scale=1-cap(air/580,0,.55)
  oval(anchor,621,scale*(93+v.down*56)*builds[id][0],scale*13,'#050619b0')
  if(air<26)oval(anchor,622,64+v.down*43,6,'#04031380')
  if(!v.down)glow(anchor,515-v.air,167,col+'35')
  if(phase!=='result')armorHalo(p)
  if(v.dust!==undefined)dust(p.x,v.dust,1,'#ffe1a4')
  else if(phase==='fight'){
   const j=p.leap,land=p.touchdown
   if(j&&j.age<.17)dust(j.origin,j.age/.17,j.kind%2?.87:.47,col)
   else if(land&&p.land>0)dust(land.x,1-p.land/.22,land.dive?1:[.45,.68,.79,.97][land.kind],col)
   else if(p.land>0)dust(p.x,1-p.land/.22,.68,col)
  }
  if(p.walk&&!p.y&&!p.stun&&!p.atk&&phase==='fight'&&!lite){
   const step=abs((p.cycle||0)/pi)%1
   if(step<.48)dust(p.x-dir*63*p.stepDir,step/.48,p.run?.82:.27,'#c9b5a7')
  }
 }
 c.save()
 c.translate(root,floor-groundAdjust);c.scale(dir,1)
 if(v.tumble){
  const center=H*.49
  c.translate(0,-center);c.rotate(v.tumble);c.translate(0,center)
 }
 c.rotate(angle);c.scale(narrow,1-v.compress)
 const stamp=(shift=0)=>c.drawImage(group[id],x,y,w,h,-W/2+shift,-H,W,H)
 if(id===0&&p.atk&&p.skill?.minor&&p.skill.direction==='前'){
  const drive=cap((1-p.atk/p.total)/p.skill.at,0,1)
  const strength=drive*cap(p.atk/p.total*2,0,1)
  for(let i=lite||!prefs.shake?2:4;i>0;i--){
   c.save();c.globalAlpha*=strength*(.48-.085*i)
   c.globalCompositeOperation='lighter'
   stamp(-54*i*drive);c.restore()
  }
 }else if(trail>.01&&!prefs.lite){
  const n=lite?1:2,way=p.retreat?-1:p.leap?.dir&&!a?p.leap.dir*p.dir:1
  for(let i=n;i>=1;i--){
   c.save();c.globalAlpha*=trail*(i===1?.44:.17)
   stamp(-way*i*(id===1||id===7?42:29));c.restore()
  }
 }
 stamp()
 if(highlight||v.flash){
  c.save();c.globalCompositeOperation='lighter'
  c.globalAlpha*=highlight?.72:v.flash
  stamp();c.restore()
 }
 if(v.wheel!==undefined){
  c.save();c.translate(-W*.218,-H*.27);c.rotate(v.wheel)
  c.globalAlpha*=.54
  for(let j=0;j<8;j++){
   c.rotate(pi/4);poly([2,0,W*.22,-2,W*.22,1],'#f0e9ff')
  }
  c.restore()
 }
 c.restore()
 if(end)swing(p,v,end,col)
 if(!v.down&&!v.hurt&&!p.roll&&phase!=='result'&&!highlight){
  c.save();c.translate(anchor,623-v.air);c.scale(dir,1)
  const active=!!end&&a.drive>.39
  if(!lite||active||p.block)handEmblem(p,active?(end[0]-p.x)*dir:0,active?end[1]-623+v.air:0,active)
  c.restore()
 }
 if(v.win&&!prefs.lite){
  const t=v.finish-.5
  const px=cap(root+dir*m.hand[0]+sin(t*4)*7,60,1380)
  const py=623+m.hand[1]-28*sin(t*2.36)
  c.save();c.globalAlpha*=v.win
  glow(px,py,76,col+'69')
  signature(id,px,py,(36+sin(t*6)*3)*v.win,t,col)
  c.restore()
 }
}
return {sample,draw,sheet,arcEnd}
})()
function fighter(p,highlight){animator.draw(p,highlight)}
