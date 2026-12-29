// Zero-install gate for the source tree and the distributable.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
run('build.mjs')
const offline=fs.readFileSync('dist/scientist-duel-v2.2.html','utf8')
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
console.log('OK · offline and deployment, 26 byte-identical WebPs and original preview.png')
// Release comparison with the files from scientist-duel-v2.1.zip.
const digest=require('node:crypto').createHash('sha256')
const locked='moves rules science ai combat journey career backup replay hud world'.split(' ')
for(const file of locked){
 let source=fs.readFileSync('src/'+file+'.js','utf8')
 // V2.2 passes the pre-resolution boxes to the FX renderer. Permit only these two edits.
 if(file==='combat'){
  assert.ok(source.includes('return {geometry,p,q,k,m,d,grab,')&&source.includes('fx.push(impactMark(e,msg,level))'))
  source=source.replace('return {geometry,p,q,k,m,d,grab,','return {p,q,k,m,d,grab,')
   .replace('fx.push(impactMark(e,msg,level))',`fx.push({x:q.x-dir*50,y:((m?.foot&&m.direction==='下')?570:448)-q.y,t:.46,
  s:msg,level,dir,theme:p.id,foot:m?.foot})`)
 }
 digest.update(source)
}
for(const file of art.sort())digest.update(fs.readFileSync('assets/'+file))
assert.equal(digest.digest('hex'),'d628e5bb81d44755b2d1b4bd3bce1bd30e6985260cd84b4efab11c61c8696c26','unexpected change outside the V2.1 visual event handoff')
console.log('OK · V2.1 simulation parity, 11 modules checked, 26 original images')
for(const t of ['fight','mechanics','training','science'])run('test/'+t+'.cjs')
for(const flag of [[],['--packed']]){
 for(const t of ['animation','feed','devices','flow','expedition'])run('test/'+t+'.cjs',...flag)
}
run('test/matches.cjs','--packed')
for(const t of ['flow','render','expedition','scenes'])run('test/'+t+'.cjs','--packed',...process.argv.includes('--render')?['--render']:[])
if(process.argv.includes('--balance')){
 run('test/parity.cjs','--packed')
 run('test/balance.cjs','10','--extra','--pairs')
 run('test/patterns.cjs','10','--csv')
}
