'use strict'
let graph,people,ranks,nodeIndex,networkKeys,adjacency
async function prepareGraph(){
 if(graph)return
 await data('network2')
 if(graph)return
 graph=ilmData.network2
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
networkKeys=people.map(p=>norm([p[1],p[13], ...p[14],p[0],p[5],...p[17].flatMap(j=>places[j]||[])].join(' ')).replaceAll('’',''))
}
const classes='casmklxn',colors=['#ffda75','#c0a8ff','#79baff','#cbaafa','#c4ccda','#f6a88d','#e489b2','#8f9fb9']
const grades=()=>t(['Companions','Reliable or higher','Truthful','Acceptable','Unknown or little known','Weak or lenient','Abandoned or accused','Unclassified'],['Sahobalar','Ishonchli va undan yuqori','Rostgo‘y','Maqbul','Noma’lum yoki kam tanilgan','Zaif yoki sust','Matruk yoki ayblangan','Tasniflanmagan'],['الصحابة','ثقة وما فوقها','صدوق ونحوه','مقبول','مجهول أو مستور','ضعيف أو ليّن','متروك أو متهم','غير مصنّف'])
const rings=()=>t(['Companions','Early Successors','Middle Successors','Later Successors','Young Successors','Their peers','Early followers','Middle followers','Later followers','Senior teachers','Middle teachers','Junior teachers'],['Sahobalar','Katta tobeinlar','O‘rta tobeinlar','Keyingi tobeinlar','Kichik tobeinlar','Ularning zamondoshlari','Katta taba tobeinlar','O‘rta taba tobeinlar','Kichik taba tobeinlar','Katta ustozlar','O‘rta ustozlar','Kichik ustozlar'],['الصحابة','كبار التابعين','أوساط التابعين','يلون أوساط التابعين','صغار التابعين','عاصروا صغار التابعين','كبار أتباع التابعين','أوساط أتباع التابعين','صغار أتباع التابعين','كبار شيوخ الأئمة','أوساط شيوخ الأئمة','صغار شيوخ الأئمة'])
const nameAt=i=>{const p=people[i];return t(p[14][0],p[14][1],p[1])||p[1]}
const newView=()=>({x:0,y:0,z:1,book:-1,grade:'',pick:-1,mode:0,query:'',end:'',path:[],other:-1})
let view=newView()
const bitOn=(m,b)=>Math.floor(m/2**b)%2===1
const edgeOn=(m,v)=>v.book===-1|| (v.book===-2?m%64>0:v.book===-3?m%512>0:bitOn(m,v.book))
const enabled=(i,v)=>edgeOn(people[i][15],v)&&(!v.grade||people[i][2]===v.grade)&&(!v.era||graph.n[i*4+3]===Number(v.era))
const occurrences=(i,v)=>{
 const p=people[i]
 if(v.book===-1)return p[6]
 let val=v.book<0?p.slice(7,13).reduce((a,b)=>a+b,0):v.book<6?p[7+v.book]:0
 if(v.book===-2||v.book>=0&&v.book<6)return val
 for(let j=0;j<p[16].length;j+=2)if(p[16][j]===v.book||v.book===-3&&p[16][j]<9)val+=p[16][j+1]
 return val
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp01=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
const authorName=i=>{const k=graph.authors.indexOf(i);return k<0?nameAt(i):titleA(k)}
const eraColors=['#ffd168','#f3b778','#b1e5f1','#81c7ff','#959df1','#b7a1e1','#ffce78']
const hub=()=>t('Prophet ﷺ','Payg‘ambar ﷺ','النبي ﷺ')
// A wave visits only directed teacher edges in the same collection.
// Distances are visual steps through a union of reports, not a new isnad.
function rays(v){
 const root=v.pick,author=graph.authors.indexOf(root)
 const edges=[],depth=new Map([[root,0]])
 if(v.path.length){
  v.path.forEach((i,k)=>{depth.set(i,k);if(k)edges.push([v.path[k-1],i,k-1,0,1])})
 }else if(author<0){
  for(const n of adjacency[root])if(enabled(n.i,v)&&edgeOn(n.mask,v)){
   edges.push([root,n.i,0,n.student?2:1,n.weight]);depth.set(n.i,1)
  }
 }else{
  const used=new Set()
  for(const book of atlas.a[author][1]){
   if(!edgeOn(2**book,v))continue
   const queue=[root],steps=new Map([[root,0]])
   for(let j=0;j<queue.length;j++){
    const a=queue[j],k=steps.get(a)
    for(const n of adjacency[a]){
     const b=n.i
     if(n.student||!bitOn(n.mask,book)||!enabled(b,v)||a===b)continue
     if(!steps.has(b)){steps.set(b,k+1);queue.push(b)}
     depth.set(b,Math.min(depth.get(b)??Infinity,k+1))
     const id=a*people.length+b
     if(!used.has(id)){edges.push([a,b,k,graph.n[b*4+3]===0?0:3,n.weight]);used.add(id)}
    }
   }
  }
  if(!edges.length)for(const n of adjacency[root])if(enabled(n.i,v)&&edgeOn(n.mask,v)){
   edges.push([root,n.i,0,n.student?2:1,n.weight]);depth.set(n.i,1)
  }
 }
 const levels=1+edges.reduce((m,e)=>Math.max(m,e[2]),0)
 const duration=v.path.length?Math.min(4200,levels*580+360):author<0?1420:4200
 return {root,author,edges,depth,levels,duration,labels:[...depth.keys()].sort((a,b)=>people[b][6]-people[a][6])}
}
function drawNet(canvas,v,flow=null,progress=1,fast=false){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio||1),W=Math.round(w*ratio),H=Math.round(h*ratio)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const g=canvas.getContext('2d')
 g.setTransform(ratio,0,0,ratio,0,0)
 const cx=w*(.5+v.x),cy=45+(h-57)*(.5)+h*v.y
 const rx=Math.max(65,w*.5-(w<520?31:58))*v.z,ry=Math.max(55,(h-100)*.5)*v.z
 const turn=v.angle||0,pitch=v.pitch??.92,mix=v.mix??Number(!!v.tilt)
 const co=Math.cos(turn*mix),si=Math.sin(turn*mix),ce=Math.cos(pitch*mix),se=Math.sin(pitch*mix)
 const key=[w,h,ratio,v.x,v.y,v.z,mix,turn,pitch,v.grade,v.book,v.era,v.lines,!!flow,v.band,fast].join('/')
 let a=canvas.geo
 if(a?.key!==key){
  const xs=new Float32Array(people.length),ys=new Float32Array(people.length),seen=people.map((_,i)=>enabled(i,v))
  const X=i=>xs[i],Y=i=>ys[i],band=i=>graph.n[i*4+3]
  const project=(x,y,l)=>{
   const depth=(l-3)*.116,yr=x*si+y*co,p=(1-.11*mix)/(1-(yr*se-depth*ce*mix)*.22)
   return [cx+rx*(x*co-y*si)*p,cy+ry*(yr*ce+depth*se)*p]
  }
  for(let i=0;i<people.length;i++){
   const pt=project(graph.n[i*4+1]/1000,graph.n[i*4+2]/1000,band(i))
   xs[i]=pt[0];ys[i]=pt[1]
  }
  const base=a?.base||document.createElement('canvas')
  if(base.width!==W||base.height!==H){base.width=W;base.height=H}
  const ctx=base.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalAlpha=1
  const bg=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.66)
  bg.addColorStop(0,'#282848');bg.addColorStop(.7,'#141a32');bg.addColorStop(1,'#0e1123')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  for(let i=0;i<180;i++){ctx.fillStyle=i%7?'#c4dbff39':'#e7e9ff71';ctx.fillRect(w*((i*0.543789)%1),h*((i*i*.23141)%1),1,1)}
  for(const [l,inner,outer] of graph.b){
   ctx.beginPath()
   for(const radius of [outer,inner]){
    for(let k=0;k<=100;k++){
     const angle=k*Math.PI/50,xy=project(Math.cos(angle)*radius/1000,Math.sin(angle)*radius/1000,l-1)
     if(!k)ctx.moveTo(...xy);else ctx.lineTo(...xy)
    }
    ctx.closePath()
   }
   ctx.fillStyle=eraColors[l-1]+(v.band===l-1?'30':l===1?'19':'09');ctx.fill('evenodd')
   ctx.strokeStyle=eraColors[l-1]+(v.band===l-1?'cb':'26');ctx.lineWidth=.7;ctx.stroke()
  }
  if(!flow&&v.lines!==false){
   const E=graph.e,skip=fast?5:1
   for(let s=0;s<3;s++){
    ctx.beginPath()
    for(let k=0;k<E.length;k+=4*skip){
     const i=E[k],j=E[k+1],cnt=E[k+2]
     if((cnt>=35?2:cnt>=5?1:0)!==s||!seen[i]||!seen[j]||!edgeOn(E[k+3],v))continue
     if((X(i)<0&&X(j)<0)||(X(i)>w&&X(j)>w)||(Y(i)<0&&Y(j)<0)||(Y(i)>h&&Y(j)>h))continue
     ctx.moveTo(X(i),Y(i));ctx.lineTo(X(j),Y(j))
    }
    ctx.lineWidth=[.4,.55,.75][s];ctx.strokeStyle=['#9995ef','#bdb6ff','#c7fffc'][s]
    ctx.globalAlpha=[.038,.068,.115][s]*(v.band>=0?.26:1);ctx.stroke()
   }
  }
  for(let i=people.length-1;i>=0;i--){
   const x=X(i),y=Y(i)
   if(!seen[i]||x<0||x>w||y<0||y>h)continue
   const p=people[i],d=band(i)===6?4.3:Math.min(7,.78*Math.sqrt(v.z)*(1+Math.sqrt(p[6])*.062))
   ctx.fillStyle=band(i)===6?'#ffd178':colors[classes.indexOf(p[2])]
   ctx.globalAlpha=flow?(band(i)===6?.48:.095):v.band>=0&&band(i)!==v.band?.12:.94
   if(d<1.5)ctx.fillRect(x-d,y-d,d*2,d*2)
   else {ctx.beginPath();ctx.arc(x,y,d,0,7);ctx.fill()}
  }
  a=canvas.geo={base,key,cx,cy,rx,ry,X,Y,seen,project,band,labels:[]}
 }
 const {base,X,Y,seen,project,band}=a
 g.globalAlpha=1;g.drawImage(base,0,0,w,h)
 const labels=a.labels=[],font=w<520?11:12.5
 g.textAlign='center';g.textBaseline='middle';g.direction=lang==='ar'?'rtl':'ltr'
 function tag(text,x,y,bg,fg,actor,size=font,force=false){
  if(x<0||x>w||y<0||y>h)return false
  g.font='600 '+size+'px Manrope,Readex,Arial,sans-serif'
  const natural=g.measureText(text).width+size*1.42
  const limit=Math.max(91,w*(force?.88:actor.node!=null&&band(actor.node)!==6?.46:.32))
  if(!force&&natural>limit*1.12)return false
  const ww=Math.min(natural,limit),hh=size*1.7
  x=Math.min(w-ww/2-2,Math.max(ww/2+2,x));y=Math.min(h-hh/2-1,Math.max(hh/2+1,y))
  if(labels.some(l=>Math.abs(l.x-x)<(l.ww+ww)*.5+2&&Math.abs(l.y-y)<(l.hh+hh)*.5+1))return false
  g.fillStyle=bg;g.beginPath();g.roundRect(x-ww/2,y-hh/2,ww,hh,hh*.46);g.fill()
  g.fillStyle=fg;g.fillText(text,x,y+.5,ww-size*.65);labels.push({x,y,ww,hh,actor});return true
 }
 const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 let reached
 if(flow){
  const {root,edges,levels}=flow
  reached=new Set([root])
  const palette=['#ffcb61','#ffd178','#62efd1','#77beff'],many=edges.length>120
  const tips=[]
  if(v.lines!==false||v.path.length){
   for(let k=0;k<4;k++){
    g.beginPath()
    for(const [i,j,level,color,weight] of edges){
     if(k!==color)continue
     const delay=((i*37+j*13)%97)/97*.44
     const p=clamp01(progress*(levels+1.6)-level-delay)
     if(!p)continue
     const x=X(i),y=Y(i),dx=X(j)-x,dy=Y(j)-y,curve=many?.04:.115
     const mx=x+dx*.5-dy*curve,my=y+dy*.5+dx*curve
     const tx=x+2*(mx-x)*p*(1-p)+dx*p*p,ty=y+2*(my-y)*p*(1-p)+dy*p*p
     g.moveTo(x,y);g.quadraticCurveTo(x+(mx-x)*p,y+(my-y)*p,tx,ty)
     if(p>.96)reached.add(j)
     else if(!many||weight>4||j%17===0)tips.push([tx,ty,palette[k]])
    }
    g.globalAlpha=many?.44:.88;g.strokeStyle=palette[k];g.lineWidth=many?.82:1.75;g.stroke()
   }
  }else reached=new Set(flow.depth.keys())
  for(const [x,y,c] of tips.slice(0,140)){g.globalAlpha=.21;dot(x,y,5,c);g.globalAlpha=1;dot(x,y,1.75,'#fffbe8')}
  for(const i of reached){
   if(i===root)continue
   const col=band(i)===0?'#ffd169':colors[classes.indexOf(people[i][2])]
   const d=many?Math.min(5,1.3+Math.sqrt(people[i][6])*.042):4.3
   g.globalAlpha=.2;dot(X(i),Y(i),d*2,col);g.globalAlpha=1;dot(X(i),Y(i),d,col)
  }
  const x=X(root),y=Y(root)
  g.globalAlpha=.24;dot(x,y,14,'#ffdc90');g.globalAlpha=1;dot(x,y,6,'#fff5cf')
  if(progress<1){g.strokeStyle='#ffdfa6';g.lineWidth=1.5;g.globalAlpha=1-progress;g.beginPath();g.arc(x,y,10+26*(progress*3%1),0,7);g.stroke();g.globalAlpha=1}
  tag(authorName(root),x,y<cy?y+20:y-20,'#fff3d0','#241839',{node:root},font+1,true)
 }
 if(!v.era&&!v.grade&&v.z<=3.6){
  const [x,y]=project(0,0,0)
  tag(hub(),x,y,'#ffd47e','#392640',{band:0},font)
  if(v.band==null||v.band<0)for(let j=0;j<6;j++){
   const b=graph.b[j],[xx,yy]=project(0,-(b[1]+b[2])/2000,j)
   tag(layers()[j],xx,yy,'#12162de8',eraColors[j],{band:j},font-1.4)
  }
 }
 for(const i of graph.authors){
  if(!seen[i]||i===v.pick||v.band>=0&&v.band!==6)continue
  const x=X(i),y=Y(i)
  g.globalAlpha=flow&&!reached.has(i)?.46:1
  tag(authorName(i),x,y+(y<cy?-14:14),'#332746f5','#ffe3aa',{node:i},font)
 }
 g.globalAlpha=1
 const candidates=flow?(v.path.length?v.path:flow.labels):ranks
 let shown=0
 for(const i of candidates){
  if(!seen[i]||band(i)===6||i===v.pick||flow&&!reached.has(i)||v.band>=0&&band(i)!==v.band)continue
  const x=X(i),y=Y(i)
  if(x<8||x>w-8||y<8||y>h-8)continue
  if(tag(nameAt(i),x,y+14,'#111b33d9','#f1f5ff',{node:i},font*.91))shown++
  if(shown>=(flow||v.z>1.2||v.band>=0?(w<500?9:23):w<500?2:6))break
 }
 a.reached=reached;canvas.dataset.progress=String(progress)
}

function matchesFor(s,v){
 const terms=norm(digits(s)).replace(/hurair(a|ah)/g,'hurayra').replace(/ayesha|aishah|aysha/g,'aisha').split(' ').filter(Boolean)
 if(/^#?[0-9]+$/.test(s.trim())){const id=nodeIndex.get(+s.trim().replace('#',''));return id!==undefined&&enabled(id,v)?[id]:[]}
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
const tip=()=>t('Select a dot or a layer.','Nuqta yoki qatlamni bosing.','اضغط على نقطة أو طبقة.')
const tabs=()=>t(['All narrators','Most frequent','Find a path'],['Barcha roviylar','Eng ko‘p rivoyat','Ikki roviy yo‘li'],['كل الرواة','الأكثر رواية','الطريق بين راويين'])
const allBooks=()=>t('All 36 books','36 kitob','الكتب الـ٣٦')
const countLabel=()=>t('Occurrences','O‘rinlar','المواضع')
function statHeads(v){
 const visible=ranks.filter(i=>enabled(i,v))
 const top=visible.slice().sort((a,b)=>occurrences(b,v)-occurrences(a,v))
 const measure=(i,flag)=>adjacency[i].filter(n=>n.student===flag&&enabled(n.i,v)&&edgeOn(n.mask,v)).length
 const best=(list,fn)=>list.reduce((a,i)=>{const s=fn(i);return s>a[1]?[i,s]:a},[-1,-1])
 const labels=t(['Most frequent Companion','Most occurrences','Most students','Most teachers'],['Eng ko‘p rivoyat qilgan sahoba','Eng ko‘p uchragan','Eng ko‘p shogird','Eng ko‘p ustoz'],['أكثر الصحابة رواية','أكثر الرواة بعدهم','أكثرهم تلاميذ','أكثرهم شيوخًا'])
 return [best(top.filter(i=>people[i][2]==='c'),i=>occurrences(i,v)),best(top.filter(i=>people[i][2]!=='c'),i=>occurrences(i,v)),best(top,i=>measure(i,true)),best(top,i=>measure(i,false))].map(([i,n],k)=>i<0?'':`<button data-id="${i}" title="${esc(nameAt(i))}"><small>${labels[k]}</small><strong>${esc(nameAt(i))}</strong>${fmt(n)}</button>`).join('')
}
function zoomTools(){return `<div class="zoom"><button id="expand" aria-pressed="false" aria-label="${t('Expand map','Xaritani kengaytirish','توسيع الشبكة')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button><button id="plus" aria-label="${t('Zoom in','Yaqinlashtirish','تكبير')}">+</button><button id="minus" aria-label="${t('Zoom out','Uzoqlashtirish','تصغير')}">−</button><button id="reset">${icon("reset")}${t('Reset','Tiklash','الكل')}</button></div>`}
function overview(v){
 return `<h3>${t('Follow the connections','Aloqalarni kuzating','تتبّع الروابط')}</h3><p>${tip()} ${t('Select an imam on the rim to trace connections in his books. Gold and green connect a narrator to teachers and students. Spread zooms in. List shows nearby names.','Chetdagi imomni bossangiz, kitoblaridagi aloqalar chiziladi. Roviy tanlanganda ustozlari oltin, shogirdlari yashil chiziqda ko‘rinadi. Yoyish xaritani yaqinlashtiradi. Ro‘yxat yaqin ismlarni ochadi.','اختر إمامًا من الأطراف لترى روابط كتبه. عند اختيار راوٍ يظهر شيوخه بالذهبي وتلاميذه بالأخضر. زر التفريق يقرّب الشبكة والقائمة تعرض الأسماء.')}</p>${atlasLinks()}`
}
function graphHelp(){return t('Each dot represents a narrator. Larger dots indicate more occurrences. Gold lines lead to teachers and green lines to students. The graph combines chains from different reports. A path is not evidence for a single chain. Check the sources before drawing conclusions.','Har bir nuqta bitta roviyni bildiradi. Ko‘p uchragan roviy yirikroq. Oltin chiziq ustozlarni, yashil chiziq shogirdlarni ko‘rsatadi. Tarmoq turli sanadlarni birlashtiradi. Undagi yo‘lni bitta hadisning sanadi deb bo‘lmaydi. Xulosa qilishdan oldin manbani tekshiring.','كل نقطة راوٍ، والأكبر أكثر رواية. الذهبي للشيوخ والأخضر للتلاميذ. الشبكة تجمع أسانيد مختلفة ولا يدل الطريق فيها على سند حديث بعينه. راجع المصادر قبل الاستنتاج.')}
function network(){
 const v=view
 const findText=t('Find a narrator','Roviyni topish','ابحث عن راوٍ')
 main.innerHTML=`<div class="netTitle"><h1>${webTitle()}</h1>${atlasLinks()}</div><div class="board"><div class="plot"><div class="netCanvas"><canvas id="web" tabindex="0" aria-label="${webTitle()}. ${tip()}"></canvas><span id="hover" hidden></span><div class="ltools"><button id="spread">${icon('web')}${t('Spread','Yoyish','تفريق')}</button><button id="listNet">${t('List','Ro‘yxat','قائمة')}</button><button id="lines" aria-pressed="${v.lines!==false}">${t('Lines','Chiziqlar','الخطوط')}</button><button id="tilt" aria-pressed="${!!v.tilt}">3D</button></div><section id="lens" hidden></section></div>
 <div class="heads" id="heads"></div><div class="caption" id="caption"></div>${zoomTools()}</div>
 <aside><h2>${t('Explore the network','Tarmoqni o‘rganish','استكشف الشبكة')}</h2>
 <div class="tabs">${tabs().map((x,i)=>`<button data-tab="${i}" aria-pressed="${i===v.mode}">${x}</button>`).join('')}</div>
 <div class="filters"><label>${t('Book','Kitob','الكتاب')}<select id="book"><option value="-1">${allBooks()}</option><option value="-2">${t('Six books','Olti kitob','الكتب الستة')}</option><option value="-3">${t('Nine books','To‘qqiz kitob','الكتب التسعة')}</option>${atlas.b.slice(0,36).map((b,i)=>`<option value="${i}">${titleB(i)}</option>`).join('')}</select></label>
 <label>${t('Grade','Daraja','الدرجة')}<select id="grade"><option value="">${t('All','Barchasi','الكل')}</option>${grades().map((x,i)=>`<option value="${classes[i]}">${x}</option>`).join('')}</select></label></div>
 <select id="era" aria-label="${t('Layer','Qatlam','الطبقة')}"><option value="">${t('All layers','Barcha qatlamlar','كل الطبقات')}</option>${layers().map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select><form id="find"><label>${findText}<input id="start" dir="auto" autocomplete="off" type="search" placeholder="${t('e.g. Zuhri','Masalan, Zuhriy','مثل الزهري')}" value="${esc(v.query)}"></label><div id="suggest"></div>
 ${v.mode===2?`<label>${t('Second narrator','Ikkinchi roviy','الراوي الثاني')}<input id="end" autocomplete="off" type="search" dir="auto" value="${esc(v.end)}"></label><div id="endList"></div>`:''}
 <button class="show">${icon("search")} ${v.mode===2?tabs()[2]:t('Show','Ko‘rsatish','اعرضه')}</button></form>
 <div id="results" aria-live="polite"></div>
 <details><summary>${t('How to read this network','Tarmoqni qanday o‘qish kerak?','كيف تقرأ الشبكة؟')}</summary><p>${graphHelp()}</p>${grades().map((label,i)=>`<div><i style="background:${colors[i]}"></i> ${label}</div>`).join('')}</details>
 <button id="picture">${icon("save")}${t('Save image','Rasmni saqlash','احفظ صورة')}</button></aside></div>`
 const cv=$('#web'),result=$('#results'),hover=$('#hover')
 $('#era').value=v.era||'';$('#book').value=v.book;$('#grade').value=v.grade
 let raf=0,camera=null,flow=null,started=0,fade=null,progress=1
 const history=[]
 const pose=()=>({x:v.x,y:v.y,z:v.z,mix:v.mix??Number(!!v.tilt),pitch:v.pitch??.92,angle:v.angle||0})
 const paint=()=>{if(!raf)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0
  if(!cv.isConnected)return
  if(camera){
   const p=reduced()?1:clamp01((now-camera.time)/camera.duration)
   for(const key of Object.keys(camera.to))v[key]=camera.from[key]+(camera.to[key]-camera.from[key])*ease(p)
   if(p>=1)camera=null
  }
  progress=flow&&!reduced()?clamp01((now-started)/flow.duration):1
  drawNet(cv,v,flow,progress,!!camera)
  if(fade){
   const p=reduced()?1:clamp01((now-fade.time)/360)
   if(p===1)fade=null
   else {
    const g=cv.getContext('2d')
    g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-ease(p);g.drawImage(fade.img,0,0,cv.width,cv.height);g.restore()
   }
  }
  if(camera||progress<1||fade)paint()
 }
 function transition(){
  hover.hidden=true
  if(reduced()||!cv.geo)return
  const img=document.createElement('canvas');img.width=cv.width;img.height=cv.height
  img.getContext('2d').drawImage(cv,0,0);fade={img,time:performance.now()}
 }
 function fly(to,duration=540){
  camera={from:pose(),to,time:performance.now(),duration};paint()
 }
 const lens=attachLens(v,cv,choose,paint,details)
 function center(){camera=null;v.z=1;v.x=v.y=0}
 function remember(){
  history.push({...pose(),band:v.band,pick:v.pick,path:v.path,query:v.query,tilt:v.tilt})
  if(history.length>25)history.shift()
 }
 function restore(){
  const prev=history.pop()||{x:0,y:0,z:1,mix:Number(!!v.tilt),pick:-1,path:[],query:'',tilt:v.tilt}
  transition();lens.hide()
  v.pick=prev.pick;v.query=prev.query;v.band=prev.band;v.path=prev.path;v.tilt=prev.tilt
  $('#tilt').ariaPressed=String(!!v.tilt);$('#start').value=v.query
  fly({x:prev.x,y:prev.y,z:prev.z,mix:prev.mix,pitch:prev.pitch??.92,angle:prev.angle||0})
  details();play()
 }
 function play(){
  flow=v.pick<0?null:rays(v)
  started=performance.now()
  const cap=$('#caption'),selected=!!flow,active=selected||v.band>=0
  cap.classList.toggle('focused',active)
  const back='<button id="netBack">'+t('Back','Orqaga','رجوع')+'</button>'
  const tour='<button id="tour">'+t('Start tour','Sayohatni boshlash','ابدأ الجولة')+'</button>'
  const count=fmt(people.filter((p,i)=>enabled(i,v)).length)+' '+t('narrators','roviy','راويًا')
  const page='<button id="profile">'+t('Details','Batafsil','صفحته')+'</button>'
  const replay='<button id="replay">↻ '+t('Replay','Takrorlash','أعد الحركة')+'</button>'
  cap.innerHTML=selected?'<bdi>'+esc(authorName(v.pick))+'</bdi>'+replay+page+back:
    v.band>=0?'<bdi>'+layers()[v.band]+' · '+fmt(people.filter((_,i)=>enabled(i,v)&&graph.n[i*4+3]===v.band).length)+'</bdi><button id="previous">'+t('Previous','Oldingi','السابق')+'</button><button id="nextBand">'+t('Next','Keyingi','التالي')+'</button>'+back:
    '<span>'+count+' · '+tip()+'</span>'+tour
  if(selected){
   $('#replay').onclick=()=>{started=performance.now();fade=null;paint()}
   $('#profile').onclick=()=>lens.focus(v.pick)
  }else if(v.band>=0){
   $('#previous').disabled=v.band===0;$('#previous').onclick=()=>layer(v.band-1,false)
   $('#nextBand').disabled=v.band===6;$('#nextBand').onclick=()=>layer(v.band+1,false)
  }else $('#tour').onclick=()=>layer(0)
  if(active)$('#netBack').onclick=restore
  paint()
 }
 function layer(j,save=true){
  if(save)remember()
  lens.hide();transition();v.band=j;v.pick=-1;v.path=[];v.query='';$('#start').value=''
  const z=j===6?1:Math.min(3.6,.87/(graph.b[j][2]/1000))
  fly({x:0,y:0,z},700);details();play()
 }
 function revealList(){
  if(v.pick>=0)lens.focus(v.pick)
  else lens.cluster(cv.clientWidth*.5,cv.clientHeight*.5,true)
 }
 $('#listNet').onclick=revealList
 $('#spread').onclick=()=>{
  const a=cv.geo,i=v.pick
  if(a&&i>=0)focusAt(a.X(i),a.Y(i))
  else focusAt(cv.clientWidth/2,cv.clientHeight/2)
 }
 function focusAt(x,y){
  const a=cv.geo;if(!a)return
  const z=Math.min(60,v.z*2.2)
  fly({x:(a.cx-x)*z/v.z/cv.clientWidth,y:(a.cy-y)*z/v.z/cv.clientHeight,z},560)
 }
 $('#tilt').onclick=e=>{
  v.tilt=!v.tilt;e.currentTarget.ariaPressed=String(v.tilt)
  fly({mix:Number(v.tilt),angle:v.tilt?.22:0,pitch:.88,x:0,y:0,z:1},770)
 }

 function item(i,n){return `<button class="person" data-id="${i}" title="${esc(people[i][1])}"><bdi>${esc(nameAt(i))} <small>· #${people[i][0]}</small></bdi><span>${fmt(n)}</span></button>`}
 function details(){
 if(v.path.length){
  result.innerHTML=`<h3>${t('Path','Yo‘l','المسار')}</h3><p>${t('A combined path, not an individual chain.','Turli sanadlardagi bog‘lanishlar. Bitta hadis sanadi emas.','طريق مجمّع وليس سندًا واحدًا.')}</p>${v.path.map((i,k)=>item(i,k+1)).join('')}`
 }else if(v.pick>=0){
 const i=v.pick,p=people[i],group=adjacency[i].filter(n=>enabled(n.i,v)&&edgeOn(n.mask,v)).sort((a,b)=>b.weight-a.weight)
 result.innerHTML=`<h3 dir="auto">${esc(nameAt(i))}</h3>${p[1]!==nameAt(i)?`<div lang="ar" dir="rtl">${esc(p[1])}</div>`:''}
 <p>${esc(where(i))}</p><button id="reveal">${t("Details","Batafsil","صفحته")}</button><p>#${p[0]} · ${grades()[classes.indexOf(p[2])]} · ${countLabel()} ${fmt(occurrences(i,v))}</p>
 ${[false,true].map(student=>{const list=group.filter(x=>x.student===student);return `<details open><summary>${student?t('Students','Shogirdlar','التلاميذ'):t('Teachers','Ustozlar','الشيوخ')} (${fmt(list.length)})</summary><div class="connections">${list.map(x=>item(x.i,x.weight)).join('')}</div></details>`}).join('')}`
 }else if(v.band>=0){
 const group=ranks.filter(i=>enabled(i,v)&&graph.n[4*i+3]===v.band)
 result.innerHTML='<h3>'+layers()[v.band]+' · '+fmt(group.length)+'</h3>'+group.slice(0,30).map(i=>item(i,occurrences(i,v))).join('')
 }else if(v.mode===1)result.innerHTML=`<h3>${tabs()[1]}</h3>`+ranks.filter(i=>enabled(i,v)).sort((a,b)=>occurrences(b,v)-occurrences(a,v)).slice(0,30).map(i=>item(i,occurrences(i,v))).join('')
 else result.innerHTML=overview(v)
 if($('#reveal'))$('#reveal').onclick=revealList
 }
 function refresh(){
  $('#heads').innerHTML=statHeads(v)
  details();play()
 }
 function clear(){transition();history.length=0;flow=null;v.band=-1;lens.hide();v.query=v.end='';v.pick=v.other=-1;v.path=[];center();$('#start').value='';if($('#end'))$('#end').value='';$('#suggest').innerHTML='';if($('#endList'))$('#endList').innerHTML=''}
 function choose(i,second=false){
 if(i<0||i===undefined){toast(t('No matching narrator','Mos roviy topilmadi','لم نجد الراوي'));return}
 if(second){v.other=i;v.end=nameAt(i);$('#end').value=v.end;$('#endList').innerHTML='';return}
 if(v.pick!==i&&v.mode!==2)remember()
 transition();lens.hide()
 v.pick=i;v.band=-1;v.path=[];v.query=nameAt(i);$('#start').value=v.query;$('#suggest').innerHTML=''
 const a=cv.geo
 if(a&&v.z>1.05&&graph.authors.includes(i))fly({x:0,y:0,z:1})
 else if(a&&(a.X(i)<12||a.X(i)>cv.clientWidth-12||a.Y(i)<46||a.Y(i)>cv.clientHeight-16))
  fly({x:(a.cx-a.X(i))/cv.clientWidth,y:(a.cy-a.Y(i))/cv.clientHeight,z:v.z})
 details();play();result.parentElement.scrollTop=0
 if(innerWidth<900&&!$('.plot').classList.contains('expanded')&&($('.plot').getBoundingClientRect().top< -60||$('.plot').getBoundingClientRect().top>220))$('.plot').scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'})
 }
 for(const [id,l] of [['start','suggest'],['end','endList']]){
 const input=$('#'+id);if(!input)continue
 input.oninput=()=>{
 const s=input.value.trim();if(id==='start'){v.query=s;v.pick=-1;v.band=-1;v.path=[];lens.hide();details();play()}else{v.end=s;v.other=-1}
 $('#'+l).innerHTML=s?matchesFor(s,v).slice(0,8).map(i=>item(i,occurrences(i,v))).join(''):''
 }
 }
 $('#find').onsubmit=e=>{
 e.preventDefault();const a=v.pick>=0?v.pick:matchesFor(v.query,v)[0]
 if(!v.query||a===undefined)return toast(t('Select a narrator','Roviyni tanlang','اختر راويًا'))
 if(v.mode!==2){choose(a);return}
 const b=v.other>=0?v.other:matchesFor(v.end,v)[0]
 if(!v.end||b===undefined||a===b)return toast(t('Choose two different narrators','Ikki xil roviyni tanlang','اختر راويين مختلفين'))
 choose(a);choose(b,true);v.path=shortest(a,b,v);center();details();play()
 if(!v.path.length)toast(t('No path under these filters','Shu filtrlarda yo‘l topilmadi','لا مسار بهذه الخيارات'))
 }
 $('.board').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-tab')){clear();v.mode=+b.dataset.tab;cleanup();network();return}
 if(b.hasAttribute('data-id'))choose(+b.dataset.id,!!b.closest('#endList'))
 }
 function filter(){clear();v.era=$('#era').value;v.book=+$('#book').value;v.grade=$('#grade').value;refresh()}
 $('#era').onchange=$('#book').onchange=$('#grade').onchange=filter
 function zoom(s,x=.5,y=.5){camera=null;const z=Math.min(60,Math.max(1,v.z*s));v.x=(x-.5)+(v.x-x+.5)*z/v.z;v.y=(y-.5)+(v.y-y+.5)*z/v.z;v.z=z;if(z===1)center();paint()}
 function zoomButton(f){
  const z=Math.min(60,Math.max(1,(camera?.to.z??v.z)*f))
  fly({x:z===1?0:v.x*z/v.z,y:z===1?0:v.y*z/v.z,z},340)
 }
 $('#plus').onclick=()=>zoomButton(1.4);$('#minus').onclick=()=>zoomButton(1/1.4)
 $('#reset').onclick=()=>{
  const start=pose()
  $('#era').value='';v.lines=true;$('#lines').ariaPressed='true';$('#book').value=-1;$('#grade').value='';filter()
  Object.assign(v,start);fly({x:0,y:0,z:1,angle:0,pitch:.92,mix:Number(!!v.tilt)})
 }
 $('#picture').onclick=()=>{drawNet(cv,v,flow);const a=document.createElement('a');a.download='Ilm-madari-'+lang+'.png';a.href=cv.toDataURL();a.click()}
 cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0018),e.offsetX/cv.clientWidth,e.offsetY/cv.clientHeight)}
 cv.onkeydown=e=>{if(e.key==='+')zoom(1.3);if(e.key==='-')zoom(1/1.3);if(e.key==='Escape'&&$('#lens').hidden){e.stopPropagation();restore()}}
 const touches=new Map();let moved=false
 function hit(x,y){
 const a=cv.geo;if(!a)return
 const l=a.labels.find(l=>l.actor&&Math.abs(x-l.x)<l.ww/2&&Math.abs(y-l.y)<l.hh/2)
 if(l)return l.actor
 for(const i of graph.authors)if(a.seen[i]&&Math.hypot(a.X(i)-x,a.Y(i)-y)<8)return {node:i}
 let best=130,node=-1
 if(a.reached)for(const i of a.reached){
  const d=(a.X(i)-x)**2+(a.Y(i)-y)**2
  if(d<best){best=d;node=i}
 }
 if(node>=0&&best<=49)return {node}
 for(let i=0;i<people.length;i++)if(a.seen[i]&&(v.band==null||v.band<0||a.band(i)===v.band)){const d=(a.X(i)-x)**2+(a.Y(i)-y)**2;if(d<best){best=d;node=i}}
 return node<0?null:{node}
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.offsetX,e.offsetY]);moved=touches.size>1;hover.hidden=true}
 cv.onpointermove=e=>{
 const a=touches.get(e.pointerId),x=e.offsetX,y=e.offsetY
 if(!a){const h=hit(x,y);hover.hidden=!h;cv.style.cursor=h?'pointer':'grab';if(h){hover.textContent=h.band!=null?layers()[h.band]:authorName(h.node);hover.style.left=Math.max(6,Math.min(cv.clientWidth-hover.offsetWidth-5,x+10))+'px';hover.style.top=Math.max(0,y-45)+'px'}return}
 if(Math.hypot(x-a[0],y-a[1])<3&&!moved)return
 moved=true;camera=null
 if(touches.size===2){const b=[...touches.values()].find(q=>q!==a);zoom(Math.hypot(x-b[0],y-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(x+b[0])/2/cv.clientWidth,(y+b[1])/2/cv.clientHeight)}
 else{
 if(v.tilt&&v.z===1){v.angle=(v.angle||0)+(x-a[0])*.01;v.pitch=Math.max(-1.4,Math.min(1.4,(v.pitch??.92)+(y-a[1])*.007))}
 else{v.x+=(x-a[0])/cv.clientWidth;v.y+=(y-a[1])/cv.clientHeight}
 paint()}
 touches.set(e.pointerId,[x,y])
 }
 cv.onpointerleave=()=>hover.hidden=true
 cv.onpointercancel=e=>touches.delete(e.pointerId)
 cv.onpointerup=e=>{
 touches.delete(e.pointerId);if(moved)return
 const h=hit(e.offsetX,e.offsetY)
 if(h?.band!=null){layer(h.band);return}
 if(h?.node!=null){choose(h.node,v.mode===2&&v.pick>=0&&v.other<0);return}
 if(v.pick>=0||v.band>=0)restore()
 else focusAt(e.offsetX,e.offsetY)
 }
 const box=$('.plot')
 function expand(active){
  box.classList.toggle('expanded',active)
  $('#expand').ariaPressed=String(active)
  $('#expand').ariaLabel=active?t('Exit full screen','Kichraytirish','تصغير الشبكة'):t('Expand map','Xaritani kengaytirish','توسيع الشبكة')
  paint()
 }
 $('#expand').onclick=()=>expand(!box.classList.contains('expanded'))
 const exit=e=>{
  if(e.key==='Escape'&&box.classList.contains('expanded')&&$('#lens').hidden){
   e.stopPropagation();expand(false)
  }
 }
 document.addEventListener('keydown',exit,true)
 const ro=new ResizeObserver(paint);ro.observe(cv)
 cleanup=()=>{document.removeEventListener('keydown',exit,true);lens.dispose();ro.disconnect();cancelAnimationFrame(raf)}
 refresh();lens.restore()
}

