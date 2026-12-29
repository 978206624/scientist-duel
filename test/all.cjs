// Zero-install gate for the source tree and the distributable.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
run('build.mjs')
const offline=fs.readFileSync('dist/scientist-duel-v2.0.html','utf8')
const packed=JSON.parse(offline.match(/const packed=(\{[^\n]+\})/)[1])
const art=fs.readdirSync('assets').filter(p=>p.endsWith('.webp'))
assert.equal(art.length,26)
for(const name of art)assert.deepEqual(Buffer.from(packed[name].split(',')[1],'base64'),fs.readFileSync('assets/'+name))
assert.equal((offline.match(/<script>/g)||[]).length,1)
assert.ok(!/<script src|<link |\bfetch\s*\(|XMLHttpRequest|new WebSocket/.test(offline))
console.log('OK · self-contained scripts and 26 byte-identical WebPs')
for(const t of ['fight','mechanics','training','science'])run('test/'+t+'.cjs')
for(const flag of [[],['--packed']]){
 for(const t of ['devices','flow','expedition'])run('test/'+t+'.cjs',...flag)
}
run('test/matches.cjs','--packed')
for(const t of ['flow','render','expedition','scenes'])run('test/'+t+'.cjs','--packed',...process.argv.includes('--render')?['--render']:[])
if(process.argv.includes('--balance')){
 run('test/balance.cjs','10','--extra','--pairs')
 run('test/patterns.cjs','10','--csv')
}
