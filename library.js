'use strict'
const transient=new Map()
const chunks=new Set([...atlas.keys,...Array.from({length:51},(_,j)=>'crit'+j)])
async function part(k){
 if(!chunks.has(k))throw Error('Unknown section')
 if(!transient.has(k)){
 const promise=new Promise((ok,bad)=>{
 const el=document.createElement('script')
 el.src='data/'+k+'.js'
 el.onload=()=>{const item=ilmData[k];delete ilmData[k];el.remove()
 if(!item){transient.delete(k);bad(Error(k));return}
 ok(item)
 if(transient.size>16)transient.delete(transient.keys().next().value)}
 el.onerror=()=>{transient.delete(k);el.remove();bad(Error(k))}
 document.head.append(el)
 })
 transient.set(k,promise)
 }
 return transient.get(k)
}
const getRow=async(i,pos)=>(await part('vol'+i+'_'+Math.floor(pos/1200)))[pos%1200]
const legacyTitle=()=>t('Previous edition · Six books','Avvalgi nashr · Olti kitob','النسخة السابقة · الكتب الستة')
const newLabel=()=>t('Madarat edition','Madarat nashri','نسخة مدارات')
function collectionsPage(){
 main.innerHTML=`${back('bosh',homeTitle())}<div class="netTitle"><h1>${libraryTitle()}</h1><div class="atlasLinks"><a href="#imom">${imamTitle()}</a><a href="#safar">${journeyTitle()}</a><a href="#tarmoq">${webTitle()}</a></div></div>
 <div class="pills"><a href="#kitob/0/${Math.floor(Math.random()*atlas.b[0][4])}">${t('Random hadith','Tasodifiy hadis','حديث عشوائي')}</a><button id="shareBook">${t('Share','Ulashish','شارك')}</button></div>
 ${studyLinks(false)}${Orbit.html('hadith','')}
 <div class="shelfTop"><div><strong>${fmt(atlas.total)}</strong> ${t('entries in 37 books','o‘rin, 37 kitob','موضعًا في ٣٧ كتابًا')}<p>${t('The network covers 36 books. Bulugh al-Maram is published without chains in this edition.','Tarmoqda 36 kitob bor. Bu nashrda «Bulug‘ul marom» sanadsiz berilgan.','تغطي الشبكة ٣٦ كتابًا. بلوغ المرام هنا بلا أسانيد.')}</p></div><a class="action" href="#izlash/atlas">${icon('search')} ${searchTitle()}</a></div>
 ${searchBox(t('Book or author','Kitob yoki muallif','الكتاب أو المؤلف'))}
 <div class="grid" id="list"></div>
 ${link('avval',legacyTitle(),'Hadith API')}<p>${warning()} ${madLink('lib','Madarat')} · CC BY-NC-SA 4.0</p>`
 $('#shareBook').onclick=async()=>{const url='https://nbeast19.github.io/ilm-madari/#hadis';try{if(navigator.share)await navigator.share({title:'Ilm madari',url});else{await navigator.clipboard.writeText(url);toast(t('Link copied','Havola nusxalandi','تم نسخ الرابط'))}}catch(e){if(e.name!=='AbortError')toast(url)}}
 Orbit.hero(main);const list=()=>{$('#list').innerHTML=atlas.b.map((b,i)=>{
 const j=b[5],name=j>=0?titleA(j):t('Ibn Hajar','Ibn Hajar','ابن حجر')
 if(!norm(b.slice(1,4).concat(name,atlas.a[j]?.slice(3)||[]).join(' ')).includes(norm($('#q').value)))return ''
 return `<a class="row collection" href="#kitob/${i}"><b class="index">${fmt(i+1)}</b><span>${titleB(i)}<small>${name} · ${fmt(b[4])}</small></span>${icon('next')}</a>`
 }).join('')||notFound()}
 $('#q').oninput=list;list()
}
const volumeLabel=(i,pos,no)=>titleB(+i)+' · '+(Number(no)?'№ '+fmt(no)+' · ':'')+t('Entry ','O‘rin ','الموضع ')+fmt(+pos+1)
const vid=(i,pos,row)=>'kitob/'+i+'/'+pos+'/'+row[0]
const noName=()=>t('Unresolved','Aniqlanmagan','غير محسوم')
function chainsUI(paths){
 if(!paths.length)return ''
 const name=v=>typeof v==='string'?`<bdi>${esc(v)}</bdi>`:v>0&&nodeIndex.has(v)?`<a href="#tarmoq/${v}">${esc(actor(v))}</a>`:`<span>${noName()}${v<0?' · '+esc(actor(-v))+' ?':''}</span>`
 return `<details class="chain" data-paths="${esc(JSON.stringify(paths))}"><summary>${t('Transmission chains','Sanadlar','الأسانيد')} · ${fmt(paths.length)}</summary><div class="chainMap"></div><small>${t('From earlier narrators to later ones. Uncertain names are marked.','Oldingi roviyning ismi avval keladi. Noaniq ismlarga belgi qo‘yilgan.','من المتقدم إلى المتأخر. الأسماء غير المحسومة مميزة.')}</small>${paths.map(ps=>`<ol>${ps.map(group=>`<li>${typeof group[0]==='string'?noName()+' · '+esc(group[0]):group.map(name).join(' / ')}</li>`).join('')}</ol>`).join('')}</details>`
}
function rowUI(i,pos,row,withPath=true){
 const [no,txt,paths,page,off,head]=row
 const base=article(vid(i,pos,row),txt)
 const source=i<6?'h-'+(atlas.b.slice(0,i).reduce((s,b,k)=>s+[8295,7729,5271,4355,5803,4350][k],0)+off):'lh-'+atlas.b[i][0]+'-'+off
 return (head?`<h3 dir="rtl" lang="ar">${esc(head)}</h3>`:'')+base.slice(0,-10)+(withPath?chainsUI(paths):'')+`<div class="refline">${madLink(source,'Madarat')} ${esc(page)} ${withPath?'':`<a href="#kitob/${i}/${pos}">${t('Read','O‘qish','اقرأ')} →</a>`}</div></article>`
}
async function volume(raw,n,run){
 const i=Number(raw),b=atlas.b[i]
 if(!b||!Number.isInteger(i))return collectionsPage()
 const pos=Number(n||0)
 if(!Number.isInteger(pos)||pos<0||pos>=b[4]){main.innerHTML=back('kitob/'+i,titleB(i))+notFound();return}
 const nums=(await part('numbers'))[i];await prepareGraph()
 const rows=await Promise.all(Array.from({length:Math.min(5,b[4]-pos)},(_,j)=>getRow(i,pos+j)))
 if(run!==version)return
 state.last=vid(i,pos,rows[0]);save()
 const name=t('Number','Raqam','الرقم'),place=t('Entry','O‘rin','الموضع'),index=nums.some(Boolean)
 main.innerHTML=`${back('hadis',libraryTitle())}<h1>${titleB(i)}</h1>
 <div class="pills">${b[5]>=0?`<a href="#imom/${b[5]}">${titleA(b[5])}</a>`:''}<a href="#izlash/b${i}">${icon('search')} ${searchTitle()}</a><a href="#tarmoq">${webTitle()}</a></div>
 <form class="jump"><select id="how" aria-label="${name}">${index?`<option value="n">${name}</option>`:''}<option value="p">${place}</option></select><input id="number" aria-label="${name}" placeholder="№" inputmode="numeric" required><button>${t('Go','O‘tish','انتقل')}</button><button type="button" id="down">A−</button><button type="button" id="up">A+</button></form>
 <small>${newLabel()} · ${fmt(b[4])} · ${t('An entry is its position in the book. Printed numbers may repeat or be absent.','O‘rin kitob ichidagi tartibni bildiradi. Nashr raqamlari takrorlanishi yoki berilmasligi mumkin.','الموضع ترتيب النص في الكتاب. قد يتكرر الرقم أو يغيب.')}</small>
 <div id="choices"></div><div class="reading">${rows.map((r,j)=>rowUI(i,pos+j,r)).join('')}</div>
 <div class="pager2">${pos?`<a href="#kitob/${i}/${Math.max(0,pos-5)}">${t('Previous','Oldingi','السابق')}</a>`:''}${pos+5<b[4]?`<a href="#kitob/${i}/${pos+5}">${t('Next','Keyingi','التالي')}</a>`:''}</div><p>${warning()}</p>`
 $('.jump').onsubmit=e=>{
 e.preventDefault()
 const target=Number(digits($('#number').value))
 const hits=[]
 if(target>0&&Number.isInteger(target))nums.forEach((val,j)=>{if(($('#how').value==='n'?val:j+1)===target)hits.push(j)})
 if(hits.length===1)location.hash='kitob/'+i+'/'+hits[0]
 else $('#choices').innerHTML=hits.map(j=>link('kitob/'+i+'/'+j,volumeLabel(i,j,nums[j]))).join('')||notFound()
 }
 for(const [sel,step] of [['#down',-2],['#up',2]])$(sel).onclick=()=>{state.size=Math.max(22,Math.min(54,state.size+step));apply();save()}
}
function unpack(s){
 const str=atob(s||''),list=[]
 let n=0,m=1,prev=0
 for(let i=0;i<str.length;i++){
 const b=str.charCodeAt(i);n+=(b&127)*m
 if(b<128){prev+=n;list.push(prev);m=1;n=0}else m*=128
 }
 return list
}
const bookId=x=>Math.floor(x/50000)
const rowKey=x=>'kitob/'+bookId(x)+'/'+x%50000
async function refItems(id,container,v){
 try{
 const rows=unpack((await part('refs'+id%32))[id]).filter(j=>edgeOn(2**bookId(j),v))
 if(!container.isConnected)return
 const nums=await part('numbers')
 let pos=0
 container.innerHTML=`<summary>${t('Linked texts','Bog‘langan matnlar','النصوص المرتبطة')} · ${fmt(rows.length)}</summary><div></div><button>${t('More','Yana','المزيد')}</button>`
 const more=()=>{
 container.querySelector('div').insertAdjacentHTML('beforeend',rows.slice(pos,pos+10).map(x=>link(rowKey(x),volumeLabel(bookId(x),x%50000,nums[bookId(x)][x%50000]))).join(''))
 pos+=10;container.querySelector('button').hidden=pos>=rows.length
 }
 more();container.querySelector('button').onclick=more
 }catch{container.textContent=t('Reconnect to load references','Manbalarni yuklash uchun internetga ulaning','اتصل بالإنترنت لتحميل المراجع')}
}

const topics=[
 ['prayer|namoz|salah|salat|صلاة','الصلاة صلاة يصلي'],
 ['fasting|fast|roza|ramazon|ramadan|صوم','رمضان الصيام صوم'],
 ['charity|sadaqa|zakot|zakat','الزكاة الصدقة صدقة'],
 ['parents|mother|father|ota|ona|والدين','الوالدين والديه أمه'],
 ['ablution|tahorat|wudu','الوضوء توضأ وضوء'],
 ['pilgrim|hajj|haj|umra','الحج حج العمرة'],
 ['intention|niyat|نية','بالنيات النية نوى'],
 ['knowledge|ilm|bilim','العلم علما علم'],
 ['faith|imon|iymon','الإيمان مؤمن يؤمن'],
 ['mercy|rahm|shafqat','رحمة يرحم الرحمة'],
 ['good character|manners|axloq|odob','الخلق أخلاق حسن'],
 ['truth|rost|صدق','الصدق الصادق صدق'],
 ['patience|sabr','الصبر صبر يصبر'],
 ['neighbor|neighbour|qoshni','جاره الجار'],
 ['family|nikoh|oila|marriage','النكاح تزوج أهله'],
 ['food|meal|taom|ovqat','طعام الطعام أكل'],
 ['quran|quron|قران','القرآن كتاب'],
 ['sick|illness|kasal|bemor','المريض مرض مريضا'],
 ['water|suv','الماء ماء'],
 ['friday|juma','الجمعة'],
 ['remembrance|zikr|dhikr','ذكر يذكر'],
 ['orphan|yetim','اليتيم يتيم'],
 ['supplication|dua|duo','الدعاء دعا يدعو'],
 ['death|olim|vafot','الموت مات توفي'],
 ['forgiveness|magfirat|kechirim','يغفر غفر استغفر'],
 ['heaven|paradise|jannat','الجنة'],
 ['hellfire|dozax|jahannam','النار جهنم'],
 ['night|kecha|tun','الليل ليلة'],
 ['trade|savdo|tijorat','البيع البيعان باع'],
 ['travel|safar','السفر سفر مسافر']
]
const arTokens=s=>norm(s).match(/[ء-غف-ي]+/g)||[]
async function occurrencesOf(word){
 let key=0;for(const c of word)key=(31*key+c.charCodeAt(0))%96
 return unpack((await part('term'+key))[word])
}
const searchPrompt=()=>t('Arabic text, number or topic','Arabcha ibora, raqam yoki mavzu','نص عربي أو رقم أو موضوع')
async function queryAtlas(scope,query,run){
 const smart=scope==='smart'
 const scopes=[['all',t('All books','Barcha kitoblar','كل الكتب')],['quran',qTitle()],['atlas',newLabel()],['smart',t('Smart search','Aqlli izlash','البحث الذكي')],...atlas.b.map((b,i)=>['b'+i,titleB(i)])]
 main.innerHTML=`${back('hadis',libraryTitle())}<h1>${searchTitle()}</h1><form class="query">${searchBox(searchPrompt(),query)}<select id="scope" aria-label="${libraryTitle()}">${scopes.map(([k,label])=>`<option value="${k}" ${k===scope?'selected':''}>${label}</option>`).join('')}</select><button class="action">${searchTitle()}</button></form>
 <div class="pills"><button id="think">✦ ${t('Smart search','Aqlli izlash','البحث الذكي')}</button>${['prayer','fasting','intention','knowledge'].map((x,j)=>`<a href="#izlash/smart/${encodeURIComponent(t(x,['namoz','ro‘za','niyat','ilm'][j],['صلاة','صوم','نية','علم'][j]))}">${t(x,['Namoz','Ro‘za','Niyat','Ilm'][j],['صلاة','صوم','نية','علم'][j])}</a>`).join('')}</div>
 <p class="dim">${t('Search Arabic words directly. Smart search ranks related terms on this device. It does not issue rulings.','Arabcha so‘zlarni bevosita izlang. Aqlli izlash shu qurilmada mavzuga yaqin so‘zlarni tanlaydi. Hadisga hukm bermaydi.','ابحث بالكلمات العربية. البحث الذكي يرتّب الكلمات ذات الصلة محليًا ولا يحكم على الحديث.')}</p><div id="matches" aria-live="polite"></div>`
 const submit=()=>{location.hash='izlash/'+$('#scope').value+'/'+encodeURIComponent($('#q').value.trim())}
 $('form').onsubmit=e=>{e.preventDefault();submit()}
 if(window.LanguageModel?.availability){
 const config={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]}
 LanguageModel.availability(config).then(status=>{
 if(status!=='available'||run!==version)return
 $('#think').insertAdjacentHTML('afterend',`<button id="localAI">${t('AI topic finder · on device','AI bilan mavzu topish · qurilmada','تحديد الموضوع بالذكاء الاصطناعي على الجهاز')}</button>`)
 $('#localAI').onclick=async e=>{
 const btn=e.currentTarget,value=$('#q').value.trim()
 if(!value)return $('#q').focus()
 btn.disabled=true;let session
 const words=topics.map(([x])=>x.split('|')[0])
 try{
 session=await LanguageModel.create(config)
 const answer=await session.prompt('Select up to three topic names from this list: '+words.join(', ')+'. Return comma separated topic names only or empty. Do not answer the question. Search text: '+value.slice(0,420))
 const valid=answer.toLowerCase().split(',').map(x=>x.trim()).filter(x=>words.includes(x)).slice(0,3)
 if(!valid.length)throw Error()
 if(run===version)location.hash='izlash/smart/'+encodeURIComponent(valid.join(' '))
 }catch{if(run===version)toast(t('No topic found. Try a keyword.','Mavzu topilmadi. Kalit so‘z kiriting.','لم يُحدّد الموضوع. جرّب كلمة مفتاحية.'))}
 finally{session?.destroy();btn.disabled=false}
 }
 }).catch(()=>{})
 }
 $('#think').onclick=()=>{$('#scope').value='smart';if($('#q').value.trim())submit();else $('#q').focus()}
 const out=$('#matches'),q=norm(digits(query))
 if(!q){$('#q').focus();return}
 out.textContent=t('Searching…','Izlanmoqda…','جارٍ البحث…')
 const book=/^b\d+$/.test(scope)?+scope.slice(1):-1
 const results=[],num=/^\d+$/.test(q),ref=digits(query).trim().match(/^(\d+)\s*:\s*(\d+)$/)
 if(scope==='all'||scope==='quran'){
 const sur=await data('quran')
 sur.forEach((s,i)=>{
 if(!ref&&matchSura(i,q))results.push(link('quron/'+(i+1),suraName(i)))
 s.forEach((txt,j)=>{if(ref?+ref[1]===i+1&&+ref[2]===j+1:num?j+1===+q:norm(txt).includes(q))results.push(article('quron/'+(i+1)+'/'+(j+1),txt))})
 })
 }
 let terms=[],notice=''
 if(scope!=='quran'&&!ref){
 if(num){
 const n=await part('numbers')
 n.forEach((nums,j)=>{if(book===-1||book===j)nums.forEach((v,k)=>{if(v===+q&&v)results.push(50000*j+k)})})
 }else{
 if(book<0)atlas.b.forEach((b,i)=>{if(norm(b.slice(1,4).join(' ')).includes(q))results.push(link('kitob/'+i,titleB(i)))})
 terms=arTokens(q)
 const expanded=smart||!terms.length
 if(expanded){
 const hints=topics.filter(([pattern])=>new RegExp('(?:^| )('+pattern+')','u').test(q)).flatMap(([,value])=>arTokens(value))
 terms=[...new Set([...hints,...terms])].slice(0,10)
 if(terms.length)notice=`<p>${t('Keywords','Kalit so‘zlar','كلمات البحث')} · <bdi lang="ar">${esc(terms.join(' · '))}</bdi></p>`
 }
 let suggestions=[]
 if(expanded&&terms.length){
 const model=await part('related')
 suggestions=[...new Set(terms.flatMap(w=>model[w]||[]))].filter(x=>!terms.includes(x)).slice(0,6)
 if(suggestions.length)notice+=`<div class="pills"><small>${t('Related in this library','Shu kutubxonadagi bog‘liq so‘zlar','كلمات مرتبطة في هذه المكتبة')}</small>${suggestions.map(w=>`<a lang="ar" href="#izlash/atlas/${encodeURIComponent(w)}">${esc(w)}</a>`).join('')}</div>`
 }
 const hits=new Map()
 for(const word of new Set(terms)){
 if(run!==version)return
 const ids=await occurrencesOf(word)
 const w=Math.log(1+(atlas.total-ids.length+.5)/(ids.length+.5))
 for(const x of ids)if(book<0||bookId(x)===book)hits.set(x,(hits.get(x)||0)+(expanded?w:1))
 }
 for(const word of suggestions){
 if(run!==version)return
 const ids=await occurrencesOf(word)
 for(const x of ids)if(hits.has(x))hits.set(x,hits.get(x)+0.25*Math.log(1+atlas.total/(ids.length+1)))
 }
 const ranked=[...hits].filter(([,n])=>expanded||n===new Set(terms).size).sort((a,b)=>b[1]-a[1]||a[0]-b[0])
 for(const [x] of ranked)results.push(x)
 if(!expanded&&terms.length>1)notice=`<p>${t('All words, in any order','Barcha so‘zlar, istalgan tartibda','جميع الكلمات بأي ترتيب')}</p>`
 }
 }
 if(run!==version)return
 out.innerHTML=notice+`<p>${many(results.length,'result','results','ta natija','نتيجة')}</p><div id="found"></div><button class="action" id="more">${t('More','Yana','المزيد')}</button>`
 let pos=0
 const more=async()=>{
 const btn=$('#more');btn.disabled=true
 try{
 const rows=await Promise.all(results.slice(pos,pos+8).map(async x=>typeof x==='string'?x:rowUI(bookId(x),x%50000,await getRow(bookId(x),x%50000),false)))
 if(run!==version)return
 $('#found').insertAdjacentHTML('beforeend',rows.join(''))
 pos+=8;btn.hidden=pos>=results.length
 }catch{toast(t('Reconnect and retry','Internetga ulanib qayta urining','أعد الاتصال وحاول ثانية'))}finally{btn.disabled=false}
 }
 $('#more').onclick=more;await more()
}
