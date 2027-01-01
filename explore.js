'use strict'
const atlas=ilmData.atlas
const titleB=i=>t(...atlas.b[i].slice(1,4))
const titleA=i=>t(...atlas.a[i].slice(3))
const imamTitle=()=>t('Imams','Imomlar','الأئمة')
const journeyTitle=()=>t('Journeys','Safarlar','الرحلات')
const atlasLinks=()=>`<div class="atlasLinks"><a href="#hadis">${libraryTitle()}</a><a href="#imom">${imamTitle()}</a><a href="#safar">${journeyTitle()}</a></div>`
const layers=()=>[grades()[0],...['≤119','120–174','175–229','230–284','≥285'].map(x=>x+' '+t('AH','hijriy','هـ')),imamTitle()]
const places="Medina|Mecca|Taif|Hijaz|Kufa|Basra|Baghdad|Wasit|Mada’in|Samarra|Anbar|Iraq|Damascus|Homs|Ramla|Jerusalem|Ascalon|Aleppo|Antioch|Tarsus|Mopsuestia|Palestine|Jordan|Beirut|Levant|Alexandria|Egypt|Ifriqiya|Andalusia|Yemen|Sana’a|Yamama|Bahrain|Khurasan|Nishapur|Merv|Balkh|Herat|Sarakhs|Bukhara|Samarkand|Sijistan|Rayy|Isfahan|Qazvin|Hamadan|Gorgan|Ahvaz|Jazira|Raqqa|Harran|Mosul".split('|').map((x,i)=>[x,'Madina|Makka|Toif|Hijoz|Kufa|Basra|Bag‘dod|Vosit|Madoin|Somarro|Anbor|Iroq|Damashq|Hims|Ramla|Baytul Maqdis|Asqalon|Halab|Antokiya|Tarsus|Massisa|Falastin|Urdun|Bayrut|Shom|Iskandariya|Misr|Ifriqiya|Andalus|Yaman|San’o|Yamoma|Bahrayn|Xuroson|Nishopur|Marv|Balx|Hirot|Saraxs|Buxoro|Samarqand|Sijiston|Ray|Isfahon|Qazvin|Hamadon|Jurjon|Ahvoz|Jazira|Raqqa|Harron|Mosul'.split('|')[i],'المدينة|مكة|الطائف|الحجاز|الكوفة|البصرة|بغداد|واسط|المدائن|سامراء|الأنبار|العراق|دمشق|حمص|الرملة|بيت المقدس|عسقلان|حلب|أنطاكية|طرسوس|المصيصة|فلسطين|الأردن|بيروت|الشام|الإسكندرية|مصر|إفريقية|الأندلس|اليمن|صنعاء|اليمامة|البحرين|خراسان|نيسابور|مرو|بلخ|هراة|سرخس|بخارى|سمرقند|سجستان|الري|أصبهان|قزوين|همذان|جرجان|الأهواز|الجزيرة|الرقة|حران|الموصل'.split('|')[i]])
const where=i=>people[i][17].map(j=>places[j]?t(...places[j]):'').filter(Boolean).join(' · ')||people[i][5]||t('Location unrecorded','Joy ko‘rsatilmagan','لا تتوفر بيانات المكان')
const actor=id=>nodeIndex.has(id)?nameAt(nodeIndex.get(id)):'#'+id
const branchLabel=student=>student?t('Students','Shogirdlar','التلاميذ'):t('Teachers','Ustozlar','الشيوخ')
const byMask=(mask,v)=>atlas.b.slice(0,36).flatMap((b,j)=>bitOn(mask,j)&&edgeOn(2**j,v)?[j]:[])
function attachLens(v,cv,choose,paint,details){
 const pane=$('#lens'),box=$('.plot')
 let stack=v.stack??=[],current=null
 function hide(){pane.hidden=true;pane.innerHTML='';v.stack=stack=[];current=null;box.classList.remove('inspecting')}
 const button=(i,subtitle)=>`<button class="ncard" data-go="${i}"><strong dir="auto">${esc(nameAt(i))}</strong><small>${esc(where(i))}</small>${subtitle}</button>`
 const origin=t('Associated places','Bog‘liq joylar','أماكن مرتبطة')
 const search=()=>`<input id="lensQuery" type="search" dir="auto" placeholder="${t('Filter by name or place','Ism yoki joyni izlang','ابحث بالاسم أو المكان')}" aria-label="${t('Filter','Saralash','تصفية')}">`
 function show(obj,push=true){
 if(push){stack.push(obj);if(stack.length>40)stack.shift()}
 current=obj
 const {i,list}=obj
 pane.hidden=false;box.classList.add('inspecting')
 pane.innerHTML=`<div class="lbar">${stack.length>1?`<button data-back>${icon('back')}${t('Back','Orqaga','رجوع')}</button>`:''}<button data-close>${t('Full network','Umumiy tarmoq','الشبكة كاملة')} ×</button></div><div class="lbody"></div>`
 const body=$('.lbody')
 if(list){
  body.innerHTML=`<h2>${t('Nearby narrators','Yaqin nuqtalardagi roviylar','رواة متجاورون')} · ${fmt(list.length)}</h2><p>${t('Grouped by position on screen, not by transmission.','Nuqtalar ekrandagi yaqinligiga qarab guruhlandi.','التجميع حسب الموضع على الشاشة ولا يدل على الرواية.')}</p>${search()}<div class="pager2"><button id="nbPrev">${t('Previous','Oldingi','السابق')}</button><span id="nbPage"></span><button id="nbNext">${t('Next','Keyingi','التالي')}</button></div><div class="near"></div>`
 }else{
 const p=people[i],idx=graph.authors.indexOf(i)
 const path=ilmData.atlas.tripIds.includes(p[0])
 body.innerHTML=`<div class="pivot"><small>#${p[0]} · ${grades()[classes.indexOf(p[2])]}${p[4]?' · '+esc(p[4])+' '+t('AH','hijriy','هـ'):''}</small>
 <h2 dir="auto">${esc(nameAt(i))}</h2>${lang!=='ar'?`<div dir="rtl" lang="ar">${esc(p[1])}</div>`:''}
 <div>${origin} · ${esc(where(i))}</div>
 ${path?`<a href="#safar/${p[0]}">${journeyTitle()} ↗</a>`:''}
 ${idx>=0?`<a href="#imom/${idx}">${imamTitle()} ↗</a>`:''}
 <details id="refs"></details><details><summary>${t('Books','Kitoblar','الكتب')} · ${fmt(byMask(p[15],v).length)}</summary>${byMask(p[15],v).map(b=>`<a href="#kitob/${b}">${titleB(b)} ↗</a>`).join(' ')}</details></div>
 ${search()}<div class="split"></div>`
 }
 if(!list)refItems(people[i][0],$('#refs'),v)
 const input=$('#lensQuery')
 let page=0
 function render(){
 const s=norm(input.value),ok=i=>!s||networkKeys[i].includes(s)||norm(where(i)).includes(s)
 const empty=`<p>${t('No recorded matches here','Bu yerda aloqa topilmadi','لا توجد روابط مطابقة هنا')}</p>`
 if(list){
 const rows=list.filter(ok),size=innerWidth<660?8:15
 if(page>=rows.length)page=0
 $('#nbPrev').disabled=page===0;$('#nbNext').disabled=page+size>=rows.length
 $('#nbPage').textContent=rows.length?fmt(page+1)+'–'+fmt(Math.min(rows.length,page+size))+' / '+fmt(rows.length):'0'
 $('#nbPrev').onclick=()=>{page=Math.max(0,page-size);render()}
 $('#nbNext').onclick=()=>{page+=size;render()}
 $('.near').innerHTML=rows.slice(page,page+size).map(j=>button(j,`<i>#${people[j][0]} · ${fmt(occurrences(j,v))}</i>`)).join('')||empty;return}
 const links=adjacency[i].filter(x=>edgeOn(x.mask,v)&&(!v.grade||people[x.i][2]===v.grade)&&ok(x.i)).sort((a,b)=>b.weight-a.weight)
 $('.split').innerHTML=[false,true].map(st=>{
 const rows=links.filter(n=>n.student===st)
 return `<section><h3>${branchLabel(st)} · ${fmt(rows.length)}</h3>${rows.map(n=>{
 const books=byMask(n.mask,v)
 return `<div>${button(n.i,`<i>${books.slice(0,1).map(titleB).join('')}${books.length>1?' +'+fmt(books.length-1):''}</i>`)}<details><summary>${t('Sources','Manbalar','المصادر')} · ${fmt(books.length)}</summary>${books.map(j=>`<a href="#kitob/${j}">${titleB(j)} ↗</a>`).join('')}</details></div>`
 }).join('')||empty}</section>`
 }).join('')
 }
 input.oninput=()=>{page=0;render()};render();pane.scrollTop=0
 if(innerWidth<900&&(box.getBoundingClientRect().top<0||box.getBoundingClientRect().top>210))box.scrollIntoView({block:'start'})
 }
 function cluster(x,y,force){
 const a=cv.geo;if(!a)return false
 const nodes=[]
 for(let i=0;i<people.length;i++)if(a.seen[i]){
 const d=Math.hypot(a.X(i)-x,a.Y(i)-y)
 if(force||d<(innerWidth<760?20:15))nodes.push([i,d])
 }
 nodes.sort((a,b)=>a[1]-b[1])
 if(!force&&nodes.length<2)return false
 show({list:nodes.slice(0,force?60:nodes.length).map(x=>x[0])});return true
 }
 function backLens(){
 stack.pop()
 if(!stack.length)return close()
 const prev=stack[stack.length-1]
 v.pick=prev.i??-1;v.query=v.pick>=0?nameAt(v.pick):'';$('#start').value=v.query;details();paint();show(prev,false)
 }
 function close(){hide();v.pick=-1;v.path=[];v.query='';$('#start').value='';$('#suggest').innerHTML='';details();paint();cv.focus({preventScroll:true})}
 pane.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-go'))choose(+b.dataset.go)
 if(b.hasAttribute('data-close'))close()
 if(b.hasAttribute('data-back'))backLens()
 }
 const key=e=>{if(e.key==='Escape'&&!pane.hidden){e.preventDefault();backLens()}}
 document.addEventListener('keydown',key)
 $('#spread').onclick=()=>{if(v.mode===2){v.mode=0;cleanup();network();requestAnimationFrame(()=>$('#spread').click());return}
 if(v.pick>=0)show({i:v.pick});else cluster(cv.clientWidth*.5,cv.clientHeight*.5,true)}
 $('#lines').onclick=e=>{v.lines=v.lines===false;e.currentTarget.ariaPressed=String(v.lines);paint()}
 $('#tilt').onclick=e=>{v.tilt=!v.tilt;v.z=1;v.x=v.y=0;e.currentTarget.ariaPressed=String(v.tilt);paint()}
 return {cluster,hide,focus:i=>show({i}),restore:()=>{if(stack.length)show(stack.at(-1),false)},dispose:()=>document.removeEventListener('keydown',key)}
}
