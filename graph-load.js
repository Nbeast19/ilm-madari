'use strict'
// Start the two graph transfers while the rest of the page is still parsing.
// Decode the existing data wrappers as JSON. Keep script loading for local Mac files.
const graphLoad = (()=>{
 const widths={network2:4043728,motion:329243}
 const loaded={network2:0,motion:0},pending=new Map(),controllers=new Map()
 const local=location.protocol==='file:'
 function progress(){
  const el=document.getElementById('graph-progress')
  if(!el)return
  const n=Math.min(100,Math.floor((loaded.network2+loaded.motion)*100/(widths.network2+widths.motion)))
  el.value=n
  el.nextElementSibling.textContent=n+'%'
 }
 function validate(key,d){
  if(key==='network2' ? d?.n?.length!==51364 || d?.e?.length!==186052 || d?.people?.length!==12841 || d?.authors?.length!==27 :
      d?.year?.length!==12841 || !d.time || !d.demo || !d.six)throw Error('Incomplete '+key)
  return d
 }
 async function get(key,fresh){
  const ctl=new AbortController()
  controllers.set(key,ctl)
  let idle
  const arm=()=>{clearTimeout(idle);idle=setTimeout(()=>ctl.abort(),fresh?15000:9000)}
  const path='data/'+key+'.js'
  try{
   arm()
   const r=await fetch(path+(fresh?'?retry=211':''),{cache:fresh?'reload':'default',signal:ctl.signal,priority:'high'})
   if(!r.ok)throw Error('HTTP '+r.status)
   let text=''
   if(r.body?.getReader){
    const decoder=new TextDecoder(), reader=r.body.getReader()
    while(true){
     const {value,done}=await reader.read()
     if(done)break
     arm()
     loaded[key]+=value.length
     progress()
     text+=decoder.decode(value,{stream:true})
    }
    text+=decoder.decode()
   }else text=await r.text()
   const prefix='window.ilmData.'+key+'='
   if(!text.startsWith(prefix))throw Error('Unexpected graph file')
   const d=validate(key,JSON.parse(text.slice(prefix.length).trim().replace(/;$/,'')))
   loaded[key]=widths[key];progress()
   if(!navigator.serviceWorker?.controller && window.isSecureContext){
    // The first visit can finish before the service worker takes control.
    cachesForFirstVisit(path,text).catch(()=>{})
   }
   return d
  }catch(e){throw ctl.signal.reason||e}finally{clearTimeout(idle);controllers.delete(key)}
 }
 async function cachesForFirstVisit(path,text){
  const c=await caches.open('ilm-files-v1')
  await c.put(new URL(path,location.href),new Response(text,{headers:{'Content-Type':'application/javascript;charset=UTF-8'}}))
 }
 async function request(key){
  loaded[key]=0
  let fresh=false
  for(;;){
   try{return await get(key,fresh)}
   catch(e){
    if((fresh&&e.name!=='ManualRestart')||navigator.onLine===false)throw e
    fresh=true
    loaded[key]=0;progress()
   }
  }
 }
 function load(k){
  if(!pending.has(k)){
   const task=request(k).catch(e=>{pending.delete(k);throw e})
   pending.set(k,task)
  }
  return pending.get(k)
 }
 function retry(){
  for(const c of controllers.values())c.abort(new DOMException('Retry','ManualRestart'))
  progress()
 }
 if(!local && /^#(tarmoq|path|top|roviy|davr|joy)(\/|$)/.test(location.hash)){
  for(const k of Object.keys(widths))load(k).catch(()=>{})
 }
 return {load,progress,retry,uses:k=>!local&&Object.prototype.hasOwnProperty.call(widths,k)}
})()

