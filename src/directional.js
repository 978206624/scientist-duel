// Roster order. Forward travel, ranged reach, rising lift and base damage.
const directional=[
 ['引力滑冲 斥力飞果 反重力升拳',223,495,530,11],
 ['光锥闪袭 时差脉冲 时空折跃',270,465,510,9],
 ['彗星突刺 逆行飞星 星轨升弧',245,570,595,10],
 ['猎豹扑袭 豪猪飞刺 猛禽振翼',215,430,560,13],
 ['闪电突肘 线圈放电 引雷升击',260,545,550,10],
 ['镭光穿梭 衰变射束 极光喷涌',236,560,520,9],
 ['轮椅跃迁 奇点射流 黑洞逆喷',284,500,535,11],
 ['指令快进 递归弹幕 堆栈上溢',250,520,505,9],
 ['铁核冲撞 氯气冲波 镁焰升腾',205,480,570,12],
 ['磁轨突进 逆磁脉冲 涡流升旋',242,530,585,11]
].map(([names,travel,reach,lift,base],id)=>Object.fromEntries(names.split(' ').map((name,i)=>{
 const direction='前后下'[i],time=[.48,.56,.71][i]
 return [direction,{id,name,direction,minor:true,time,at:[.15,.21,.11][i]/time,
  window:.075/time,damage:base+(i===2?1:0),range:[199,reach,214][i],
  dash:[travel,0,28][i],dy:i===2?-112:0,arc:0,lift:i===2?lift:510}]
})))
function minorMove(p,k,dir){return k==='i'&&directional[p.id][dir]}
function energyCost(p,k,dir){return minorMove(p,k,dir)?30:cost[k]||0}
function specialDirection(p){
 const x=+!!p.keys.d-!!p.keys.a
 return p.keys.s?'下':x?x*p.dir>0?'前':'后':''
}
function tacticalSpecial(p,q,d,r,easy,fast){
 if(p.mp<30||p.y||p.guardLag||q.down||q.stun||r>(easy?.32:fast?.62:.32))return false
 const row=directional[p.id]
 const dir=q.leap&&d<230?'下':d>=260&&d<row.前.dash+185?'前':
  d>=row.前.dash+185&&d<row.后.range?'后':''
 if(!dir)return false
 p.intent=dir;p.action='i';return true
}
