const SHELL='ilm-shell-2.1.0',FILES='ilm-files-v1'
const scope=self.registration.scope
const shell=['index.html','app.js','sky.js','tools.js','data/atlas.js','explore.css','explore.js','travel.js','library.js','install.js','network.js','extras.js','art.js','style.css','belgi.svg','mushaf.svg','manifest.webmanifest','data/catalog.js','data/names.js','data/notes.js',
 ...['180','192','512','maskable','graph-uz','graph-ar','graph-en'].map(x=>'icons/'+x+'.png'),
 ...['readex-ar.woff2','amiri.ttf','fraunces.ttf','manrope.ttf'].map(x=>'fonts/'+x),
 'space/stars.svg',...['andromeda','earth','jupiter','saturn','neptune','mars','uranus','mercury'].map(x=>'space/'+x+'.jpg')]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(SHELL)
 await c.addAll(shell.map(f=>new Request(scope+f,{cache:'reload'})))
 const files=await caches.open(FILES)
 // A first visit can load the graph before this worker starts controlling the page.
 await Promise.all(['network2','motion','wind','earth','travel','study2'].map(async key=>{
  const url=scope+'data/'+key+'.js'
  if(!await files.match(url))await files.add(new Request(url,{cache:'reload'}))
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('ilm-shell-')&&k!==SHELL)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope)||req.headers.has('range'))return
 const path=new URL(req.url).pathname.slice(new URL(scope).pathname.length)||'index.html'
 const core=shell.includes(path)
 if(!core&&!/^(data\/.+\.js|lessons\/.+\.pdf)$/.test(path))return
 e.respondWith((async()=>{
 const c=await caches.open(core?SHELL:FILES),key=scope+path
 const hit=await c.match(key)
 if(hit)return hit
 const r=await fetch(req)
 if(r.ok&&r.status===200&&!r.headers.get('content-type')?.includes('text/html')){
  try{await c.put(key,r.clone())}catch{}
 }
 return r
 })())
})
