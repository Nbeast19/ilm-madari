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
 const [,tr]=await Promise.all([prepareGraph(),data('travel'),data('earth')]);if(run!==version)return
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
 const pts=trip.s
 let step=Number.isInteger(+number)&&pts[+number]?+number:0
 main.innerHTML+=`<h1>${esc(author(trip))}</h1><div class="pills">${toGraph(trip.id)}${madLink((group==='i'?'journeys-':'sahaba-')+(atlas.a.slice(0,6).some(x=>x[0]===trip.id)?['bukhari','muslim','abudawud','tirmidhi','nasai','ibnmajah'][atlas.a.findIndex(x=>x[0]===trip.id)]:trip.id),'Madarat')}</div><p>${notice}</p>
 <div class="tripLayout"><section><div id="routeMap"><div id="j-map" class="grView j-map"><canvas id="j-c" aria-label="${journeyTitle()}"></canvas><div class="j-leg" id="j-dist"></div><div class="j-bar"><button id="j-in">+</button><button id="j-out">−</button><button id="j-all">${allOption()}</button><button id="j-save">${pictureText()}</button></div></div></div><div class="pager2"><button id="stepPrev">${t('Previous','Oldingi','السابق')}</button><button id="autoTrip"></button><button id="stepNext">${t('Next','Keyingi','التالي')}</button></div><div id="citycard"></div></section><div class="stops"></div></div>`
 function draw(){
 const s=pts[step]
 $('.stops').innerHTML=pts.map((v,j)=>`<button data-point="${j}" aria-pressed="${j===step}"><b>${fmt(j+1)}</b> ${esc(city(v.c))}</button>`).join('')
 const hot=$('.stops [aria-pressed=true]'),list=$('.stops')
 list.scrollTop=hot.offsetTop-list.offsetTop-60;list.scrollLeft+=hot.getBoundingClientRect().left-list.getBoundingClientRect().left-list.clientWidth/2+hot.clientWidth/2
 const refs=s.r||s.p?.map(p=>['siyar',trip.v,p,'',trip.o+p-trip.a])||[]
 $('#citycard').innerHTML=`<h2>${fmt(step+1)} · ${esc(city(s.c))} <small>${esc(city(s.n))}</small></h2><small>${s.sure?t('Sequence supported by text','Tartib matnga asoslangan','ترتيب يدل عليه النص'):t('Possible sequence','Taxminiy tartib','ترتيب محتمل')}</small>
 <p>${t('Stop','Bekat','المحطة')} ${fmt(step+1)} / ${fmt(pts.length)} · ${pts.slice(Math.max(0,step-1),step+2).map(z=>esc(city(z.c))).join(t(' → ',' → ',' ← '))}</p>
 <details ${lang==='ar'?'open':''}><summary>${t('Original Arabic account','Asl arabcha bayon','النص العربي')}</summary><div lang="ar" dir="rtl" class="quotation">${[s.t,s.y,s.d,s.o].filter(Boolean).map(v=>`<p>${esc(v)}</p>`).join('')}</div></details>
 ${refs.map(([key,vol,page,quote,url])=>`<details><summary>${esc(tr.b[key]?.[0]||key)} · ${fmt(vol)} / ${fmt(page)}</summary><p lang="ar" dir="rtl">${esc(quote||'')}</p>${url&&tr.b[key]?`<a target="_blank" rel="noopener" href="https://shamela.ws/book/${+tr.b[key][2]}/${+url}">${srcTitle()} ↗</a>`:''}</details>`).join('')}`
 $('#stepPrev').disabled=!step;$('#stepNext').disabled=step===pts.length-1

 }
 const globe=animateTrip($('.tripLayout'),ilmData.earth.world,trip,step,j=>{step=j;draw()})
 $('.stops').onclick=e=>{const b=e.target.closest('[data-point]');if(b)globe.visit(+b.dataset.point)}
 cleanup=globe.stop
}

// Adapted from Madarat journeys by Muhammad Abu Abdullah.
function animateTrip(root,W,trip,initial,update){
 const ALL=false,IM=[trip],MORE=[]
 let prog=1
 const countries=t(['Egypt','Saudi Arabia','Iraq','Iran','Afghanistan','Turkmenistan','Uzbekistan','Syria','Palestine','Jordan','Türkiye','Yemen','Oman','Sudan','Libya','Pakistan','India','Kazakhstan','Kuwait','Tunisia','Algeria'],['Misr','Saudiya Arabistoni','Iroq','Eron','Afg‘oniston','Turkmaniston','O‘zbekiston','Suriya','Falastin','Iordaniya','Turkiya','Yaman','Ummon','Sudan','Liviya','Pokiston','Hindiston','Qozog‘iston','Kuvayt','Tunis','Jazoir'],[])
let M=IM[0],ST=M.s,LEG,KM,H={lon:48,lat:33.5,k:1};
const $=s=>root.querySelector(s),narrow=()=>innerWidth<=800,ar=n=>fmt(n),RAD=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const vec=(a,b)=>{a*=RAD;b*=RAD;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]};
const unpack=q=>{const o=[];let x=0,y=0;for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1];o.push(vec(x/50,y/50))}return o};
const land=W.l.map(unpack),river=W.v.map(unpack),grid=[];
for(let a=-180;a<180;a+=15){const l=[];for(let b=-75;b<=75;b+=5)l.push(vec(a,b));grid.push(l)}for(let b=-75;b<=75;b+=15){const l=[];for(let a=-180;a<=180;a+=5)l.push(vec(a,b));grid.push(l)}
[...IM,...MORE].forEach(m=>[...m.s,...m.u||[]].forEach(s=>{s.v=vec(s.lon,s.lat)}));
const CN=[['مصر',28.6,26.6],['السعودية',44.6,24],['العراق',42.2,33.6],['إيران',54.6,32.2],['أفغانستان',65.6,33.4],['تركمانستان',59.2,39.6],['أوزبكستان',62.6,42.2],['سوريا',38.9,34.9],['فلسطين',34.2,31.2],['الأردن',36.9,30.8],['تركيا',33,39.2],['اليمن',47.6,15.6],['عُمان',56.6,20.8],['السودان',30.4,16],['ليبيا',18,27],['باكستان',68.6,28.8],['الهند',78,23],['كازاخستان',67,48],['الكويت',47.6,29.3],['تونس',9.4,33.9],['الجزائر',3,31.5]].map(([n,a,b],i)=>({n:countries[i]||n,v:vec(a,b)}));
const slerp=(a,b,t)=>{const w=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));if(w<1e-6)return a;const p=Math.sin((1-t)*w)/Math.sin(w),q=Math.sin(t*w)/Math.sin(w);return a.map((v,i)=>v*p+b[i]*q)};
const km=(a,b)=>6371*Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));
/* ذهاب وعودة في الطريق نفسه: كل خط ينحني قليلًا إلى جهة سيره فلا يغطي الآخر */
const leg=i=>{const a=ST[i-1].v,b=ST[i].v,n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],o=[];for(let k=0;k<=48;k++){const t=k/48,p=slerp(a,b,t),h=Math.sin(Math.PI*t)*.16,q=p.map((v,j)=>v+n[j]*h),m=Math.hypot(...q);o.push(q.map(v=>v/m))}return o};

const at=(L,f)=>{const x=clamp(f,0,1)*48,i=Math.min(47,Math.floor(x)),t=x-i;return L[i].map((v,j)=>v+(L[i+1][j]-v)*t)},part=(L,f)=>[...L.slice(0,Math.floor(f*48)+1),at(L,f)];let head=null,moved=false;
const box=$('#j-map'),cv=$('#j-c'),g=cv.getContext('2d');let w=0,h=0,dpr=1,lon=48,lat=33.5,k=1,m=[],pos=0,playing=false,full=true,dir=1,raf=0,cam=null,cur=0,snap=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,base=()=>Math.min(w*1.62,h*2.35),R=()=>base()*k;
const pr=v=>{const x=v[0]*m[1]-v[2]*m[0],q=v[0]*m[0]+v[2]*m[1];return[w/2+x*R(),h/2-(v[1]*m[3]-q*m[2])*R(),v[1]*m[2]+q*m[3]]};
const line=(a,close)=>{let on=false;for(const v of a){let[x,y,z]=pr(v);if(z<0){if(!close){on=false;continue}const dx=x-w/2,dy=y-h/2,l=Math.hypot(dx,dy)||1;x=w/2+dx/l*R();y=h/2+dy/l*R()}on?g.lineTo(x,y):g.moveTo(x,y);on=true}};
function draw(){raf=0;if(!root.isConnected)return;m=[Math.sin(lon*RAD),Math.cos(lon*RAD),Math.sin(lat*RAD),Math.cos(lat*RAD)];g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 g.fillStyle='#101b22';g.fillRect(0,0,w,h);g.beginPath();g.arc(w/2,h/2,R(),0,7);g.fillStyle='#213948';g.fill();g.save();g.clip();
 g.strokeStyle='#ffffff10';g.lineWidth=1;for(const l of grid){g.beginPath();line(l);g.stroke()}
 g.fillStyle='#3b4f5c';g.strokeStyle='#6c8696';g.lineWidth=1;g.beginPath();for(const l of land){if(!l.some(v=>pr(v)[2]>0))continue;line(l,true);g.closePath()}g.fill('evenodd');g.stroke();
 g.strokeStyle='#6793af';g.lineWidth=1.3;for(const l of river){g.beginPath();line(l);g.stroke()}g.restore();
 g.lineCap='round';if(ALL)return drawAll();for(let i=1;i<=Math.ceil(pos);i++){const f=clamp(pos-(i-1),0,1),n=Math.max(1,Math.round(f*48)),a=part(LEG[i],f),hot=full&&cur===i;g.beginPath();line(a);g.setLineDash(ST[i].sure?[]:[7,8]);g.lineWidth=hot?5:3;g.strokeStyle=!full||hot||cur===0?'#ffcf86':'#ffcf8699';g.stroke();g.setLineDash([]);
  const t=a[Math.floor(n*.55)],u=a[Math.floor(n*.55)+1];if(f===1&&t&&u&&KM[i]>250){const p=pr(t),q=pr(u),r=Math.atan2(q[1]-p[1],q[0]-p[0]);g.save();g.translate(p[0],p[1]);g.rotate(r);g.beginPath();g.moveTo(8,0);g.lineTo(-5,-6);g.lineTo(-5,6);g.fillStyle='#ffcf86';g.fill();g.restore()}}
 const C=new Map();ST.forEach((s,i)=>{const c=C.get(s.c)||{s,n:[],i:[]};c.n.push(ar(i+1));c.i.push(i);C.set(s.c,c)});const lg=$('.j-leg'),br=!narrow()?$('.j-bar'):null,mr=box.getBoundingClientRect(),used=(snap?[]:[lg,...[$('.j-map>.shot')].filter(Boolean),...(br?br.children:[])]).map(e=>{const r=e.getBoundingClientRect();return[r.left-mr.left-3,r.top-mr.top-3,r.right-mr.left+3,r.bottom-mr.top+3]});
 const sm=w<600,L=[...C.values()].sort((a,b)=>b.i.includes(cur)-a.i.includes(cur));for(const c of L){const p=pr(c.s.v);c.p=p;const on=c.i.some(i=>i<=pos+.01),hot=c.i.includes(cur);const r=hot?8:5;used.push([p[0]-r-2,p[1]-r-2,p[0]+r+2,p[1]+r+2]);if(p[2]<0)continue;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fillStyle=on?(hot&&full?'#fff':'#ffcf86'):'#788f9e';g.fill();g.lineWidth=2;g.strokeStyle='#211e3d';g.stroke();if(hot){g.beginPath();g.arc(p[0],p[1],14,0,7);g.strokeStyle='#ffffffb0';g.stroke()}}
 g.textBaseline='middle';g.textAlign='center';g.direction=lang==='ar'?'rtl':'ltr';for(const c of L){if(c.p[2]<0)continue;const on=c.i.some(i=>i<=pos+.01),hot=c.i.includes(cur),fs=sm?12.5:15,two=hot||!sm||k>H.k*1.5;const F=`500 ${fs}px Manrope,Readex,Tahoma`,f2=`400 ${sm?11:12.5}px Manrope,Readex,Tahoma`,t=city(c.s.c)+(sm&&!hot?'':'  '+c.n.join('، ')),u=c.s.n===c.s.c?'':city(c.s.n);g.font=f2;const uw=two&&u?g.measureText(u).width:0;g.font=F;const tw=Math.max(g.measureText(t).width,uw)+(sm?8:12),h1=fs+(sm?6:9),HH=h1+(uw?sm?12:14:0),[x,y]=c.p;let b=null;for(const d of[15,26,40,58,78]){for(const[dx,dy]of[[0,-1],[0,1],[1,0],[-1,0],[.8,-.8],[-.8,-.8],[.8,.8],[-.8,.8]]){const X=x+dx*(tw/2+d-5),Y=y+dy*(HH/2+d-5),q=[X-tw/2,Y-HH/2,X+tw/2,Y+HH/2];if(q[0]<2||q[2]>w-2||q[1]<2||q[3]>h-2||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;b=[X,Y,q,d];break}if(b)break}if(!b)continue;used.push(b[2]);if(b[3]>26){g.beginPath();g.moveTo(x,y);g.lineTo(b[0],b[1]);g.strokeStyle='#ffffff66';g.lineWidth=1;g.stroke()}g.beginPath();g.roundRect(b[2][0],b[2][1],tw,HH,7);g.fillStyle=hot?'#ffcf86':'#211e3de0';g.fill();g.fillStyle=hot?'#241a00':on?'#fff':'#b3c4ce';g.fillText(t,b[0],b[2][1]+h1/2+1);if(uw){g.font=f2;g.fillStyle=hot?'#4a3500':'#8fe0d2';g.fillText(u,b[0],b[2][1]+h1+(sm?4:5))}}
 /* مكان ثابت لم نعرف ترتيبه: دائرة مفرغة، بلا خط يصل إليها */
 for(const s of M.u||[]){const p=pr(s.v);if(p[2]<0)continue;g.beginPath();g.arc(p[0],p[1],5.5,0,7);g.fillStyle='#211e3d';g.fill();g.lineWidth=2;g.strokeStyle='#8fe0d2';g.stroke();used.push([p[0]-8,p[1]-8,p[0]+8,p[1]+8]);const fs=sm?12:14;g.font=`400 ${fs}px Manrope,Readex,Tahoma`;const tw=g.measureText(s.c).width+10,hh=fs+7;for(const[dx,dy]of[[0,-1],[0,1],[1,0],[-1,0],[.8,-1],[-.8,-1]]){const X=p[0]+dx*(tw/2+12),Y=p[1]+dy*(hh/2+11),q=[X-tw/2,Y-hh/2,X+tw/2,Y+hh/2];if(q[0]<2||q[2]>w-2||q[1]<2||q[3]>h-2||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;used.push(q);g.fillStyle='#8fe0d2';g.fillText(s.c,X,Y+1);break}}
 lands(used);
 /* السهم ظاهر دائمًا أثناء الرحلة، حتى عند المدينة، ويدور بالتدريج */
 if(!full&&ST.length>1){const e=ST.length-1,i=clamp(pos%1?Math.ceil(pos):dir>0?pos+1:pos,1,e),f=clamp(pos-i+1,0,1),p=pr(at(LEG[i],f)),a=pr(at(LEG[i],Math.max(0,f-.03))),b=pr(at(LEG[i],Math.min(1,f+.03))),t=Math.atan2(b[1]-a[1],b[0]-a[0])+(dir<0?Math.PI:0);
  if(head===null||calm)head=t;const df=Math.atan2(Math.sin(t-head),Math.cos(t-head));head+=df*.16;if(Math.abs(df)>.01)ask();
  g.save();g.translate(p[0],p[1]);g.rotate(head);g.beginPath();g.moveTo(17,0);g.lineTo(-11,-12);g.lineTo(-5,0);g.lineTo(-11,12);g.closePath();g.shadowColor='#ffcf86';g.shadowBlur=20;g.fillStyle='#fff';g.fill();g.shadowBlur=0;g.lineWidth=2;g.lineJoin='round';g.strokeStyle='#211e3d';g.stroke();g.restore()}else head=null}
const lands=used=>{const sm=w<600;for(const c of CN){const p=pr(c.v);if(p[2]<.1)continue;g.font=`600 ${sm?13:17}px Manrope,Readex,Tahoma`;const tw=g.measureText(c.n).width+8,q=[p[0]-tw/2,p[1]-12,p[0]+tw/2,p[1]+12];if(q[0]<0||q[2]>w||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;used.push(q);g.fillStyle='#b6ccd9';g.fillText(c.n,p[0],p[1])}};
const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const CAI=vec(31.24,30.04),ASW=km(CAI,vec(32.9,24.09)),tot=()=>full?KM.reduce((a,b)=>a+b,0):KM.reduce((a,b,i)=>a+b*clamp(pos-i+1,0,1),0),rnd=t=>Math.round(t/100)*100;

 function dist(){$('#j-dist').textContent='≈ '+fmt(Math.round(tot()))+' '+t('km','km','كم')}
 function card(i){cur=i;update(i);dist();ask()}
const LL=v=>[Math.atan2(v[0],v[2])/RAD,Math.asin(clamp(v[1],-1,1))/RAD],home=()=>({...H});
function fly(t,ms=700){if(calm||!ms){({lon,lat,k}=t);return ask()}const a={lon,lat,k},s=performance.now(),id=cam={};(function f(n){if(!root.isConnected||cam!==id)return;const x=clamp((n-s)/ms,0,1),e=x*x*(3-2*x);lon=a.lon+(t.lon-a.lon)*e;lat=a.lat+(t.lat-a.lat)*e;k=a.k+(t.k-a.k)*e;ask();if(x<1)requestAnimationFrame(f)})(s)}
/* pos موضع السهم على المسار. full: المسار كله ظاهر. goal: المحطة التي يتجه إليها السهم */
let run=0,goal=0;const wait=t=>new Promise(r=>setTimeout(r,t)),near=v=>{const[a,b]=LL(v),Z=H.k*(w<600?1.7:1.35);return{lon:a*.65+H.lon*.35,lat:b*.65+H.lat*.35,k:Z}},label=()=>$('#autoTrip').textContent=playName(playing);
function pause(){if(ALL||!playing)return;playing=false;run++;if(pos%1)step(Math.ceil(pos));label()}
function showAll(){playing=false;run++;full=true;pos=goal=ST.length-1;label();dist();fly(home(),900)}
function step(t){const id=++run;cam=null;goal=t;dir=t<pos?-1:1;dist();return new Promise(done=>{const a=pos,far=Math.abs(t-a),T=calm||!far?0:far*(550+Math.min(850,(KM[Math.max(1,Math.ceil(Math.max(a,t)))]||0)*.4)),s=performance.now();(function f(n){if(!root.isConnected||run!==id)return done(false);const x=T?clamp((n-s)/T,0,1):1,e=x*x*(3-2*x);pos=x<1?a+(t-a)*e:t;if(!drag){const i=clamp(Math.ceil(pos),1,ST.length-1),q=near(slerp(ST[i-1].v,ST[i].v,pos-i+1)),z=calm?1:.14;lon+=(q.lon-lon)*z;lat+=(q.lat-lat)*z;k+=(q.k-k)*z}dist();ask();if(x<1)return requestAnimationFrame(f);card(t);label();fly(near(ST[t].v),350);done(true)})(s)})}
function move(d){playing=false;let b=goal;if(full){full=false;pos=b=cur}step(clamp(b+d,0,ST.length-1));label()}
/* يسرع في وسط الطريق ويبطئ عند المدينة، ولا يقف إلا في آخر محطة */
function glide(){const id=++run,end=ST.length-1;cam=null;dir=1;goal=Math.min(end,Math.floor(pos)+1);let last=performance.now();return new Promise(done=>{(function f(n){if(!root.isConnected||run!==id)return done(false);const dt=Math.min(50,Math.max(0,n-last));last=n;const i=Math.min(end,Math.floor(pos)+1),x=pos-i+1,e=clamp(Math.min(x,1-x)/.34,0,1),v=.16+.84*e*e*(3-2*e),was=Math.floor(pos);pos=Math.min(end,pos+dt*v/(630+Math.min(780,KM[i]*.38)));const now=Math.floor(pos);if(now>was){goal=Math.min(end,now+1);card(now)}
 if(!drag){const j=Math.min(end,now+1),q=near(slerp(ST[j-1].v,ST[j].v,pos-j+1)),z=1-Math.exp(-dt/140);lon+=(q.lon-lon)*z;lat+=(q.lat-lat)*z;k+=(q.k-k)*z}dist();ask();if(pos<end)return requestAnimationFrame(f);goal=end;setTimeout(()=>done(run===id),900)})(last)})}
const show=()=>narrow()&&box.scrollIntoView({behavior:calm?'auto':'smooth'});
async function play(){if(!playing)show();if(ALL)return drawOn();if(playing)return pause();playing=true;if(full||goal>=ST.length-1){full=false;pos=goal=0;run++;card(0);dir=1;fly(near(ST[0].v),500);label();const id=run;await wait(600);if(!root.isConnected||run!==id)return}label();if(calm){while(playing&&goal<ST.length-1){if(!await step(goal+1))return;const id=run;await wait(1200);if(!root.isConnected||run!==id)return}}else if(!await glide())return;if(playing)showAll()}
function fit(){if(!w)return;const F=ALL?ST:[...ST,...M.u||[]],A=F.map(s=>s.lon),B=F.map(s=>s.lat),a=Math.min(...A),b=Math.max(...A),c=Math.min(...B),d=Math.max(...B);H={lon:(a+b)/2,lat:(c+d)/2-(w<600?0:1.5),k:1};H.k=clamp(Math.min(w*(w<600?.8:.74)/((b-a)*RAD*Math.cos(H.lat*RAD)),h*.62/((d-c)*RAD))/base(),.5,2)}
const goTo=i=>{playing=false;run++;if(!full)pos=goal=i;card(i);label();fly({...near(ST[i].v)})};
let drag=null;const pts=new Map();cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);cam=null;drag={x:e.offsetX,y:e.offsetY,mv:0}};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),n=[e.offsetX,e.offsetY];if(pts.size===2){const q=[...pts].find(([i])=>i!==e.pointerId)[1];k=clamp(k*Math.hypot(n[0]-q[0],n[1]-q[1])/(Math.hypot(o[0]-q[0],o[1]-q[1])||1),.4,6)}else{lon-=(n[0]-o[0])/R()/RAD/Math.max(.3,Math.cos(lat*RAD));lat=clamp(lat+(n[1]-o[1])/R()/RAD,-80,80)}drag.mv+=Math.hypot(n[0]-o[0],n[1]-o[1]);pts.set(e.pointerId,n);ask()};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(ALL&&drag&&drag.mv<6&&e.type==='pointerup'){const c=CT.map(c=>[Math.hypot(pr(c.v)[0]-e.offsetX,pr(c.v)[1]-e.offsetY),c]).filter(([d,c])=>d<28&&[...c.w.keys()].some(j=>SH[j])).sort((a,b)=>a[0]-b[0])[0];if(c)goCity(c[1])}else if(drag&&drag.mv<6&&e.type==='pointerup'){let b=null,d=26;ST.forEach((s,i)=>{const p=pr(s.v),q=Math.hypot(p[0]-e.offsetX,p[1]-e.offsetY);if(p[2]>0&&q<d){d=q;b=i}});if(b!==null){const same=ST.map((s,i)=>s.c===ST[b].c?i:-1).filter(i=>i>=0),j=same.indexOf(cur);goTo(same[(j+1)%same.length])}}if(!pts.size)drag=null};
cv.addEventListener('wheel',e=>{e.preventDefault();cam=null;k=clamp(k*Math.exp(-e.deltaY*.0012),.4,6);ask()},{passive:false});
const ro=new ResizeObserver(()=>{if(!root.isConnected)return ro.disconnect();w=box.clientWidth;h=box.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=w*dpr;cv.height=h*dpr;const o=H.k;fit();if(full){({lon,lat,k}=H)}draw()});ro.observe(box);
function shot(W1,H1,q){const o=[w,h,dpr,lon,lat,k,pos,full,cur,head,H,prog];cam=null;snap=true;[w,h,dpr]=[W1,H1,q];cv.width=w*q;cv.height=h*q;if(ALL)prog=1;else{pos=ST.length-1;full=true;cur=0}fit();({lon,lat,k}=H);draw();const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);snap=false;[w,h,dpr,lon,lat,k,pos,full,cur,head,H,prog]=o;cv.width=w*dpr;cv.height=h*dpr;draw();return c}

 for(const s of [...ST,...M.u||[]])s.v=vec(s.lon,s.lat)
 LEG=ST.map((_,i)=>i?leg(i):null);KM=ST.map((s,i)=>i?km(ST[i-1].v,s.v):0)
 pos=goal=ST.length-1;card(initial);label()
 $('#stepPrev').onclick=()=>move(-1);$('#stepNext').onclick=()=>move(1)
 $('#autoTrip').disabled=ST.length<2;$('#autoTrip').onclick=play
 $('#j-all').onclick=showAll;$('#j-save').onclick=()=>saveGraph(journeyTitle(),shot)
 $('#j-in').onclick=()=>fly({lon,lat,k:Math.min(6,k*1.4)},250)
 $('#j-out').onclick=()=>fly({lon,lat,k:Math.max(.4,k/1.4)},250)
 return {visit:goTo,stop:()=>{run++;cam=null;ro.disconnect();cancelAnimationFrame(raf)}}
}
