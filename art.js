'use strict'
function project(i){
 return [
 [t('Hadith Orbits','Hadis madarlari','مدارات الحديث'),t('An interactive guide to 37 collections','37 hadis kitobi bo‘yicha interaktiv qo‘llanma','تجربة تفاعلية للحديث'),
 t('Explore 37 books of hadith. Select a narrator to see their teachers, students and chains of transmission.','37 kitobdan hadis o‘qing. Roviyni tanlab, ustozlari, shogirdlari va rivoyat yo‘llarini ko‘ring.','افتح أحاديث الكتب السبعة والثلاثين، وتتبع شبكة الرواة. اضغط على أي راوٍ لترى شيوخه وتلاميذه وطرق الرواية.'),
 many(12841,'narrator','narrators','roviy','راويًا'),many(46513,'link','links','bog‘lanish','صلة'),t('Explore the network','Tarmoqni ochish','ادخل مدارات الحديث'),'tarmoq'],
 [t('Quran Orbits','Qur’on madarlari','مدارات القرآن'),t('An interactive guide to the Quran','Qur’on bo‘yicha interaktiv qo‘llanma','تجربة تفاعلية للقرآن'),
 t('Open the Quran or choose a planet to study tajwid, compare readings and practise memorisation.','Mushafni oching yoki sayyorani tanlab, qiroatlar, tajvid, so‘z ildizlari va o‘xshash oyatlarni o‘rganing.','اختر كوكبًا لاستكشاف القراءات والتجويد ومعجم القرآن والمتشابهات، أو راجع ما حفظت.'),
 many(114,'surah','surahs','sura','سورة'),many(6236,'verse','verses','oyat','آية'),t('Enter Quran Orbits','Mushafga kirish','ادخل المدارات'),'falak'],
 [t('Study notes','Dars konspektlari','ملخصات المواد'),t('Printable files for students and teachers','O‘quvchi va ustozlar uchun bosma materiallar','ملفات للطباعة للطالب والمعلم'),
 t('Find lesson notes, revision maps and questions for seven school subjects. Filter by subject or school year.','Yetti fan bo‘yicha konspektlar, takrorlash jadvallari va savollarni sinf yoki fan bo‘yicha toping.','ابحث في الملخصات والخرائط الذهنية والأسئلة لسبع مواد، واختر الصف والمادة.'),
 fmt(151)+' PDF',many(2621,'page','pages','bet','صفحة'),t('Browse notes','Konspektlarni ochish','افتح الملخصات'),'dars'],
 [t('Alexandria race','Iskandariya poygasi','سباق الإسكندرية'),t('An external project','Tashqi loyiha','تجربة على الموقع الأصلي'),
 t('Follow the coastal road from Montaza to the citadel. The original game opens on the Arabic website in a new tab.','Muntazadan qal’agacha dengiz sohilidagi yo‘l bo‘ylab poyga. Asl o‘yin arabcha saytda yangi oynada ochiladi.','سباق على كورنيش الإسكندرية من المنتزه للقلعة. تفتح اللعبة الأصلية في نافذة جديدة.'),
 t('Online','Internet orqali','عبر الإنترنت'),t('Arabic','Arabcha','العربية'),t('Open original ↗','Aslini ochish ↗','افتح الأصل ↗'),'https://app.abuabdullah.online/ai-lab/sekka/play']
 ][i]
}
function planets(){
 return [
 [t('Explore','Kashf etish','الاستكشاف'),t('All 30 parts','30 pora','أجزاء القرآن'),17,31,'juz'],
 [t('Tafsir','Tafsir','التفسير'),t('Verse commentary ↗','Oyatlar sharhi ↗','شرح الآيات ↗'),76,31,'tafsir'],
 [t('Tajwid','Tajvid','التجويد'),t('Recitation rules','O‘qish qoidalari','قواعد التلاوة'),13,55,'tajweed'],
 [t('Memorise','Yodlash','الحفظ'),t('Recall and review','Yodlash va takrorlash','احفظ وراجع'),86,55,'hifz'],
 [t('Similar verses','O‘xshash oyatlar','المتشابهات'),t('Compare passages','Oyatlarni solishtiring','قارن بين الآيات'),27,79,'similar'],
 [t('Quran lexicon','Qur’on lug‘ati','معجم القرآن'),t('Words and roots','So‘zlar va ildizlar','الكلمات وجذورها'),72,79,'words'],
 [t('Readings','Qiroatlar','القراءات'),t('Seven transmissions','Yetti rivoyat','سبع روايات'),50,86,'qiraat']]
}
function home(){
 const hint=t('Search the Quran and Hadith','Qur’on va hadisdan izlash','ابحث في القرآن والحديث')
 const resume=t('Continue reading','O‘qishni davom ettirish','تابع القراءة')
 const help=t('How it works','Qanday ishlaydi?','كيف تعمل؟')
 const panel=i=>{
  const [name,,desc,a,b,cta,url]=project(i)
  const attr=i===3?`href="${url}" target="_blank" rel="noopener"`:`href="#${url}"`
  return `<section class="labCard lab${i}">
  <a class="graphic" ${attr} aria-label="${cta}">${i===0?`<span id="tiny" class="ostage"><span class="obox"></span></span>`:i===2?notesCover():raceCover()}</a>
  <div class="summary"><div class="measure">${a} &nbsp; · &nbsp; ${b}</div>
  <h2><a ${attr}>${name}</a></h2><p>${desc}</p>
  <div class="options"><a ${attr}>${cta.replace(' ↗','')}${icon(i===3?'external':'next')}</a><a href="#haqida/${i}" title="${help}" aria-label="${name} · ${help}">${icon('help')}</a></div></div></section>`
 }
 main.innerHTML=`<div class="labIntro"><h1>${t('Library','Kutubxona','المكتبة')}</h1><form class="field" id="quick"><button aria-label="${searchTitle()}">${icon('search')}</button><input id="homeQuery" type="search" placeholder="${hint}" aria-label="${hint}" dir="auto"><kbd>/</kbd></form></div>
 ${sky(true)}
 <div class="shelf">${[0,2,3].map(panel).join('')}</div>
 <section class="recent">${state.last?link(state.last,resume,title(state.last)):link('hadis',libraryTitle(),hTitle())}${link('daftar',nbTitle(),many(state.stars.length,'bookmark','bookmarks','ta belgi','علامة')+' · '+many(Object.keys(state.notes).length,'note','notes','ta qayd','ملاحظة'))}</section>`
 const preview=$('#tiny')
 Orbit.mount(preview,[{kind:'hadith',box:preview.firstElementChild}]).catch(()=>{preview.innerHTML=`<img src="icons/graph-${lang}.png" alt="">`})
 $('#quick').onsubmit=e=>{e.preventDefault();location.hash='izlash/all/'+encodeURIComponent($('#homeQuery').value.trim())}
}
function sky(mini=false){
 const [name,,,a,b]=project(1)
 const action=t('Read the Quran','Mushafni o‘qish','اقرأ القرآن')
 const expand=t('Expand map','Xaritani ochish','توسيع الخريطة')
 const help=t('How it works','Qanday ishlaydi?','كيف تعمل؟')
 const files=['earth','jupiter','saturn','neptune','mercury','uranus','mars']
 const worlds=t(['Earth','Jupiter','Saturn','Neptune','Mercury','Uranus','Mars'],['Yer','Yupiter','Saturn','Neptun','Merkuriy','Uran','Mars'],['الأرض','المشتري','زحل','نبتون','عطارد','أورانوس','المريخ'])
 const spaceTitle=t('Choose a planet to explore the Quran.','Qur’on ilmlarini o‘rganish uchun sayyorani tanlang.','اختر كوكبًا لاستكشاف علوم القرآن.')
 const titleTag=mini?'h2':'h1'
 return `<section class="sky ${mini?'compact':'expanded'}">
 <div class="starlight" aria-hidden="true"></div>
 <div class="invitation">
 <div class="measure">${a} &nbsp; / &nbsp; ${b}</div>
 <${titleTag}>${name}</${titleTag}>
 <p>${spaceTitle}</p>
 <a class="mushaf" href="#quron"><img src="mushaf.svg" width="32" height="26" alt="">${action} ${icon('next')}</a>
 <div class="quicklinks">${mini?`<a href="#falak">${icon('focus')} ${expand}</a>`:`<a href="#izlash/quran">${icon('search')} ${searchTitle()}</a>`}
 <a href="#haqida/1" title="${help}" aria-label="${help}">${icon('help')}</a></div>
 </div>
 <div class="celestial">
 <svg aria-hidden="true" viewBox="0 0 700 440" preserveAspectRatio="none">
 <path d="M92 101L266 305L336 70L590 134L497 329L406 187L79 316" stroke="#e7eeff" stroke-opacity=".49" stroke-width="1" stroke-dasharray="2 6" fill="none"/>
 <path d="M92 101L336 70L406 187L590 134M266 305L497 329M79 316L266 305" stroke="#e7eeff" stroke-opacity=".21" stroke-width="1" fill="none"/>
 </svg>
 ${planets().map(([label,desc,,,k],i)=>`<a class="planet ${files[i]}" href="#tool/${k}" title="${worlds[i]} · ${desc}">
 <span class="globe"><img src="space/${files[i]}.jpg" alt="${worlds[i]}" width="512" height="${i===2?170:288}"></span>
 <b>${label}</b><small>${desc}</small></a>`).join('')}
 </div></section>`
}

function notesCover(){
 return `<svg class="cover" viewBox="0 0 520 320" fill="none">
 <defs><linearGradient id="page" x2=".95" y2="1"><stop stop-color="#fffcf0"/><stop offset="1" stop-color="#ecd6ac"/></linearGradient></defs>
 <g transform="rotate(-16 240 170)"><rect x="123" y="42" width="199" height="238" rx="12" fill="#ae6133"/><rect x="123" y="38" width="199" height="238" rx="12" fill="#f3af69"/><path d="M141 38v238" stroke="#cf8048" stroke-width="3"/></g>
 <g transform="rotate(10 290 160)">
 <rect x="184" y="42" width="201" height="248" rx="10" fill="#b88359"/><rect x="184" y="32" width="201" height="252" rx="10" fill="url(#page)"/>
 <path stroke="#bda98b" stroke-width="3" d="M215 111h131m-131 14h96m-96 108h135m-135 14h110"/>
 <image href="belgi.svg" x="210" y="54" width="40" height="40"/><path stroke="#403738" stroke-width="7" d="M258 80h52"/>
 <path d="M333 32v49l13-10 13 10V32" fill="#c25233"/>
 <path d="M284 157v22h-51v21m51-21h52v21m-52-21v21" stroke-width="2" stroke="#96744f"/>
 <g fill="#1c8475"><rect x="258" y="145" width="52" height="22" rx="6"/><circle cx="284" cy="201" r="10"/></g><g fill="#d37e49"><circle cx="233" cy="201" r="10"/><circle cx="336" cy="201" r="10"/></g>
 </g><g transform="rotate(32 371 196)"><rect x="366" y="101" rx="7" width="16" height="179" fill="#25394a"/><path d="M366 134h16m-16 130h16" stroke-width="5" stroke="#f7bb77"/><path d="M366 277h16l-8 21Z" fill="#c2854e"/></g></svg>`
}
function raceCover(){
 return `<svg class="cover" viewBox="0 0 520 320" fill="none">
 <defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#ffe7ac"/><stop offset="1" stop-color="#f58265"/></linearGradient></defs>
 <circle cx="283" cy="154" r="113" fill="url(#sunset)"/>
 <path d="M95 189L175 130 210 159 238 147 275 179 364 107 438 183" fill="#6b759e"/><path d="M70 202L139 170 200 191 247 157 305 192 374 143 469 202Z" fill="#255374"/>
 <path d="M64 198H463L373 268H139Z" fill="#268ba9"/>
 <path d="M100 214h74m22-6h44m-97 25h43m99-23h86m-24 16h45m-220 20h52" stroke="#7fe5ee" stroke-width="3"/>
 <path d="M96 288C159 185 481 287 307 197Q262 176 317 165Q260 170 287 196C367 250 102 181 19 288Z" fill="#142637" stroke="#92d0ff" stroke-width="4"/>
 <path d="M57 288C155 188 413 274 297 196Q266 173 317 165" stroke="white" stroke-width="3" stroke-dasharray="14 12"/>
 <path d="M318 164V80" stroke="#152538" stroke-width="4"/><path d="M319 80l65 20-65 20Z" fill="#e84e46"/><path fill="#fff9dd" d="M334 90Q335 99 344 100Q335 101 334 110Q333 101 324 100Q333 99 334 90"/></svg>`
}
