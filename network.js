'use strict'
let graph,people,ranks,nodeIndex,networkKeys,adjacency
async function prepareGraph(){
 if(graph)return
 await data('network')
 if(graph)return
 graph=ilmData.network
const personById=new Map(graph.people.map(p=>[p[0],p]))
people=Array.from({length:graph.n.length/4},(_,i)=>personById.get(graph.n[4*i]))
nodeIndex=new Map(people.map((p,i)=>[p[0],i]))
ranks=people.map((p,i)=>i).sort((a,b)=>people[b][6]-people[a][6])
adjacency=people.map(()=>[])
for(let k=0;k<graph.e.length;k+=4){
 const [a,b,weight,mask]=graph.e.slice(k,k+4)
 adjacency[a].push({i:b,weight,mask,student:true})
 adjacency[b].push({i:a,weight,mask,student:false})
}
networkKeys=people.map(p=>norm([p[1],p[13],...p[14],p[0]].join(' ')).replaceAll('’',''))
}
const classes='casmklxn',colors=['#ffda75','#c0a8ff','#79baff','#cbaafa','#c4ccda','#f6a88d','#e489b2','#8f9fb9']
const grades=()=>t(['Companions','Reliable or higher','Truthful','Acceptable','Unknown or little known','Weak or lenient','Abandoned or accused','Unclassified'],['Sahobalar','Ishonchli va undan yuqori','Rostgo‘y','Maqbul','Noma’lum yoki kam tanilgan','Zaif yoki sust','Matruk yoki ayblangan','Tasniflanmagan'],['الصحابة','ثقة وما فوقها','صدوق ونحوه','مقبول','مجهول أو مستور','ضعيف أو ليّن','متروك أو متهم','غير مصنّف'])
const rings=()=>t(['Companions','Early Successors','Middle Successors','Later Successors','Young Successors','Their peers','Early followers','Middle followers','Later followers','Senior teachers','Middle teachers','Junior teachers'],['Sahobalar','Katta tobeinlar','O‘rta tobeinlar','Keyingi tobeinlar','Kichik tobeinlar','Ularning zamondoshlari','Katta taba tobeinlar','O‘rta taba tobeinlar','Kichik taba tobeinlar','Katta ustozlar','O‘rta ustozlar','Kichik ustozlar'],['الصحابة','كبار التابعين','أوساط التابعين','يلون أوساط التابعين','صغار التابعين','عاصروا صغار التابعين','كبار أتباع التابعين','أوساط أتباع التابعين','صغار أتباع التابعين','كبار شيوخ الأئمة','أوساط شيوخ الأئمة','صغار شيوخ الأئمة'])
const nameAt=i=>{const p=people[i];return t(p[14][0],p[14][1],p[1])||p[1]}
const newView=()=>({x:0,y:0,z:1,book:-1,grade:'',pick:-1,mode:0,query:'',end:'',path:[],other:-1})
let view=newView()
const enabled=(i,v)=>(v.book<0||people[i][7+v.book]>0)&&(!v.grade||people[i][2]===v.grade)
const edgeOn=(m,v)=>v.book<0||!!(m&(1<<v.book))
function drawNet(canvas,v,mini=false){
 const r=canvas.getBoundingClientRect(),w=mini?canvas.clientWidth:r.width,h=mini?canvas.clientHeight:r.height
 if(w<1||h<1)return
 const scale=mini?2:Math.min(2,window.devicePixelRatio||1.5)
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
 const g=canvas.getContext('2d')
 g.scale(scale,scale);if(!mini){
  const bg=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.67)
  bg.addColorStop(0,'#30294c');bg.addColorStop(.72,'#16192d');bg.addColorStop(1,'#101323')
  g.fillStyle=bg;g.fillRect(0,0,w,h)
 }
 const cx=w*(.5+v.x),cy=h*(.5+v.y),rx=Math.max(70,(w-(mini?80:108))*.5)*v.z,ry=Math.max(55,h*.5-(mini?13:15))*v.z
 const X=i=>cx+rx*graph.n[i*4+1]/graph.ra,Y=i=>cy+ry*graph.n[i*4+2]/graph.ra
 const AX=b=>cx+Math.cos(graph.au[b]+Math.PI/6)*rx,AY=b=>cy+Math.sin(graph.au[b]+Math.PI/6)*ry
 const seen=people.map((_,i)=>enabled(i,v)),selected=v.pick>=0,hot=new Set([v.pick,...v.path])
 if(selected&&!v.path.length)for(const n of adjacency[v.pick])if(edgeOn(n.mask,v))hot.add(n.i)
 const labels=[]
 const line=(a,b,c,d)=>{g.moveTo(a,b);g.lineTo(c,d)}
 for(const [l,a,b] of graph.b){
  g.beginPath();g.ellipse(cx,cy,rx*b/graph.ra,ry*b/graph.ra,0,0,7);g.ellipse(cx,cy,rx*a/graph.ra,ry*a/graph.ra,0,0,7)
  g.fillStyle=l===1?'#ffc84a35':l%2?'#59f8e410':'#5ceceb08';g.fill('evenodd')
 }
 const E=graph.e
 for(let s=0;s<3;s++){
  g.beginPath()
  for(let k=0;k<E.length;k+=4){
   const i=E[k],j=E[k+1],cnt=E[k+2]
   if((cnt>=35?2:cnt>=5?1:0)!==s||!seen[i]||!seen[j]||!edgeOn(E[k+3],v))continue
   if((X(i)<0&&X(j)<0)||(X(i)>w&&X(j)>w)||(Y(i)<0&&Y(j)<0)||(Y(i)>h&&Y(j)>h))continue
   line(X(i),Y(i),X(j),Y(j))
  }
  g.lineWidth=[.5,.7,1][s]*(mini?.58:1);g.strokeStyle=['#9691f1','#b1adff','#befffb'][s]
  g.globalAlpha=[.08,.13,.22][s]*(selected?.12:1);g.stroke()
 }
 for(let k=0;k<graph.z.length;k+=3){
  const i=graph.z[k],b=graph.z[k+1]
  if(!seen[i]||(v.book>=0&&b!==v.book))continue
  g.beginPath();g.moveTo(X(i),Y(i))
  const a=graph.au[b]+Math.PI/6-.38
  g.quadraticCurveTo(cx+rx*.9*Math.cos(a),cy+ry*.9*Math.sin(a),AX(b),AY(b));g.globalAlpha=selected?(v.pick===i?1:.018):.16;g.strokeStyle='#b0afff';g.lineWidth=mini?.41:.85;g.stroke()
 }
 g.strokeStyle='#f3bf52'
 for(let k=0;k<graph.p.length;k+=3){
  const i=graph.p[k];if(!seen[i]||!edgeOn(graph.p[k+2],v))continue
  g.beginPath();line(cx,cy,X(i),Y(i));g.globalAlpha=selected?(v.pick===i?1:.01):.15;g.setLineDash(graph.n[i*4+3]<0?[3,4]:[]);g.stroke()
 }
 g.setLineDash([])
 if(selected){
  g.globalAlpha=.9
  for(const n of adjacency[v.pick]){
   if(!seen[n.i]||!edgeOn(n.mask,v)||v.path.length)continue
   g.strokeStyle=n.student?'#60eece':'#ffcf63';g.lineWidth=Math.min(3,.8+Math.sqrt(n.weight)*.09);g.beginPath();line(X(v.pick),Y(v.pick),X(n.i),Y(n.i));g.stroke()
  }
  if(v.path.length){g.strokeStyle='#ffe090';g.lineWidth=3;g.beginPath();v.path.forEach((i,k)=>k?g.lineTo(X(i),Y(i)):g.moveTo(X(i),Y(i)));g.stroke()}
 }
 for(let i=people.length-1;i>=0;i--){
  const x=X(i),y=Y(i)
  if(!seen[i]||x<0||x>w||y<0||y>h)continue
  const p=people[i],d=Math.min(12,(mini?.51:.82)*Math.sqrt(v.z)*(1+Math.sqrt(p[v.book<0?6:7+v.book])*.062))
  g.fillStyle=colors[classes.indexOf(p[2])];g.globalAlpha=selected&&!hot.has(i)?.13:.94;g.beginPath();g.arc(x,y,d,0,7);g.fill()
 }
 g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle';g.direction=lang==='ar'?'rtl':'ltr'
 const font=mini?(w<430?10.5:12):w<550?11:13
 function tag(text,x,y,bg,fg,size=font,force=false,actor=null){
  g.font='600 '+size+'px Manrope,Readex,Arial,sans-serif'
  const ww=Math.min(g.measureText(text).width+size*1.55,Math.max(76,w*.36)),hh=size*(actor?.book!=null?2:1.65)
  if(x<0||x>w||y<0||y>h)return
  x=Math.min(w-ww/2,Math.max(ww/2,x))
  if(!force&&labels.some(l=>Math.abs(l.x-x)<(l.ww+ww)*.5+2&&Math.abs(l.y-y)<(l.hh+hh)*.5+1))return
  g.fillStyle=bg;g.beginPath();g.roundRect(x-ww/2,y-hh/2,ww,hh,hh*.46);g.fill()
  if(actor?.book!=null){g.strokeStyle='#b5a3ffb5';g.lineWidth=1;g.stroke()}
  g.fillStyle=fg;g.fillText(text,x,y+.5,ww-size*.6);labels.push({x,y,ww,hh,actor})
 }
 g.shadowColor='#f5c05a';g.shadowBlur=18
 tag(t('Prophet ﷺ','Payg‘ambar ﷺ','النبي ﷺ'),cx,cy,'#ffd579','#3a2106',font*1.08,true);g.shadowBlur=0
 shortBooks().forEach((name,i)=>{g.globalAlpha=v.book<0||i===v.book?1:.48;tag(name,AX(i),AY(i),'#24233f','#f2edff',font,true,{book:i})})
 g.globalAlpha=1
 if(!mini&&!selected&&v.z<4)for(const [l,a,b] of graph.b)tag(rings()[l-1],cx,cy-(a+b)/2*ry/graph.ra,'#10212beb',l===1?'#ffdd8b':'#d5e2fb',font*.82)
 const candidates=selected?[...hot]:ranks.slice(0,mini?0:v.z<1.1?4:500)
 let shown=0
 for(const i of candidates){
  if(!seen[i]||shown>(mini?2:18))continue
  const x=X(i),y=Y(i)
  if(x<15||x>w-15||y<12||y>h-12)continue
  if(v.pick===i){g.beginPath();g.arc(x,y,8,0,7);g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}
  if(!selected&&v.z<1.1&&y<cy)continue
  const before=labels.length
  tag(nameAt(i),x,y+(mini?5:15),v.pick===i?'#fff4ce':'#122430ec',v.pick===i?'#231c0c':'#f0f4ff',font*.87,v.pick===i,{node:i})
  if(before!==labels.length)shown++
 }
 canvas.geo={cx,cy,rx,ry,X,Y,seen,labels}
}

function matchesFor(s,v){
 const terms=norm(digits(s)).replace(/hurair(a|ah)/g,'hurayra').replace(/ayesha|aishah|aysha/g,'aisha').split(' ').filter(Boolean)
 return ranks.filter(i=>enabled(i,v)&&terms.every(term=>networkKeys[i].includes(term)||networkKeys[i].replaceAll(' ','').includes(term)))
}
function shortest(a,b,v){
 const prev=new Int32Array(people.length).fill(-2),queue=[a];prev[a]=-1
 for(let k=0;k<queue.length;k++){
  const p=queue[k]
  if(p===b){let path=[];for(let x=b;x>=0;x=prev[x])path.unshift(x);return path}
  for(const n of adjacency[p])if(prev[n.i]===-2&&enabled(n.i,v)&&edgeOn(n.mask,v)){prev[n.i]=p;queue.push(n.i)}
 }
 return []
}
const tip=()=>t('Zoom with the wheel or pinch. Drag to pan. Select a narrator.','G‘ildirak yoki ikki barmoq bilan yaqinlashtiring. Surish uchun torting. Roviyni tanlang.','قرّب بالعجلة أو بإصبعين واسحب للتحريك، واضغط على أي راوٍ.')
const tabs=()=>t(['All narrators','Most frequent','Find a path'],['Barcha roviylar','Eng ko‘p rivoyat','Ikki roviy yo‘li'],['كل الرواة','الأكثر رواية','الطريق بين راويين'])
const allBooks=()=>t('All six books','Olti kitob','الكتب الستة')
const counts=(v)=>v.book<0?6:7+v.book
const countLabel=()=>t('Occurrences','O‘rinlar','المواضع')
function statHeads(v){
 const idx=counts(v),visible=ranks.filter(i=>enabled(i,v))
 const top=visible.slice().sort((a,b)=>people[b][idx]-people[a][idx])
 const measure=(i,flag)=>adjacency[i].filter(n=>n.student===flag&&enabled(n.i,v)&&edgeOn(n.mask,v)).length
 const best=(list,fn)=>list.reduce((a,i)=>{const s=fn(i);return s>a[1]?[i,s]:a},[-1,-1])
 const labels=t(['Most frequent Companion','Most occurrences','Most students','Most teachers'],['Eng ko‘p rivoyat qilgan sahoba','Eng ko‘p uchragan','Eng ko‘p shogird','Eng ko‘p ustoz'],['أكثر الصحابة رواية','أكثر الرواة بعدهم','أكثرهم تلاميذ','أكثرهم شيوخًا'])
 return [best(top.filter(i=>people[i][2]==='c'),i=>people[i][idx]),best(top.filter(i=>people[i][2]!=='c'),i=>people[i][idx]),best(top,i=>measure(i,true)),best(top,i=>measure(i,false))].map(([i,n],k)=>i<0?'':`<button data-id="${i}" title="${esc(nameAt(i))}"><small>${labels[k]}</small><strong>${esc(nameAt(i))}</strong>${fmt(n)}</button>`).join('')
}
function zoomTools(){return `<div class="zoom"><button id="plus" aria-label="${t('Zoom in','Yaqinlashtirish','تكبير')}">+</button><button id="minus" aria-label="${t('Zoom out','Uzoqlashtirish','تصغير')}">−</button><button id="reset">${icon("reset")}${t('Reset','Tiklash','الكل')}</button></div>`}
function overview(v){
 const s=graph.s[v.book+1]
 return `<h3>${t('Network statistics','Tarmoq raqamlari','أرقام من الشبكة')}</h3>
 <p><b>${fmt(Math.round(100*s.top7/s.pl))}%</b> ${t('of connected occurrences come through seven Companions.','bog‘langan o‘rin yetti sahoba orqali kelgan.','من المواضع الموصولة عن سبعة من الصحابة.')}</p>
 <p><b>${fmt(s.avg)}</b> ${t('narrators on average per connected chain.','ta roviy har bir bog‘langan sanadda o‘rtacha uchraydi.','متوسط عدد الرواة في السند المتصل.')}</p>
 <p class="dim">${t('Statistics cover the selected books before filtering by grade.','Raqamlar daraja bo‘yicha saralashdan oldingi kitoblarga tegishli.','الأرقام للكتب المحددة قبل تصفية الدرجة.')}</p>`
}
function graphHelp(){return t('Each dot represents a narrator. Larger dots indicate more occurrences. Gold lines lead to teachers and green lines to students. The graph combines chains from different reports. A path is not evidence for a single chain. Check the sources before drawing conclusions.','Har bir nuqta bitta roviyni bildiradi. Ko‘p uchragan roviy yirikroq. Oltin chiziq ustozlarni, yashil chiziq shogirdlarni ko‘rsatadi. Tarmoq turli sanadlarni birlashtiradi. Undagi yo‘lni bitta hadisning sanadi deb bo‘lmaydi. Xulosa qilishdan oldin manbani tekshiring.','كل نقطة راوٍ، والأكبر أكثر رواية. الذهبي للشيوخ والأخضر للتلاميذ. الشبكة تجمع أسانيد مختلفة ولا يدل الطريق فيها على سند حديث بعينه. راجع المصادر قبل الاستنتاج.')}
function network(){
 const v=view
 const findText=t('Find a narrator','Roviyni topish','ابحث عن راوٍ')
 main.innerHTML=`<div class="netTitle"><h1>${webTitle()}</h1>${link('hadis',libraryTitle())}</div><div class="board"><div class="plot"><div class="netCanvas"><canvas id="web" tabindex="0" aria-label="${webTitle()}. ${tip()}"></canvas><span id="hover" hidden></span></div>
 <div class="heads" id="heads"></div><div class="caption" id="caption"></div>${zoomTools()}</div>
 <aside><h2>${t('Narrators of the six books','Olti kitob roviylari','شبكة رواة الكتب الستة')}</h2>
 <div class="tabs">${tabs().map((x,i)=>`<button data-tab="${i}" aria-pressed="${i===v.mode}">${x}</button>`).join('')}</div>
 <div class="filters"><label>${t('Book','Kitob','الكتاب')}<select id="book"><option value="-1">${allBooks()}</option>${books.map((b,i)=>`<option value="${i}">${bookName(i)}</option>`).join('')}</select></label>
 <label>${t('Grade','Daraja','الدرجة')}<select id="grade"><option value="">${t('All','Barchasi','الكل')}</option>${grades().map((x,i)=>`<option value="${classes[i]}">${x}</option>`).join('')}</select></label></div>
 <form id="find"><label>${findText}<input id="start" dir="auto" autocomplete="off" type="search" placeholder="${t('e.g. Zuhri','Masalan, Zuhriy','مثل الزهري')}" value="${esc(v.query)}"></label><div id="suggest"></div>
 ${v.mode===2?`<label>${t('Second narrator','Ikkinchi roviy','الراوي الثاني')}<input id="end" autocomplete="off" type="search" dir="auto" value="${esc(v.end)}"></label><div id="endList"></div>`:''}
 <button class="show">${icon("search")} ${v.mode===2?tabs()[2]:t('Show','Ko‘rsatish','اعرضه')}</button></form>
 <div id="results" aria-live="polite"></div>
 <details><summary>${t('How to read this network','Tarmoqni qanday o‘qish kerak?','كيف تقرأ الشبكة؟')}</summary><p>${graphHelp()}</p>${grades().map((label,i)=>`<div><i style="background:${colors[i]}"></i> ${label}</div>`).join('')}</details>
 <button id="picture">${icon("save")}${t('Save image','Rasmni saqlash','احفظ صورة')}</button></aside></div>`
 const cv=$('#web'),result=$('#results'),hover=$('#hover')
 $('#book').value=v.book;$('#grade').value=v.grade
 let raf=0
 const paint=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(cv.isConnected)drawNet(cv,v)})}
 function center(){v.z=1;v.x=v.y=0}
 function item(i,n){return `<button class="person" data-id="${i}" title="${esc(people[i][1])}"><bdi>${esc(nameAt(i))} <small>· #${people[i][0]}</small></bdi><span>${fmt(n)}</span></button>`}
 function details(){
 if(v.path.length){
  result.innerHTML=`<h3>${t('Path','Yo‘l','المسار')}</h3><p>${t('A combined path, not an individual chain.','Turli sanadlardagi bog‘lanishlar. Bitta hadis sanadi emas.','طريق مجمّع وليس سندًا واحدًا.')}</p>${v.path.map((i,k)=>item(i,k+1)).join('')}`
 }else if(v.pick>=0){
 const i=v.pick,p=people[i],group=adjacency[i].filter(n=>enabled(n.i,v)&&edgeOn(n.mask,v)).sort((a,b)=>b.weight-a.weight)
 result.innerHTML=`<h3 dir="auto">${esc(nameAt(i))}</h3>${p[1]!==nameAt(i)?`<div lang="ar" dir="rtl">${esc(p[1])}</div>`:''}
 <p>#${p[0]} · ${grades()[classes.indexOf(p[2])]} · ${countLabel()} ${fmt(p[counts(v)])}</p>
 ${[false,true].map(student=>{const list=group.filter(x=>x.student===student);return `<details open><summary>${student?t('Students','Shogirdlar','التلاميذ'):t('Teachers','Ustozlar','الشيوخ')} (${fmt(list.length)})</summary><div class="connections">${list.map(x=>item(x.i,x.weight)).join('')}</div></details>`}).join('')}`
 }else if(v.mode===1)result.innerHTML=`<h3>${tabs()[1]}</h3>`+ranks.filter(i=>enabled(i,v)).sort((a,b)=>people[b][counts(v)]-people[a][counts(v)]).slice(0,30).map(i=>item(i,people[i][counts(v)])).join('')
 else result.innerHTML=overview(v)
 }
 function refresh(){
  $('#heads').innerHTML=statHeads(v)
  $('#caption').textContent=fmt(people.filter((p,i)=>enabled(i,v)).length)+' '+t('narrators','roviy','راويًا')+' · '+tip()
  details();paint()
 }
 function clear(){v.query=v.end='';v.pick=v.other=-1;v.path=[];center();$('#start').value='';if($('#end'))$('#end').value='';$('#suggest').innerHTML='';if($('#endList'))$('#endList').innerHTML=''}
 function choose(i,second=false){
 if(i<0||i===undefined){toast(t('No matching narrator','Mos roviy topilmadi','لم نجد الراوي'));return}
 if(second){v.other=i;v.end=nameAt(i);$('#end').value=v.end;$('#endList').innerHTML='';return}
 v.pick=i;v.path=[];v.query=nameAt(i);$('#start').value=v.query;$('#suggest').innerHTML=''
 if(v.z>1){const a=cv.geo;if(a){v.x=(a.cx-a.X(i))/cv.clientWidth;v.y=(a.cy-a.Y(i))/cv.clientHeight}}
 details();paint();result.parentElement.scrollTop=0
 }
 for(const [id,l] of [['start','suggest'],['end','endList']]){
 const input=$('#'+id);if(!input)continue
 input.oninput=()=>{
 const s=input.value.trim();if(id==='start'){v.query=s;v.pick=-1;v.path=[];details();paint()}else{v.end=s;v.other=-1}
 $('#'+l).innerHTML=s?matchesFor(s,v).slice(0,6).map(i=>item(i,people[i][counts(v)])).join(''):''
 }
 }
 $('#find').onsubmit=e=>{
 e.preventDefault();const a=v.pick>=0?v.pick:matchesFor(v.query,v)[0]
 if(!v.query||a===undefined)return toast(t('Select a narrator','Roviyni tanlang','اختر راويًا'))
 if(v.mode!==2){choose(a);return}
 const b=v.other>=0?v.other:matchesFor(v.end,v)[0]
 if(!v.end||b===undefined||a===b)return toast(t('Choose two different narrators','Ikki xil roviyni tanlang','اختر راويين مختلفين'))
 choose(a);choose(b,true);v.path=shortest(a,b,v);center();details();paint()
 if(!v.path.length)toast(t('No path under these filters','Shu filtrlarda yo‘l topilmadi','لا مسار بهذه الخيارات'))
 }
 $('.board').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-tab')){clear();v.mode=+b.dataset.tab;cleanup();network();return}
 if(b.hasAttribute('data-id'))choose(+b.dataset.id,!!b.closest('#endList'))
 }
 function filter(){clear();v.book=+$('#book').value;v.grade=$('#grade').value;refresh()}
 $('#book').onchange=$('#grade').onchange=filter
 function zoom(s,x=.5,y=.5){const z=Math.min(16,Math.max(1,v.z*s));v.x=(x-.5)+(v.x-x+.5)*z/v.z;v.y=(y-.5)+(v.y-y+.5)*z/v.z;v.z=z;if(z===1)center();paint()}
 $('#plus').onclick=()=>zoom(1.4);$('#minus').onclick=()=>zoom(1/1.4)
 $('#reset').onclick=()=>{$('#book').value=-1;$('#grade').value='';filter()}
 $('#picture').onclick=()=>{drawNet(cv,v);const a=document.createElement('a');a.download='Ilm-madari-'+lang+'.png';a.href=cv.toDataURL();a.click()}
 cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0018),e.offsetX/cv.clientWidth,e.offsetY/cv.clientHeight)}
 cv.onkeydown=e=>{if(e.key==='+')zoom(1.3);if(e.key==='-')zoom(1/1.3);if(e.key==='Escape')$('#reset').click()}
 const touches=new Map();let moved=false
 function hit(x,y){
 const a=cv.geo;if(!a)return
 const l=a.labels.find(l=>l.actor&&Math.abs(x-l.x)<l.ww/2&&Math.abs(y-l.y)<l.hh/2)
 if(l)return l.actor
 let best=130,node=-1
 for(let i=0;i<people.length;i++)if(a.seen[i]){const d=(a.X(i)-x)**2+(a.Y(i)-y)**2;if(d<best){best=d;node=i}}
 return node<0?null:{node}
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.offsetX,e.offsetY]);moved=touches.size>1;hover.hidden=true}
 cv.onpointermove=e=>{
 const a=touches.get(e.pointerId),x=e.offsetX,y=e.offsetY
 if(!a){const h=hit(x,y);hover.hidden=!h;cv.style.cursor=h?'pointer':'grab';if(h){hover.textContent=h.book!=null?bookName(h.book):nameAt(h.node);hover.style.left=Math.max(6,Math.min(cv.clientWidth-hover.offsetWidth-5,x+10))+'px';hover.style.top=Math.max(0,y-45)+'px'}return}
 if(Math.hypot(x-a[0],y-a[1])<3&&!moved)return
 moved=true
 if(touches.size===2){const b=[...touches.values()].find(q=>q!==a);zoom(Math.hypot(x-b[0],y-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(x+b[0])/2/cv.clientWidth,(y+b[1])/2/cv.clientHeight)}
 else{v.x+=(x-a[0])/cv.clientWidth;v.y+=(y-a[1])/cv.clientHeight;paint()}
 touches.set(e.pointerId,[x,y])
 }
 cv.onpointerleave=()=>hover.hidden=true
 cv.onpointercancel=e=>touches.delete(e.pointerId)
 cv.onpointerup=e=>{
 touches.delete(e.pointerId);if(moved)return
 const h=hit(e.offsetX,e.offsetY)
 if(h?.book!=null){$('#book').value=h.book;$('#grade').value='';filter()}
 else if(h){choose(h.node,v.mode===2&&v.pick>=0&&v.other<0);if(innerWidth<760)toast(nameAt(h.node))}
 }
 const ro=new ResizeObserver(paint);ro.observe(cv)
 cleanup=()=>{ro.disconnect();cancelAnimationFrame(raf)}
 refresh()
}

