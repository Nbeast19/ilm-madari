'use strict'
let deferredInstall
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
const offlineList=['quran','words','similar','qiraat','tajweed','network2','motion','earth','wind','study2','travel','bukhari','abudawud','muslim','tirmidhi','ibnmajah','nasai',...Array.from({length:51},(_,j)=>'crit'+j),...ilmData.atlas.keys].map(k=>'data/'+k+'.js')
let syncing=false, completed=0
if('serviceWorker' in navigator && location.protocol!=='file:'){
 const oldWorker=!!navigator.serviceWorker.controller
 let reloading=false
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
 if(!oldWorker||reloading)return
 reloading=true
 if(!document.activeElement?.matches('input,textarea'))location.reload()
 else document.activeElement.addEventListener('blur',()=>location.reload(),{once:true})
 })
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready)
  .then(reg=>reg.active?.postMessage('offline-start')).catch(()=>{})
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e})
window.addEventListener('appinstalled',()=>{deferredInstall=null;document.querySelector('#store')?.close()})
function installTools(){
 if(location.protocol==='file:')return
 const title=t('Install app','Ilovani o‘rnatish','تثبيت التطبيق')
 const offline=t('Offline library','Oflayn kutubxona','المكتبة دون إنترنت')
 const label=installed()?offline:title
 const nav=document.querySelector('nav')
 nav.insertAdjacentHTML('beforeend',`<button id="getApp">${icon('save')}${label}</button>`)
 document.querySelector('#store')?.remove()
 const dlg=document.createElement('dialog');dlg.id='store'
 dlg.innerHTML=`<div class="line"><h2>${label}</h2><button id="dismiss" aria-label="${t('Close','Yopish','إغلاق')}">×</button></div>
 ${installed()?'':`<button id="android" class="action" hidden>${title}</button>
 <p><b>iPhone / iPad</b><br>${t('In Safari, open Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.','Safari’da Ulashish → Bosh ekranga qo‘shish tugmasini bosing. Ko‘rinsa, “Veb-ilova sifatida ochish”ni yoqing va Qo‘shish tugmasini bosing.','في سفاري، اختر مشاركة ثم إضافة إلى الشاشة الرئيسية. فعّل الفتح كتطبيق ويب إن ظهر، ثم اضغط إضافة.')}</p>
 <p><b>Android</b><br>${t('In Chrome, open ⋮ and choose Install app or Add to Home screen.','Chrome’da ⋮ menyusidan “Ilovani o‘rnatish” yoki “Bosh ekranga qo‘shish”ni tanlang.','من قائمة ⋮ في كروم اختر تثبيت التطبيق أو الإضافة إلى الشاشة الرئيسية.')}</p>
 <a href="promo/#mac">${t('Install on Mac','Mac’ga o‘rnatish','التثبيت على ماك')} ↗</a><h3>${offline}</h3>`}
 <p>${t('Save 37 books, the original six editions, Quran and indexes on this device. Open PDFs online. External links need internet.','37 kitob, avvalgi olti nashr, Qur’on va ko‘rsatkichlarni qurilmaga saqlang. PDFlarni internet orqali oching. Tashqi havolalar uchun internet kerak.','احفظ الكتب الـ٣٧ والنسخة السابقة للكتب الستة والقرآن والفهارس على الجهاز. افتح ملفات الدروس عبر الإنترنت. تحتاج الروابط الخارجية إلى الإنترنت.')}</p>
 <button id="offline" class="action">${t('Save offline','Oflayn saqlash','حفظ دون إنترنت')}</button><p id="cacheState" role="status"></p>`
 document.body.append(dlg)
 const btn=dlg.querySelector('#offline')
 nav.querySelector('#getApp').onclick=()=>{
  dlg.querySelector('#android')?.toggleAttribute('hidden',!deferredInstall)
  dlg.showModal()
  if(syncing)progress()
  else checkOffline()
 }
 dlg.querySelector('#dismiss').onclick=()=>dlg.close()
 const android=dlg.querySelector('#android')
 if(android)android.onclick=async()=>{if(deferredInstall){const e=deferredInstall;deferredInstall=null;await e.prompt();android.hidden=true}}
 const message=s=>{const out=document.querySelector('#cacheState');if(out)out.textContent=s}
 function progress(){btn.disabled=syncing;message(fmt(completed)+' / '+fmt(offlineList.length))}
 async function currentCache(){
  if(!navigator.serviceWorker)throw Error()
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,15000))])
  return caches.open('ilm-files-v1')
 }
 async function checkOffline(){
  try{const c=await currentCache();const keys=new Set((await c.keys()).map(req=>req.url));if(!syncing&&offlineList.every(f=>keys.has(new URL(f,location.href).href)))done()}catch{}
 }
 function done(){btn.hidden=true;message(t('Ready for offline reading','Oflayn o‘qishga tayyor','جاهز للقراءة دون إنترنت'))}
 btn.onclick=async()=>{
  if(syncing)return
  syncing=true;completed=0;progress()
  try{
   const c=await currentCache()
   const queue=offlineList.slice()
   async function worker(){
   while(queue.length){
    const f=queue.shift()
    if(!await c.match(f)){
     const r=await fetch(f)
     if(!r.ok||r.headers.get('content-type')?.includes('html'))throw Error()
     await c.put(f,r)
    }
    completed++;progress()
   }}
   const jobs=await Promise.allSettled([worker(),worker(),worker()])
   if(jobs.some(j=>j.status==='rejected'))throw Error()
   done()
  }catch{message(t('Check your connection and free space, then try again.','Internet va bo‘sh joyni tekshirib, qayta urining.','تحقق من الاتصال والمساحة ثم أعد المحاولة.'))}
  finally{syncing=false;btn.disabled=false}
 }
}
