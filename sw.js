const SHELL='ilm-shell-2.1.1',FILES='ilm-files-v1'
const scope=self.registration.scope
const extras=['belgi.svg','mushaf.svg','manifest.webmanifest',
 ...['180','192','512','maskable','graph-uz','graph-ar','graph-en'].map(x=>'icons/'+x+'.png'),
 ...['readex-ar.woff2','amiri.ttf','fraunces.ttf','manrope.ttf'].map(x=>'fonts/'+x),
 'space/stars.svg',...['andromeda','earth','jupiter','saturn','neptune','mars','uranus','mercury'].map(x=>'space/'+x+'.jpg')]
const offline=['network2','motion','wind','earth','travel','study2'].map(k=>'data/'+k+'.js')
const page=scope+'index.html'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // All startup scripts and styles are in this document. No unrelated image can block an update.
 const r=await fetch(page,{cache:'reload'})
 const documentText=await r.clone().text()
 if(!r.ok||!documentText.includes('name="ilm-release" content="2.1.1"')||!documentText.trimEnd().endsWith('</html>'))throw Error('Incomplete release')
 const c=await caches.open(SHELL)
 await c.put(page,r)
 await self.skipWaiting()
})()))
async function copyExtras(){
 const previous=(await caches.keys()).filter(k=>k.startsWith('ilm-shell-')&&k!==SHELL)
 const core=await caches.open(SHELL),files=await caches.open(FILES)
 const queue=offline.concat(extras)
 async function one(){
  while(queue.length){
   const path=queue.shift(),url=scope+path,c=offline.includes(path)?files:core
   try{
    if(await c.match(url))continue
    const old=await caches.match(url)
    if(old){await c.put(url,old);continue}
    const res=await fetch(url,{signal:AbortSignal.timeout(20000)})
    if(res.status===200&&!res.headers.get('content-type')?.includes('html'))await c.put(url,res)
   }catch{}
  }
 }
 await Promise.all([one(),one()])
 for(const key of previous)await caches.delete(key)
}
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let filling
self.addEventListener('message',e=>{
 if(e.data==='offline-start')e.waitUntil(filling??=copyExtras().finally(()=>{filling=null}))
})
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope)||req.headers.has('range'))return
 const url=new URL(req.url),path=url.pathname.slice(new URL(scope).pathname.length)||'index.html'
 const core=path==='index.html'||extras.includes(path)
 if(!core&&!/^(data\/.+\.js|lessons\/.+\.pdf)$/.test(path))return
 e.respondWith((async()=>{
  const key=scope+path,c=await caches.open(core?SHELL:FILES).catch(()=>null)
  if(c&&!url.searchParams.has('retry')){
   const hit=await c.match(key).catch(()=>null)
   if(hit)return hit
  }
  const r=await fetch(req)
  if(c&&r.status===200&&(!r.headers.get('content-type')?.includes('text/html')||path==='index.html')){
   try{await c.put(key,r.clone())}catch{}
  }
  return r
 })())
})

