const canvas=document.querySelector('canvas'),bg=document.createElement('canvas')
let c=canvas.getContext('2d',{alpha:false})
bg.width=1440;bg.height=810
const packed=null
const pics=[],portraits=[],atlases=[],actionArt=[],motionArt=[]
const scenery={},minorArt=Array.from({length:10},()=>[])
function loadPlate(key){
 if(scenery[key])return Promise.resolve()
 if(requests.has(key))return requests.get(key)
 const task=new Promise(resolve=>{
  const img=new Image()
  img.decoding='async'
  img.onload=()=>{scenery[key]=img;dirty=true;resolve()}
  img.onerror=()=>resolve() // The original arena and winner portraits remain available offline.
  img.src=plates[key]
 }).finally(()=>requests.delete(key))
 requests.set(key,task)
 return task
}
const requests=new Map(),placeholders=[]
let loadProgress=0,rosterReady=false
function loadImage(group,id,arr){
 if(arr[id])return Promise.resolve()
 const url=group+'-'+id+'.webp'
 if(requests.has(url))return requests.get(url)
 const promise=new Promise((resolve,reject)=>{
  const img=new Image()
  img.decoding='async'
  img.onload=()=>{arr[id]=img;resolve()}
  img.onerror=()=>reject(new Error('无法读取 '+url))
  img.src=packed?packed[url]:'assets/'+url
 }).finally(()=>requests.delete(url))
 requests.set(url,promise)
 return promise
}
// A menu remains usable while the eight optional headshots arrive. A selected
// fighter always awaits the real portrait before the intro or a super portrait.
function menuPortrait(id){
 if(portraits[id])return portraits[id]
 if(!placeholders[id]){
  const tile=document.createElement('canvas')
  tile.width=tile.height=144
  const g=tile.getContext('2d')
  g.fillStyle=palette[id]+'24';g.fillRect(0,0,144,144)
  g.fillStyle=palette[id];g.textAlign='center';g.font='bold 58px sans-serif'
  g.fillText(roster[id][0],72,92)
  placeholders[id]=tile
 }
 return placeholders[id]
}
function menuArt(){
 loadPlate('orrery')
 for(let i=2;i<roster.length;i++)if(!portraits[i]){
  loadImage('portrait',i,portraits).then(()=>{dirty=true},()=>{dirty=true})
 }
}
async function loadRoster(){
 loadProgress=0;openView('load')
 // The arena only needs two portraits and their animation sheets. Delay
 // all other fighters and the two large stage backdrops until requested.
 try{await loadPair(0,1,true)}
 catch{rosterReady=false;feedDemo.fail();openView('failure');return}
 rosterReady=true;feedDemo.open()
}
async function loadPair(a,b,demo=false,team=[]){
 const ids=[...new Set([a,b,...team])]
 const tasks=[]
 if(!demo){
  tasks.push(loadPlate('orrery'))
  if(ids.includes(0))loadPlate('laureate')
 }
 for(let i=0;i<10;i++){
  if(!ids.includes(i)){
   for(const list of [atlases,motionArt,actionArt,pics])delete list[i]
   minorArt[i].length=0
   continue
  }
  tasks.push(loadImage('portrait',i,portraits),loadImage('atlas',i,atlases))
  for(const index of [0,1,2])tasks.push(loadImage(i?'fx-'+i:'newton',index,minorArt[i]))
  if(i<2){
   tasks.push(loadImage('action',i,actionArt),loadImage('motion',i,motionArt))
   if(!demo)tasks.push(loadImage('hero',i,pics))
  }
 }
 await Promise.all(tasks)
}
