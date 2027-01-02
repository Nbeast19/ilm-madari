'use strict'
const $=s=>document.querySelector(s)
const main=$('#main')
const icons={
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-30 12 12)"/><path d="M4 11a8 8 0 0 1 15-3M5 16a8 8 0 0 0 15-3"/>',
 web:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M3 15 10 7m4 0 7 8M8 18h8"/>',
 book:'<path d="M12 10Q8 6 2 6v12q6 0 10 4 4-4 10-4V6q-6 0-10 4v12"/><path fill="currentColor" stroke="none" d="M12 0Q12 4 16 4Q12 4 12 8Q12 4 8 4Q12 4 12 0"/>',
 pages:'<path d="M6 3h12a2 2 0 0 1 2 2v16H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z M3 18q0-3 3-3h14M8 7h7m-7 4h4"/>',
 path:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5q0-3-3-3H5Q2 2 2 5v7q0 3 3 3"/>',
 external:'<path d="M5 19 19 5M6 5h13v13"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.2q-2 1-2 3M12 17h.01"/>',
 file:'<path d="M13 2H5v20h14V8l-6-6v6h6M9 13h6m-6 4h4"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
 focus:'<path d="M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6"/>',
 back:'<path d="M21 12H4m6-6-6 6 6 6"/>',
 home:'<path d="M3 10 12 2l9 8v11h-6v-7H9v7H3Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 moon:'<path d="M21 13a9 9 0 1 1-10-10A7 7 0 0 0 21 13Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 star:'<path d="M5 3h14v18l-7-5-7 5Z"/>',
 note:'<path d="M15 4H4v16h16V9m-11 6 1-4 9-9 3 3-9 9Z"/>'
}
function icon(id){return '<svg aria-hidden="true" class="ico ico-'+id+'" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06edـʼ‘’ʻ'\x60-]/g,'').replace(/ٱ/g,'ا').replace(/[،؛؟.،,:!]/g,' ').replace(/\s+/g,' ').trim()

let state={stars:[],notes:{},size:32,night:false},version=0,timer,cleanup=()=>{}
try{Object.assign(state,JSON.parse(localStorage.getItem('ilm.1')))}catch{}
let lang=['uz','ar'].includes(state.lang)?state.lang:'en'
const t=(en,uz,ar)=>lang==='uz'?uz:lang==='ar'?ar:en
const fmt=n=>Number(n).toLocaleString(t('en-US','uz-UZ','ar-EG'))
const many=(n,s,p,u,a)=>fmt(n)+' '+t(n===1?s:p,u,a)
const homeTitle=()=>t('Home','Bosh sahifa','الرئيسية')
const qTitle=()=>t('Quran','Qur’on','القرآن')
const hTitle=()=>t('Hadith','Hadis','الحديث')
const libraryTitle=()=>t('Hadith library','Hadis kutubxonasi','مكتبة الحديث')
const webTitle=()=>t('Narrator network','Roviylar tarmog‘i','شبكة الرواة')
const nbTitle=()=>t('Notebook','Daftarim','دفتري')
const srcTitle=()=>t('Sources and notes','Manbalar va izohlar','المصادر والملاحظات')
const searchTitle=()=>t('Search','Qidiruv','بحث')
const suraName=i=>lang==='uz'?suras[i][0]:ilmData.names[lang][i]
const shortBooks=()=>t(['Bukhari','Muslim','Abu Dawud','Tirmidhi','Nasa’i','Ibn Majah'],['Buxoriy','Muslim','Abu Dovud','Termiziy','Nasoiy','Ibn Moja'],['البخاري','مسلم','أبو داود','الترمذي','النسائي','ابن ماجه'])
const bookName=i=>t(['Sahih al-Bukhari','Sahih Muslim','Sunan Abi Dawud','Jami’ at-Tirmidhi','Sunan an-Nasa’i','Sunan Ibn Majah'],books.map(b=>b[1]),['صحيح البخاري','صحيح مسلم','سنن أبي داود','جامع الترمذي','سنن النسائي','سنن ابن ماجه'])[i]
function toast(s){clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').hidden=true,2700)}
function save(){try{localStorage.setItem('ilm.1',JSON.stringify(state))}catch{toast(t('Storage unavailable. Download your notes.','Qaydlarni saqlab bo‘lmadi. Ularni yuklab oling.','تعذّر الحفظ. نزّل ملاحظاتك.'))}}
function apply(){
 const root=document.documentElement
 root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr'
 root.dataset.theme=state.night?'dark':'day'
 document.querySelector('meta[name="theme-color"]').content=state.night?'#121726':'#f7f5ef'
 root.style.setProperty('--size',state.size+'px')
 const theme=state.night?t('Light mode','Kunduzgi rejim','الوضع الفاتح'):t('Dark mode','Tungi rejim','الوضع الداكن')
 $('#theme').innerHTML=icon(state.night?'sun':'moon')
 $('#theme').ariaLabel=theme;$('#theme').title=theme
}
function header(type){
 const links=[['bosh',homeTitle(),'home'],['falak',project(1)[0],'orbit'],['quron',qTitle(),'book'],['hadis',libraryTitle(),'pages'],['imom',imamTitle(),'star'],['safar',journeyTitle(),'orbit'],['tarmoq',webTitle(),'web'],['dars',project(2)[0],'file'],['daftar',nbTitle(),'star'],['izlash',searchTitle(),'search']]
 const name=t('Ilm madari','Ilm madari','مدار العلم')
 window.webkit?.messageHandlers?.ilmLanguage?.postMessage(lang)
 document.title=name+' · '+(links.find(x=>x[0]===type)?.[1]||({izlash:searchTitle(),manba:srcTitle(),dars:project(2)[0],falak:project(1)[0]})[type]||t('Ilm madari','Ilm madari','مدار العلم'))
 $('#top').innerHTML=`<a class="logo" href="#bosh"><img src="belgi.svg" width="32" height="32" alt="">${name}</a>
 <button id="menu" aria-controls="sitenav" aria-expanded="false" aria-label="${t('Menu','Menyu','القائمة')}">${icon('menu')}</button><nav id="sitenav">${links.map(([k,v,symbol])=>`<a class="${(type===k||(k==='falak'&&type==='tool'))?'on':''}" href="#${k}">${icon(symbol)}<span>${v}</span></a>`).join('')}</nav>
 <div class="tools"><div class="langs" role="group" aria-label="${t('Language','Til','اللغة')}" dir="ltr">${[['en','EN','English'],['uz','UZ','O‘zbekcha'],['ar','عربي','العربية']].map(([k,v,label])=>`<button lang="${k}" data-lang="${k}" aria-label="${label}" title="${label}" aria-pressed="${k===lang}">${v}</button>`).join('')}</div><button id="theme"></button></div>`
 if(typeof installTools==='function')installTools()
 $('#foot').innerHTML=`<a class="signature" href="#bosh"><img src="belgi.svg" width="26" height="26" alt="">${name}</a><a href="#manba">${srcTitle()}</a>`
 document.querySelector('nav .on')?.setAttribute('aria-current','page')
 apply()
 const menu=$('#menu')
 const toggleNav=open=>{menu.setAttribute('aria-expanded',String(open));$('#sitenav').classList.toggle('visible',open)}
 menu.onclick=()=>toggleNav(menu.getAttribute('aria-expanded')!=='true')
 $('#sitenav').onclick=()=>toggleNav(false)
 $('#top').onkeydown=e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggleNav(false);menu.focus()}}
 $('#theme').onclick=()=>{state.night=!state.night;apply();save()}
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 if(b.dataset.lang===lang)return
 const pos=scrollY,fields=[...main.querySelectorAll('input,select,textarea')].filter(x=>x.id).map(x=>[x.id,x.value])
 state.lang=lang=b.dataset.lang
 if(view.pick>=0)view.query=nameAt(view.pick)
 if(view.other>=0)view.end=nameAt(view.other)
 save();route(true).then(()=>{for(const [id,v] of fields){const x=document.getElementById(id);if(x&&!['start','end'].includes(id)&&x.type!=='file'&&x.value!==v){x.value=v;if(x===$('#q')&&!$('#matches'))x.dispatchEvent(new Event('input'))}}scrollTo(0,pos)})
 })
}
const cache={}
function data(k){
 if(!/^(quran|earth|wind|study2|motion|network2|travel|words|similar|tajweed|qiraat|bukhari|muslim|tirmidhi|nasai|abudawud|ibnmajah)$/.test(k))return Promise.reject(new Error('Invalid dataset'))
 if(ilmData[k])return Promise.resolve(ilmData[k])
 if(graphLoad.uses(k))return graphLoad.load(k).then(v=>ilmData[k]=v)
 return cache[k]??=new Promise((ok,bad)=>{
 const el=document.createElement('script')
 el.src='data/'+k+'.js'
 el.onload=()=>ilmData[k]?ok(ilmData[k]):bad()
 el.onerror=()=>{delete cache[k];bad()}
 document.head.append(el)
 })
}
const key=(i,n)=>i<0?'quron/'+n:'hadis/'+i
function title(id){
 const [type,i,n,no]=id.split('/')
 if(type==='kitob'&&atlas.b[+i])return volumeLabel(i,n,no)
 return type==='quron'?(n?suraName(i-1)+' · '+t('Verse '+n,n+'-oyat','الآية '+fmt(n)):t('Surah '+suraName(i-1),suraName(i-1)+' surasi','سورة '+suraName(i-1))):bookName(+i)+(n?' · '+t('No. ','№ ','رقم ')+n:'')
}
const link=(id,label,detail='')=>`<a class="row" href="#${id}"><span>${esc(label)}${detail?'<small>'+esc(detail)+'</small>':''}</span>${icon('next')}</a>`
const source=q=>q?'<a href="https://tanzil.net/" target="_blank" rel="noopener">Tanzil Project ↗</a>':'<a href="https://github.com/fawazahmed0/hadith-api" target="_blank" rel="noopener">Hadith API ↗</a>'
const count=books.reduce((s,b)=>s+b[2],0)
const back=(path,text)=>`<a class="back" href="#${path}">${icon('back')}${text}</a>`
const searchBox=(hint,value='')=>`<label class="field">${icon('search')}<input id="q" type="search" dir="auto" placeholder="${hint}" aria-label="${hint}" value="${esc(value)}" autocomplete="off"></label>`
const matchSura=(i,term)=>String(i+1)===term||[suras[i][0],...suras[i][2],ilmData.names.en[i],ilmData.names.ar[i]].some(x=>norm(x).includes(term))
const notFound=()=>t('This number is missing from the source.','Bu raqam manbada yo‘q.','هذا الرقم غير موجود في المصدر.')
function library(q){
 main.innerHTML=back(q?'falak':'bosh',q?project(1)[0]:homeTitle())+'<h1>'+(q?qTitle():legacyTitle())+'</h1>'+
 (q?searchBox(t('Surah name or number','Sura nomi yoki raqami','اسم السورة أو رقمها')):`<a href="#tarmoq" class="action">${icon("web")} ${webTitle()} ${icon("next")}</a><p>${t('Numbering varies by edition. Check the source before quoting.','Raqamlar nashrga qarab farqlanadi. Iqtibosdan oldin manbani tekshiring.','يختلف الترقيم بحسب الطبعة. راجع المصدر قبل النقل.')}</p>`)+
 '<div class="grid" id="list"></div><p>'+t('Arabic text','Arabcha matn','النص العربي')+' · '+source(q)+'</p>'
 function list(){
 const term=q?norm($('#q').value):''
 $('#list').innerHTML=(q?suras:books).map((b,i)=>{
 if(q&&term&&!matchSura(i,term))return ''
 return `<a class="row collection" href="#${key(q?-1:i,i+1)}"><b class="index">${fmt(i+1)}</b><span>${q?suraName(i):bookName(i)}<small>${q?many(b[1],'verse','verses','oyat','آيات'):many(b[2],'entry','entries','matn','نص')}</small></span>${q&&lang!=='ar'?'<b lang="ar" dir="rtl">'+ilmData.names.ar[i]+'</b>':icon('next')}</a>`
 }).join('')||'<p>'+t('No surah found.','Sura topilmadi.','لم نجد السورة.')+'</p>'
 }
 list()
 if(q)$('#q').oninput=list
}
function bookmark(id){
 const marked=state.stars.includes(id)
 const label=marked?t('Remove bookmark','Xatcho‘pni olib tashlash','إزالة العلامة'):t('Bookmark','Xatcho‘p qo‘yish','إضافة علامة')
 return `<button class="mark ${marked?'active':''}" data-star="${id}" aria-pressed="${marked}" aria-label="${label}" title="${label}">${icon('star')}</button>`
}
function article(id,text){
 const label=t('Write a note','Qayd yozish','اكتب ملاحظة'),note=t('Personal note','Shaxsiy qayd','ملاحظة شخصية')
 return `<article id="r${id.replaceAll('/','-')}"><div class="line"><a href="#${id}">${title(id)}</a><span>${text.trim()?`<button data-copy aria-label="${t('Copy text','Matnni nusxalash','نسخ النص')}" title="${t('Copy text','Matnni nusxalash','نسخ النص')}">${icon('copy')}</button>`:''}${bookmark(id)}<button data-note="${id}" aria-label="${label}" title="${label}">${icon('note')}</button></span></div>
 ${text.trim()?`<p dir="rtl" lang="ar">${esc(text)}</p>`:'<p>'+t('No Arabic text at this number in the source.','Bu raqamda arabcha matn berilmagan.','لا يوجد نص عربي لهذا الرقم في المصدر.')+'</p>'}
 <textarea dir="auto" placeholder="${note}…" aria-label="${note}" data-id="${id}" ${state.notes[id]?'':'hidden'}>${esc(state.notes[id]||'')}</textarea></article>`
}
async function reader(q,i,n,run){
 const id=key(q?-1:i,i),book=q?'quran':books[i][0]
 const raw=await data(book)
 if(run!==version)return
 const arr=q?raw[i-1].map((x,j)=>[String(j+1),x]):raw
 let index=n?arr.findIndex(a=>a[0]===n):arr.findIndex(a=>a[1].trim())
 if(index<0){main.innerHTML=back(id,title(id))+'<p>'+notFound()+'</p>';return}
 const current=id+'/'+arr[index][0],limit=q?15:6
 state.last=current;save()
 const num=q?t('Verse','Oyat','الآية'):hTitle()
 main.innerHTML=back(q?'quron':'avval',q?t('Surahs','Suralar','السور'):legacyTitle())+`<h1>${title(id)}</h1>
 <div class="controls"><form><input id="number" aria-label="${num}" inputmode="decimal" required placeholder="${num} №"><button>${t('Go','O‘tish','انتقل')}</button></form>
 <div><button id="down" aria-label="${t('Smaller text','Matnni kichraytirish','تصغير الخط')}">A−</button><button id="up" aria-label="${t('Larger text','Matnni kattalashtirish','تكبير الخط')}">A+</button></div></div>
 <p class="credit">${source(q)} &nbsp; · &nbsp; <a href="#izlash/${book}">${t('Search this collection','Shu to‘plamda izlash','بحث في هذا الكتاب')}</a> · <a href="#${q?'falak':'tarmoq'}">${q?project(1)[0]:webTitle()}</a></p>
 ${q?'<section id="listen"></section>':''}<div class="reading">${arr.slice(index,index+limit).map(([no,x])=>article(id+'/'+no,x)).join('')}</div>
 <div class="pager">${index>0?back(id+'/'+arr[Math.max(0,index-limit)][0],t('Previous','Oldingi','السابق')):q&&i>1?back('quron/'+(i-1),t('Previous surah','Oldingi sura','السورة السابقة')):'<span></span>'}
 <a href="#${index+limit<arr.length?id+'/'+arr[index+limit][0]:q&&i<114?'quron/'+(i+1):q?'quron':'hadis'}">${index+limit<arr.length?t('Next','Keyingi','التالي'):q&&i<114?t('Next surah','Keyingi sura','السورة التالية'):t('Index','Ro‘yxat','الفهرس')} ${t('→','→','←')}</a></div>`
 if(q)cleanup=mountPlayer($('#listen'),i,index+1,Math.min(index+limit,arr.length))
 $('form').onsubmit=e=>{
 e.preventDefault()
 const no=digits($('#number').value.trim()).replace(',','.')
 if(arr.some(a=>a[0]===no))location.hash=id+'/'+no
 else toast(notFound())
 }
 for(const [sel,step] of [['#down',-2],['#up',2]])$(sel).onclick=()=>{state.size=Math.max(22,Math.min(54,state.size+step));apply();save()}
}
function notebook(){
 const ids=[...new Set([...state.stars,...Object.keys(state.notes)])]
 main.innerHTML=back('bosh',homeTitle())+'<h1>'+nbTitle()+'</h1><p>'+t('Bookmarks and notes are saved in this browser.','Xatcho‘p va qaydlar shu brauzerda saqlanadi.','تُحفظ العلامات والملاحظات في هذا المتصفح.')+'</p>'+
 (ids.length?'<button class="action" id="export">'+icon('save')+t('Download notes','Qaydlarni yuklab olish','تنزيل الملاحظات')+'</button>'+ids.map(id=>`<section class="entry">${link(id,title(id),state.notes[id])}${bookmark(id)}</section>`).join(''):'<p class="empty"><img src="belgi.svg" width="66" height="66" alt="">'+t('Select the bookmark beside a verse or hadith. Use the pencil to write a note.','Oyat yoki hadis yonidagi xatcho‘pni bosing. Qalam orqali qayd yozing.','اضغط على العلامة بجانب الآية أو الحديث، أو على القلم لتدوين ملاحظة.')+'</p>')
 if(ids.length)$('#export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([ids.map(x=>title(x)+'\n'+(state.notes[x]||'')).join('\n\n')],{type:'text/plain;charset=utf-8'}))
 a.download='Ilm-madari-'+lang+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
const digits=x=>x.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))
async function search(scope,query,run){
 const choices=[['all',t('All books','Barcha kitoblar','كل الكتب')],['quran',qTitle()],...books.map(([k],i)=>[k,bookName(i)])]
 if(!choices.some(x=>x[0]===scope))scope='all'
 main.innerHTML=back('bosh',homeTitle())+`<h1>${searchTitle()}</h1><form class="query">${searchBox(t('Surah, number or Arabic text','Sura, raqam yoki arabcha so‘z','سورة أو رقم أو نص عربي'),query)}
 <select id="scope" aria-label="${t('Source','Manba','المصدر')}">${choices.map(([k,label])=>`<option value="${k}" ${scope===k?'selected':''}>${label}</option>`).join('')}</select>
 <button class="action">${t('Search','Izlash','ابحث')}</button></form><div id="matches" aria-live="polite"></div>`
 $('form').onsubmit=e=>{e.preventDefault();location.hash='izlash/'+$('#scope').value+'/'+encodeURIComponent($('#q').value.trim())}
 const ref=digits(query).trim().match(/^(\d+)\s*:\s*(\d+)$/)
 const term=ref?Number(ref[1])+':'+Number(ref[2]):norm(digits(query))
 if(!term){$('#q').focus();return}
 const out=$('#matches')
 out.textContent=t('Searching…','Izlanmoqda…','جارٍ البحث…')
 const matches=[]
 const test=(number,text)=>/^\d+(\.\d+)?$/.test(term)?number===term:norm(text).includes(term)
 if(scope==='all'||scope==='quran'){
 const rows=await data('quran')
 rows.forEach((a,i)=>{
 if(matchSura(i,term))matches.push(['quron/'+(i+1),''])
 a.forEach((x,j)=>{if(test(String(j+1),x)||term===(i+1)+':'+(j+1))matches.push(['quron/'+(i+1)+'/'+(j+1),x])})
 })
 }
 for(const [i,[k]] of books.entries()){
 if(run!==version)return
 if(ref||(scope!=='all'&&k!==scope))continue
 const rows=await data(k)
 rows.forEach(([n,x])=>{if(x.trim()&&test(n,x))matches.push(['hadis/'+i+'/'+n,x])})
 await new Promise(r=>setTimeout(r,0))
 }
 if(run!==version)return
 out.innerHTML='<p>'+many(matches.length,'result','results','ta natija','نتيجة')+'</p><div id="found"></div><button id="more" class="action">'+t('Show more','Yana ko‘rsatish','عرض المزيد')+'</button>'
 let pos=0
 function more(){
 $('#found').insertAdjacentHTML('beforeend',matches.slice(pos,pos+12).map(([id,x])=>x?article(id,x):link(id,title(id))).join(''))
 pos+=12;$('#more').hidden=pos>=matches.length
 }
 $('#more').onclick=more;more()
}

main.onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const {star,note}=btn.dataset
 if(btn.hasAttribute('data-copy')){
  const paragraph=btn.closest('article').querySelector('p[lang=ar]')
  const copied=t('Copied','Nusxalandi','تم النسخ')
  const manual=()=>{const range=document.createRange();range.selectNodeContents(paragraph);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);toast(t('Text selected. Use Copy.','Matn belgilandi. Nusxalashni tanlang.','تم التحديد. اختر النسخ.'))}
  if(window.webkit?.messageHandlers?.ilmCopy){window.webkit.messageHandlers.ilmCopy.postMessage(paragraph.textContent);toast(copied)}
  else if(!navigator.clipboard)manual()
  else navigator.clipboard.writeText(paragraph.textContent).then(()=>toast(copied),manual)
 }
 if(star){
   const set=new Set(state.stars)
   if(set.has(star))set.delete(star);else set.add(star)
   state.stars=[...set];save()
   if(location.hash==='#daftar')notebook();else btn.outerHTML=bookmark(star)
 }
 if(note){const t=btn.closest('article').querySelector('textarea');t.hidden=!t.hidden;if(!t.hidden)t.focus()}
}
main.addEventListener('input',e=>{
 const id=e.target.dataset.id
 if(!id)return
 if(e.target.value.trim())state.notes[id]=e.target.value;else delete state.notes[id]
 save()
})
function loadingNetwork(run){
 main.innerHTML='<section class="load-network" role="status">'+loadingMark+'<h1>'+webTitle()+'</h1><p>'+t('Loading the narrator network…','Roviylar tarmog‘i ochilmoqda…','جارٍ تحميل شبكة الرواة…')+'</p><div dir="ltr"><progress id="graph-progress" aria-label="'+webTitle()+'" max="100" value="0"></progress><output>0%</output></div><div hidden id="slow"><button id="restart"></button></div></section>'
 graphLoad.progress()
 const restart=$('#restart')
 restart.textContent=t('Retry','Qayta urinish','أعد المحاولة')
 restart.onclick=()=>{restart.disabled=true;graphLoad.retry()}
 const timeout=setTimeout(()=>{if(version===run&&restart.isConnected)restart.parentNode.hidden=false},5000)
 cleanup=()=>clearTimeout(timeout)
}
async function route(keep=false){
 const run=++version
 cleanup();cleanup=()=>{};$('#toast').hidden=true
 const [raw,i,n]=location.hash.slice(1).split('/'),type=raw||'bosh'
 header(type);main.dataset.route=type;main.className='wrap '+(type==='tarmoq'?'network':type==='bosh'?'landing':'')
 if(type==='tarmoq')loadingNetwork(run)
 else main.innerHTML='<p>'+t('Loading…','Ochilmoqda…','جارٍ التحميل…')+'</p>'
 if(!keep)scrollTo(0,0)
 try{
 if(type==='quron'&&Number.isInteger(+i)&&suras[Number(i)-1])await reader(true,Number(i),n,run)
 else if(type==='hadis'&&Number.isInteger(+i)&&books[Number(i)])await reader(false,Number(i),n,run)
 else if(type==='hadis')collectionsPage()
 else if(type==='quron'||type==='avval')library(type==='quron')
 else if(type==='joy'||type==='davr'){await Promise.all([prepareGraph(),data('motion'),data('earth')]);if(run===version)type==='joy'?geoPage():chronology()}
 else if(type==='imom')imams(i)
 else if(type==='safar')await journeys(i,n,run)
 else if(type==='kitob')await volume(i,n,run)
 else if(type==='izlash')await (books.some(b=>b[0]===i)?search:queryAtlas)(i||'all',decodeURIComponent(n||''),run)
 else if(['tarmoq','top','path','roviy'].includes(type)){await Promise.all([prepareGraph(),data('motion')]);if(run===version){view=newView();if(type==='tarmoq'){cleanup();originalMap(i,keep);if(n==='profile')$('#profile')?.click()}else drawCards(type)}}
 else if(type==='falak'){main.innerHTML=back('bosh',homeTitle())+sky()+studyLinks(true)+Orbit.html('quran','');Orbit.hero(main)}
 else if(type==='read')await moreStudy(i,n,run)
 else if(type==='tool')await study(i,run)
 else if(type==='dars')notes()
 else if(type==='haqida'&&['0','1','2','3'].includes(i))about(+i)
 else if(type==='daftar')notebook()
 else if(type==='manba')info()
 else home()
 }catch(err){if(run===version){main.innerHTML=back('bosh',homeTitle())+'<p>'+t('This section is unavailable. Reconnect and try again.','Bo‘lim ochilmadi. Internetga ulanib qayta urining.','تعذّر فتح الصفحة. اتصل بالإنترنت وحاول مرة أخرى.')+'</p>';console.error(err);const retry=document.createElement('button');retry.textContent=t('Retry','Qayta urinish','أعد المحاولة');retry.onclick=()=>route();main.append(retry)}}
}
window.addEventListener('hashchange',()=>route())
window.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();if($('#homeQuery'))$('#homeQuery').focus();else{location.hash='izlash';$('#q')?.focus()}}})
route()
