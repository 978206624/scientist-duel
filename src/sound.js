function unlockSound(){
 if(view==='feed'||view==='load'||!window.AudioContext)return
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
 let phase=0,noise=0,lastNoise=0
 for(let j=0;j<samples.length;j++){
  const t=j/rate,u=t/duration
  phase+=2*pi*(level?42+120*Math.exp(-t*55)+42/level:910)/rate
  noise=.6*noise+.4*(artRandom()*2-1)
  const tone=level?Math.sin(phase):.36*Math.sin(phase)+.22*Math.sin(phase*1.53)
  // A dry attack for jabs, a delayed low resonance for heavy impacts.
  const snap=(noise-lastNoise)*Math.exp(-t*168),bass=level>=2&&t>.023?
   Math.sin((t-.023)*2*pi*(level===3?49:64))*Math.exp(-(t-.023)*26):0
  lastNoise=noise
  const body=.84*tone+noise*1.17*Math.exp(-9*u)
  samples[j]=Math.tanh((.32+.08*level)*(body*Math.exp(-5*u)+snap*(level===1?1.64:.85)+bass*.45))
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
 // Layer percussion on the existing score for each arena and final phase.
 if(stageNo%2===0&&n%8===7)note(314,.085,.049,'triangle',70)
 if(stageNo>=4&&n%8===2)note(hz(b+12),.18,.045,'sine',hz(b))
 if((boss||fighters.some(p=>p.hp<=25))&&n%4===3)note(116,.113,.095,'sine',49)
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
 if(!muted)unlockSound();else stopAnnouncer()
 persist();dirty=true
}
// Use an installed local Mandarin voice only. Network voices are never selected.
let spokenRound='',voiceActive=false
function stopAnnouncer(){
 if(voiceActive)window.speechSynthesis?.cancel()
 voiceActive=false
}
function localVoice(){
 try{return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))}catch{return null}
}
function announce(words){
 if(!prefs.announce||muted||!window.SpeechSynthesisUtterance)return
 const v=localVoice()
 if(!v)return
 try{
  stopAnnouncer()
  const msg=new window.SpeechSynthesisUtterance(words)
  msg.voice=v;msg.lang=v.lang;msg.rate=1.13;msg.volume=prefs.volume*.17
  msg.onend=()=>{voiceActive=false}
  window.speechSynthesis.speak(msg);voiceActive=true
 }catch{voiceActive=false}
}
function roundSound(){
 spokenRound=''
 if(mode!=='practice')announce(boss?'首领战':('第'+round+'回合'))
}
function commentaryStep(){
 if(phase==='result'&&spokenRound!=='finish'){
  spokenRound='finish'
  announce(winner<0?'平局':names[winner]+'获胜')
 }
}
function strikeAccent(kind,p){
 if(kind==='parry'){
  note(871,.18,.067,'sine',1860);note(1440,.21,.035,'triangle',2880)
 }else if(kind==='grab'){
  note(123,.26,.11,'sine',32);note(252,.19,.038,'sawtooth',64)
 }else if(kind==='finish'){
  note(65,.74,.155,'sine',21);note(392,.56,.046,'triangle',98)
 }else if(kind==='block')note(392,.08,.045,'square',275)
 else if(p.skill?.foot)note(204,.19,.047,'triangle',49)
 else note(128,.14,.071,'sine',38)
}
