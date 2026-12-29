// Executes the same scripts as index.html. No gameplay substitutes or dependencies.
const fs=require('node:fs'),path=require('node:path')
const source=file=>fs.readFileSync(path.join(__dirname,'../src/',file+'.js'),'utf8')
const logic=['moves','directional','rules','science','grapples','feedback','jumps','duel','frames','contact','combat','ai'].map(source).join('\n')
const quiet=`
if(process.argv.includes('--classic'))combatStyle=0
const prefs={lite:true,repeat:false}
const strikeAccent=()=>{},note=()=>{},cue=()=>{},resonance=()=>{},impactSound=()=>{},roundReady=()=>{},finishMatch=()=>{},completeDrill=()=>{}
function init(a,b,s=1,type='vs',level=2){
 seed=s;mode=type;pick=a;cpu=b;boss=false;activeRun=null;difficulty=difficulties[level];trial=0;lesson=dummy=0
 round=1;wins=[0,0];resetStat();setupRound();skipIntro()
}
`
module.exports=run=>new Function('require',logic+'\n'+quiet+'\n('+run.toString()+')()')(require)
module.exports.source=source
