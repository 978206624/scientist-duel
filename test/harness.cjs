const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'..')
const html=fs.readFileSync(path.join(dir,process.argv.includes('--packed')?'dist/scientist-duel-v2.6.html':'index.html'),'utf8')
const code=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(([,s,src])=>s?fs.readFileSync(path.join(dir,s),'utf8'):src).join('\n;\n')
const render=process.argv.includes('--render')
const noOp=()=>{}
const gradient={addColorStop:noOp}
const canvasLib=render?require('@napi-rs/canvas'):null
function makeCanvas(){
 const cv=render?canvasLib.createCanvas(1440,810):{}
 if(!render){
  const ctx=new Proxy({canvas:cv,measureText:t=>({width:String(t).length*19}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(t,k)=>k in t?t[k]:noOp})
  cv.getContext=()=>ctx
 }
 return Object.assign(cv,{width:1440,height:810,addEventListener:noOp,focus:noOp,setPointerCapture:noOp,remove:noOp,style:{},getBoundingClientRect:()=>({left:0,top:0,width:1440,height:810})})
}
const display=makeCanvas(),handlers={},docEvents={}
const element={style:{setProperty:noOp},removeAttribute:noOp,replaceChildren:noOp,appendChild:noOp,addEventListener:noOp,prepend:noOp,
 classList:{toggle:noOp},contains(node){return node===this},setPointerCapture:noOp,
 querySelector:()=>({style:{}}),querySelectorAll:()=>[element,element],
 getBoundingClientRect:()=>({width:1440,height:810,top:0,left:0,bottom:810})}
const nodes=new Map()
const document={
 querySelector(k){if(k==='canvas')return display;if(!nodes.has(k))nodes.set(k,{...element});return nodes.get(k)},
 addEventListener:(type,fn)=>{(docEvents[type]??=[]).push(fn)},
 elementFromPoint:()=>document.querySelector('#duel'),createElement:t=>t==='canvas'?makeCanvas():{...element}
}
function dispatchDoc(type,event){for(const fn of docEvents[type]||[])fn(event)}
function tapStart(){const target=document.querySelector('#duel')
 const event={target,pointerId:1,isPrimary:true,button:0,timeStamp:50,clientX:0,clientY:0,preventDefault:noOp}
 dispatchDoc('pointerdown',event);target.onpointerup({...event,timeStamp:120})
}
const window={innerWidth:1440,innerHeight:810,addEventListener:(key,fn)=>{handlers[key]=fn}}
const storage=new Map()
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const navigator={getGamepads:()=>[]}
const Image=render?class extends canvasLib.Image{
 set src(v){super.src=v.startsWith('data:')?Buffer.from(v.split(',')[1],'base64'):fs.readFileSync(path.join(dir,v))}
}:class{set src(v){if(v.startsWith('data:')||fs.existsSync(path.join(dir,v)))queueMicrotask(()=>this.onload());else queueMicrotask(()=>this.onerror())}}
const capture=name=>{if(render){fs.mkdirSync(path.join(dir,'dist','checks'),{recursive:true});fs.writeFileSync(path.join(dir,'dist','checks',name+'.png'),display.toBuffer('image/png'))}}
const env={window,document,navigator,localStorage,Image,capture,require,setInterval:noOp,requestAnimationFrame:noOp,handlers,dispatchDoc,tapStart}
module.exports=async (test,{feed=false,save=null}={})=>{
 if(save)storage.set('scientist-duel.star.v2',JSON.stringify(save))
 const navigate=feed?'':'tapStart();if(view!=="select")throw Error("feed to select");goBack();'
 const source=code+'\n;return (async()=>{for(let n=0;n<200&&view==="load";n++)await new Promise(r=>setTimeout(r,10));'+navigate+'await ('+test.toString()+')()})()'
 await new Function(...Object.keys(env),source)(...Object.values(env))
}
