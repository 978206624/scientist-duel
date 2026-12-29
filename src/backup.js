// A backup contains game progress and local settings only. Nothing is uploaded.
let pendingSave=null,backupStatus=''
function exportProgress(){
 try{
  const blob=new Blob([JSON.stringify(book)],{type:'application/json'})
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='scientist-duel-save-'+calendar().day+'.json'
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),4000)
  backupStatus='已请求下载存档，请保留 JSON 文件。'
 }catch{backupStatus='此浏览器无法下载文件，请在独立浏览器窗口打开。'}
 dirty=true
}
function previewBackup(raw){
 let candidate
 try{
  if(typeof raw!=='string'||raw.length>262144)throw Error()
  const v=JSON.parse(raw)
  if(!v||![1,2].includes(v.version)||!v.prefs||!Array.isArray(v.xp)||v.xp.length!==10||
    !Number.isSafeInteger(v.won)||v.won<0||!Number.isSafeInteger(v.played)||v.played<v.won)throw Error()
  candidate=decodeStats(v)
  if(v.run&&!candidate.run)throw Error()
 }catch{
  pendingSave=null;backupStatus='存档格式不正确，原进度已保留。';dirty=true;return false
 }
 pendingSave=candidate;openView('restore');return true
}
function pickProgress(){
 const picker=document.createElement('input')
 picker.type='file';picker.accept='.json,application/json'
 picker.onchange=async()=>{
  const f=picker.files?.[0]
  if(!f)return
  let raw=''
  try{if(f.size<=262144)raw=await f.text()}catch{}
  if(view==='records')previewBackup(raw)
 }
 picker.click()
}
function cancelRestore(){pendingSave=null;backupStatus='';openView('records')}
function applyBackup(){
 if(!pendingSave||view!=='restore')return
 try{
  const last=localStorage.getItem(saveKey)
  if(last)localStorage.setItem(saveKey+'.previous',last)
  localStorage.setItem(saveKey,JSON.stringify(pendingSave))
 }catch{
  cancelRestore();backupStatus='存储空间不可用，未替换当前存档。';return
 }
 book=pendingSave;pendingSave=null
 combatStyle=book.combatStyle??1;prefs=book.prefs;mapping=book.mapping;pick=book.chosen;cpu=(pick+1)%10
 localOK=true;syncVolume();home()
}
function restoreMenu(){
 label('确认导入存档',720,226,51,gold)
 textFit('当前进度    '+book.won+' 胜   ·   '+book.crowns+' 次街机冠军',720,318,1140,25,dim,'center')
 textFit('导入进度    '+pendingSave.won+' 胜   ·   '+pendingSave.crowns+' 次街机冠军',720,375,1140,29,white,'center')
 textFit('新存档将替换本机的设置、战绩与续关进度。',720,450,1150,23,dim,'center')
 button(386,526,315,82,'保留原存档',cancelRestore,true)
 button(740,526,315,82,'确认替换',applyBackup)
}
