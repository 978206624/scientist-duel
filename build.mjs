// Pack the exact same entry point, art and scripts into a single offline file.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const pics={}
for(const f of fs.readdirSync('assets').filter(f=>f.endsWith('.webp')).sort())
 pics[f]='data:image/webp;base64,'+fs.readFileSync('assets/'+f).toString('base64')
if(Object.keys(pics).length!==26)throw Error('Expected the complete set of 26 images')
const cover=fs.readFileSync('preview.png').toString('base64')
const entry=fs.readFileSync('index.html','utf8')
const scripts=[...entry.matchAll(/<script src="(src\/[a-z]+\.js)"><\/script>/g)]
const source=scripts.map(([,file])=>fs.readFileSync(file,'utf8')).join('\n;\n')
if(!source.includes('const packed=null')||scripts.length!==fs.readdirSync('src').filter(name=>name.endsWith('.js')).length)throw Error('Entry point changed')
new Function(source)
const code=source.replace('const packed=null',()=> 'const packed='+JSON.stringify(pics))
let first=true
const html=entry.replace(/<script src="src\/[a-z]+\.js"><\/script>/g,()=>{
 if(!first)return ''
 first=false;return '<script>\n'+code+'\n</script>'
})
// The two-file deployment references its adjacent cover. Embed the same bytes for offline play.
fs.mkdirSync('dist/scientist-game',{recursive:true})
fs.writeFileSync('dist/scientist-game/index.html',html)
fs.copyFileSync('preview.png','dist/scientist-game/preview.png')
const standalone=html.replace('src="preview.png"','src="data:image/png;base64,'+cover+'"')
fs.writeFileSync('dist/scientist-duel-v2.4.html',standalone)
console.log('Built offline game · '+Buffer.byteLength(standalone)+' bytes, and two-file deployment')
