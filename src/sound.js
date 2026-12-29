function unlockSound(){
 if(!window.AudioContext)return
 if(!audioCtx){
  try{
   const ac=new window.AudioContext(),volume=ac.createGain()
   volume.connect(ac.destination);master=volume;audioCtx=ac;syncVolume()
  }catch{return}
 }
 if(!muted&&audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,unlockSound,{capture:true})
function impactSound(level){
 const ac=audioCtx
 if(muted||!ac||ac.state!=='running')return
 const duration=[.14,.12,.22,.34][level],rate=ac.sampleRate
 const buf=ac.createBuffer(1,Math.ceil(rate*duration),rate),samples=buf.getChannelData(0)
 let phase=0,noise=0
 for(let j=0;j<samples.length;j++){
  const t=j/rate,u=t/duration
  phase+=2*pi*(level?42+120*Math.exp(-t*55)+42/level:910)/rate
  noise=.6*noise+.4*(artRandom()*2-1)
  const tone=level?Math.sin(phase):.36*Math.sin(phase)+.22*Math.sin(phase*1.53)
  samples[j]=(.32+.08*level)*(tone+noise*1.5*Math.exp(-9*u))*Math.exp(-5*u)
 }
 const src=ac.createBufferSource();src.buffer=buf;src.connect(master);src.start()
}
function note(f,d,g,w='triangle',end=f){
 if(muted||!audioCtx||audioCtx.state!='running')return
 const a=audioCtx,o=a.createOscillator(),v=a.createGain(),t=a.currentTime
 o.type=w;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
 v.gain.value=.0001;v.gain.linearRampToValueAtTime(g,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(v).connect(master);o.start();o.stop(t+d)
}
setInterval(()=>{
 if(view!=="fight"||!prefs.music||muted||paused||ended)return
 let n=beat++%64,b=[38,34,41,36][n>>4],hz=k=>440*2**((k-69)/12)
 if(n%4===0)note(145,.18,.19,'sine',39)
 if(n%4===2)note(7200,.046,.016,'square',2700)
 if(n%8===4)note(320,.11,.045,'sawtooth',85)
 if([0,3,6,8,10,14].includes(n%16))note(hz(b+(n%8===6?12:0)),.23,.12)
 if(n%2===0)note(hz(b+24+[0,7,12,15,10,7,3,7,12,7,3,0,7,10,15,12][n/2%16]),.21,.037)
},118)
function cue(s){
 if(s.big){
  note(97,.95,.27,'sine',32);note(65,.83,.12,'triangle',41)
  note(1480,.31,.066,'sawtooth',95)
 }else note(125,.24,.1,'triangle',1060)
}
function resonance(p){
 const id=p.i?cpu:pick,big=p.type==='o',hz=[196,740,523,110,932,659,73,880,330,247][id]
 note(big?130:96,big?1.25:.78,big?.35:.23,'sine',31)
 note(hz,.54,.065,['triangle','sine','sine','sawtooth','sawtooth','sine','triangle','square','triangle','sawtooth'][id],hz*(id%2?2.6:.34))
}
let master
function syncVolume(){
 muted=!prefs.sound
 if(master)master.gain.value=muted?0:[0,.18,.4,.7,1][prefs.volume]
}
function toggleSound(){
 prefs.sound=!prefs.sound
 if(prefs.sound&&!prefs.volume)prefs.volume=3
 syncVolume()
 if(!muted)unlockSound()
 persist();dirty=true
}
