// Zero-install gate for the source tree and the distributable.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
run('build.mjs')
const offline=fs.readFileSync('dist/scientist-duel-v2.7.html','utf8')
const packed=JSON.parse(offline.match(/const packed=(\{[^\n]+\})/)[1])
const art=fs.readdirSync('assets').filter(p=>p.endsWith('.webp'))
assert.equal(art.length,26)
for(const name of art)assert.deepEqual(Buffer.from(packed[name].split(',')[1],'base64'),fs.readFileSync('assets/'+name))
assert.equal((offline.match(/<script>/g)||[]).length,1)
assert.ok(!/<script src|<link |\bfetch\s*\(|XMLHttpRequest|new WebSocket/.test(offline))
const cover=offline.match(/src="data:image\/png;base64,([^"]+)"/)[1]
assert.deepEqual(Buffer.from(cover,'base64'),fs.readFileSync('preview.png'))
const deploy=fs.readFileSync('dist/scientist-game/index.html','utf8')
assert.equal(deploy===offline.replace('data:image/png;base64,'+cover,'preview.png'),true,'different deployment code')
assert.deepEqual(fs.readFileSync('dist/scientist-game/preview.png'),fs.readFileSync('preview.png'))
const plates=Array.from(offline.matchAll(/(?:orrery|laureate):'data:image\/webp;base64,([^']+)'/g))
assert.equal(plates.length,2)
for(const [,bytes] of plates)assert.equal(Buffer.from(bytes,'base64').toString('ascii',8,12),'WEBP')
console.log('OK · offline and deployment, two new plates, 26 byte-identical WebPs and original preview.png')
// Source hashes taken from V2.5 keep the original moves, specials, AI,
// jumps, world, journey, sound, artwork and cover independent of V2.7 rules.
const digest=require('node:crypto').createHash('sha256')
const locked='moves science ai journey world sound jumps'.split(' ')
for(const file of locked){
 // Restore only the two timing selectors before comparing the entire V2.5
 // byte stream. The unmodified V2.7 file is separately locked below.
 const source=fs.readFileSync('src/'+file+'.js','utf8')
 digest.update(file==='science'?source.replace('p.frames?.at??','').replace('p.frames?.window??',''):source)
}
for(const file of art.sort())digest.update(fs.readFileSync('assets/'+file))
digest.update(fs.readFileSync('preview.png'))
assert.equal(digest.digest('hex'),'13856f4d90b04b14bfc5bc479c792bdba1e5b19f07a1d77c28a186d11cbf89df','change to V2.5 data, core, assets or cover')
const motion=require('node:crypto').createHash('sha256')
for(const file of 'combat rules duel contact squads trainer career backup frames science'.split(' '))motion.update(fs.readFileSync('src/'+file+'.js'))
assert.equal(motion.digest('hex'),'1a4f05c18a8b8179dc7f608b6722e1079f09e5532a7c35013d0b1348e33d08ae','V2.7 combat or integration drift')
console.log('OK · V2.5 data, jumps, 7 modules, 26 images and cover, plus V2.7 combat and integration')
for(const t of ['fight','mechanics','training','science'])run('test/'+t+'.cjs')
for(const flag of [[],['--packed']]){
 for(const t of ['frames','pressure','landing','advanced','teams','jumps','animation','grapples','interface','mobile','drills','comfort','feed','devices','flow','expedition'])run('test/'+t+'.cjs',...flag)
}
run('test/matches.cjs','--packed')
for(const t of ['flow','render','expedition','scenes',...process.argv.includes('--render')?['comfort','interface']:[]])run('test/'+t+'.cjs','--packed',...process.argv.includes('--render')?['--render']:[])
if(process.argv.includes('--balance')){
 run('test/parity.cjs','--packed','--legacy-jumps')
 run('test/parity.cjs','--packed','--v25')
 run('test/parity.cjs','--packed','--classic')
 run('test/parity.cjs','--packed')
 run('test/balance.cjs','10','--extra','--pairs')
 run('test/patterns.cjs','10','--csv')
 run('test/pressure.cjs','--packed','--full','--csv')
 for(const f of ['matchups.csv','patterns.csv','pressure.csv'])assert.deepEqual(fs.readFileSync('dist/'+f),fs.readFileSync('docs/'+f),'balance drift '+f)
 console.log('OK · all three CSVs match V2.7')
}
