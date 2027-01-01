'use strict'
const toGraph=id=>`<a href="#tarmoq/${id}">${icon('web')} ${webTitle()}</a>`
const warning=()=>t('Source data includes automated matches. Check names, dates and chains against the original editions.','Ayrim bog‘lanishlar avtomatik aniqlangan. Ismlar, sana va sanadlarni asl nashr bilan solishtiring.','بعض الروابط آلية. تحقّق من الأسماء والتواريخ والأسانيد في المصادر الأصلية.')
const madLink=(dest,txt)=>`<a href="https://madarat.app/hadith/#${dest}" target="_blank" rel="noopener">${txt} ↗</a>`
function imams(i){
 const rel=(id,student)=>atlas.r.filter(row=>row[student?0:1]===id).map(row=>[atlas.a.findIndex(a=>a[0]===row[student?1:0]),row[2]]).sort((a,b)=>b[1]-a[1])
 const list=atlas.a.map((x,j)=>j).sort((a,b)=>atlas.a[a][2]-atlas.a[b][2])
 const card=j=>{
 const [id,books,year]=atlas.a[j]
 return `<a class="imam" href="#imom/${j}"><small>${fmt(year)} ${t('AH','hijriy','هـ')} · ${fmt(books.length)} ${t(books.length>1?'books':'book','kitob','كتب')}</small><h2>${titleA(j)}</h2><span>${books.map(titleB).join(' · ')}</span><div class="dots">${[false,true].map(k=>`<b>${branchLabel(k)} ${fmt(rel(id,k).length)}</b>`).join('')}</div></a>`
 }
 const detail=i!==undefined&&atlas.a[+i]
 main.innerHTML=`<div class="netTitle">${back(detail?'imom':'hadis',detail?imamTitle():libraryTitle())}${atlasLinks()}</div>`
 if(!detail){
 main.innerHTML+=`<h1>${fmt(27)} ${imamTitle()}</h1><p>${t('Authors and their direct transmissions from each other, ordered by year of death.','Mualliflar vafot yili bo‘yicha tartiblangan. Faqat shu imomlarning bir-biridan bevosita rivoyatlari hisoblangan.','أصحاب الكتب حسب سنة الوفاة ورواياتهم المباشرة بعضهم عن بعض.')}</p>${searchBox(t('Imam or book','Imom yoki kitob','الإمام أو الكتاب'))}<div class="grid" id="authorList"></div>`
 const render=()=>{$('#authorList').innerHTML=list.filter(j=>norm([atlas.a[j].slice(3),...atlas.a[j][1].map(k=>atlas.b[k].slice(1,4))].flat().join(' ')).includes(norm($('#q').value))).map(card).join('')||notFound()}
 $('#q').oninput=render;render()
 }else{
 const [id,books,year]=detail
 main.innerHTML+=`<h1>${titleA(+i)}</h1><div class="pills">${toGraph(id)}<a href="#safar/${id}">${journeyTitle()}</a></div><div class="grid">${books.map(b=>link('kitob/'+b,titleB(b),fmt(atlas.b[b][4]))).join('')}</div>
 <p>${t('Direct transmissions among these 27 authors in the source collection.','Manba to‘plamida 27 muallif bir-biridan bevosita rivoyat qilgan o‘rinlar.','عدد مواضع الرواية المباشرة بين الأئمة السبعة والعشرين في هذه الكتب.')}</p><div class="pairs">${[false,true].map(k=>`<section><h2>${branchLabel(k)}</h2>${rel(id,k).map(([j,c])=>link('imom/'+j,titleA(j),fmt(c))).join('')||'—'}</section>`).join('')}</div>`
 }
 main.insertAdjacentHTML('beforeend',`<p>${warning()} ${madLink('imams','Madarat')}</p>`)
}
const otherPlaces=`نهاوند:Nahavand:Nahovand|غزة:Gaza:G‘azo|تستر:Tustar:Tustar|الجابية:Jabiya:Jobiya|وادي القرى:Wadi al-Qura:Vodiy al-Quro|اليرموك:Yarmuk:Yarmuk|نصيبين:Nisibis:Nasibin|قيسارية:Caesarea:Qaysariya|نسا:Nasa:Naso|ترمذ:Tirmidh:Termiz|أرض دوس:Daws territory:Davs yurti|بطن ريم:Batn Rim:Batn Rim|القسطنطينية:Constantinople:Qustantiniya|سرف:Sarif:Sarif|خيبر:Khaybar:Xaybar|جبلا طيئ:Mountains of Tayy:Tay tog‘lari|بيهق:Bayhaq:Bayhaq|قرقيسياء:Qarqisiya:Qarqisiya|بدر:Badr:Badr|البلقاء:Balqa:Balqo|مرو الروذ:Marw al-Rudh:Marvarrud|إسفرايين:Isfarayin:Isfaroyin|خرتنك:Khartank:Xartang|عمورية:Amorium:Amuriya|بغلان:Baghlan:Bag‘lon|هيت:Hit:Hit|عسكر مكرم:Askar Mukram:Askar Mukram|الحبشة:Abyssinia:Habashiston|طبرية:Tiberias:Tabariya|جوزجان:Juzjan:Juzjon|فارس:Persia:Fors|حضرموت:Hadramaut:Hadramavt|بلاد غفار:Ghifar territory:G‘ifor yurti|ذو المروة:Dhu al-Marwa:Zul Marva|عمان:Oman:Ummon|عكا:Acre:Akka|الغميم:Ghamim:G‘amim|الأبواء:Abwa:Abvo|طحا:Taha:Taho|الربذة:Rabadha:Rabaza|القادسية:Qadisiyya:Qodisiya|داريا:Darayya:Dorayo|بلاد الروم:Byzantine lands:Rum yurti|تونس:Tunisia:Tunis|إيران:Iran:Eron|عُمان:Oman:Ummon|أفغانستان:Afghanistan:Afg‘oniston|تركيا:Türkiye:Turkiya|السعودية:Saudi Arabia:Saudiya Arabistoni|تركمانستان:Turkmenistan:Turkmaniston|إثيوبيا:Ethiopia:Efiopiya|أوزبكستان:Uzbekistan:O‘zbekiston|سوريا:Syria:Suriya`.split('|').map(s=>{const [a,b,c]=s.split(':');return [b,c,a]})
const city=s=>t(...([...places,...otherPlaces].find(r=>r[2]===s)||[s,s,s]))
const compTitle=()=>t('Companions','Sahobalar','الصحابة')
function basemap(tr,pts){
 const xx=pts.map(p=>p.lon),yy=pts.map(p=>p.lat)
 const lon=(Math.min(...xx)+Math.max(...xx))/2,lat=(Math.min(...yy)+Math.max(...yy))/2
 const scale=Math.min(48,660/Math.max(1,Math.max(...xx)-Math.min(...xx)),280/Math.max(1,Math.max(...yy)-Math.min(...yy)))
 const project=(x,y)=>[+(380+(x-lon)*scale).toFixed(2),+(190+(lat-y)*scale).toFixed(2)]
 const land=tr.land.map(ar=>{
 let x=0,y=0,p=''
 for(let j=0;j<ar.length;j+=2){x+=ar[j];y+=ar[j+1];p+=(j?'L':'M')+project(x/50,y/50).join(',')}
 return p+'Z'
 }).join(' ')
 return {project,base:`<path d="${land}" fill="#293957" stroke="#435574" stroke-width="1.1" fill-rule="evenodd"/>`}
}
async function journeys(raw,number,run){
 const [,tr]=await Promise.all([prepareGraph(),data('travel')]);if(run!==version)return
 const trip=tr.p.find(x=>x.id===+raw),group=trip?.k||(raw==='c'?'c':'i')
 const list=tr.p.filter(x=>x.k===group),label=group==='c'?compTitle():imamTitle()
 const author=x=>graph.authors.includes(nodeIndex.get(x.id))?titleA(graph.authors.indexOf(nodeIndex.get(x.id))):actor(x.id)
 const notice=t('Possible routes reconstructed from biographies. Sequence and dates can be uncertain. Check the cited pages.','Yo‘nalishlar tarjimayi hollardan taxminan tiklangan. Bekatlar tartibi va sana noaniq bo‘lishi mumkin. Keltirilgan sahifalarni tekshiring.','مسارات محتملة من كتب التراجم. قد يختلف ترتيب المحطات والسنوات. راجع الصفحات المذكورة.')
 main.innerHTML=`<div class="netTitle">${back(trip?'safar/'+group:'tarmoq',trip?label:webTitle())}${atlasLinks()}</div>
 <div class="pills"><a class="${group==='i'?'active':''}" href="#safar/i">${imamTitle()} · ${fmt(27)}</a><a class="${group==='c'?'active':''}" href="#safar/c">${compTitle()} · ${fmt(134)}</a><a href="#joy">${t('Places','Joylar','الأماكن')}</a><a href="#davr">${t('Timeline','Davrlar','الخط الزمني')}</a></div>`
 if(!trip){
 main.innerHTML+=`<h1>${journeyTitle()}</h1><p>${notice}</p>${searchBox(t('Name or city','Ism yoki shahar','الاسم أو المدينة'))}<div class="grid" id="trips"></div>`
 const show=()=>{$('#trips').innerHTML=list.filter(x=>norm([x.n,author(x),...x.s.flatMap(y=>[city(y.c),y.c])].join(' ')).includes(norm($('#q').value))).map(x=>link('safar/'+x.id,author(x),fmt(x.s.length)+' '+t('stops','bekat','محطات')+' · '+city(x.s[0].c)+' → '+city(x.s.at(-1).c))).join('')||notFound()}
 $('#q').oninput=show;show();return
 }
 const pts=trip.s,{project,base}=basemap(tr,pts),xy=pts.map(p=>project(p.lon,p.lat))
 let step=Number.isInteger(+number)&&pts[+number]?+number:0
 main.innerHTML+=`<h1>${esc(author(trip))}</h1><div class="pills">${toGraph(trip.id)}${madLink((group==='i'?'journeys-':'sahaba-')+(atlas.a.slice(0,6).some(x=>x[0]===trip.id)?['bukhari','muslim','abudawud','tirmidhi','nasai','ibnmajah'][atlas.a.findIndex(x=>x[0]===trip.id)]:trip.id),'Madarat')}</div><p>${notice}</p>
 <div class="tripLayout"><section><div id="routeMap" class="map"></div><div class="pager2"><button id="stepPrev">${t('Previous','Oldingi','السابق')}</button><button id="autoTrip"></button><button id="stepNext">${t('Next','Keyingi','التالي')}</button></div><div id="citycard"></div></section><div class="stops"></div></div>`
 let interval=0
 function draw(){
 const s=pts[step]
 $('#routeMap').innerHTML=`<svg viewBox="0 0 760 380" aria-label="${journeyTitle()}">${base}${xy.map(([x,y],j)=>j?`<path d="M${xy[j-1].join(',')} L${x},${y}" stroke="${j<=step?'#ffcc77':'#8da2c4'}" stroke-width="2.5" stroke-dasharray="${pts[j].sure?'none':'6 5'}"/>`:'').join('')}${xy.map(([x,y],j)=>`<circle data-point="${j}" cx="${x}" cy="${y}" r="7" fill="#baf6df" stroke="#141d32" stroke-width="2"><title>${esc(city(pts[j].c))}</title></circle>`).join('')}<g pointer-events="none" transform="translate(${xy[step].join(',')})"><circle r="18" fill="#ffc67344" stroke="#ffdd90"/><circle r="8" fill="#ffcd73"/><text y="-26" x="${Math.min(0,642-xy[step][0])+Math.max(0,118-xy[step][0])}" text-anchor="middle" fill="#fff3c8" stroke="#12192e" stroke-width="6" paint-order="stroke" font-size="23">${esc(city(s.c))}</text></g></svg>`
 $('.stops').innerHTML=pts.map((v,j)=>`<button data-point="${j}" aria-pressed="${j===step}"><b>${fmt(j+1)}</b> ${esc(city(v.c))}</button>`).join('')
 const hot=$('.stops [aria-pressed=true]'),list=$('.stops')
 list.scrollTop=hot.offsetTop-list.offsetTop-60;list.scrollLeft+=hot.getBoundingClientRect().left-list.getBoundingClientRect().left-list.clientWidth/2+hot.clientWidth/2
 const refs=s.r||s.p?.map(p=>['siyar',trip.v,p,'',trip.o+p-trip.a])||[]
 $('#citycard').innerHTML=`<h2>${fmt(step+1)} · ${esc(city(s.c))} <small>${esc(city(s.n))}</small></h2><small>${s.sure?t('Sequence supported by text','Tartib matnga asoslangan','ترتيب يدل عليه النص'):t('Possible sequence','Taxminiy tartib','ترتيب محتمل')}</small>
 <p>${t('Stop','Bekat','المحطة')} ${fmt(step+1)} / ${fmt(pts.length)} · ${pts.slice(Math.max(0,step-1),step+2).map(z=>esc(city(z.c))).join(t(' → ',' → ',' ← '))}</p>
 <details ${lang==='ar'?'open':''}><summary>${t('Original Arabic account','Asl arabcha bayon','النص العربي')}</summary><div lang="ar" dir="rtl" class="quotation">${[s.t,s.y,s.d,s.o].filter(Boolean).map(v=>`<p>${esc(v)}</p>`).join('')}</div></details>
 ${refs.map(([key,vol,page,quote,url])=>`<details><summary>${esc(tr.b[key]?.[0]||key)} · ${fmt(vol)} / ${fmt(page)}</summary><p lang="ar" dir="rtl">${esc(quote||'')}</p>${url&&tr.b[key]?`<a target="_blank" rel="noopener" href="https://shamela.ws/book/${+tr.b[key][2]}/${+url}">${srcTitle()} ↗</a>`:''}</details>`).join('')}`
 $('#stepPrev').disabled=!step;$('#stepNext').disabled=step===pts.length-1
 $('#autoTrip').textContent=interval?t('Pause','Pauza','إيقاف'):t('Play route','Safarni ko‘rish','تشغيل الرحلة')
 }
 function stop(){clearInterval(interval);interval=0}
 function go(j){if(!pts[j])return;step=j;if(step===pts.length-1)stop();draw()}
 $('#stepPrev').onclick=()=>go(step-1);$('#stepNext').onclick=()=>go(step+1)
 $('#autoTrip').onclick=()=>{if(interval)stop();else{if(step===pts.length-1)step=0;interval=setInterval(()=>go(step+1),3200)}draw()}
 $('.tripLayout').onclick=e=>{const b=e.target.closest('[data-point]');if(b){stop();go(+b.dataset.point)}}
 cleanup=stop;draw()
}

async function geography(time,raw,run){
 const [,tr]=await Promise.all([prepareGraph(),data('travel')]);if(run!==version)return
 const title=t(time?'Timeline':'Narrator map',time?'Davrlar':'Roviylar xaritasi',time?'الخط الزمني':'خريطة الرواة')
 const years=people.map(p=>Number(String(p[4]||'').split('-')[0])||0)
 const locs=time?Array.from({length:19},(_,i)=>fmt(25*i+1)+'–'+fmt(25*i+25)+' '+t('AH','hijriy','هـ')).concat(t('Date unknown','Sana noma’lum','دون تاريخ')):places.map(a=>t(...a))
 const lists=locs.map(()=>[])
 for(let i=0;i<people.length;i++){
 if(time){let y=years[i];lists[y>0?Math.min(18,Math.floor((y-1)/25)):19].push(i)}
 else for(const j of new Set(people[i][17]))if(lists[j])lists[j].push(i)
 }
 let k=lists[+raw]?+raw:time?2:0
 main.innerHTML=`${back('safar',journeyTitle())}<h1>${title}</h1><p>${time?t('First recorded year in the death date range. Missing dates are listed separately.','Vafot oralig‘ining birinchi yili olindi. Sanasi berilmaganlar alohida.','أول سنة في نطاق الوفاة المسجل. من لا تاريخ له في قائمة مستقلة.'):t('Places associated with narrators in the six-book index. These may include more than one city per person.','Olti kitob ko‘rsatkichida roviy bilan bog‘langan shaharlar. Bir roviy bir necha joyda uchrashi mumkin.','الأماكن المرتبطة برواة الكتب الستة. قد يظهر الراوي في أكثر من مكان.')}</p>
 <div class="map" id="region"></div><div class="filters"><select id="where" aria-label="${title}">${locs.map((s,j)=>`<option value="${j}">${s} · ${fmt(lists[j].length)}</option>`).join('')}</select>${searchBox(t('Name','Ism','الاسم'))}</div><div id="matches"></div>`
 const a=$('#region')
 function render(){
 let part=lists[k].filter(i=>networkKeys[i].includes(norm($('#q').value))),pos=0
 $('#matches').innerHTML=`<h2>${locs[k]} · ${fmt(part.length)}</h2><div class="grid"></div><button id="append">${t('More','Yana','المزيد')}</button>`
 const more=()=>{
 $('#matches .grid').insertAdjacentHTML('beforeend',part.slice(pos,pos+36).map(i=>link('tarmoq/'+people[i][0],nameAt(i),time?people[i][4]||'—':where(i))).join(''))
 pos+=36;$('#append').hidden=pos>=part.length
 }
 $('#append').onclick=more;more()
 }
 function select(j){
 k=j;$('#where').value=String(k)
 if(time){
 const max=Math.max(...lists.map(l=>l.length))
 a.innerHTML=`<div class="bars">${lists.map((l,h)=>`<button title="${locs[h]}" data-loc="${h}" aria-pressed="${h===k}" style="height:${12+l.length/max*83}%"><span>${h===19?'?':fmt(25*h+1)}</span></button>`).join('')}</div>`
 }else{
 const {base,project}=basemap(tr,tr.places.map(([lon,lat])=>({lon,lat})))
 a.innerHTML=`<svg viewBox="0 0 760 380">${base}${tr.places.map(([lon,lat],i)=>[i,...project(lon,lat)]).sort((a,b)=>Number(a[0]===k)-Number(b[0]===k)).map(([i,x,y])=>`<circle data-loc="${i}" cx="${x}" cy="${y}" r="${i===k?11:4+Math.sqrt(lists[i].length)/6}" fill="${i===k?'#ffcc74':'#8ae6da'}" stroke="#151f36"><title>${locs[i]}</title></circle>${i===k?`<text x="${Math.min(680,Math.max(90,x))}" y="${y-18}" text-anchor="middle" font-size="22" fill="white" stroke="#151f36" stroke-width="6" paint-order="stroke">${locs[i]}</text>`:''}`).join('')}</svg>`
 }
 render()
 }
 a.onclick=e=>{const el=e.target.closest('[data-loc]');if(el)select(+el.dataset.loc)}
 $('#where').onchange=e=>select(+e.target.value);$('#q').oninput=render;select(k)
}
