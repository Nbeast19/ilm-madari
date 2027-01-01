'use strict'
const subjects=()=>t(['Mathematics','Science','English','Social studies','Arabic','Islamic studies','Computing and ICT'],['Matematika','Tabiiy fanlar','Ingliz tili','Ijtimoiy fanlar','Arab tili','Islom ta’limi','Informatika va AKT'],['الرياضيات','العلوم','اللغة الإنجليزية','الدراسات الاجتماعية','اللغة العربية','التربية الدينية الإسلامية','الكمبيوتر وتكنولوجيا المعلومات والاتصالات'])
const year=i=>i===6?t('Primary 6','6-sinf','السادس الابتدائي'):t('Preparatory 3','9-sinf','الثالث الإعدادي')
let filters={year:'',subject:'',term:''}
function notes(){
 main.innerHTML=back('bosh',homeTitle())+'<h1>'+project(2)[0]+'</h1><p>'+t('Original PDFs in Arabic or English. Check the textbook before using these study aids.','PDFlar asl arabcha yoki inglizcha shaklda. Foydalanishdan avval darslik bilan solishtiring.','ملفات أصلية بالعربية أو الإنجليزية. راجع الكتاب المدرسي قبل الاعتماد عليها.')+'</p>'+
 `<div class="query">${searchBox(t('Find a lesson','Darsni izlash','ابحث عن درس'),filters.term)}<select id="year" aria-label="${t('Grade','Sinf','الصف')}"><option value="">${t('All grades','Barcha sinflar','كل الصفوف')}</option>${[6,9].map(i=>`<option value="${i}">${year(i)}</option>`).join('')}</select>
 <select id="subject" aria-label="${t('Subject','Fan','المادة')}"><option value="">${t('All subjects','Barcha fanlar','كل المواد')}</option>${subjects().map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></div><p id="total"></p><div id="list" class="grid"></div>`
 $('#subject').value=filters.subject;$('#year').value=filters.year
 function update(){
 const y=$('#year').value,s=$('#subject').value,term=$('#q').value
 filters={year:y,subject:s,term}
 const found=ilmData.notes.filter(x=>(!y||x[1]===+y)&&(!s||x[2]===+s)&&norm(x.slice(4).join(' ')+' '+subjects()[x[2]]).includes(norm(term)))
 $('#total').textContent=fmt(found.length)+' PDF'
 $('#list').innerHTML=found.map(([k,g,i,n,en,uz,ar])=>`<a class="row" target="_blank" rel="noopener" href="lessons/${k}.pdf"><span>${esc(t(en,uz,ar))}<small>${year(g)} · ${subjects()[i]} · ${many(n,'page','pages','bet','صفحة')}</small></span>↗</a>`).join('')
 }
 $('#year').onchange=$('#subject').onchange=$('#q').oninput=update;update()
}
function about(i){
 const [name,,desc,,,cta,url]=project(i)
 const guide=[graphHelp(),t('Select “Read the Quran” to read any surah. Choose a planet to look up word roots, compare readings or hide and recall verses.','“Mushafni o‘qish” tugmasini bosib istalgan surani oching. So‘z ildizlari, qiroatlarni solishtirish yoki oyatni yashirib yodlash uchun sayyorani tanlang.','اضغط على المصحف لقراءة السور. اختر كوكبًا للبحث عن الجذور أو مقارنة القراءات أو مراجعة الحفظ.'),t('Choose a grade and subject. Select a lesson to open the original PDF in the library.','Sinf va fanni tanlang. Dars nomini bosib, asl PDFni oching.','اختر الصف والمادة ثم اضغط على الدرس لفتح ملفه من القرص.'),t('An internet connection is required. The external site controls the language of the game.','Internet kerak. O‘yin tili tashqi saytga bog‘liq.','تحتاج إلى الإنترنت. لغة اللعبة تتبع الموقع الخارجي.')][i]
 main.innerHTML=back('bosh',homeTitle())+`<h1>${name}</h1><div class="info"><p>${desc}</p><h2>${t('How it works','Qanday ishlaydi?','كيف تعمل؟')}</h2><p>${guide}</p><a class="action" href="${i===3?url:'#'+url}" ${i===3?'target="_blank" rel="noopener"':''}>${cta}</a>${i===0?link('hadis',libraryTitle()):''}</div>`
}
function info(){
 main.innerHTML=back('bosh',homeTitle())+`<h1>${srcTitle()}</h1><section class="info"><h2>${qTitle()}</h2>
 <p>${source(true)} · ${t('Unchanged Arabic Uthmani text, version 1.1.','Usmoniy yozuvidagi arabcha matn, 1.1 nusxa. O‘zgartirilmagan.','النص العثماني دون تغيير، الإصدار ١٫١.')} <a href="https://tanzil.net/docs/Text_License">${t('Terms of use','Foydalanish shartlari','شروط الاستخدام')} ↗</a></p>
 <h2>${hTitle()}</h2><p>${source(false)} · ${t('The six books contain 34,153 Arabic texts. The source has 379 empty entries. Numbering can vary by edition.','Olti kitobda 34 153 ta arabcha matn bor. Manbada 379 raqam bo‘sh. Raqamlar nashrga qarab farqlanadi.','في الكتب الستة ٣٤٬١٥٣ نصًا عربيًا وفي المصدر ٣٧٩ خانة فارغة. يختلف الترقيم باختلاف الطبعات.')}</p>
 <h2>${webTitle()}</h2><p>${t('Madarat by Muhammad Abu Abdullah supplies the 37-book edition, graph, maps and routes. The Quran indexes and lesson files come from his AI Lab. Latin name spellings are automatic search aids. Check the Arabic original.','37 kitoblik nashr, tarmoq, xarita va safarlar Muhammad Abu Abdullahning Madarat loyihasidan. Qur’on ko‘rsatkichlari va konspektlar uning AI Lab loyihasidan. Lotincha ismlar qidirish uchun avtomatik o‘girilgan. Arabcha aslini tekshiring.','مصدر الكتب السبعة والثلاثين والشبكة والخرائط والرحلات مدارات لمحمد أبي عبد الله، وفهارس القرآن والمذكرات من مختبره. راجع الأسماء العربية فالنقل اللاتيني آلي.')}</p>
 <p>${madLink('about','Madarat')} · <a href="https://madarat.app/terms/">CC BY-NC-SA 4.0</a> · ${warning()}</p>
 <p>${graphHelp()}</p><p>${t('Study aid only. Verify the texts and attributions with the original sources.','O‘rganish uchun yordamchi vosita. Matn va nisbatlarni asl manbalardan tekshiring.','أداة مساعدة للتعلم. راجع النصوص والنسب في مصادرها الأصلية.')}</p>
 <h2>${t('Space photography','Kosmik suratlar','صور الفضاء')}</h2>
 <p><a href="https://science.nasa.gov/solar-system/planets/" target="_blank" rel="noopener">${t('Planets','Sayyoralar','الكواكب')} ↗</a> · NASA &nbsp; / &nbsp; <a href="https://science.nasa.gov/photojournal/andromeda/" target="_blank" rel="noopener">${t('Andromeda Galaxy','Andromeda galaktikasi','مجرة أندروميدا')} ↗</a> · NASA/JPL-Caltech, GALEX (PIA15416)</p>
 <p>${t('The map is for navigation. Sizes and positions are illustrative.','Xarita bo‘limlarni tanlash uchun. Sayyoralar o‘lchami va joylashuvi shartli.','الخريطة للتنقل، وأحجام الكواكب ومواقعها توضيحية.')}</p>
 <a href="https://app.abuabdullah.online/ai-lab" target="_blank" rel="noopener">${t('Arabic source site','Asl arabcha sayt','الموقع الأصلي')} ↗</a></section>`
}
let chooseRef={s:1,a:1}
async function study(k,run){
 const item=planets().find(x=>x[4]===k)
 if(!item)return home()
 const q=await data('quran')
 const d=['qiraat','tajweed','similar','words'].includes(k)?await data(k):null
 if(run!==version)return
 main.innerHTML=back('falak',project(1)[0])+`<h1>${item[0]}</h1><div id="study" class="reading"></div>`
 const box=$('#study')
 if(k==='juz'){
 const all=new Map()
 ilmData.names.juz.forEach((a,i)=>a.forEach((n,j)=>{if(!all.has(n))all.set(n,'quron/'+(i+1)+'/'+(j+1))}))
 box.className='grid';box.innerHTML=[...all].map(([n,id])=>link(id,t('Juz '+n,n+'-pora','الجزء '+fmt(n)),title(id))).join('');return
 }
 const sText=t('Surah','Sura','السورة'),aText=t('Verse','Oyat','الآية')
 box.innerHTML=`<div class="query"><select id="sura" aria-label="${sText}">${suras.map((a,i)=>`<option value="${i+1}">${i+1}. ${suraName(i)}</option>`).join('')}</select><select id="aya" aria-label="${aText}"></select><button id="advance">${t('Next verse','Keyingi oyat','الآية التالية')}</button></div><div id="output"></div>`
 const s=$('#sura'),a=$('#aya')
 const makeList=()=>{a.innerHTML=q[s.value-1].map((x,i)=>`<option value="${i+1}">${aText} ${fmt(i+1)}</option>`).join('')}
 const none=t('No matching entries in this index.','Ko‘rsatkichda mos yozuv yo‘q.','لا نتائج في هذا الفهرس.')
 const show=()=>{
 const i=+s.value,j=+a.value,ref=i*1000+j,id='quron/'+i+'/'+j,verse=q[i-1][j-1]
 chooseRef={s:i,a:j}
 const ar=x=>`<p lang="ar" dir="rtl">${esc(x)}</p>`
 let html=article(id,verse)
 if(k==='tafsir')html+='<section id="commentary"></section>'
 if(k==='hifz')html=`<details class="recall"><summary>${t('Reveal the verse','Oyatni ko‘rsatish','أظهر الآية')}</summary>${html}</details>`
 if(k==='similar'){
 const refs=suras.flatMap((x,u)=>Array.from({length:x[1]},(_,m)=>'quron/'+(u+1)+'/'+(m+1)))
 const idx=refs.indexOf(id),pairs=d.pairs.filter(p=>p[0]===idx||p[1]===idx)
 html+=pairs.map(([x,y])=>{const r=refs[x===idx?y:x],a=r.split('/');return article(r,q[a[1]-1][a[2]-1])}).join('')||none
 }
 if(k==='words'){
 const row=d.words[i-1][j-1]
 html+=`<div class="wordgrid"><b>${t('Dictionary form','Lug‘aviy shakl','الكلمة')}</b><b>${t('Root','Ildiz','الجذر')}</b>${row.map((v,l)=>l%2?'':ar(d.lemmas[row[l+1]]||'—')+ar(d.roots[v]||'—')).join('')}</div>`
 }
 if(k==='tajweed'){
 const rules=t(['Ghunnah','Hamzat al-wasl','Idgham with ghunnah','Idgham mutajanisayn','Idgham mutaqaribayn','Idgham without ghunnah','Idgham shafawi','Ikhfa','Ikhfa shafawi','Iqlab','Solar lam','Madd 2','Madd 2, 4 or 6','Madd 6','Madd munfasil','Madd muttasil','Qalqalah','Silent letters'],['G‘unna','Hamzatul vasl','G‘unnali idg‘om','Mutajonisayn idg‘omi','Mutaqoribayn idg‘omi','G‘unnasiz idg‘om','Shafaviy idg‘om','Ixfo','Shafaviy ixfo','Iqlob','Shamsiy lom','Madd 2','Madd 2, 4 yoki 6','Madd 6','Madd munfasil','Madd muttasil','Qalqala','O‘qilmaydigan harflar'],['غنة','همزة الوصل','إدغام بغنة','إدغام المتجانسين','إدغام المتقاربين','إدغام بغير غنة','إدغام شفوي','إخفاء','إخفاء شفوي','إقلاب','لام شمسية','مد حركتين','مد ٢ أو ٤ أو ٦','مد ست حركات','مد منفصل','مد متصل','قلقلة','لا ينطق'])
 const marks=d.marks[i-1][j-1].filter((_,l)=>l%3===2)
 html+=[...new Set(marks)].map(m=>`<p>${rules[m]} · ${fmt(marks.filter(v=>v===m).length)}</p>`).join('')||none
 }
 if(k==='qiraat'){
 const labels=t(['Hafs','Shu’ba','Qalun','Warsh','Duri','Susi','Bazzi'],['Hafs','Shu’ba','Qolun','Varsh','Duriy','Susiy','Bazziy'],['حفص','شعبة','قالون','ورش','الدوري','السوسي','البزي'])
 const forms=[]
 for(const [,,groups] of d.items)for(const [vs,idx] of groups)for(let p=0;p<idx.length;p+=2)if(idx[p]===ref)forms.push([idx[p+1],vs])
 html+=forms.sort((a,b)=>a[0]-b[0]).map(([p,vs])=>`<div class="wordgrid">${vs.map((v,l)=>`<b>${labels[l]}</b>${ar(v||'—')}`).join('')}</div>`).join('')||none
 }
 cleanup()
 $('#output').innerHTML='<section id="listen"></section>'+html
 cleanup=mountPlayer($('#listen'),i,j,j)
 if(k==='tafsir')commentary(ref)
 if(k==='tajweed'){
 const p=$('#output article p'),chars=[...verse],marks=d.marks[i-1][j-1]
 const col=['#c96bba','#889aac','#5d9f92','#eb8758','#bb8bc4','#ac6cc9','#d5932f','#3f8ccd','#cc71a9','#b2980a','#929298','#50a395','#dc7874','#b274bd','#5a9cae','#e3a647','#ce738e']
 const marked=new Map()
 for(let a=0;a<marks.length;a+=3)for(let m=marks[a];m<marks[a]+marks[a+1];m++)marked.set(m,marks[a+2])
 if(p)p.innerHTML=chars.map((c,k)=>marked.has(k)?`<span style="color:${col[marked.get(k)%col.length]}">${esc(c)}</span>`:esc(c)).join('')
 }
 if(k==='hifz'){
 const box=$('#output')
 box.insertAdjacentHTML('beforeend',`<button id="promptWord">${t('Reveal a word','Bitta so‘zni ochish','أظهر كلمة')}</button><div id="recallText" dir="rtl" lang="ar" class="srcText"></div>`)
 const words=verse.split(' ');let n=0
 $('#promptWord').onclick=()=>{$('#recallText').textContent=words.slice(0,++n).join(' ');$('#promptWord').disabled=n>=words.length}
 }
 }
 s.value=chooseRef.s;makeList();a.value=chooseRef.a
 s.onchange=()=>{makeList();show()};a.onchange=show
 $('#advance').onclick=()=>{if(+a.value===q[s.value-1].length){s.value=+s.value%114+1;makeList()}else a.value=+a.value+1;show()}
 show()
}

