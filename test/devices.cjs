// Synthetic, multi-source input tests. No physical controller or browser needed.
require('./harness.cjs')(async()=>{
 const assert=require('node:assert/strict')
 const tickN=n=>{for(let i=0;i<n;i++)tick(1/120)}
 const kb=(code,down)=>keyboard({code,type:down?'keydown':'keyup',preventDefault(){}})
 const touch=(b,id,dx=0,dy=0)=>({pointerId:id,clientX:b.x+dx,clientY:b.y+dy,
  pointerType:'touch',button:0,preventDefault(){}})
 const gamepad=index=>({index,mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))})
 mode='local';pick=1;cpu=1
 await begin();skipIntro()
 assert.equal(view,'fight')
 const [a,b]=fighters
 const [stickPad,...rest]=touchLayout(),jab=rest.find(b=>b.k==='j')
 pointerDown(touch(stickPad,2,63));pointerDown(touch(jab,3))
 tickN(1)
 assert.ok(a.keys.d&&a.keys.j&&a.type==='j','stick plus strike')
 kb('KeyJ',true);pointerEnd({pointerId:3});assert.ok(a.keys.j)
 kb('KeyJ',false);assert.ok(!a.keys.j&&a.keys.d)
 pointerMove(touch(stickPad,2,0,70));assert.ok(a.keys.s&&!a.keys.d)
 pointerEnd({pointerId:2});assert.equal(held.size,0)
 window.innerWidth=405;window.innerHeight=720
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:405,height:720})
 const pt={...touch(jab,4),clientX:405-jab.y/2,clientY:jab.x/2}
 assert.deepEqual(loc(pt).map(Math.round),[jab.x,jab.y])
 pointerDown(pt);assert.ok(a.keys.j);pointerEnd(pt)
 window.innerWidth=1440;window.innerHeight=810
 kb('KeyD',true);kb('ArrowLeft',true);handlers.blur()
 assert.equal(view,'pause');assert.equal(held.size,0);assert.deepEqual(a.keys,{});assert.deepEqual(b.keys,{})
 resumeMatch()
 const p=gamepad(1),q=gamepad(3)
 navigator.getGamepads=()=>[null,p];pollPads()
 p.axes[0]=-1;p.buttons[2].pressed=true;pollPads();tickN(1)
 assert.ok(b.keys.a&&b.keys.j&&!a.keys.j&&!a.keys.a)
 p.axes[0]=0;p.buttons[2].pressed=false;pollPads()
 navigator.getGamepads=()=>[null,p,null,q];pollPads()
 p.buttons[4].pressed=true;q.buttons[13].pressed=true;pollPads()
 assert.ok(a.keys.l&&b.keys.s&&!b.keys.l&&!a.keys.s)
 navigator.getGamepads=()=>[null,p];pollPads()
 assert.equal(view,'pause');assert.equal(held.size,0);assert.ok(!a.keys.l&&!b.keys.s)
 p.buttons[4].pressed=false;pollPads();resumeMatch();home()
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:1440,height:810})
 mode='vs';pick=0;cpu=7;await begin()
 for(const kind of ['keyboard','touch','pad'])for(const [dir,x,y,code] of [
  ['前',.8,.2,'ArrowRight'],['后',-.8,.1,'KeyA'],['下',.6,.8,'ArrowDown']
 ]){
  setupRound();skipIntro()
  const f=fighters[0];f.mp=30
  if(kind==='keyboard'){
   kb(code,true);kb('KeyI',true);kb('KeyI',false);kb(code,false)
  }else if(kind==='pad'){
   p.axes=[x,y];p.buttons[7].pressed=true;pollPads()
   p.axes=[0,0];p.buttons[7].pressed=false;pollPads()
  }else{
   const [pad,...keys]=touchLayout()
   pointerDown(touch(pad,8,x*pad.r,y*pad.r));pointerDown(touch(keys.find(b=>b.k==='i'),9))
   pointerEnd({pointerId:9});pointerEnd({pointerId:8})
  }
  tickN(1);assert.equal(f.skill,directional[0][dir],kind+dir);assert.equal(f.mp,0)
 }
 home()
 settings('home');subpage=3;binding=4;bindKey('KeyJ')
 assert.equal(mapping[0][4],'Numpad1');assert.equal(mapping[1][4],'KeyJ')
 assert.equal(new Set(readSave().mapping.flat()).size,28)
 binding=5;bindKey('KeyT');assert.equal(binding,5);bindKey('Escape');assert.equal(binding,null)
 const store=localStorage.setItem
 localStorage.setItem=()=>{throw Error('disabled')}
 persist();assert.equal(localOK,false)
 localStorage.setItem=store;persist();assert.equal(localOK,true)
 localStorage.setItem(saveKey,'[');assert.equal(readSave().won,0)
 localStorage.setItem(saveKey,JSON.stringify({version:1,prefs:{quality:24},mapping:[[]],run:{kind:'arcade',index:800}}))
 const clean=readSave()
 assert.equal(clean.run,null);assert.equal(clean.prefs.quality,0);assert.equal(clean.mapping[0][4],'KeyJ')
 console.log('OK · touch + keys, rotated touch, focus loss, 1/2 gamepads, disconnect, remap and unavailable or malformed saves')
}).catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1})
