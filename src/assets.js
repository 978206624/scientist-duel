const canvas=document.querySelector('canvas'),bg=document.createElement('canvas')
let c=canvas.getContext('2d',{alpha:false})
bg.width=1440;bg.height=810
const packed=null
const pics=[],portraits=[],atlases=[],actionArt=[],motionArt=[]
let loadProgress=0,rosterReady=false
function loadImage(group,id,arr){
 if(arr[id])return Promise.resolve()
 const img=new Image()
 const url=group+'-'+id+'.webp'
 return new Promise((resolve,reject)=>{
  img.onload=()=>{arr[id]=img;resolve()}
  img.onerror=()=>reject(new Error('无法读取 '+url))
  img.src=packed?packed[url]:'assets/'+url
 })
}
async function loadRoster(){
 loadProgress=0;openView('load')
 try{
  const faces=roster.map((_,i)=>loadImage('portrait',i,portraits).then(()=>{loadProgress++;dirty=true}))
  await Promise.all([loadPair(0,1),...faces])
 }catch{rosterReady=false;feedDemo.fail();openView('failure');return}
 rosterReady=true;feedDemo.open()
}
async function loadPair(a,b){
 const ids=[...new Set([a,b])]
 const tasks=[]
 for(let i=0;i<10;i++){
  if(!ids.includes(i)){
   for(const list of [atlases,motionArt,actionArt,pics])delete list[i]
   continue
  }
  tasks.push(loadImage('atlas',i,atlases))
  if(i<2)tasks.push(loadImage('action',i,actionArt),loadImage('motion',i,motionArt),loadImage('hero',i,pics))
 }
 await Promise.all(tasks)
}
