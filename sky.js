'use strict'
// Renderer and motion adapted from Muhammad Abu Abdullah, Madarat, hadith/sky.js.
// Original tour geometry, frame scheduling and pointer interactions. See MANBALAR.md.
const layerTitles=()=>t(
 ['Companions','Early and middle Successors','Later Successors','Followers of the Successors','Teachers of the authors','Later generations','Authors','One chain through four imams'],
 ['Sahobalar','Katta va o‘rta tobeinlar','Kichik tobeinlar','Taba tobeinlar','Mualliflarning ustozlari','Keyingi avlodlar','Kitob mualliflari','To‘rt imom qatnashgan bir sanad'],
 ['الصحابة','كبار التابعين وأوساطهم','صغار التابعين','أتباع التابعين','شيوخ أصحاب الكتب','من بعدهم','الأئمة أصحاب الكتب','سند واحد يمر بأربعة أئمة'])
const networkMenu=()=>`<div class="pills charts">${['tarmoq','top','path','roviy','davr','joy','safar','imom'].map((k,i)=>`<a class="${main.dataset.route===k?'active':''}" href="#${k}">${[webTitle(),tabs()[1],tabs()[2],t('Directory','Roviylar','علم الرجال'),t('Timeline','Davrlar','الزمن'),t('Globe','Globus','الخريطة'),journeyTitle(),imamTitle()][i]}</a>`).join('')}</div>`
const groupNames=()=>[t('All books','Hamma kitob','كل الكتب'),t('Six books','Olti kitob','الكتب الستة'),t('Nine books','To‘qqiz kitob','الكتب التسعة')]
const profileText=()=>t('Profile','Sahifasi','صفحته')
const pictureText=()=>t('Save image','Rasmni saqlash','احفظ صورة')
const graphColors=el=>Object.fromEntries([...classes].map((k,i)=>[k,(el.classList.contains('dk')||state.night?colors:['#b4760a','#6745ae','#1e619c','#8f438e','#656896','#b55028','#a62458','#586b7f'])[i]]))
function sourceGraph(){
 const mo=ilmData.motion,D={n:[],e:[],au:atlas.a,bk:atlas.b.map(b=>b[0]),rel:mo.relations,demo:mo.demo}
 for(let i=0;i<people.length;i++)D.n.push(people[i][0],mo.year[i],0,people[i][6])
 for(let k=0;k<graph.e.length;k+=4){const bits=graph.e[k+3];D.e.push(graph.e[k],graph.e[k+1],graph.e[k+2],bits%67108864,Math.floor(bits/67108864))}
 return D
}
let savedMap
function originalMap(first,keep){
 const $=(s,el=main)=>el.querySelector(s),$$=(s,el=main)=>[...el.querySelectorAll(s)]
 const tr=t,ar=fmt,nar=k=>people[nodeIndex.get(k)],nclass=k=>nar(k)?.[2]||'n',nm=k=>actor(k)
 const D=sourceGraph(),BK=atlas.b.map((_,i)=>titleB(i)),AU=new Map(D.au.map(q=>[q[0],q]))
 const one=(k,b)=>occurrences(nodeIndex.get(k),{book:b})
 const SETS={six:[groupNames()[1],[0,1,2,3,4,5]],nine:[groupNames()[2],[0,1,2,3,4,5,6,7,8]]}
 const STEPS=[webTitle(),...layerTitles()].map((name,k)=>[name,[null,[1,1],[2,4],[5,6],[7,9],[10,13],[14,20],'auth','chain'][k]])
 const RINGS=layerTitles().slice(0,6).map((v,i)=>[v,[1,4,6,9,13,99][i]])
 const hint=t('Search by name or ID','Ism yoki raqamni izlang','ابحث عن راوٍ')
 main.innerHTML=networkMenu()+`<div class="constellation plot" id="ng">
 <div class="orbArea netCanvas"><canvas id="web" tabindex="0" aria-label="${webTitle()}"></canvas>
 <div class="zoom">
 <button data-z="+" id="plus" aria-label="${t('Zoom in','Yaqinlashtirish','تقريب')}">+</button>
 <button data-z="-" id="minus" aria-label="${t('Zoom out','Uzoqlashtirish','إبعاد')}">−</button>
 <button data-d id="tilt" aria-pressed="false">3D</button>
 <button id="expand" aria-label="${t('Full screen','To‘liq ekran','ملء الشاشة')}" aria-pressed="false">⛶</button>
 <button id="picture" aria-label="${pictureText()}" title="${pictureText()}">${icon('save')}</button>
 <button data-z="0" id="reset">${t('Reset','Tiklash','الكل')}</button>
 </div><section id="lens" hidden></section></div>
 <div class="orbPane"><form id="skf"><div class="lookup"><input id="skq" type="search" dir="auto" autocomplete="off" placeholder="${hint}" aria-label="${hint}"><button>${icon('search')}${t('Show','Ko‘rsatish','اعرضه')}</button></div><div id="skl"></div>
 <div class="tabs" id="sks">${groupNames().map((x,i)=>`<button type="button" data-set="${['','six','nine'][i]}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
 <select id="skb" aria-label="${t('One book','Bitta kitob','كتاب واحد')}"><option value="">${t('Or select one book','Yoki bitta kitob tanlang','أو كتاب واحد')}</option>${BK.slice(0,36).map((name,i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select>
 </form><section class="skc" id="caption" aria-live="polite"></section></div></div>`
 const graphPane=$('.orbArea')
 const box=$('#ng'),cv=$('#web'),cap=$('#caption'),g=cv.getContext('2d'),cs=document.createElement('div')
 let COL=graphColors(box)


  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
  /* ألوان الرسم في الوضعين. الشكل واحد، والفاتح نهار الشبكة نفسها. */
  const TONES = {
    /* ألوان الموقع نفسها: كحلي رمادي هادئ في الغامق، وأبيض بارد في الفاتح. */
    dark: { gold: '#ffcf86', green: '#7fdcae', blue: '#7fb9e6', early: '#f0c25e', late: '#b8d1e1', rim: '#eef3f5', bg: ['#30294c', '#181c34', '#101327'], base: '#13162b', star: '#dcebf3', ring: '#9cc3d8', dot: '#d5e8f2', comp: '#ffe3a1', halo: '#13162b', text: '#eef3f5', pill: '#eef3f5', ink: '#181c34', me: '#ffffff', meInk: '#181c34', idle: '#343056', idleInk: '#b6c5ce', tag: '#13162bd9', tagInk: '#b9d3df', tip: '#fff6da', glow: .5, rings: ['#ffcf86', '#7fdcae', '#5fd3e0', '#86b4ff', '#c3a6ff', '#ff9fc0'], none: '#86a3b2', mist: ['#4f7f9826', '#8a742f1c', '#5b739a22'], lamp: .75 },
    light: { gold: '#774818', green: '#177a4e', blue: '#2b78ad', early: '#b98216', late: '#7190a3', rim: '#a8843c', bg: ['#ffffff', '#f7f5ef', '#eae6f3'], base: '#f3f6f7', star: '#9db3bf', ring: '#46748c', dot: '#22475c', comp: '#8a5a00', halo: '#ffffff', text: '#181c34', pill: '#372f58', ink: '#ffffff', me: '#774818', meInk: '#ffffff', idle: '#dfe8ec', idleInk: '#3d5562', tag: '#ffffffe0', tagInk: '#3d5562', tip: '#7a5000', glow: .2, rings: ['#8a6400', '#177a4e', '#0a7480', '#2358b8', '#6d42ad', '#a92f63'], none: '#6b8493', mist: ['#a9c6d530', '#f0d9a02a', '#c3cfe22e'], lamp: .3 },
  };
  let C = TONES.dark; const tone = () => { C = TONES[!state.night ? 'light' : 'dark']; };
  const noise = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

  /* كل راوٍ يميل بزاويته إلى شيوخه وتلاميذه، ثم توزع الطبقة على صفوف متساوية المسافات فلا تتكدس. */
  function arrange(n, ring, auth, isA, E, X, Y) {
    const T = new Float32Array(n), m = E.a.length; for (let i = 0; i < n; i++) T[i] = noise(i) * TAU; auth.forEach((i, k) => { T[i] = -Math.PI / 2 + k / auth.length * TAU; });
    for (let r = 0; r < 10; r++) { const sx = new Float32Array(n), sy = new Float32Array(n); for (let k = 0; k < m; k++) { const a = E.a[k], b = E.b[k], w = Math.sqrt(E.w[k]); sx[a] += w * Math.cos(T[b]); sy[a] += w * Math.sin(T[b]); sx[b] += w * Math.cos(T[a]); sy[b] += w * Math.sin(T[a]); } 
      /* نطرح الاتجاه العام حتى لا يتجمع المشهورون كلهم في جهة واحدة. */
      let mx = 0, my = 0, mw = 0; for (let i = 0; i < n; i++) { const h = Math.hypot(sx[i], sy[i]); if (!h) continue; sx[i] /= h; sy[i] /= h; const w = Math.sqrt(h); mx += sx[i] * w; my += sy[i] * w; mw += w; } mx /= mw; my /= mw;
      for (let i = 0; i < n; i++) if (!isA.has(i) && (sx[i] || sy[i])) T[i] = Math.atan2(sy[i] - my, sx[i] - mx) + (noise(i + r * 7919) - .5) * 1.1; }
    let r = 9; const out = [];
    for (let k = 0; k < RINGS.length; k++) {
      const who = []; for (let i = 0; i < n; i++) if (ring[i] === k && !isA.has(i)) who.push(i); who.sort((a, b) => T[a] - T[b]);
      const rows = [], from = r; let cap = 0; while (cap < who.length || rows.length < 3) { const c = TAU * r; rows.push({ r, c, d: 0 }); cap += c; r++; }
      /* كل صف يأخذ نصيبه بقدر محيطه، والزاوية بالترتيب داخل الطبقة كلها. */
      who.forEach((i, j) => { let best = 0, gap = -1e9; for (let t = 0; t < rows.length; t++) { const g = rows[t].c / cap * (j + 1) - rows[t].d + noise(t * 31 + j) * .6; if (g > gap) { gap = g; best = t; } } rows[best].d++; const a = (j + .5) / who.length * TAU - Math.PI; X[i] = Math.cos(a) * rows[best].r; Y[i] = Math.sin(a) * rows[best].r; });
      out.push([from - 1, r]); r += 2.6;
    }
    return out;
  }
    tone();
    const n = D.n.length / 4, id = [], ix = new Map(), W8 = new Uint32Array(n), Ly = new Uint8Array(n), ring = new Uint8Array(n), X = new Float32Array(n), Y = new Float32Array(n), m = D.e.length / 5, col = [], cls = [], BY = { g: [], r: [] };
    for (let i = 0; i < n; i++) { const k = id[i] = D.n[i * 4], y = D.n[i * 4 + 1], o = nar(k); ix.set(k, i); W8[i] = D.n[i * 4 + 3]; Ly[i] = o && o[3] && k < 100000 ? o[3] : y < 60 ? 2 : y < 160 ? 6 : y < 225 ? 9 : y < 310 ? 13 : 14; ring[i] = RINGS.findIndex((q) => Ly[i] <= q[1]); const q = k >= 100000 ? 'n' : nclass(k); BY.g[i] = q; BY.r[i] = ring[i]; }
    /* اللون له سبب واحد في كل مرة: درجة الراوي، أو طبقته. ومن لا درجة له عندنا بلون مستقل. */
    let hue = 'g', only = null; const shade = (q) => (hue === 'r' ? C.rings[q] : q === 'n' ? C.none : COL[q]), paint = () => { for (let i = 0; i < n; i++) { cls[i] = BY[hue][i]; col[i] = shade(cls[i]); } }; paint();
    const E = { a: new Uint16Array(m), b: new Uint16Array(m), w: new Uint32Array(m) }; for (let k = 0; k < m; k++) { E.a[k] = D.e[k * 5]; E.b[k] = D.e[k * 5 + 1]; E.w[k] = D.e[k * 5 + 2]; }
    const auth = [...D.au].sort((a, b) => (a[2] || 999) - (b[2] || 999)).map((q) => ix.get(q[0])).filter((q) => q !== undefined), isA = new Set(auth), own = (c) => D.au.find((q) => q[1].includes(D.bk.indexOf(c)))?.[0], BIG = new Set([...'bmdtnq', 'mw', 'hm', 'bk'].map(own));
    const bands = arrange(n, ring, auth, isA, E, X, Y), RIM = bands[5][1] + 5, order = [...Array(n).keys()].sort((a, b) => W8[b] - W8[a]), companion = (i) => id[i] < 100000 && nclass(id[i]) === 'c';
    auth.forEach((i, k) => { const a = -Math.PI / 2 + k / auth.length * TAU; X[i] = Math.cos(a) * RIM; Y[i] = Math.sin(a) * RIM; });
    /* الموضع على الشاشة: مسطح، أو مائل بعمق في عرض 3D. وفي أسانيد إمام يدخل بقية الأئمة إلى طبقتهم رواةً كغيرهم، فلا تختلط خيوطه بخيوطهم على الإطار. */
    const QX = new Float32Array(n), QY = new Float32Array(n), DS = new Float32Array(n).fill(1), DOME = new Float32Array(n), RIMP = new Map(), INNER = new Map();
    /* أصحاب الكتب المختارة على مسافات متساوية: الستة سداسي، والتسعة تساعي. وبقية الأئمة يبقون بينهم، موزعين بالتساوي على الفراغات. */
    const spread_ = (B) => {
      const mine = B?.length > 1 ? auth.filter((i) => AU.get(id[i])[1].some((b) => B.includes(b))) : [], rest = auth.filter((i) => !mine.includes(i)), N = mine.length, turn_ = new Map();
      if (N) { mine.forEach((i, k) => turn_.set(i, k / N)); let c = 0; for (let k = 0; k < N; k++) { const e = Math.round((k + 1) * rest.length / N), g = rest.slice(c, e); c = e; g.forEach((i, j) => turn_.set(i, (k + (j + 1) / (g.length + 1)) / N)); } } else auth.forEach((i, k) => turn_.set(i, k / auth.length));
      for (const [i, t] of turn_) { const a = -Math.PI / 2 + t * TAU, x = Math.cos(a) * RIM, y = Math.sin(a) * RIM, [p, q] = bands[ring[i]], r = (p + q) / 2 / RIM; RIMP.set(i, [x, y]); INNER.set(i, [x * r, y * r]); }
    };
    for (let i = 0; i < n; i++) if (!isA.has(i)) DOME[i] = (noise(i + 50) - .5) * RIM * .5 * (1 - Math.hypot(X[i], Y[i]) / RIM * .75);
    let d3 = false, yaw = 0, tilt = .92;
    const proj = (x, y, h) => { if (!d3) return [x * ax, y * ay, 1]; const c = Math.cos(yaw), q = Math.sin(yaw), v = x * q + y * c; return [x * c - y * q, v * Math.sin(tilt) - h * Math.cos(tilt), 1 + v / RIM * .4]; };
    const place = () => { if (d3) { ax = 1; ay = Math.sin(tilt); } for (let i = 0; i < n; i++) { const q = proj(X[i], Y[i], DOME[i]); QX[i] = q[0]; QY[i] = q[1]; DS[i] = q[2]; } if (view_) view_.paths = null; };
    const guest = (i) => !!view_?.imam && i !== sel && isA.has(i) && view_.on.has(i);
    const seat = () => { for (const i of auth) [X[i], Y[i]] = guest(i) ? INNER.get(i) : RIMP.get(i); place(); };
    const SZ = (i) => Math.min(1.9, .25 + Math.sqrt(W8[i]) * .0135);

    let books = null, title = '', inB = null, bc = null, links = 0, orderB = order, step = 0, sel = -1, view_ = null, chain = [], lit = 0, timer = 0;
    let W = 1, H = 1, dpr = 1, A = { x: 0, y: 0, w: 1, h: 1 }, ax = 1, ay = 1, z = 1, cx = 0, cy = 0, goal = null, fade = 1, flow = null, wave = 1, lite = false, vx = 0, vy = 0, raf = 0, last = 0, shown = [];
    const kind = () => STEPS[step][1], has = (k, B) => B.some((b) => (b < 26 ? (D.e[k * 5 + 3] >> b) & 1 : (D.e[k * 5 + 4] >> (b - 26)) & 1));
    /* أسانيد كتاب: من يصل إليه الخط من المؤلف ومن الصحابة معًا، فالطريق كامل حتى النبي ﷺ. */
    const road = (i, B) => {
      const inn = new Map(), out = new Map(), add = (q, k, v) => { const l = q.get(k); l ? l.push(v) : q.set(k, [v]); }, ks = []; for (let k = 0; k < m; k++) if (has(k, B)) { ks.push(k); add(inn, E.b[k], E.a[k]); add(out, E.a[k], E.b[k]); }
      const walk = (st, q) => { const s = new Set(st); while (st.length) for (const j of q.get(st.pop()) || []) if (!s.has(j)) { s.add(j); st.push(j); } return s; }, up = walk([i], inn), dn = walk([...up].filter(companion), out), on = new Set([...up].filter((j) => dn.has(j))); if (on.size) on.add(i);
      return { on, ks: ks.filter((k) => on.has(E.a[k]) && on.has(E.b[k])), first: [...on].filter(companion) };
    };
    const count = (B) => { const c = new Float64Array(n); for (let i = 0; i < n; i++) for (const b of B) c[i] += one(id[i], b); return c; };
    const choose = (v) => {
      v = String(v); $$('[data-set]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === v)); $('#skb').value = v === '' || SETS[v] ? '' : v;
      books = v === '' ? null : SETS[v]?.[1] || [+v]; title = SETS[v]?.[0] || BK[+v] || ''; spread_(books); inB = bc = null; orderB = order; if (!books) return;
      bc = count(books); inB = new Uint8Array(n); links = 0; for (let k = 0; k < m; k++) if (has(k, books)) links++;
      for (let i = 0; i < n; i++) if (bc[i] || AU.get(id[i])?.[1].some((b) => books.includes(b))) inB[i] = 1; orderB = [...order].sort((a, b) => bc[b] - bc[a]);
    };
    /* المضيء الآن: اختيار، ثم خطوة الجولة، ثم الكتب المختارة. */
    const on = (i) => { if (only !== null && i !== sel && cls[i] !== only && !isA.has(i)) return false; if (view_) return view_.on.has(i); const l = kind(); if (l === 'chain') return chain.indexOf(i) >= 0 && chain.indexOf(i) < lit; return !(inB && !inB[i]) && (!l || (typeof l !== 'string' && Ly[i] >= l[0] && Ly[i] <= l[1])); };
    const small = () => innerWidth < 1000, fit = (r = RIM) => Math.min((A.w - (small() ? 34 : 190)) / 2 / ax, (A.h - (small() ? 34 : 84)) / 2 / ay) / r;
    const ox = () => A.x + A.w / 2 - cx * z, oy = () => A.y + A.h / 2 - cy * z, at = (i) => [ox() + QX[i] * z, oy() + QY[i] * z], rimAt = (i) => { const q = proj(...RIMP.get(i), 0); return [ox() + q[0] * z, oy() + q[1] * z, q[0] / RIM, q[1] / RIM]; };

    /* ---- المشهد ---- */
    const sc = document.createElement('canvas'), s = sc.getContext('2d'), before = document.createElement('canvas'); let bcam = null, cam = null, cost = 0, drew = false, stale = true;
    const HALO = new Map(), halo = (c) => { let q = HALO.get(c); if (!q) { q = document.createElement('canvas'); q.width = q.height = 64; const h = q.getContext('2d'), a = (v) => c.trim() + Math.round(v * C.glow * 255).toString(16).padStart(2, '0'), l = h.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, a(1)); l.addColorStop(.18, a(.6)); l.addColorStop(.5, a(.16)); l.addColorStop(1, a(0)); h.fillStyle = l; h.fillRect(0, 0, 64, 64); HALO.set(c, q); } return q; };
    /* الخيط ينحني نحو المركز كأنه يسير مع المدار. */
    const BEND = .41;
    const curve = (p, x1, y1, x2, y2) => { p.moveTo(x1, y1); p.quadraticCurveTo((x1 + x2) * BEND, (y1 + y2) * BEND, x2, y2); };
    const wx = (i) => QX[i], wy = (i) => QY[i];
    /* مسارات صغيرة: المسار الواحد الضخم بطيء جدًا في المتصفحات. */
    const web = (ks, group) => { const P = [], open = new Map(); for (const k of ks) { const q = group(k); let o = open.get(q); if (!o || o[1] >= 40) { o = [new Path2D(), 0]; open.set(q, o); P.push([q, o[0]]); } o[1]++; const p = o[0]; curve(p, wx(E.a[k]), wy(E.a[k]), wx(E.b[k]), wy(E.b[k])); } return P; };
    const stroke = (P, alpha, w = 1) => { for (const [c, p] of P) { s.strokeStyle = c; s.globalAlpha = alpha; s.lineWidth = w / z; s.stroke(p); } s.globalAlpha = 1; };
    const tint = (k) => (ring[E.a[k]] <= 1 && !isA.has(E.a[k]) ? C.early : ring[E.b[k]] >= 5 ? C.late : C.blue);
    let strong = null, strongKey = '', fans = null;
    /* الأكثر تكرارًا أولًا، ومعها كل صلات الإمام المباشرة. */
    const drawn = (v) => { const max = small() ? 3000 : 7000; return v.ks.length > max ? v.ks.filter((k, j) => j < max * .8 || (E.b[k] === sel && j < max * 4)) : v.ks; };
    const scene = () => {
      const t0 = performance.now(), l = kind(), x = ox(), y = oy(), k_ = z / fit(), quiet = !!view_ || l === 'chain' || l === 'auth';
      s.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = s.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * .75); bg.addColorStop(0, C.bg[0]); bg.addColorStop(.55, C.bg[1]); bg.addColorStop(1, C.bg[2]); s.fillStyle = bg; s.fillRect(0, 0, W, H);
      /* سماء خفيفة: ثلاث سحب ضوء باهتة، ونجوم صغيرة، وقليل من النجوم المضيئة. ثابتة كلها. */
      C.mist.forEach((c, i) => { const mx = W * [.2, .62, .86][i], my = H * [.3, .85, .2][i], mr = Math.max(W, H) * [.42, .38, .34][i], l = s.createRadialGradient(mx, my, 0, mx, my, mr); l.addColorStop(0, c); l.addColorStop(1, c.slice(0, 7) + '00'); s.fillStyle = l; s.fillRect(0, 0, W, H); });
      for (let i = 0; i < 22; i++) { const r = 5 + noise(i + 41) * 9; s.globalAlpha = C.lamp * (.35 + noise(i + 5) * .65); s.drawImage(halo(i % 5 ? C.star : C.gold), noise(i + 511) * W - r, noise(i + 733) * H - r, r * 2, r * 2); }
      s.fillStyle = C.star; for (let i = 0; i < 260; i++) { s.globalAlpha = .12 + noise(i + 300) * .5; const r = .5 + noise(i + 900) ** 3 * 1.6; s.fillRect(noise(i + 11) * W, noise(i + 77) * H, r, r); } s.globalAlpha = 1;
      s.setTransform(dpr * z, 0, 0, dpr * z, dpr * x, dpr * y); s.lineCap = 'round';
      bands.forEach(([a, b], k) => { const h = hue === 'r' && only !== null && !view_ ? k === only : l && typeof l !== 'string' && !view_ && RINGS[k][1] <= l[1] && RINGS[k][1] >= l[0]; s.beginPath(); s.ellipse(0, 0, b * ax, b * ay, 0, 0, TAU); s.ellipse(0, 0, a * ax, a * ay, 0, 0, TAU, true); s.fillStyle = k ? C.ring + (h ? '24' : '0c') : C.gold + (h ? '30' : '18'); s.fill(); s.beginPath(); s.ellipse(0, 0, b * ax, b * ay, 0, 0, TAU); s.strokeStyle = C.ring + '30'; s.lineWidth = 1 / z; s.stroke(); });
      s.beginPath(); s.ellipse(0, 0, RIM * ax, RIM * ay, 0, 0, TAU); s.strokeStyle = C.gold + '4d'; s.lineWidth = 1.2 / z; s.stroke();
      if (!quiet && only === null && k_ < 2.4) { const key = [title, ax, ay, d3, yaw, small(), lite].join(); if (key !== strongKey) { strongKey = key; const ks = [], max = lite ? 500 : small() ? 2600 : 5200; for (let k = 0; k < m && ks.length < max; k++) if (!isA.has(E.b[k]) && (!books || has(k, books))) ks.push(k); strong = web(ks, tint); const fk = [], fm = lite ? 150 : small() ? 600 : 1300; for (let k = 0; k < m && fk.length < fm; k++) if (isA.has(E.b[k]) && !isA.has(E.a[k]) && (!books || (has(k, books) && AU.get(id[E.b[k]])[1].some((b) => books.includes(b))))) fk.push(k); fans = web(fk, () => C.rim); } if (!l) stroke(fans, (books ? .24 : .13) * clamp(2.4 - k_, 0, 1), .8); stroke(strong, (l ? .08 : small() ? .16 : .21) * clamp(2.4 - k_, 0, 1), .8); }
      if (view_ && !flow) {
        const ks = lite ? view_.ks.slice(0, 600) : drawn(view_), c = ks.length, im = view_.imam, top = im ? 500 : c; if (lite || !view_.paths) view_.paths = [web(ks.slice(0, top), view_.group), web(ks.slice(top), view_.group)]; const a = im ? clamp(20 / Math.sqrt(c + 1), .16, .6) : clamp(9 / Math.sqrt(c + 1), .35, .9);
        stroke(view_.paths[1], a * .6, .8); stroke(view_.paths[0], im ? Math.min(.8, a * 1.7) : a, im ? 1.3 : 1.5); if (lite) view_.paths = null;
        const p = new Path2D(); for (const i of view_.first) curve(p, wx(i), wy(i), 0, 0); stroke(new Map([[C.gold, p]]), view_.first.length === 1 ? .95 : .45, view_.first.length === 1 ? 2 : 1);
      }
      if (l === 'auth' && !view_) for (const [a, b, d] of D.rel) { if (d < 3) continue; const p = new Path2D(), i = ix.get(a), j = ix.get(b); p.moveTo(wx(i), wy(i)); p.quadraticCurveTo((wx(i) + wx(j)) * .14, (wy(i) + wy(j)) * .14, wx(j), wy(j)); stroke(new Map([[C.gold, p]]), .2 + Math.min(.6, Math.sqrt(d) / 30), 1 + Math.min(2.2, Math.sqrt(d) / 16)); }
      if (l === 'chain' && !view_) { const p = new Path2D(); let q = [0, 0]; for (const i of chain.slice(0, lit)) { p.moveTo(...q); p.lineTo(...(q = [wx(i), wy(i)])); } stroke(new Map([[C.gold, p]]), .25, 9); stroke(new Map([[C.gold, p]]), 1, 2.4); }
      s.setTransform(dpr, 0, 0, dpr, 0, 0); const P = new Map(), dimmed = only !== null && !view_ ? .035 : quiet ? .13 : inB || l ? .12 : 1, tiny = z < 6, lamps = [];
      for (let i = 0; i < n; i++) {
        if (isA.has(i) && !guest(i)) continue; const px = x + QX[i] * z, py = y + QY[i] * z; if (px < -20 || py < -20 || px > W + 20 || py > H + 20) continue; const o = on(i) && !flow, r = Math.max(small() ? .55 : o ? .85 : .6, Math.min(SZ(i) * z, 15) * (o || !quiet ? 1 : .6)) * DS[i];
        const q = (o ? '1' : '0') + col[i]; let p = P.get(q); if (!p) P.set(q, p = new Path2D()); if (tiny && r < 1.6) p.rect(px - r, py - r, r * 2, r * 2); else { p.moveTo(px + r, py); p.arc(px, py, r, 0, TAU); }
        if (o && W8[i] > (view_?.imam ? 900 : small() ? 500 : 260)) lamps.push([px, py, r, col[i]]);
      }
      for (const [q, p] of [...P].sort()) { s.globalAlpha = q[0] === '1' ? .9 : dimmed; s.fillStyle = q.slice(1); s.fill(p); } s.globalAlpha = 1;
      /* كل راوٍ مكثر يضيء بلونه، وفي قلبه نقطة أفتح. */
      for (const [px, py, r, c] of lamps) { const R = Math.max(r * 4.6, 7); s.drawImage(halo(c), px - R, py - R, R * 2, R * 2); } s.fillStyle = C === TONES.dark ? '#ffffff' : C.base; s.globalAlpha = .8; s.beginPath(); for (const [px, py, r] of lamps) if (r > 1.7) { s.moveTo(px + r * .4, py); s.arc(px, py, r * .4, 0, TAU); } s.fill(); s.globalAlpha = 1;
      cam = [z, x, y]; stale = false; if (flow) flow.fresh = true; drew = true; cost = performance.now() - t0;
    };

    /* ---- امتداد الخيوط ---- */
    /* زمن وصول الخيط إلى كل راوٍ: من الإمام إلى شيوخه، ثم شيوخهم، والوصول إلى النبي ﷺ آخر الحركة. */
    const LAST = 5500, plan = () => {
      const v = view_, T = new Float32Array(n).fill(Infinity), step = (k) => .7 + noise(k + 40) * .75, inn = new Map(), L = []; T[sel] = 0; for (const k of v.ks) { const q = inn.get(E.b[k]); q ? q.push(k) : inn.set(E.b[k], [k]); }
      const from = (k) => (E.b[k] === sel ? noise(k + 7) * .7 : T[E.b[k]]), todo = [sel]; for (let j = 0; j < todo.length; j++) for (const k of inn.get(todo[j]) || []) { const a = E.a[k], e = from(k) + step(k); if (a !== sel && e < T[a] - 1e-4) { T[a] = e; todo.push(a); } }
      drawn(v).forEach((k, j) => L.push({ a: E.a[k], b: E.b[k], c: v.group(k), s: from(k), e: from(k) + step(k), j }));
      const ends = L.map((q) => q.e).sort((a, b) => a - b), all = (ends[Math.floor(ends.length * .97)] || 1) / .9; for (const q of L) { q.s = Math.min(q.s / all, .82); q.e = clamp(q.e / all, q.s + .06, .97); } for (let i = 0; i < n; i++) T[i] = Math.min(T[i] / all, .93);
      v.first.forEach((i, j) => L.push({ a: -1, b: i, c: C.gold, s: Math.min(Math.max(T[i], .6 + noise(i) * .16), .86), e: .995, j: j * 3 }));
      return { T, L: L.sort((a, b) => a.e - b.e), N: [...v.on].sort((a, b) => T[a] - T[b]), C: document.createElement('canvas'), i: 0, u: 0, fresh: true };
    };
    const run = () => { snap(); fade = 0; flow = !calm && view_?.imam && view_.ks.length ? plan() : null; wave = flow ? 0 : 1; last = performance.now(); redo(); };
    const snap = () => { if (!cam || !sc.width) return; before.width = sc.width; before.height = sc.height; const b = before.getContext('2d'); b.drawImage(sc, 0, 0); if (flow && !flow.fresh) b.drawImage(flow.C, 0, 0); bcam = cam; };
    const ends = (q) => [wx(q.b), wy(q.b), q.a < 0 ? 0 : wx(q.a), q.a < 0 ? 0 : wy(q.a)];
    /* المكتمل يُرسم مرة واحدة على لوحة جانبية، والممتد الآن أوضح وفي طرفه نقطة مضيئة. */
    const spread = (x, y) => {
      const f = flow, c = f.C.getContext('2d'), cz = cam[0]; if (f.fresh) { f.C.width = sc.width; f.C.height = sc.height; f.i = f.u = 0; f.fresh = false; } c.setTransform(dpr * cz, 0, 0, dpr * cz, dpr * cam[1], dpr * cam[2]);
      const lines = new Map(), al = clamp(20 / Math.sqrt(f.L.length + 1), .16, .6), cap = lite ? 500 : 1e9; let left = 0; for (; f.i < f.L.length && f.L[f.i].e <= wave; f.i++) { const q = f.L[f.i]; if (q.j > cap) continue; const key = q.c + (q.j < 500 ? 1 : 0) + (left++ / 60 | 0); let p = lines.get(key); if (!p) lines.set(key, p = [q, new Path2D()]); curve(p[1], ...ends(q)); }
      for (const [q, p] of lines.values()) { c.strokeStyle = q.c; c.globalAlpha = q.a < 0 ? .45 : q.j < 500 ? Math.min(.8, al * 1.7) : al * .6; c.lineWidth = (q.j < 500 ? 1.3 : .8) / cz; c.stroke(p); }
      c.globalAlpha = .9; for (; f.u < f.N.length && f.T[f.N[f.u]] <= wave; f.u++) { const i = f.N[f.u]; if (i === sel) continue; c.fillStyle = col[i]; c.beginPath(); c.arc(wx(i), wy(i), Math.max(.85, Math.min(SZ(i) * cz, 15)) * DS[i] / cz, 0, TAU); c.fill(); }
      const k = z / cz; g.setTransform(k, 0, 0, k, (x - cam[1] * k) * dpr, (y - cam[2] * k) * dpr); g.drawImage(f.C, 0, 0); g.setTransform(dpr * z, 0, 0, dpr * z, dpr * x, dpr * y); g.lineCap = 'round';
      const act = new Map(), tip = new Path2D(), lim = lite ? 300 : small() ? 700 : 2200, R = (small() ? 1.5 : 2) / z;
      for (let j = f.i; j < f.L.length; j++) { const q = f.L[j]; if (wave <= q.s || q.j > lim) continue; const [x0, y0, x2, y2] = ends(q), t = (wave - q.s) / (q.e - q.s), u = 1 - t, mx = (x0 + x2) * BEND, my_ = (y0 + y2) * BEND, ex = u * u * x0 + 2 * u * t * mx + t * t * x2, ey = u * u * y0 + 2 * u * t * my_ + t * t * y2; let p = act.get(q.c); if (!p) act.set(q.c, p = new Path2D()); p.moveTo(x0, y0); p.quadraticCurveTo(x0 + (mx - x0) * t, y0 + (my_ - y0) * t, ex, ey); if (q.j < 420) { tip.moveTo(ex + R, ey); tip.arc(ex, ey, R, 0, TAU); } }
      g.globalAlpha = .55; g.lineWidth = 1.3 / z; for (const [c_, p] of act) { g.strokeStyle = c_; g.stroke(p); } g.globalAlpha = .95; g.fillStyle = C.tip; g.fill(tip); g.globalAlpha = 1;
    };

    /* ---- الأسماء ---- */
    const width = (t, f, b) => { g.font = `${b ? 600 : 400} ${f}px Manrope,Readex,sans-serif`; return g.measureText(t).width; };
    const pill = (t, x, y, { f = 14, fill = C.pill, ink = C.ink, h = f + 14, i, w = width(t, f, 1) + 22 }) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = fill; g.fill(); g.font = `600 ${f}px Manrope,Readex,sans-serif`; g.fillStyle = ink; g.fillText(t, x, y + 1); const b = [x - w / 2, y - h / 2, w, h, i]; if (i !== undefined) shown.push(b); return b; };
    const prophet = (x, y, f) => { g.font = `700 ${f}px Amiri,serif`; const w = g.measureText(hub()).width + f * .9, h = f * 1.7; g.shadowColor = '#ffcf86'; g.shadowBlur = 22; g.fillStyle = '#ffcf86'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.shadowBlur = 0; g.fillStyle = '#2a1d04'; g.fillText(hub(), x, y + 1); return [x - w / 2, y - h / 2, w, h]; };
    const names = () => {
      const x = ox(), y = oy(), sm = small(), used = [], free = (a, b, w, h) => !used.some((q) => a < q[0] + q[2] + 6 && a + w + 6 > q[0] && b < q[1] + q[3] + 4 && b + h + 4 > q[1]), l = kind(), near = z < fit() * 1.2;
      used.push(prophet(x, y, clamp(z * 4.6, 14, 44)));
      const tag = (i, o, spots) => { const q = isA.has(i) ? rimAt(i) : at(i), t = nm(id[i]), f = o.f, w = width(t, f, 1) + 22, h = f + 13; for (const [dx, dy] of spots(w, h)) { let px = q[0] + dx, py = q[1] + dy; if (near) { px = clamp(px, A.x + w / 2 + 4, A.x + A.w - w / 2 - 4); py = clamp(py, A.y + h / 2 + 3, A.y + A.h - h / 2 - 3); } if (!free(px - w / 2, py - h / 2, w, h)) continue; used.push(pill(t, px, py, { ...o, h, w, i })); return true; } };
      if (l === 'chain' && !view_) for (const i of chain.slice(0, lit)) if (!isA.has(i)) { const q = at(i); g.beginPath(); g.arc(q[0], q[1], 5, 0, TAU); g.fillStyle = C.me; g.fill(); tag(i, { f: sm ? 12 : 14 }, (w, h) => [[0, h], [0, -h], [w / 2 + 12, 0], [-w / 2 - 12, 0], [w / 2, h * 1.6], [-w / 2, h * 1.6], [w / 2, -h * 1.6], [-w / 2, -h * 1.6]]); }
      for (const pass of [1, 0]) for (const i of auth) {
        const main = view_ ? (view_.imam ? i === sel : view_.on.has(i)) : l === 'chain' ? on(i) : !books || AU.get(id[i])[1].some((b) => books.includes(b)), first_ = i === sel || (!view_ && BIG.has(id[i])); if (+first_ !== pass) continue;
        const q = rimAt(i), idle = !main && (view_?.imam || books) && !sm; if (q[0] < -60 || q[0] > W + 60 || q[1] < -30 || q[1] > H + 30) continue; g.globalAlpha = main ? 1 : .35; g.beginPath(); g.arc(q[0], q[1], i === sel ? 7 : Math.max(3.5, Math.min(z * .8, 9)), 0, TAU); g.fillStyle = C.gold; g.fill(); g.globalAlpha = 1; shown.push([q[0] - 11, q[1] - 11, 22, 22, i]);
        if ((!main && !idle) || (sm && !first_ && near && !books)) continue; const ux = q[2], uy = q[3]; tag(i, { f: i === sel ? (sm ? 15 : 17) : sm ? 12 : 14, fill: idle ? C.idle : i === sel ? C.me : C.pill, ink: idle ? C.idleInk : i === sel ? C.meInk : C.ink }, (w) => (sm && !books && !view_ ? [16, -20] : [17, 46, 76, -20]).map((e) => [ux * (e + w / 2 * Math.abs(ux)), uy * e]));
      }
      if (!l && !lite && z < fit() * 2.2 && !(sm && view_)) bands.forEach(([a, b], k) => { if ((b - a) * ay * z < 15) return; const f = sm ? 11 : 13, t = RINGS[k][0], w = width(t, f, 1) + 16, py = y - (a + b) / 2 * ay * z; if (free(x - w / 2, py - f / 2 - 4, w, f + 8)) used.push(pill(t, x, py, { f, h: f + 8, w, fill: C.tag, ink: k ? C.tagInk : C.gold })); });
      if ((l === 'auth' || l === 'chain') && !view_) return; let c = 0; const max = sm ? (view_ || l || !near ? 12 : 5)   : view_?.imam && near ? 16 : view_ || l || !near ? 34 : 12, list = view_ ? view_.list : orderB;
      for (const i of list) {
        if (c >= max || lite) break; if ((isA.has(i) && !guest(i)) || !on(i)) continue; const q = at(i); if (q[0] < A.x || q[0] > A.x + A.w || q[1] < A.y || q[1] > A.y + A.h) continue;
        const me = i === sel, f = me ? (sm ? 16 : 18) : sm ? 12 : 14, t = nm(id[i]), w = width(t, f, me) + 6, r = Math.min(SZ(i) * z, 15), py = q[1] + r + f * .85; if (!me && (q[0] - w / 2 < A.x + 2 || q[0] + w / 2 > A.x + A.w - 2 || py + f > A.y + A.h || !free(q[0] - w / 2, py - f * .7, w, f * 1.4))) continue;
        if (flow && flow.T[i] > wave) { used.push([q[0] - w / 2, q[1] - r - 4, w, r + f * 1.6 + 6]); c++; continue; }
        g.beginPath(); g.arc(q[0], q[1], Math.max(me ? 7 : 2.6, r), 0, TAU); g.fillStyle = me ? C.me : col[i]; g.fill(); if (me) { used.push(pill(t, q[0], q[1] + 26, { f, fill: C.me, ink: C.meInk, i })); c++; continue; }
        g.font = `400 ${f}px Manrope,Readex,sans-serif`; g.strokeStyle = C.halo; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText(t, q[0], py); g.fillStyle = C.text; g.fillText(t, q[0], py); const b = [q[0] - w / 2, q[1] - r - 4, w, r + f * 1.6 + 6, i]; used.push(b); shown.push(b); c++;
      }
    };
    const frame = (t) => {
      raf = 0; if (!cv.isConnected) return; const real = Math.max(0, t - last), dt = Math.min(60, real); last = t; let more = false;
      /* لا نقرأ من اللوحة لنقيس الرسم: القراءة تنقلها من كرت الشاشة إلى المعالج فتثقل. نقيس تأخر الإطار الذي بعد الرسم. */
      if (drew) { drew = false; if (real > 40) cost = Math.max(cost, real); }
      if (fade < 1) { fade = calm ? 1 : Math.min(1, fade + dt / 320); more = true; }
      if (flow) { wave = Math.min(1, wave + Math.min(200, real) / LAST); more = true; }
      if ((vx || vy) && !F.size) { const e = Math.exp(-dt / 230); if (d3) { yaw -= vx * dt * .006; tilt = clamp(tilt + vy * dt * .005, .35, 1.45); lite = stale = true; place(); touch = t; } else { cx -= vx * dt / z; cy -= vy * dt / z; hold(); touch = t; } vx *= e; vy *= e; if (Math.hypot(vx, vy) < .02) vx = vy = 0; more = true; }
      if (goal) { const e = calm ? 1 : 1 - Math.exp(-dt / (goal.p ? 90 : 170)), end = Math.abs(goal.z / z - 1) < .003; z = end ? goal.z : z * Math.pow(goal.z / z, e); more = true;
        if (goal.p) { cx = goal.p[2] - goal.p[0] / z; cy = goal.p[3] - goal.p[1] / z; hold(); if (end) goal = null; } else { cx += (goal.x - cx) * e; cy += (goal.y - cy) * e; if (end && Math.hypot(goal.x - cx, goal.y - cy) * z < .5) { cx = goal.x; cy = goal.y; goal = null; } } }
      if (lite) { more = true; if (!F.size && t - touch > 140) { lite = false; stale = true; } }
      if (flow && wave >= 1) { snap(); flow = null; stale = true; fade = 0; more = true; }
      const x = ox(), y = oy(), moved = !cam || cam[0] !== z || cam[1] !== x || cam[2] !== y;
      /* الشبكة كاملة: السحب لأعلى وأسفل يحرّك الصفحة. مقرّبة أو ثلاثية الأبعاد: يحرّك الشبكة. */
      const ta = small() && !d3 && z <= fit() * 1.05 ? 'pan-y' : 'none'; if (cv.style.touchAction !== ta) cv.style.touchAction = ta;
      /* جهاز سريع: يُعاد الرسم مع الحركة. جهاز بطيء: تتحرك الصورة، ثم تُرسم حادة عند التوقف. */
      if (stale || (moved && ((cost < 12 && !flow) || (!goal && !F.size && t - touch > 140)))) scene(); else if (moved) more = true;
      const blit = (img, c) => { const k = z / c[0]; g.setTransform(k, 0, 0, k, (x - c[1] * k) * dpr, (y - c[2] * k) * dpr); g.drawImage(img, 0, 0); };
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = C.base; g.fillRect(0, 0, cv.width, cv.height); if (fade < 1 && bcam) { blit(before, bcam); g.globalAlpha = fade; } blit(sc, cam); g.globalAlpha = 1; if (flow) spread(x, y);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = lang==='ar'?'rtl':'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; shown = []; names(); cv.dataset.progress=String(wave);cv.dataset.step=String(step);cv.dataset.lit=String(lit);cv.dataset.pick=String(id[sel]||0);if (more || drew) ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); }, redo = () => { stale = true; ask(); };

    /* المساحة الخالية من البطاقة وخانة البحث. */
    const area = () => { const b = cap.offsetTop, top = small() ? $('.zoom', box).offsetTop + 46 : 0; A = !small() ? { x: 0, y: 0, w: W, h: H - 64 } : { x: 0, y: top, w: W, h: Math.max(150, H - top - 6) }; const k = A.w / A.h, a = clamp(k, 1, 1.5), b_ = clamp(1 / k, 1, 1.3); if (!d3 && (a !== ax || b_ !== ay)) { ax = a; ay = b_; place(); } stale = true; };
    const aim = (now) => { const l = kind(), k = !view_ && l && typeof l !== 'string' ? RINGS.findIndex((q) => q[1] >= Math.min(l[1], 99)) : -1; goal = { z: k >= 0 && k < 5 ? fit(bands[k][1] + 3) : fit(), x: 0, y: 0 }; if (now || calm) { z = goal.z; cx = cy = 0; goal = null; } };
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, small() ? 1.75 : 2); for (const c of [cv, sc]) { c.width = W * dpr; c.height = H * dpr; } fade = 1; area(); aim(true); redo(); };
 const chip=i=>`<button data-g="${id[i]}">${esc(nm(id[i]))}</button>`
 const legend=(test=i=>!inB||inB[i])=>{
  const counts={}
  for(let i=0;i<n;i++)if(!isA.has(i)&&test(i))counts[cls[i]]=(counts[cls[i]]||0)+1
  const keys=hue==='g'?[...classes]:RINGS.map((_,k)=>k)
  return `<h3>${t('Colour by','Rang mezoni','ماذا يعني اللون؟')}</h3><div class="tabs"><button data-hue="g" aria-pressed="${hue==='g'}">${t('Grade','Daraja','درجة الراوي')}</button><button data-hue="r" aria-pressed="${hue==='r'}">${t('Layer','Tabaqa','طبقته')}</button></div><div class="orbKeys">${keys.map((k,j)=>counts[k]?`<button data-only="${k}" aria-pressed="${only===k}"><i style="background:${shade(k)}"></i>${hue==='g'?grades()[j]:RINGS[j][0]} <b>${ar(counts[k])}</b></button>`:'').join('')}</div><p>${t('Tap a colour to isolate it. A link in this graph does not certify a narrator.','Ajratish uchun rangni bosing. Tarmoqda borligi roviyning ishonchliligini anglatmaydi.','اضغط على لون لعزله. ليس وجود الراوي في الشبكة توثيقًا له.')}</p>`
 }
 const facts=(B=books,c=bc||W8)=>{
  const up=new Uint16Array(n),dn=new Uint16Array(n)
  for(let k=0;k<m;k++)if(!B||has(k,B)){up[E.b[k]]++;dn[E.a[k]]++}
  const six=!B||B.length===6?0:B.length===1&&B[0]<6?B[0]+1:-1
  const s6=ilmData.motion.six[six]
  const names=t(['Most frequent Companions','Other narrators','Most students','Most teachers'],['Eng ko‘p uchragan sahobalar','Boshqa roviylar','Eng ko‘p shogird','Eng ko‘p ustoz'],['أكثر الصحابة مواضع','أكثر الرواة بعدهم مواضع','أكثرهم تلاميذ','أكثرهم شيوخًا'])
  return `<details><summary>${t('Statistics','Raqamlar','أرقام الشبكة')}</summary>
  ${s6?`<h3>${six?BK[six-1]:groupNames()[1]}</h3><p>${t('Share of the top seven Companions','Eng ko‘p rivoyat qilgan yetti sahobaning ulushi','نسبة السبعة المكثرين')} · ${ar(Math.round(100*s6.top7/s6.pl))}%</p><p>${t('Average narrators per complete chain','To‘liq sanaddagi o‘rtacha roviylar soni','متوسط عدد الرواة')} · ${ar(s6.avg)}</p>`:''}
  ${[c,c,dn,up].map((v,j)=>{const list=order.filter(i=>v[i]&&(j===0?companion(i):!isA.has(i)&&(j!==1||!companion(i)))).sort((a,b)=>v[b]-v[a]).slice(0,8)
   return `<h3>${names[j]}</h3>${list.map(i=>`<button class="nRank" data-g="${id[i]}" style="--n:${v[i]/v[list[0]]*100}%">${esc(nm(id[i]))} <b>${ar(v[i])}</b></button>`).join('')}`}).join('')}</details>`
 }
 const guide=()=>`<details><summary>${t('How to read the network','Tarmoqni o‘qish','كيف تقرأ الشبكة؟')}</summary><p>${graphHelp()}</p></details><details><summary>${t('How counts work','Hisoblash tartibi','كيف حسبنا هذه الأرقام؟')}</summary><p>${t('Entries include repetitions. A missing layer is estimated from the year. Only recorded connections are counted.','Takroriy o‘rinlar ham sanaladi. Tabaqa noma’lum bo‘lsa, yil asosida taxmin qilinadi. Faqat bazadagi aloqalar sanaladi.','تُحسب المواضع المكررة. نقدّر الطبقة المجهولة من السنة ونعدّ الصلات المسجّلة فقط.')}</p></details>`
 const show=html=>{cap.innerHTML=html;cap.scrollTop=0;area()}
 const seen=()=>{const r=cv.getBoundingClientRect();if(small()&&r.bottom<r.height*.55)cv.scrollIntoView({block:'start',behavior:calm?'instant':'smooth'})}
 box.addEventListener('click',e=>{if(e.target.closest('.skc button'))requestAnimationFrame(seen)},true)
 const say=()=>{
  const l=kind(),items=l==='auth'?auth:l==='chain'?chain:orderB.filter(i=>on(i)&&(!isA.has(i)||!l))
  const intro=t('Select an imam on the rim to follow his books back to the centre. Select a ring to explore its generation.','Imomni bossangiz, kitoblaridagi sanadlar markazgacha chiziladi. Halqani bossangiz, o‘sha avlod roviylari ajralib ko‘rinadi.','اضغط على إمام على الإطار لترى أسانيده حتى المركز، أو على مدار لاستكشاف طبقته.')
  const stage=l==='chain'?`<p>${items.map(i=>esc(nm(id[i]))).join(lang==='ar'?' ← ':' → ')}</p><a href="#kitob/${D.bk.indexOf(D.demo[0])}/${D.demo[1]}">${t('Read this report','Rivoyatni ochish','افتح الحديث')}</a>`:l?`<div class="orbChips">${items.slice(0,l==='auth'?27:6).map(chip).join('')}</div>`:`<p>${intro}</p>`
  const keyLayer=hue==='r'&&only!==null
  show(`<h2>${!l&&inB?esc(title):STEPS[step][0]}</h2><small>${ar(l?items.length:inB?inB.reduce((a,b)=>a+b,0):n)} ${t('narrators','roviy','راويًا')} · ${ar(inB?links:m)} ${t('links','aloqa','صلة')}</small>${stage}
   <div class="orbChips">${step?`<button data-s="${step-1}" id="previous">${t('Previous','Oldingi','السابق')}</button>`:''}
   <button class="show" id="${step?'nextBand':'tour'}" data-s="${(step+1)%9}">${!step?t('Start tour','Sayohatni boshlash','ابدأ الجولة'):step===8?webTitle():t('Next','Keyingi','التالي')}</button>
   ${!step?`<a href="#top">${tabs()[1]}</a><a href="#path">${tabs()[2]}</a>`:`<button data-s="0">${t('All','Hammasi','الكل')}</button>`}</div>
   ${l?'':`<h3>${t('Isolate a layer','Tabaqani ajratish','اعرض طبقة واحدة')}</h3>
    <div class="orbChips">${RINGS.map(([s],k)=>`<button data-lay="${k}" aria-pressed="${keyLayer&&only===k}">${s}</button>`).join('')}</div>
    ${keyLayer?`<div class="orbChips">${orderB.filter(i=>on(i)&&!isA.has(i)).slice(0,8).map(chip).join('')}</div>`:''}
    ${legend()}${facts()}${guide()}`}`)
 }
 const back=()=>`<button id="netBack" data-back>${t('Back','Orqaga','رجوع')}</button>`
 const profile=()=>`<button id="profile">${profileText()}</button>`
 const profileControls=()=>`<div class="orbChips">${profile()}${back()}</div>`
 let redraw=say


    const turn = (k) => { snap(); fade = 0; flow = null; wave = 1; step = k; only = null; sel = -1; view_ = null; seat(); lit = 0; clearInterval(timer); (redraw = say)(); aim(); if (kind() === 'chain') { if (calm) lit = chain.length; else timer = setInterval(() => { if (!cv.isConnected || lit >= chain.length) return clearInterval(timer); lit++; redo(); }, 600); } redo(); };
    const pickImam = (i, book) => {
      clearInterval(timer); only = null; const k = id[i], u = AU.get(k), B = book !== undefined ? [book] : u[1], r = road(i, B), c = count(B); snap(); flow = null; sel = i;
      view_ = { ...r, imam: true, group: tint, list: [...r.on].filter((j) => j !== i).sort((a, b) => c[b] - c[a]) }; if (!r.on.size) view_.on.add(i); seat();

 view_.book=book
 redraw=()=>show(`<h2>${esc(nm(k))}</h2><p>${B.map(b=>esc(BK[b])).join(' · ')} · ${u[2]?ar(u[2])+' '+tr('AH','hijriy','هـ'):''}</p>
 <div class="netNumbers">${[[r.on.size-1,tr('Narrators','Roviylar','الرواة')],[r.ks.length,tr('Links','Aloqalar','الصلات')],[r.first.length,compTitle()]].map(([a,b])=>`<span><strong>${ar(a)}</strong>${b}</span>`).join('')}</div>
 <div class="orbChips">${u[1].length>1?u[1].map(b=>`<button data-b="${b}" aria-pressed="${book===b}">${esc(BK[b])}</button>`).join('')+(book!=null?`<button data-g="${k}">${tr('All his books','Barcha kitoblari','كل كتبه')}</button>`:''):''}</div>
 <div class="orbChips">${calm||!r.ks.length?'':`<button id="replay" class="show" data-play>↻ ${tr('Replay','Takrorlash','أعد الحركة')}</button>`}${profile()}${back()}</div>
 <p>${tr('Combined chains from the selected books. Dense views draw the most frequent links.','Tanlangan kitoblardagi sanadlar jamlangan. Zich joylarda eng ko‘p takrorlangan aloqalar chiziladi.','رسم يجمع أسانيد الكتب المختارة. إذا كثرت الخيوط رُسم أكثرها تكرارًا.')}</p>
 ${guide()}${legend(j=>r.on.has(j))}${facts(B,c)}`)
 redraw();aim();run()
 };
    const pick = (i, imamToo = true) => {
      if (isA.has(i) && imamToo) return pickImam(i, books?.length === 1 && AU.get(id[i])[1].includes(books[0]) ? books[0] : undefined);
      clearInterval(timer); only = null; snap(); fade = 0; flow = null; wave = 1; sel = i; const ks = [], up = new Set(), dn = new Set(), w = new Map(); for (let k = 0; k < m; k++) { const a = E.a[k], b = E.b[k]; if ((a !== i && b !== i) || (books && !has(k, books))) continue; ks.push(k); const j = a === i ? b : a; (a === i ? dn : up).add(j); w.set(j, (w.get(j) || 0) + E.w[k]); }
      view_ = { on: new Set([i, ...up, ...dn]), ks, first: companion(i) ? [i] : [], group: (k) => (E.b[k] === i ? C.gold : C.green), list: [i, ...[...w].sort((a, b) => b[1] - a[1]).map((q) => q[0])] }; seat();
      const k = id[i], o = nar(k);

 redraw=()=>show(`<h2 dir="auto">${esc(nm(k))}</h2><small>${grades()[classes.indexOf(nclass(k))]} · ${esc(where(i))} · ${ar(bc?bc[i]:W8[i])} ${countLabel()}</small>
 <div class="netNumbers"><span><strong style="color:${C.gold}">${ar(up.size)}</strong>${branchLabel(false)}</span><span><strong style="color:${C.green}">${ar(dn.size)}</strong>${branchLabel(true)}</span></div>
 ${profileControls()}${[up,dn].map((items,d)=>items.size?`<h3>${branchLabel(!!d)}</h3><div class="orbChips">${[...items].sort((a,b)=>w.get(b)-w.get(a)).slice(0,6).map(chip).join('')}</div>`:'').join('')}`)
 redraw();aim();redo()
    };
    /* صورة للنشر: نرسم المشهد نفسه بمقاسها وبألوان الوضع الغامق، ثم نعيد الشاشة كما كانت. */
    const shot = (w, h, q) => {
      if (flow) { flow = null; wave = 1; } cancelAnimationFrame(raf); raf = 0; vx = vy = 0; const old = [W, H, dpr, A, ax, ay, cx, cy, COL], z0 = z, f0 = fit(), dress = (c, k) => { C = c; COL = k; HALO.clear(); strongKey = ''; paint(); };
      cs.className = 'dk'; document.body.append(cs); const dark = graphColors(cs); cs.remove(); dress(TONES.dark, dark);
      const sheet_ = () => { for (const c of [cv, sc]) { c.width = W * dpr; c.height = H * dpr; } }; W = w; H = h; dpr = q; A = { x: 0, y: 0, w, h }; sheet_(); if (!d3) { ax = clamp(w / h, 1, 1.5); ay = clamp(h / w, 1, 1.3); } place(); z = fit() * z0 / f0; cx = cx / old[4] * ax; cy = cy / old[5] * ay; goal = null; lite = false; fade = 1;
      scene(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(sc, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = lang==='ar'?'rtl':'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; shown = []; names();
      const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0);
      [W, H, dpr, A, ax, ay, cx, cy] = old; z = z0; tone(); dress(C, old[8]); sheet_(); place(); bcam = cam = null; redo(); return c;
    };
    let touch = 0; const zoom = (k, px = A.x + A.w / 2, py = A.y + A.h / 2) => { const z0 = z, z1 = clamp(z * k, fit() * .9, fit() * 26); cx += (px - A.x - A.w / 2) * (1 / z0 - 1 / z1); cy += (py - A.y - A.h / 2) * (1 / z0 - 1 / z1); z = z1; goal = null; touch = performance.now(); hold(); ask(); };
    const near = (k, px, py) => { const z1 = clamp((goal?.z || z) * k, fit() * .9, fit() * 26); touch = performance.now(); if (calm) return zoom(k, px, py); const a = px - A.x - A.w / 2, b = py - A.y - A.h / 2; goal = z1 <= fit() ? { z: z1, x: 0, y: 0 } : { z: z1, p: [a, b, cx + a / z, cy + b / z] }; ask(); };

 const solid=v=>{snap();fade=0;if(flow)flow.fresh=true;d3=v;yaw=0;tilt=.92;vx=vy=0;$('#tilt').ariaPressed=String(v);$('#tilt').textContent=v?'2D':'3D';if(v)toast(tr('Drag to rotate','Aylantirish uchun suring','اسحب الشبكة لتدور حولها'));area();place();aim(true);redo()}
    const hold = () => { cx = clamp(cx, -RIM * ax, RIM * ax); cy = clamp(cy, -RIM * ay, RIM * ay); };
    const leave = () => { if (books?.length === 1 && view_?.imam) { choose(''); } turn(step); };
    box.onclick = (e) => { if(e.target.closest('#lens'))return;
      if (e.target.closest('[data-play]')) return run(); const ly = e.target.closest('[data-lay]'); if (ly) { const k = ly.dataset.lay === '' ? null : +ly.dataset.lay; only = hue === 'r' && only === k ? null : k; hue = only === null ? 'g' : 'r'; paint(); const y = cap.scrollTop; snap(); fade = 0; redraw(); cap.scrollTop = y; $(`[data-lay="${k ?? 0}"]`, cap)?.focus({ preventScroll: true }); return redo(); } const hq = e.target.closest('[data-hue]'), oq = e.target.closest('[data-only]'); if (hq || oq) { if (hq) { hue = hq.dataset.hue; only = null; paint(); } else { const v = hue === 'r' ? +oq.dataset.only : oq.dataset.only; only = only === v ? null : v; } const y = cap.scrollTop; snap(); fade = 0; redraw(); cap.scrollTop = y; $(hq ? `[data-hue=${hue}]` : `[data-only="${oq.dataset.only}"]`, cap)?.focus({ preventScroll: true }); return redo(); } if (e.target.closest('[data-d]')) return solid(!d3); if (e.target.closest('[data-f]')) return void (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen()).catch(() => {});
      const q = e.target.closest('[data-g]'), t = e.target.closest('[data-s]'), u = e.target.closest('[data-b]'), b = e.target.closest('[data-z]')?.dataset.z; if (q) { if (books?.length === 1 && isA.has(ix.get(+q.dataset.g))) { choose(''); } pick(ix.get(+q.dataset.g)); } if (t) turn(+t.dataset.s); if (u) pickImam(sel, +u.dataset.b); if (e.target.closest('[data-back]')) leave();
      if (b === '0') { choose(''); turn(0); } else if (b) { const z1 = clamp((goal?.z || z) * (b === '+' ? 1.7 : 1 / 1.7), fit() * .9, fit() * 26); goal = { z: z1, x: z1 <= fit() ? 0 : cx, y: z1 <= fit() ? 0 : cy || (b === '+' ? -(bands[1][0] + bands[1][1]) / 2 * ay : 0) }; ask(); }
    };
    /* كتاب واحد: أسانيد صاحبه فيه. مجموعة كتب: رواتها كلهم. */
    const swap = (v) => { choose(v); step = 0; if (books?.length === 1) { const i = auth.find((j) => AU.get(id[j])[1].includes(books[0])); if (i !== undefined) return pickImam(i, books[0]); } turn(0); };
    $('#skb').onchange = (e) => swap(e.target.value); $('#sks').onclick = (e) => { const b = e.target.closest('[data-set]'); if (b) swap(b.dataset.set); };

    const F = new Map(); let gap = null, drag = false, moveT = 0; const spot = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, two = () => { const [a, b] = [...F.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    /* الأسماء أولًا، ثم أقرب نقطة مضيئة، ثم المدار نفسه. */
    const hit = (x, y) => { for (const q of [...shown].reverse()) if (x >= q[0] && x <= q[0] + q[2] && y >= q[1] && y <= q[1] + q[3]) return [q[4]]; if (!view_ && (kind() === 'chain' || kind() === 'auth')) return null; if (z >= 9 || view_) { let b = -1, bd = view_ ? 12 : Math.max(z * .8, 10); for (let i = 0; i < n; i++) { if ((isA.has(i) && !guest(i)) || !on(i)) continue; const q = at(i), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = i; } } return b < 0 ? null : [b]; } const d = Math.hypot((x - ox()) / ax, (y - oy()) / ay) / z, k = bands.findIndex(([a, b]) => d >= a && d <= b); return k < 0 ? null : [-1, k + 1]; };
    cv.onpointerdown = (e) => { if (e.button > 0) return; vx = vy = 0; if (!F.size) drag = false; F.set(e.pointerId, [...spot(e), ...spot(e)]); cv.setPointerCapture(e.pointerId); if (F.size === 2) { gap = two(); drag = true; } };
    cv.onpointermove = (e) => { const p = spot(e), q = F.get(e.pointerId); if (!q) { cv.style.cursor = hit(...p) ? 'pointer' : ''; return; } if (!drag && Math.hypot(p[0] - q[2], p[1] - q[3]) < 7) return; drag = true; const dx = p[0] - q[0], dy = p[1] - q[1]; q[0] = p[0]; q[1] = p[1]; if (F.size > 1) { const w = two(); goal = null; cx -= (w[1] - gap[1]) / z; cy -= (w[2] - gap[2]) / z; zoom(w[0] / gap[0], w[1], w[2]); gap = w; return; }
      const now = performance.now(), dt = clamp(now - moveT, 1, 100); moveT = now; vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; goal = null; touch = now; if (d3) { yaw -= dx * .006; tilt = clamp(tilt + dy * .005, .35, 1.45); fade = 1; lite = stale = true; place(); } else { cx -= dx / z; cy -= dy / z; hold(); } ask(); };
    cv.onpointerup = (e) => { const q = F.get(e.pointerId); F.delete(e.pointerId); if (calm || !drag || F.size || performance.now() - moveT > 60) vx = vy = 0; if (F.size) moveT = performance.now(); ask(); if (drag || !q || F.size) return; const r = hit(...spot(e)); if (r) r[0] >= 0 ? pick(r[0]) : turn(r[1]); else if (view_) leave(); };
    cv.onpointercancel = (e) => { F.delete(e.pointerId); vx = vy = 0; ask(); };
    cv.addEventListener('wheel', (e) => { if (small() && !e.ctrlKey && z <= fit() * 1.05) return; e.preventDefault(); near(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0024), ...spot(e)); }, { passive: false });
    chain = (D.demo?.[2] || []).map((k) => ix.get(k)); if (chain.some((i) => i === undefined)) chain = [];
    spread_(null); seat(); const ro = new ResizeObserver(() => (box.isConnected ? size() : ro.disconnect())); ro.observe(cv); W = cv.clientWidth; H = cv.clientHeight; place(); say(); size(); if (SETS[first]) swap(first); else if (first && D.bk.includes(first)) swap(D.bk.indexOf(first)); else if (first && ix.has(+first)) pick(ix.get(+first)); document.fonts?.load('700 20px Amiri', 'ا').then(ask);
 const lens=attachLens(view,cv,i=>{lens.hide();pick(i)},redo,redraw)
 $('#profile')?.removeAttribute('disabled')
 cap.addEventListener('click',e=>{
  if(e.target.closest('#profile')&&sel>=0){
   view.book=books?.length===1?books[0]:books?.length===6?-2:books?.length===9?-3:-1
   view.pick=sel;lens.focus(sel)
  }
 })
 const skq=$('#skq'),skl=$('#skl')
 function matches(){
  const q=skq.value.trim()
  if(!q)return []
  const exact=auth.find(i=>[nm(id[i]),nar(id[i])[1]].some(s=>norm(s)===norm(q)))
  const choices=matchesFor(q,newView())
  return exact==null?choices:[exact,...choices.filter(i=>i!==exact)]
 }
 skq.oninput=()=>{skl.innerHTML=matches().slice(0,8).map(chip).join('')}
 skl.onclick=()=>{skl.innerHTML=''}
 $('#skf').onsubmit=e=>{e.preventDefault();const i=matches()[0];skl.innerHTML='';if(i!=null){skq.value=nm(id[i]);pick(i);seen()}else toast(t('No matching name','Mos ism topilmadi','لا توجد نتيجة'))}
 function expand(v){box.classList.toggle('expanded',v);$('#expand').ariaPressed=String(v);if(v&&box.requestFullscreen)box.requestFullscreen().catch(()=>{});if(!v&&document.fullscreenElement===box)document.exitFullscreen().catch(()=>{})}
 const full=()=>{if(!document.fullscreenElement){box.classList.remove('expanded');$('#expand').ariaPressed='false'}}
 document.addEventListener('fullscreenchange',full)
 $('#expand').onclick=()=>expand(!box.classList.contains('expanded'))
 $('#picture').onclick=()=>saveGraph(sel<0?STEPS[step][0]:nm(id[sel]),shot)
 const key=e=>{if(e.target.matches('input,select,textarea')||!$('#lens').hidden||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){if(box.classList.contains('expanded'))expand(false);else leave()}
 if(e.key==='+'||e.key==='=')$('#plus').click()
 if(e.key==='-')$('#minus').click()}
 document.addEventListener('keydown',key,true)
 const reTheme=()=>{tone();COL=graphColors(box);HALO.clear();paint();strongKey='';if(flow)flow.fresh=true;redo()}
 const observer=new MutationObserver(reTheme)
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 const resume=keep?savedMap:null
 if(resume){
  if(resume.filter)swap(resume.filter)
  if(resume.stage)turn(resume.stage)
  if(resume.picked>=0){if(resume.book!=null)pickImam(resume.picked,resume.book);else pick(resume.picked)}
  if(resume.solid)solid(true)
  hue=resume.hue;only=resume.only;paint();redraw();redo()
 }
 cleanup=()=>{
  savedMap={filter:books?.length===6?'six':books?.length===9?'nine':books?String(books[0]):'',stage:step,picked:sel,solid:d3,hue,only,book:view_?.book}
  clearInterval(timer);cancelAnimationFrame(raf);ro.disconnect();observer.disconnect();lens.dispose()
  document.removeEventListener('fullscreenchange',full);document.removeEventListener('keydown',key,true)
 }
}
function saveGraph(title,draw){
 const dialog=document.createElement('dialog')
 dialog.className='mapExport'
 dialog.innerHTML=`<form method="dialog"><strong>${pictureText()}</strong><button aria-label="${t('Close','Yopish','إغلاق')}">×</button></form><div class="tabs"><button data-r="0">${t('Square','Kvadrat','مربعة')}</button><button data-r="1">${t('Landscape','Eniga','عريضة')}</button></div><canvas></canvas><button class="show">${pictureText()}</button>`
 document.body.append(dialog)
 const out=dialog.querySelector('canvas')
 function paint(wide){
  const w=wide?1600:1080,h=wide?900:1080,f=1.5
  out.width=w*f;out.height=h*f
  const c=out.getContext('2d');c.scale(f,f);c.fillStyle='#15162f';c.fillRect(0,0,w,h)
  c.textAlign='center';c.fillStyle='#ffdb9b';c.font='700 32px Manrope,Readex';c.fillText(title,w/2,52,w-70)
  const k=wide?1.6:1.7
  c.drawImage(draw(Math.round(w/k),Math.round((h-144)/k),k*f),0,80,w,h-144)
  c.fillStyle='#a3ebd2';c.font='600 22px Manrope,Readex';c.fillText('Ilm madari  ·  Madarat  ·  nbeast19.github.io/ilm-madari',w/2,h-24,w-50)
  dialog.querySelectorAll('[data-r]').forEach(b=>b.ariaPressed=String(+b.dataset.r===wide))
 }
 dialog.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>paint(+b.dataset.r))
 dialog.querySelector('.show').onclick=()=>{const a=document.createElement('a');a.href=out.toDataURL();a.download='Ilm-madari-'+lang+'.png';a.click()}
 dialog.onclose=()=>dialog.remove();dialog.showModal();paint(0)
}

