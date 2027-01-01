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
const authorName=i=>{const k=graph.authors.indexOf(i);return k<0?nameAt(i):titleA(k)}
const hub=()=>t('Prophet ﷺ','Payg‘ambar ﷺ','النبي ﷺ')
function matchesFor(s,v){
 const terms=norm(digits(s)).replace(/hurair(a|ah)/g,'hurayra').replace(/ayesha|aishah|aysha/g,'aisha').split(' ').filter(Boolean)
 if(/^#?[0-9]+$/.test(s.trim())){const id=nodeIndex.get(+s.trim().replace('#',''));return id!==undefined&&enabled(id,v)?[id]:[]}
 return ranks.filter(i=>enabled(i,v)&&terms.every(term=>networkKeys[i].includes(term)||networkKeys[i].replaceAll(' ','').includes(term)))
}
const tip=()=>t('Select a dot or a layer.','Nuqta yoki qatlamni bosing.','اضغط على نقطة أو طبقة.')
const tabs=()=>t(['All narrators','Most frequent','Find a path'],['Barcha roviylar','Eng ko‘p rivoyat','Ikki roviy yo‘li'],['كل الرواة','الأكثر رواية','الطريق بين راويين'])
const allBooks=()=>t('All 36 books','36 kitob','الكتب الـ٣٦')
const countLabel=()=>t('Occurrences','O‘rinlar','المواضع')
function graphHelp(){return t('Each dot represents a narrator. Larger dots indicate more occurrences. Gold lines lead to teachers and green lines to students. The graph combines chains from different reports. A path is not evidence for a single chain. Check the sources before drawing conclusions.','Har bir nuqta bitta roviyni bildiradi. Ko‘p uchragan roviy yirikroq. Oltin chiziq ustozlarni, yashil chiziq shogirdlarni ko‘rsatadi. Tarmoq turli sanadlarni birlashtiradi. Undagi yo‘lni bitta hadisning sanadi deb bo‘lmaydi. Xulosa qilishdan oldin manbani tekshiring.','كل نقطة راوٍ، والأكبر أكثر رواية. الذهبي للشيوخ والأخضر للتلاميذ. الشبكة تجمع أسانيد مختلفة ولا يدل الطريق فيها على سند حديث بعينه. راجع المصادر قبل الاستنتاج.')}
