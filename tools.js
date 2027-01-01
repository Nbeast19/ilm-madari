// Graph, Globe and Timeline adapted from Madarat by Muhammad Abu Abdullah. See MANBALAR.md.
const ar=x=>fmt(x)
'use strict';
/* رسم خريطة السند: طرق (من الأعلى إلى الأسفل) تتحول إلى طبقات، وكل راوٍ يظهر مرة واحدة. */
const Graph = (() => {
  /* routes: مصفوفات مفاتيح. level(k): طبقة ثابتة اختيارية. */
  function build(routes, level) {
    const nodes = new Set(), edges = new Map(), dn = new Map(), up = new Map();
    const add = (m, a, b) => { if (!m.has(a)) m.set(a, new Set()); m.get(a).add(b); };
    const reach = (a, b) => { const q = [a], s = new Set(q); while (q.length) { const x = q.pop(); if (x === b) return true; for (const y of dn.get(x) || []) if (!s.has(y)) { s.add(y); q.push(y); } } return false; };
    routes.forEach((r, i) => r.forEach((k, j) => {
      nodes.add(k); if (!j) return;
      const a = r[j - 1], id = a + '>' + k;
      if (!edges.has(id)) { edges.set(id, { a, b: k, r: new Set() }); if (a !== k && !reach(k, a)) { add(dn, a, k); add(up, k, a); } }
      edges.get(id).r.add(i);
    }));
    const L = new Map(), depth = (k) => { if (L.has(k)) return L.get(k); L.set(k, 0); let d = 0; for (const p of up.get(k) || []) d = Math.max(d, depth(p) + 1); L.set(k, d); return d; };
    for (const k of nodes) level ? L.set(k, level(k)) : depth(k);
    // اسحب كل راوٍ إلى أسفل حتى يقترب من تلميذه، كي لا تطول الخطوط.
    if (!level) for (const k of [...nodes].sort((a, b) => L.get(b) - L.get(a))) { const c = [...(dn.get(k) || [])].map((x) => L.get(x)); if (c.length && (up.get(k) || new Set()).size) L.set(k, Math.min(...c) - 1); }
    return { nodes: [...nodes], edges: [...edges.values()], L };
  }
  function layout(g, W, H, gx, gy) {
    const vals = [...new Set(g.nodes.map((k) => g.L.get(k)))].sort((a, b) => a - b), rows = vals.map((v) => g.nodes.filter((k) => g.L.get(k) === v));
    const X = new Map(), nb = new Map(g.nodes.map((k) => [k, []])), ri = new Map();
    rows.forEach((r, i) => r.forEach((k, j) => { ri.set(k, i); X.set(k, (j - (r.length - 1) / 2) * (W + gx)); }));
    for (const e of g.edges) if (ri.get(e.a) !== ri.get(e.b)) { nb.get(e.a).push(e.b); nb.get(e.b).push(e.a); }
    const step = W + gx;
    for (let t = 0; t < 26; t++) {
      const order = t % 2 ? rows.slice().reverse() : rows;
      for (const r of order) {
        const want = new Map(r.map((k) => { const n = nb.get(k).filter((x) => (t % 2 ? ri.get(x) > ri.get(k) : ri.get(x) < ri.get(k)) || t > 20); return [k, n.length ? n.reduce((s, x) => s + X.get(x), 0) / n.length : X.get(k)]; }));
        r.sort((a, b) => want.get(a) - want.get(b));
        // تباعد أدنى مع أقل إزاحة ممكنة عن الموضع المطلوب.
        const bl = [];
        r.forEach((k, i) => { let b = { s: want.get(k) - i * step, n: 1 }; while (bl.length && bl[bl.length - 1].s / bl[bl.length - 1].n >= b.s / b.n) { const p = bl.pop(); b = { s: b.s + p.s, n: b.n + p.n }; } bl.push(b); });
        let i = 0; for (const b of bl) for (let j = 0; j < b.n; j++, i++) X.set(r[i], b.s / b.n + i * step);
      }
    }
    const mn = Math.min(...X.values()), mx = Math.max(...X.values());
    const pos = new Map(g.nodes.map((k) => [k, { x: X.get(k) - mn + 14, y: ri.get(k) * (H + gy) + 14 }]));
    return { pos, w: mx - mn + W + 28, h: rows.length * (H + gy) - gy + 28 };
  }
  /* الاتجاه: 'v' من الأعلى إلى الأسفل، و'h' من اليمين إلى اليسار. */
  function place(g, o, dir) {
    if (dir === 'v') { const l = layout(g, o.W, o.H, o.gx, o.gy); return { ...l, dir }; }
    const l = layout(g, o.H, o.W, o.gx, o.gy * 1.3), pos = new Map(); for (const [k, p] of l.pos) pos.set(k, { x: l.h - p.y - o.W, y: p.x }); return { pos, w: l.h, h: l.w, dir };
  }
  /* املأ المساحة الفارغة بمباعدة الصفوف أو الأعمدة، دون تكبير الخانات. */
  function spread(l, o, vw, vh) {
    const s = Math.min(vw / l.w, vh / l.h, 1), f = (have, size, node) => (size - node - 28 < 1 ? 1 : Math.max(1, Math.min(1.9, (have / s - node - 28) / (size - node - 28)))), fx = f(vw, l.w, o.W), fy = f(vh, l.h, o.H);
    const pos = new Map(); for (const [k, p] of l.pos) pos.set(k, { x: 14 + (p.x - 14) * fx, y: 14 + (p.y - 14) * fy });
    return { pos, dir: l.dir, w: (l.w - o.W - 28) * fx + o.W + 28, h: (l.h - o.H - 28) * fy + o.H + 28 };
  }
  const ZMAX = 2.2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /* node(k) ترجع {cls, html, label}.
     fill: الرسم يملأ ارتفاع مكانه وتُختار له الجهة الأنسب، وإلا فارتفاعه بقدر محتواه.
     free(): هل تتحكم العجلة والإصبع الواحد في الرسم؟ inset(): ما تغطيه اللوحات فوق الرسم. */
  function mount(box, routes, { node, dash, onpick, onclear, level, weight, W = 148, H = 70, gx = 14, gy = 40, fill = false, free = () => false, inset = () => ({}), tools = '' }) {
    const o = { W, H, gx, gy }, g = build(routes, level), base = fill ? [place(g, o, 'v'), place(g, o, 'h')] : [place(g, o, 'v')];
    const fr = document.createElement('div'); fr.className = 'frame' + (fill ? ' fill' : '');
    fr.innerHTML = `<div class="g"><svg width="1" height="1" aria-hidden="true">${g.edges.map((e) => `<path${dash?.(e) ? ' stroke-dasharray="7 6"' : ''} style="--w:${(weight ? weight(e) : 1.6).toFixed(2)}"/>`).join('')}</svg>${g.nodes.map((k, i) => { const n = node(k); return `<button class="nd ${n.cls}" data-i="${i}" style="width:${W}px;height:${H}px" aria-label="${n.label}">${n.html}</button>`; }).join('')}</div><div class="zoom"><button data-z="+" aria-label="+">+</button><button data-z="-" aria-label="−">−</button><button data-z="0">${allOption()}</button>${tools}</div>`;
    box.replaceChildren(fr);
    const el = fr.firstChild, btns = [...el.querySelectorAll('.nd')], ps = [...el.querySelectorAll('path')];
    let l, z = 1, x = 0, y = 0, moved = false, zmin = .2;
    const size = () => { const i = { l: 10, r: 10, t: 10, b: 10, ...inset() }; return { i, w: Math.max(120, fr.clientWidth - i.l - i.r), h: Math.max(120, fr.clientHeight - i.t - i.b) }; };
    const curve = (e) => {
      const a = l.pos.get(e.a), b = l.pos.get(e.b), n = (v) => v.toFixed(1);
      if (l.dir === 'v') {
        const x1 = a.x + W / 2, x2 = b.x + W / 2; if (Math.abs(a.y - b.y) < 2) { const yb = a.y + H, d = yb + gy * .7; return `M${n(x1)} ${n(yb)}C${n(x1)} ${n(d)} ${n(x2)} ${n(d)} ${n(x2)} ${n(yb)}`; }
        const dn = b.y > a.y, y1 = dn ? a.y + H : a.y, y2 = dn ? b.y : b.y + H, m = (y1 + y2) / 2; return `M${n(x1)} ${n(y1)}C${n(x1)} ${n(m)} ${n(x2)} ${n(m)} ${n(x2)} ${n(y2)}`;
      }
      const y1 = a.y + H / 2, y2 = b.y + H / 2; if (Math.abs(a.x - b.x) < 2) { const d = a.x - gy * .9; return `M${n(a.x)} ${n(y1)}C${n(d)} ${n(y1)} ${n(d)} ${n(y2)} ${n(a.x)} ${n(y2)}`; }
      const lf = b.x < a.x, x1 = lf ? a.x : a.x + W, x2 = lf ? b.x + W : b.x, m = (x1 + x2) / 2; return `M${n(x1)} ${n(y1)}C${n(m)} ${n(y1)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}`;
    };
    const paint = () => {
      // لا يخرج الرسم كله من الشاشة مهما سُحب.
      const m = 90; x = clamp(x, m - l.w * z, fr.clientWidth - m); y = clamp(y, m - l.h * z, fr.clientHeight - m);
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(4)})`; el.classList.toggle('far', z < .62);
    };
    const arrange = () => {
      const s = size();
      if (fill) { const small = fr.clientWidth < 700, k = (b) => Math.min(s.w / b.w, s.h / b.h); l = spread(small ? base[0] : base.reduce((a, b) => (k(b) > k(a) * 1.06 ? b : a)), o, s.w, s.h); } else l = base[0];
      g.nodes.forEach((k, i) => { const p = l.pos.get(k); btns[i].style.left = p.x + 'px'; btns[i].style.top = p.y + 'px'; }); ps.forEach((p, i) => p.setAttribute('d', curve(g.edges[i])));
    };
    const all = () => { const s = size(); return Math.min(1.15, s.w / l.w, fill ? s.h / l.h : 1); };
    const center = (v) => { const s = size(); z = v; x = s.i.l + (s.w - l.w * z) / 2; y = s.i.t + (s.h - l.h * z) / 2; paint(); };
    /* البداية: الكل إن كان مقروءًا، وإلا فتكبير يُقرأ من أول الشبكة. */
    const start = (whole) => {
      moved = false; arrange(); const f = all(); zmin = Math.min(f * .8, .5);
      const v = whole ? f : Math.max(f, fr.clientWidth < 700 ? .62 : .45); if (!fill) fr.style.height = Math.ceil(l.h * v + 20) + 'px';
      center(v); if (v > f * 1.02) { const p = l.pos.get(g.nodes[0]), s = size(); if (l.w * z > s.w) x = l.dir === 'h' ? fr.clientWidth - s.i.r - l.w * z : s.i.l + s.w / 2 - (p.x + W / 2) * z; if (l.h * z > s.h) y = l.dir === 'v' ? s.i.t : s.i.t + s.h / 2 - (p.y + H / 2) * z; paint(); }
    };
    const zoom = (k, cx = fr.clientWidth / 2, cy = fr.clientHeight / 2) => { const n = clamp(z * k, zmin, ZMAX); x = cx - (cx - x) * n / z; y = cy - (cy - y) * n / z; z = n; moved = true; window.graphHover?.(null); paint(); };
    fr.querySelector('.zoom').onclick = (e) => { const d = e.target.closest('button')?.dataset.z; if (d) d === '0' ? start(true) : zoom(d === '+' ? 1.3 : 1 / 1.3); };
    const at = (e) => { const r = fr.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    fr.addEventListener('wheel', (e) => { if (!free() && !e.ctrlKey) return; e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0021), ...at(e)); }, { passive: false });
    const F = new Map(); let drag = false, stop = false, gap = 0;
    const two = () => { const [a, b] = [...F.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
    fr.onpointerdown = (e) => { if (e.target.closest('.zoom') || e.button > 0) return; if (!F.size) { drag = false; stop = false; } F.set(e.pointerId, [...at(e), ...at(e)]); if (F.size === 2) { gap = two(); drag = true; } };
    fr.onpointermove = (e) => {
      const q = F.get(e.pointerId); if (!q) return; const [a, b] = at(e);
      if (!drag && Math.hypot(a - q[2], b - q[3]) < 7) return;
      if (!drag) { drag = true; window.graphHover?.(null); } stop = true; if (!fr.hasPointerCapture(e.pointerId)) fr.setPointerCapture(e.pointerId); fr.classList.add('grab');
      const dx = a - q[0], dy = b - q[1]; q[0] = a; q[1] = b;
      if (F.size > 1) { const n = two(); x += n.m[0] - gap.m[0]; y += n.m[1] - gap.m[1]; zoom(n.d / gap.d, ...n.m); gap = n; } else { x += dx; y += dy; moved = true; paint(); }
    };
    fr.onpointerup = fr.onpointercancel = (e) => { F.delete(e.pointerId); if (!F.size) { drag = false; fr.classList.remove('grab'); } };
    fr.addEventListener('click', (e) => { if (stop) { stop = false; e.stopPropagation(); e.preventDefault(); return; } if (!e.target.closest('button')) { keep = null; light(null); onclear?.(); } }, true);
    fr.addEventListener('dragstart', (e) => e.preventDefault());
    const show = (k) => { const p = l.pos.get(k), s = size(); if (!p) return; const a = x + p.x * z, b = y + p.y * z; if (a < s.i.l) x += s.i.l + 20 - a; if (a + W * z > s.i.l + s.w) x -= a + W * z - s.i.l - s.w + 20; if (b < s.i.t) y += s.i.t + 20 - b; if (b + H * z > s.i.t + s.h) y -= b + H * z - s.i.t - s.h + 20; paint(); };
    const light = (keys, test, down) => { el.classList.toggle('dim', !!keys); btns.forEach((b, i) => b.classList.toggle('on', !!keys && keys.has(g.nodes[i]))); ps.forEach((p, i) => { const on = !!keys && test(g.edges[i]); p.classList.toggle('on', on); p.classList.toggle('dn', on && !!down?.(g.edges[i])); }); };
    /* الخطوط فوق الراوي (شيوخه) ذهبية، وتحته (تلاميذه) خضراء. */
    const through = (k) => { const rs = new Set(), ks = new Set(); routes.forEach((r, i) => { if (r.includes(k)) { rs.add(i); r.forEach((q) => ks.add(q)); } }); light(ks, (e) => [...e.r].some((i) => rs.has(i)), (e) => e.a === k || (e.b !== k && [...e.r].some((i) => rs.has(i) && routes[i].indexOf(e.a) >= routes[i].indexOf(k)))); return rs.size; };
    let keep = null; const hover = (k, b) => window.graphHover?.(k, b);
    btns.forEach((b, i) => {
      const k = g.nodes[i]; b.onclick = () => onpick(k, b); b.onfocus = () => { if (b.matches(':focus-visible')) show(k); };
      b.onpointerenter = (e) => { if (e.pointerType === 'mouse' && !F.size) { through(k); hover(k, b); } }; b.onpointerleave = () => { if (F.size) return; keep === null ? light(null) : through(keep); hover(null); };
    });
    start(); let was = fr.clientWidth + 'x' + fr.clientHeight;
    const ro = new ResizeObserver(() => { if (!fr.isConnected) return ro.disconnect(); const n = fr.clientWidth + (fill ? 'x' + fr.clientHeight : ''); if (was.startsWith(n) && (!fill || was === n)) return; was = n + (fill ? '' : 'x'); start(); }); ro.observe(fr);
    return { through: (k) => { keep = k; return k !== null ? through(k) : light(null); }, g, light, show, fit: () => { if (!moved) start(); }, reset: () => start() };
  }
  /* ترتيب ثابت لصورة عرضها vw وارتفاعها vh، بالجهة التي تجعل الخانات أكبر. */
  function plan(routes, o, vw, vh) {
    const g = build(routes), l = ['v', 'h'].map((d) => spread(place(g, o, d), o, vw, vh)).sort((a, b) => Math.min(vw / b.w, vh / b.h) - Math.min(vw / a.w, vh / a.h))[0];
    return { ...l, edges: g.edges };
  }
  return { build, mount, plan };
})();


'use strict';
/* خريطة الرواة: كرة أرضية عليها حرارة البلاد، وتحتها وفيات الرواة في كل عشر سنوات. المكان والزمن يُختار كل منهما وحده أو معًا.
   data/world.json: p = [طول، عرض، 1 ذكر عام لإقليم، البلد اليوم، ملاحظة] بترتيب geo.json، r = [إقليم، [أرقام بلاده]]، l = حلقات اليابسة، v = الأنهار.
   نقاط l وv فروق متتابعة، كل وحدة جزء من خمسين من الدرجة. */
const Globe = (() => {
  const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HOME = [47, 30.5];
  /* تدرج واحد دافئ من الداكن إلى الفاتح: كلما زاد الضوء زاد العدد. */
  const RAMP = [[0, 58, 24, 40], [.25, 122, 42, 30], [.5, 205, 92, 28], [.75, 248, 176, 70], [1, 255, 244, 205]];
  const lut = new Uint8Array(1024); for (let i = 0; i < 256; i++) { const t = i / 255, k = Math.min(3, RAMP.findIndex((r, j) => j < 4 && t <= RAMP[j + 1][0])), a = RAMP[k], b = RAMP[k + 1], f = (t - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) lut[i * 4 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; lut[i * 4 + 3] = 235 * Math.min(1, t * 3.2); }
  const css = `linear-gradient(to left,${RAMP.map((r) => `rgb(${r.slice(1)}) ${r[0] * 100}%`).join(',')})`;
  const vec = (lon, lat) => { const a = lon * RAD, b = lat * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
  const unpack = (q) => { const o = new Float32Array(q.length / 2 * 3); let x = 0, y = 0; for (let i = 0, j = 0; i < q.length; i += 2) { x += q[i]; y += q[i + 1]; o.set(vec(x / 50, y / 50), j); j += 3; } return o; };

  /* spots: [{key, lon, lat, wide, name}]. values تعطي لكل موضع عدده، والرسم ينتقل إليها بهدوء. */
  function mount(box, W_, spots, { inset, onpick, onhover, labels }) {
    const land = W_.l.map(unpack), river = W_.v.map(unpack), grid = [];
    for (let a = -180; a < 180; a += 15) { const l = []; for (let b = -75; b <= 75; b += 5) l.push(...vec(a, b)); grid.push(new Float32Array(l)); }
    for (let b = -75; b <= 75; b += 15) { const l = []; for (let a = -180; a <= 180; a += 5) l.push(...vec(a, b)); grid.push(new Float32Array(l)); }
    const S = spots.map((s) => ({ ...s, v: vec(s.lon, s.lat), n: 0, to: 0, x: 0, y: 0, z: -1 })), star = Array.from({ length: 170 }, (_, i) => [(i * .61803) % 1, (i * .7548 + .13) % 1, .35 + (i * .37) % .9]);
    const fr = document.createElement('div'); fr.className = 'frame fill gal tlf wmap'; fr.innerHTML = spaceBar(spatialTitle(false));
    box.replaceChildren(fr); const cv = fr.firstChild, g = cv.getContext('2d'), H_ = document.createElement('canvas'), h = H_.getContext('2d', { willReadFrequently: true });
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, base = 1, k = 1, lon = HOME[0], lat = HOME[1], sel = null, hov = null, raf = 0, fly = null, spin = null, max = 1, m = [0, 1, 0, 1], shown = [], size_ = null;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, KMAX = 16, KMIN = .42, ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const aim = () => { m = [Math.sin(lon * RAD), Math.cos(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD)]; };
    const R = () => base * k, pr = (a, i, o) => { const x = a[i] * m[1] - a[i + 2] * m[0], q = a[i] * m[0] + a[i + 2] * m[1]; o[0] = x; o[1] = a[i + 1] * m[3] - q * m[2]; o[2] = a[i + 1] * m[2] + q * m[3]; return o; };
    const unproj = (x, y) => { const a = (x - cx) / R(), b = (cy - y) / R(), q = a * a + b * b; if (q >= .98) return null; const c = Math.sqrt(1 - q), Y = b * m[3] + c * m[2], Z = c * m[3] - b * m[2]; return [lon + Math.atan2(a, Z) / RAD, Math.asin(clamp(Y, -1, 1)) / RAD]; };
    const resize = () => { [W, H, dpr] = size_ || [fr.clientWidth, fr.clientHeight, Math.min(devicePixelRatio || 1, 2)]; cv.width = W * dpr; cv.height = H * dpr; H_.width = Math.ceil(W / 3); H_.height = Math.ceil(H / 3); fit(); };
    const fit = () => { const i = size_ ? { l: 10, r: 10, t: 4, b: 4 } : inset(), w = Math.max(160, W - i.l - i.r), t = Math.max(140, H - i.t - i.b); cx = i.l + w / 2; cy = i.t + t / 2; base = Math.min(w * .92, t * 1.18, 900); ask(); };
    /* حلقة على سطح الكرة: ما خلف الحافة يُسحب إلى الحافة نفسها، ويسير القوس عليها. */
    const o = [0, 0, 0], trace = (a) => {
      const r = R(); let any = false, first = true, back = null; for (let i = 0; i < a.length; i += 3) { pr(a, i, o); if (o[2] > 0) { any = true; break; } } if (!any) return;
      const n = a.length; for (let i = 0; i <= n; i += 3) {
        pr(a, i % n, o); let x = o[0], y = o[1]; if (o[2] <= 0) { const t = Math.atan2(-y, x); if (back !== null) { let d = t - back; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; g.arc(cx, cy, r, back, back + d, d < 0); } else first ? g.moveTo(cx + r * Math.cos(t), cy + r * Math.sin(t)) : g.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); back = t; } else { back = null; first ? g.moveTo(cx + r * x, cy - r * y) : g.lineTo(cx + r * x, cy - r * y); } first = false;
      } g.closePath();
    };
    const open = (a) => { const r = R(); let up = true; for (let i = 0; i < a.length; i += 3) { pr(a, i, o); if (o[2] <= .01) { up = true; continue; } up ? g.moveTo(cx + r * o[0], cy - r * o[1]) : g.lineTo(cx + r * o[0], cy - r * o[1]); up = false; } };
    const heat = () => {
      const w = H_.width, t = H_.height, r = R() / 3; h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, w, t); h.globalCompositeOperation = 'lighter';
      for (const s of S) { if (s.z < .05 || s.n < .5) continue; const p = Math.sqrt(s.n / max), q = s.wide ? Math.max(12, r * .075) : clamp(r * (.022 + .036 * p), 3.5 + 6.5 * p, 90), x = s.x / 3, y = s.y / 3; if (x < -q || x > w + q || y < -q || y > t + q) continue; const A = clamp(s.wide ? .1 + .28 * p : .2 + .72 * p, 0, 1), an = Math.atan2(s.y - cy, s.x - cx); h.setTransform(1, 0, 0, 1, x, y); h.rotate(an); h.scale(Math.max(.25, s.z), 1); const gr = h.createRadialGradient(0, 0, 0, 0, 0, q); gr.addColorStop(0, `rgba(255,255,255,${A})`); gr.addColorStop(.35, `rgba(255,255,255,${A * .55})`); gr.addColorStop(.7, `rgba(255,255,255,${A * .14})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); h.fillStyle = gr; h.fillRect(-q, -q, q * 2, q * 2); }
      const im = h.getImageData(0, 0, w, t), d = im.data; for (let i = 3; i < d.length; i += 4) { const a = d[i]; if (a) { const j = a * 4; d[i - 3] = lut[j]; d[i - 2] = lut[j + 1]; d[i - 1] = lut[j + 2]; d[i] = lut[j + 3]; } } h.globalCompositeOperation = 'source-over'; h.setTransform(1, 0, 0, 1, 0, 0); h.putImageData(im, 0, 0);
      g.save(); g.beginPath(); g.arc(cx, cy, R(), 0, 7); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'screen'; g.drawImage(H_, 0, 0, w * 3, t * 3); g.restore();
    };
    const draw = () => {
      aim(); const r = R(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.fillStyle = '#cfdfe9'; for (const [a, b, c] of star) { g.globalAlpha = c * .5; g.fillRect(a * W, b * H, c * 1.6, c * 1.6); } g.globalAlpha = 1;
      if (r < Math.hypot(W, H)) { const a = g.createRadialGradient(cx, cy, r * .97, cx, cy, r * 1.14); a.addColorStop(0, '#7fa2ff70'); a.addColorStop(.35, '#5f86f02e'); a.addColorStop(1, '#5f86f000'); g.fillStyle = a; g.beginPath(); g.arc(cx, cy, r * 1.14, 0, 7); g.fill(); }
      const sea = g.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); sea.addColorStop(0, '#294455'); sea.addColorStop(.7, '#1f3543'); sea.addColorStop(1, '#162732'); g.fillStyle = sea; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#a7cfe714'; g.beginPath(); for (const l of grid) open(l); g.stroke();
      g.beginPath(); for (const l of land) trace(l); g.fillStyle = '#3e5664'; g.fill('evenodd'); g.lineJoin = 'round'; g.lineWidth = clamp(.6 + k * .12, .7, 1.6); g.strokeStyle = '#9cb8ca66'; g.stroke();
      g.beginPath(); for (const l of river) open(l); g.lineWidth = clamp(k * .55, .7, 2.6); g.strokeStyle = '#6fa3ee88'; g.stroke();
      for (const s of S) { pr(s.v, 0, o); s.x = cx + r * o[0]; s.y = cy - r * o[1]; s.z = o[2]; }
      heat(); marks();
    };
    const marks = () => {
      g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; shown = []; const used = [], hit = (a, b, w, t) => used.some((q) => a < q[0] + q[2] && a + w > q[0] && b < q[1] + q[3] && b + t > q[1]);
      for (const s of S) if (s.z > .04 && s.n >= .5 && !s.wide) { const p = 1.6 + 3.4 * Math.sqrt(s.n / max); s.r = p; g.beginPath(); g.arc(s.x, s.y, p, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#152026'; g.stroke(); }
      const z = k > 1.75 ? 2 : k > 1.25 ? 1 : 0, small = W < 700, L = labels(z).map((l) => { const a = l.keys.map((i) => S[i]).filter((s) => s.z > .1); if (!a.length) return null; const t = a.reduce((n, s) => n + s.n + .01, 0); return { ...l, x: a.reduce((n, s) => n + s.x * (s.n + .01), 0) / t, y: a.reduce((n, s) => n + s.y * (s.n + .01), 0) / t, me: l.key === sel, on: l.key === hov }; }).filter((l) => l && (l.n || l.me)).sort((a, b) => b.me - a.me || b.on - a.on || b.n - a.n);
      const me = L.find((l) => l.me); if (me) { g.strokeStyle = '#ffcf86'; g.lineWidth = 2.5; for (const i of me.keys) { const s = S[i]; if (s.z < .04 || s.wide || (!s.n && me.keys.length > 1)) continue; g.beginPath(); g.arc(s.x, s.y, 9, 0, 7); g.stroke(); } }
      for (const l of L) {
        const f = clamp((small ? 12 : 13) + Math.sqrt(l.n / max) * (small ? 4 : 6), 12, 20); g.font = `600 ${f}px Manrope,Readex,sans-serif`; const t = `${l.name} ${ar(l.n)}`, w = g.measureText(t).width + 14, b = f * 1.65; if (l.x < -20 || l.x > W + 20 || l.y < -10 || l.y > H + 10) continue;
        const spot = (l.me || l.on ? [0, 1, 2, 3, 0] : [0, 1, 2, 3]).map((q) => (q === 0 ? [l.x - w / 2, l.y - b - 7] : q === 1 ? [l.x - w / 2, l.y + 7] : q === 2 ? [l.x + 10, l.y - b / 2] : [l.x - w - 10, l.y - b / 2])).find(([a, c]) => a >= 0 && a + w <= W && !hit(a, c, w, b)); if (!spot) continue; const [a, c] = spot; used.push([a, c, w, b]);
        if (l.me) { g.fillStyle = '#ffcf86'; g.beginPath(); g.roundRect(a, c, w, b, b / 2); g.fill(); g.fillStyle = '#2a1d04'; } else { g.lineWidth = 4; g.strokeStyle = '#152026d9'; g.strokeText(t, a + w / 2, c + b / 2 + 1); g.fillStyle = l.on ? '#ffe9b0' : '#fff'; } g.fillText(t, a + w / 2, c + b / 2 + 1); shown.push([a, c, w, b, l.key]);
      }
    };
    const frame = (now) => {
      raf = 0; if (!fr.isConnected) return; let more = false;
      for (const s of S) { const d = s.to - s.n; if (Math.abs(d) > .4) { s.n += calm ? d : d * .16; more = true; } else s.n = s.to; }
      if (fly) { const t = Math.min(1, (now - fly.at) / fly.ms), e = 1 - (1 - t) ** 3; lon = fly.a[0] + fly.d[0] * e; lat = fly.a[1] + fly.d[1] * e; k = fly.a[2] * (fly.d[2] ** e); if (t < 1) more = true; else fly = null; }
      if (spin) { turn(spin[0], spin[1]); spin = [spin[0] * .93, spin[1] * .93]; if (Math.hypot(...spin) > .15) more = true; else spin = null; }
      draw(); if (more) ask();
    };
    const turn = (dx, dy) => { const u = 1 / (R() * RAD); lon -= dx * u / Math.max(.35, Math.cos(lat * RAD)); lat = clamp(lat + dy * u, -88, 88); if (lon > 180) lon -= 360; if (lon < -180) lon += 360; };
    const zoom = (f, x = cx, y = cy) => { spin = fly = null; aim(); const a = unproj(x, y); k = clamp(k * f, KMIN, KMAX); if (a) for (let i = 0; i < 3; i++) { aim(); const b = unproj(x, y); if (!b) break; lon += a[0] - b[0]; lat = clamp(lat + a[1] - b[1], -88, 88); } ask(); };
    const go = (a, b, q, ms = 850) => { spin = null; if (calm) { [lon, lat, k] = [a, b, q]; return ask(); } let d = a - lon; if (d > 180) d -= 360; if (d < -180) d += 360; fly = { at: performance.now(), ms, a: [lon, lat, k], d: [d, b - lat, q / k] }; ask(); };
    const find = (x, y) => { const t = shown.find((q) => x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]); if (t) return t[4]; let b = null, d = touch ? 26 : 16; for (const s of S) { if (s.z < .04 || s.n < .5 || s.wide) continue; const e = Math.hypot(s.x - x, s.y - y); if (e < d) { d = e; b = s.key; } } return b; };
    const pt = new Map(); let far = 0, last = 0, pd = 0, vel = [0, 0], tap = 0;
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.offsetX, e.offsetY]); fly = spin = null; vel = [0, 0]; last = performance.now(); if (pt.size === 1) far = 0; else { far = 99; const [a, b] = [...pt.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } fr.classList.add('grab'); };
    cv.onpointermove = (e) => {
      const p = pt.get(e.pointerId), x = e.offsetX, y = e.offsetY; if (!p) { const q = find(x, y); if (q !== hov) { hov = q; cv.style.cursor = q ? 'pointer' : ''; ask(); } onhover(q, e); return; }
      const dx = x - p[0], dy = y - p[1];
      if (pt.size === 1) { far += Math.hypot(dx, dy); pt.set(e.pointerId, [x, y]); if (far > 5) { turn(dx, dy); vel = [vel[0] * .6 + dx * .4, vel[1] * .6 + dy * .4]; last = performance.now(); ask(); } }
      else { pt.set(e.pointerId, [x, y]); const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); turn(dx / 2, dy / 2); if (pd > 10) zoom(d / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pd = d; ask(); }
      onhover(null);
    };
    const up = (e) => { if (!pt.delete(e.pointerId)) return; if (pt.size) return; fr.classList.remove('grab'); const now = performance.now(); if (e.type === 'pointerup' && far <= 5) { const q = find(e.offsetX, e.offsetY); if (!q && now - tap < 320) { zoom(1.8, e.offsetX, e.offsetY); tap = 0; return; } tap = now; if (q) onpick(q); } else if (!calm && now - last < 60 && far < 1e4 && Math.hypot(...vel) > 2) { spin = vel; ask(); } };
    cv.onpointerup = cv.onpointercancel = up; cv.onpointerleave = () => { if (!pt.size) { hov = null; onhover(null); ask(); } };
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * .0024), e.offsetX, e.offsetY); }, { passive: false });
    cv.onkeydown = (e) => { const q = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (q) { turn(...q); ask(); } else if (e.key === '+' || e.key === '=') zoom(1.3); else if (e.key === '-') zoom(1 / 1.3); else return; e.preventDefault(); };
    fr.lastChild.onclick = (e) => { const z = e.target.dataset.z; if (z === '+') zoom(1.5); else if (z === '-') zoom(1 / 1.5); else if (z) go(...HOME, 1); };
    new ResizeObserver(() => { if (fr.isConnected) resize(); }).observe(fr); resize(); if (!calm) { lon = HOME[0] - 50; lat = 12; k = .5; go(...HOME, 1, 1500); } document.fonts?.ready.then(ask);
    const shot = (w, h, q) => { const was = hov; hov = null; for (const s of S) s.n = s.to; size_ = [w, h, q]; resize(); draw(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); size_ = null; hov = was; resize(); draw(); return c; };
    return { shot, fit, zoom, values: (l, top) => { max = Math.max(1, top); S.forEach((s, i) => { s.to = l[i]; }); ask(); }, select: (q) => { sel = q; ask(); }, see: (l) => { const a = l.map((i) => S[i]), n = a.length, x = a.reduce((t, s) => t + s.lon, 0) / n, y = a.reduce((t, s) => t + s.lat, 0) / n; go(x, y, n > 1 ? 1.8 : Math.max(k, 2.2)); }, view: () => ({ lon, lat, k, labels: shown.map((q) => q[4]), spots: S.map((s) => [s.key, s.x, s.y, s.z]) }) };
  }
  return { mount, css };
})();
'use strict';
/* الرواة بالسنين: خط زمن لكل كتب المكتبة، أو الستة، أو التسعة، أو إمام واحد. كل راوٍ عند سنة وفاته، والخطوط من الشيخ إلى التلميذ.
   الستة وأئمتها من data/time.json وnet.json (إلى سنة 303هـ). والباقي من data/lib/time.json وlib/net.json (إلى البيهقي سنة 458هـ)، وتُصفّى للكتب المختارة قبل الرسم.
   الشاشة العريضة: الزمن من اليمين إلى اليسار. الشاشة الطولية: من الأعلى إلى الأسفل.
   data/time.json بترتيب net.json نفسه: n = [موضع الزمن، الموضع العرضي، النوع، من، إلى، وصف] لكل راوٍ.
   النوع: 0 سنة، 1 مدى أو سنة تقريبية، 2 تقدير من الطبقة، 3 تقدير بلا طبقة، و+4 سنة خارج المدى المعتاد لطبقته. الوصف: 1 بعد | 2 قبل | 4 نحو. */
const Timeline = (() => {
  const TAU = Math.PI * 2, U = 10, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PT = -85, T0 = -170;
  const when=(kind,a,b,f)=>((kind&3)>1?t('Estimated ','Taxminan ','تقديرًا '):f&4?'≈ ':f===1?t('After ','Keyin ','بعد '):f===2?t('Before ','Oldin ','قبل '):'')+fmt(f===2?b:a)+(b>a&&f!==2?'–'+fmt(b):'')+' '+yearUnit()
  function mount(box, D, T, { cls, indirect, name, size, books, onpick, onclear, hover, inset, onyear, onplay }) {
    const COL = graphColors(box), END = D.end || 303, T1 = END * U + 80, big = !!D.big;
    const n = D.n.length / 4, m = D.e.length / 4, id = new Int32Array(n), X = new Float32Array(n), Y = new Float32Array(n), R = new Float32Array(n), K = new Uint8Array(n), born = new Uint16Array(n), hide = new Uint8Array(n), vis = new Uint8Array(n), hot = new Uint8Array(n), ix = new Map(), C = [];
    const AK = D.ak || [5495, 6116, 2577, 10859, 9712], tn = T.n, yr = (t) => clamp(Math.ceil(t / U), 1, END);
    for (let i = 0; i < n; i++) { id[i] = D.n[i * 4]; ix.set(id[i], i); C.push(cls(id[i])); R[i] = D.r ? D.r(i) : 2 + Math.sqrt(size(id[i])) * .45; K[i] = tn[i * 6 + 2] & 3; born[i] = yr(tn[i * 6]); if (AK.includes(id[i])) hide[i] = 1; }
    const auY = T.au.map((a) => a[0]), order = [...Array(n).keys()].sort((a, b) => R[b] - R[a]);
    const inn = Array.from({ length: n }, () => []), out = Array.from({ length: n }, () => []), pOf = new Map(), zOf = new Map();
    /* الصلات مجمّعة بسنة ظهورها ثم بقوتها، فيرسم التشغيل الجديد فقط. */
    const CUT = [40, 12, 4, 0], STY = [[.5, 1.5], [.26, 1], [.13, .8], [.06, .7]], lev = (c) => CUT.findIndex((q) => c > q), pack = () => Array.from({ length: END + 1 }, () => [[], [], [], []]), byE = pack(), byP = pack(), byZ = pack();
    for (let k = 0; k < m; k++) { const a = D.e[k * 4], b = D.e[k * 4 + 1]; out[a].push(k); inn[b].push(k); byE[Math.max(born[a], born[b])][lev(D.e[k * 4 + 2])].push(k); }
    for (let k = 0; k < D.p.length; k += 3) { pOf.set(D.p[k], k); byP[born[D.p[k]]][lev(D.p[k + 1])].push(k); }
    for (let k = 0; k < D.z.length; k += 3) { const a = D.z[k]; if (!zOf.has(a)) zOf.set(a, []); zOf.get(a).push(k); byZ[Math.max(born[a], auY[D.z[k + 1]])][lev(D.z[k + 2])].push(k); }
    const fr = document.createElement('div'); fr.className = 'frame fill gal tlf'; fr.innerHTML = spaceBar(spatialTitle(true));
    box.replaceChildren(fr); const cv = fr.firstChild, g = cv.getContext('2d'), L = document.createElement('canvas'), lg = L.getContext('2d');
    let W = 0, H = 0, dpr = 1, z = 1, x = 0, y = 0, st = 1, sc = 1, fitZ = 1, hor = true, book = -1, test = null, sel = -1, hov = -1, line = null, path = null, year = END, now = END, busy = 0, raf = 0, moved = false, anim = 0, key = '', drawn = 0, lz = 1, lx = 0, ly = 0, ll = 4, mx = 0, my = 0, play = 0, speed = 8, size_ = null;
    const px = (t, c) => (hor ? -t * st : c * sc), py = (t, c) => (hor ? c * sc : t * st), P = [0, 0], A = T.au.map(() => [0, 0]);
    const area = () => { const i = { l: 10, r: 10, t: 10, b: 10, ...(size_ ? (hor ? { t: 40, b: 40, l: 40, r: 44 } : { t: 34, b: 16, l: 8, r: 62 }) : inset(hor)) }; return { i, w: Math.max(120, W - i.l - i.r), h: Math.max(120, H - i.t - i.b) }; };
    const resize = () => {
      [W, H, dpr] = size_ || [fr.clientWidth, fr.clientHeight, Math.min(devicePixelRatio || 1, 2)]; cv.width = W * dpr; cv.height = H * dpr;
      // هامش حول الشاشة في لوحة الصلات، حتى يكفي نقلها أثناء السحب بدل إعادة رسمها.
      [mx, my] = size_ ? [0, 0] : [Math.ceil(W * dpr * .3) / dpr, Math.ceil(H * dpr * .3) / dpr]; L.width = cv.width + 2 * mx * dpr; L.height = cv.height + 2 * my * dpr;
     
      hor = W > H * 1.05; const s = area(), lo = hor ? s.w : s.h, br = hor ? s.h : s.w, kl = lo / (T1 - T0), kb = br / (2 * T.h + 60); fitZ = Math.min(kl, kb); st = clamp(kl / fitZ, 1, 2.2); sc = clamp(kb / fitZ, 1, 2.2);
      for (let i = 0; i < n; i++) { X[i] = px(tn[i * 6], tn[i * 6 + 1]); Y[i] = py(tn[i * 6], tn[i * 6 + 1]); }
      P[0] = px(PT, 0); P[1] = py(PT, 0);
      // على الشاشة الضيقة نباعد أسماء الكتب أفقيًا فقط، وتبقى سنة كل إمام على المحور الرأسي.
      const columns = { b: -1, m: 1, d: 2, t: 0, n: -1, q: -2 };
      T.au.forEach((a, k) => {
        const t = (a[0] - .5) * U, left = !hor && W < 410 && !big ? columns[books[k].c] * s.w / (5 * fitZ) : px(t, a[3]);
        A[k] = [left, py(t, a[3])]; if (big) { const i = ix.get(AK[k]); [X[i], Y[i]] = A[k]; }
      });
      key = ''; if (path) lay();
    };
    const homeAt = () => { const s = area(), md = (T0 + T1) / 2; let c = 0; if (path && path.f > 1) { const u = fitZ * path.f; c = (path.span[0] + path.span[1]) / 2 * u; return hor ? [u, s.i.l + s.w - 30 + PT * st * u, s.i.t + s.h / 2 - c] : [u, s.i.l + s.w / 2 - c, s.i.t + 24 - PT * st * u]; } if (path && path.span) c = (path.span[0] + path.span[1]) / 2; return [fitZ, s.i.l + s.w / 2 - (hor ? px(md, 0) : c) * fitZ, s.i.t + s.h / 2 - (hor ? c : py(md, 0)) * fitZ]; };
    const home = () => { [z, x, y] = homeAt(); };
    const mask = () => { for (let i = 0; i < n; i++) vis[i] = big && hide[i] ? 1 : !hide[i] && (book < 0 || size(id[i], book) > 0) && (!test || test(id[i])) ? 1 : 0; key = ''; };
    const on = (bits) => book < 0 || bits >> book & 1, seen = (i) => vis[i] && born[i] <= now;
    const curve = (c, x1, y1, x2, y2) => { c.moveTo(x1, y1); if (hor) { const q = (x1 + x2) / 2; c.bezierCurveTo(q, y1, q, y2, x2, y2); } else { const q = (y1 + y2) / 2; c.bezierCurveTo(x1, q, x2, q, x2, y2); } };
    const mv = (c) => c.setTransform(dpr * z, 0, 0, dpr * z, dpr * x, dpr * y);
    /* طبقة الصلات على لوحة منفصلة، وتُعاد كاملة عند تغيّر العرض فقط. */
    const web = (moving) => {
      const r = z / lz, kx = x - lx * r, ky = y - ly * r, fits = moving ? r > .6 && r < 1.7 && kx - mx * r <= .5 && ky - my * r <= .5 && kx + (W + mx) * r >= W - .5 && ky + (H + my) * r >= H - .5 : z === lz && x === lx && y === ly && ll === 4;
      if (!key || !fits || drawn > now) { key = 'ok'; drawn = 0; [lz, lx, ly, ll] = [z, x, y, moving ? 2 : 4]; lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, L.width, L.height); }
      if (drawn >= now) return; lg.setTransform(dpr * lz, 0, 0, dpr * lz, dpr * (lx + mx), dpr * (ly + my)); lg.lineCap = 'round'; const near = lz / fitZ, bx = -(lx + mx) / lz, by = -(ly + my) / lz, ex = (W + mx - lx) / lz, ey = (H + my - ly) / lz;
      const off = (x1, y1, x2, y2) => near > 1.6 && (Math.max(x1, x2) < bx || Math.min(x1, x2) > ex || Math.max(y1, y2) < by || Math.min(y1, y2) > ey), lv = ll;
      for (let t = drawn + 1; t <= now; t++) for (let q = lv - 1; q >= 0; q--) {
        const [al, lw] = STY[q]; lg.lineWidth = lw / lz; const al2 = Math.min(.85, al * Math.min(2, Math.sqrt(near)) * clamp(lz / .38, .5, 1));
        if (byE[t][q].length) { lg.beginPath(); for (const e of byE[t][q]) { const a = D.e[e * 4], b = D.e[e * 4 + 1]; if (vis[a] && vis[b] && on(D.e[e * 4 + 3]) && !off(X[a], Y[a], X[b], Y[b])) curve(lg, X[a], Y[a], X[b], Y[b]); } lg.strokeStyle = `rgba(143,184,208,${al2})`; lg.stroke(); }
        if (byP[t][q].length) for (const dash of [false, true]) { lg.setLineDash(dash ? [7 / lz, 6 / lz] : []); lg.beginPath(); for (const e of byP[t][q]) { const a = D.p[e]; if (vis[a] && indirect(id[a]) === dash && on(D.p[e + 2])) curve(lg, ...P, X[a], Y[a]); } lg.strokeStyle = `rgba(246,205,115,${al2 * .75})`; lg.stroke(); lg.setLineDash([]); }
        if (byZ[t][q].length) { lg.beginPath(); for (const e of byZ[t][q]) { const a = D.z[e], b = D.z[e + 1]; if (vis[a] && (book < 0 || b === book)) curve(lg, X[a], Y[a], ...A[b]); } lg.strokeStyle = `rgba(252,246,232,${al2 * .8})`; lg.stroke(); }
      }
      drawn = now;
    };
    // بلا closePath وroundRect: كلاهما بطيء جدًا في مسار واحد يجمع آلاف العلامات.
    const shape = (c, i, r) => { const X0 = X[i], Y0 = Y[i]; if (K[i] === 0) { c.moveTo(X0 + r, Y0); c.arc(X0, Y0, r, 0, TAU); } else if (K[i] === 1) { const a = r * 1.35, b = r * .72, d = a - b, q = TAU / 4; if (hor) { c.moveTo(X0 + d, Y0 - b); c.arc(X0 + d, Y0, b, -q, q); c.arc(X0 - d, Y0, b, q, q * 3); } else { c.moveTo(X0 + b, Y0 + d); c.arc(X0, Y0 + d, b, 0, q * 2); c.arc(X0, Y0 - d, b, q * 2, TAU); } } else { c.moveTo(X0 + r, Y0); c.lineTo(X0, Y0 + r); c.lineTo(X0 - r, Y0); c.lineTo(X0, Y0 - r); c.lineTo(X0 + r, Y0); } };
    const whisk = (c, lo, hi, cx, cy, f, cap) => { const a = (lo - 1) * U, b = hi * U; if (hor) { c.moveTo(-a * st, cy); c.lineTo(-b * st, cy); if (!(f & 2)) { c.moveTo(-a * st, cy - cap); c.lineTo(-a * st, cy + cap); } if (!(f & 1)) { c.moveTo(-b * st, cy - cap); c.lineTo(-b * st, cy + cap); } } else { c.moveTo(cx, a * st); c.lineTo(cx, b * st); if (!(f & 2)) { c.moveTo(cx - cap, a * st); c.lineTo(cx + cap, a * st); } if (!(f & 1)) { c.moveTo(cx - cap, b * st); c.lineTo(cx + cap, b * st); } } };
    /* «بعد» و«قبل» و«نحو»: خط مفتوح الطرف، لأن المصدر لم يحدد نهايته. */
    const span = (a, b, f) => [f & 6 ? Math.max(1, a - 5) : a, f & 5 ? Math.min(END, b + 5) : b];
    const at = (k) => (k === 'P' ? P : typeof k === 'string' ? A[books.findIndex((b) => b.c === k.slice(2))] : ix.has(k) ? (AK.includes(k) ? A[AK.indexOf(k)] : [X[ix.get(k)], Y[ix.get(k)]]) : null);
    const bornOf = (k) => (k === 'P' ? 0 : typeof k === 'string' ? auY[books.findIndex((b) => b.c === k.slice(2))] : ix.has(k) ? born[ix.get(k)] : 0);
    /* كثرة الوفيات المعروفة في كل عشر سنوات، بجوار محور السنين. والتقدير لا يدخل هنا. */
    let peak = null; const dens = () => {
      const s = area(), c = new Array(Math.ceil(END / 10) + 1).fill(0); for (let i = 0; i < n; i++) if (vis[i] && K[i] < 2 && born[i] <= now) c[Math.floor((born[i] - 1) / 10)]++; const top = Math.max(1, ...c), u = U * st * z, big = hor ? (H < 560 ? 26 : 56) : 34, e0 = hor ? H - s.i.b + 2 : W - 56, k = c.indexOf(top); peak = null;
      c.forEach((v, i) => { if (!v) return; const a = (hor ? x - (i * 10 + 10) * u : y + i * 10 * u) + 1, w = Math.max(1, 10 * u - 2), t = v / top * big; g.fillStyle = i === k ? '#ffcf86cc' : '#ffcf864d'; g.beginPath(); hor ? g.roundRect(a, e0 - t, w, t, [3, 3, 0, 0]) : g.roundRect(e0 - t, a, t, w, [3, 0, 0, 3]); g.fill(); });
      if (c[k] > 9) { const m = hor ? x - (k * 10 + 5) * u : y + (k * 10 + 5) * u; peak = [hor ? m : e0 - big - 6, hor ? e0 - big - 14 : m, k, c[k]]; }
    };
    const draw = () => {
      raf = 0; if (!fr.isConnected) return; const moving = performance.now() < busy, foc = sel >= 0 || line, lw = 1 / z; now = clamp(Math.floor(year), 0, END);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (let q = 0; q < END - 3; q += 100) for (const [a, w] of [[q, 50]]) { const p = (hor ? x - a * U * st * z : y + a * U * st * z), e = w * U * st * z; g.fillStyle = '#a7cfe70c'; hor ? g.fillRect(p - e, 0, e, H) : g.fillRect(0, p, W, e); }
      if (!path) dens();
      if (!path) { web(moving); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = foc ? .16 : 1; { const r = z / lz; g.drawImage(L, (x - (lx + mx) * r) * dpr, (y - (ly + my) * r) * dpr, L.width * r, L.height * r); } g.globalAlpha = 1; }
      mv(g); g.lineCap = 'round'; const bx = -x / z - 40, by = -y / z - 40, ex = (W - x) / z + 40, ey = (H - y) / z + 40, inV = (i) => X[i] > bx && X[i] < ex && Y[i] > by && Y[i] < ey;
      if (!path && sel >= 0) {
        const go = (l, col, o) => { g.strokeStyle = col; for (const e of l) { const b = D.e[e * 4 + o]; if (!on(D.e[e * 4 + 3]) || !seen(b) || !seen(sel)) continue; g.lineWidth = (1 + Math.min(4, Math.sqrt(D.e[e * 4 + 2]) / 4)) * lw; g.beginPath(); curve(g, X[D.e[e * 4]], Y[D.e[e * 4]], X[D.e[e * 4 + 1]], Y[D.e[e * 4 + 1]]); g.stroke(); } };
        go(inn[sel], '#ffcf86', 0); go(out[sel], COL.students, 1); const p = pOf.get(sel); if (p !== undefined && on(D.p[p + 2]) && seen(sel)) { g.strokeStyle = '#ffcf86'; g.lineWidth = 2.6 * lw; g.setLineDash(indirect(id[sel]) ? [9 * lw, 7 * lw] : []); g.beginPath(); curve(g, ...P, X[sel], Y[sel]); g.stroke(); g.setLineDash([]); }
        for (const e of zOf.get(sel) || []) { const b = D.z[e + 1]; if ((book < 0 || b === book) && auY[b] <= now && seen(sel)) { g.strokeStyle = '#fcf6e8'; g.lineWidth = (1 + Math.min(3, Math.sqrt(D.z[e + 2]) / 6)) * lw; g.beginPath(); curve(g, X[sel], Y[sel], ...A[b]); g.stroke(); } }
      }
      if (!path) for (let i = 0; i < n; i++) if (K[i] === 1 && seen(i) && inV(i) && (hot[i] || (!foc && z > fitZ * 2.2 && R[i] * z > 2.2))) { const [a, b] = span(tn[i * 6 + 3], tn[i * 6 + 4], tn[i * 6 + 5]); g.strokeStyle = COL[C[i]] + (hot[i] ? 'cc' : '55'); g.lineWidth = (hot[i] ? 1.6 : 1) * lw; g.beginPath(); whisk(g, a, b, X[i], Y[i], tn[i * 6 + 5], 3 * lw); g.stroke(); }
      const min = 1.15 / z; for (let pass = 0; pass < 2; pass++) { if (path && pass) break; const by_ = {}; for (let i = 0; i < n; i++) { if (!vis[i] || hide[i] || born[i] > now || !inV(i)) continue; const h = !path && (!foc || hot[i]); if (pass ? !h : h) continue; (by_[C[i] + (K[i] > 1 ? 1 : 0)] ||= []).push(i); } g.globalAlpha = pass ? 1 : path ? .1 : .14; for (const c in by_) { g.beginPath(); for (const i of by_[c]) shape(g, i, Math.max(K[i] > 1 ? min * .8 : min, R[i])); if (c[1] === '1') { g.strokeStyle = COL[c[0]]; g.lineWidth = Math.min(1.5, Math.max(.5, z * 2)) * lw; g.stroke(); } else { g.fillStyle = COL[c[0]]; g.fill(); } } } g.globalAlpha = 1;
      if (play && !path && now < END) { g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.4 * lw; g.beginPath(); for (let i = 0; i < n; i++) if (vis[i] && born[i] <= now && born[i] > now - 3) { const r = Math.max(min, R[i]) + 2.5 * lw; g.moveTo(X[i] + r, Y[i]); g.arc(X[i], Y[i], r, 0, TAU); } g.stroke(); }
      if (!path && line) for (const [w, col] of [[9, '#ffcf8633'], [3, '#ffcf86']]) { g.strokeStyle = col; g.lineWidth = w * lw; g.beginPath(); for (let j = 1; j < line.length; j++) { const a = at(line[j - 1]), b = at(line[j]); if (a && b && Math.max(bornOf(line[j - 1]), bornOf(line[j])) <= now) curve(g, ...a, ...b); } g.stroke(); }
      for (const [i, w] of [[sel, 2.5], [hov, 1.6]]) if (i >= 0 && !path && seen(i)) { g.strokeStyle = '#fff'; g.lineWidth = w * lw; g.beginPath(); g.arc(X[i], Y[i], Math.max(min, R[i] * (K[i] === 1 ? 1.35 : 1)) + 4 * lw, 0, TAU); g.stroke(); }
      labels(foc);
    };
    const shown = [];
    const labels = (foc) => {
      shown.length = 0;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const s = area(), used = [], hit = (a, b, w, h) => used.some((q) => a < q[0] + q[2] && a + w > q[0] && b < q[1] + q[3] && b + h > q[1]);
      const pxy = U * st * z, step = [1, 2, 5, 10, 25, 50, 100].find((q) => q * pxy > (hor ? 58 : 34)) || 100, ax0 = hor ? H - s.i.b + 16 : W - 30, sweep = year < END - .5;
      if (sweep) { const p = hor ? x - year * pxy : y + year * pxy; g.strokeStyle = '#ffcf86aa'; g.lineWidth = 1.5; g.beginPath(); hor ? (g.moveTo(p, s.i.t - 20), g.lineTo(p, H - s.i.b)) : (g.moveTo(0, p), g.lineTo(W, p)); g.stroke(); }
      if (hor) { g.fillStyle = '#152026d9'; g.fillRect(0, ax0 - 14, W, size_ ? 200 : 28); } else { g.fillStyle = '#152026d9'; g.fillRect(W - 56, 0, 56, H); }
      g.font = '500 13px Manrope,Readex,sans-serif'; const seenT = []; for (let q = 0; q <= END; q += step) { const v = q || 1, p = hor ? x - (v - .5) * pxy : y + (v - .5) * pxy; if (p < (hor ? 30 : 12) || p > (hor ? W - 30 : H - s.i.b)) continue; seenT.push(p); g.strokeStyle = '#a7cfe72e'; g.lineWidth = 1; g.beginPath(); hor ? (g.moveTo(p, 0), g.lineTo(p, ax0 - 14)) : (g.moveTo(0, p), g.lineTo(W - 56, p)); g.stroke(); g.fillStyle = '#cfdfe9'; hor ? g.fillText(ar(v)+' '+yearUnit(), p, ax0) : g.fillText(ar(v)+' '+yearUnit(), ax0, p); }
      if (hor) used.push([0, ax0 - 14, W, 200]); else used.push([W - 56, 0, 56, H]);
      const pill = (t, cx, cy, font, bg, fg, pad, hh, soft) => { g.font = font; const w = g.measureText(t).width + pad * 2; g.fillStyle = bg; g.beginPath(); g.roundRect(cx - w / 2, cy - hh / 2, w, hh, hh / 2); g.fill(); g.fillStyle = fg; g.fillText(t, cx, cy + 1); if (!soft) used.push([cx - w / 2, cy - hh / 2, w, hh]); };
      if (!path) { g.shadowColor = '#ffcf86'; g.shadowBlur = 34; const k = clamp(Math.sqrt(z / fitZ), 1, 1.6); pill(hub(), x + P[0] * z, y + P[1] * z, `700 ${(hor ? 25 : 21) * k}px Amiri,serif`, '#ffcf86', '#2a1d04', 14, (hor ? 44 : 38) * k); g.shadowBlur = 0; }
      if (peak && !(size_ && path) && hor && peak[0] > 90 && peak[0] < W - 90) pill(`${t('Peak','Eng ko‘p vafot','أكثر وفيات معروفة')} ${ar(peak[2] * 10 + 1)}–${ar(peak[2] * 10 + 10)} ${yearUnit()} (${ar(peak[3])})`, peak[0], peak[1], '600 13px Manrope,Readex,sans-serif', '#2b2412ee', '#ffe6ae', 12, 26);
      if (path) return cards(used, hit);
      const compact = !hor && W < 410 && z < fitZ * 1.5;
      /* أئمة كثيرون: من لا يتسع المكان لاسمه يبقى نقطة، ويظهر اسمه عند التقريب. */
      if (big) { const f = books.length > 9 ? 13 : 15; for (const k of [...books.keys()].sort((a, b) => (books[b].p || 0) - (books[a].p || 0))) { if (auY[k] > now) continue; const cx = x + A[k][0] * z, cy = y + A[k][1] * z; g.font = `600 ${f}px Manrope,Readex,sans-serif`; const w = g.measureText(books[k].s).width + 20, i = ix.get(AK[k]); if (hit(cx - w / 2 - 2, cy - 14, w + 4, 28)) { if (hit(cx - 5, cy - 5, 10, 10)) continue; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fillStyle = '#fcf6e8'; g.fill(); shown.push([cx - 9, cy - 9, 18, 18, i]); continue; } pill(books[k].s, cx, cy, g.font, '#fcf6e8', '#291f10', 10, 27); shown.push([...used[used.length - 1], i]); } }
      else books.forEach((b, k) => { if (auY[k] > now) return; const me = book < 0 || book === k; g.globalAlpha = me ? 1 : .22; pill(me && book === k ? `${b.s} ${ar(auY[k])} ${yearUnit()}` : b.s, x + A[k][0] * z, y + A[k][1] * z, `600 ${compact ? 12 : hor ? 15 : 14}px Manrope,Readex,sans-serif`, '#fcf6e8', '#291f10', compact ? 2 : 12, compact ? 21 : 30, !me); }); g.globalAlpha = 1;
      const put = (i, strong) => { const sx = x + X[i] * z, sy = y + Y[i] * z; if (sx < -60 || sx > W + 60 || sy < -20 || sy > H + 20) return; const r = Math.max(1.15, R[i] * z), f = strong ? 14.5 : clamp(10.5 + r * .22, 11.5, 16); g.font = `${strong ? 600 : 400} ${f}px Manrope,Readex,sans-serif`; const o = i * 6, t = name(id[i]) + (strong || z > fitZ * 3 ? `، الوفاة ${K[i] > 1 ? 'تقدير' : when(K[i], tn[o + 3], tn[o + 4], tn[o + 5])}` : ''), w = g.measureText(t).width + 8, h = f * 1.5; for (const q of strong ? [1, -1, 2.2, -2.2] : [1]) { const cy = sy + (r + f * .85) * Math.sign(q) + (Math.abs(q) - 1) * h * Math.sign(q); if (hit(sx - w / 2, cy - h / 2, w, h)) continue; const box = [sx - w / 2, cy - h / 2, w, h, i]; used.push(box); shown.push(box); if (strong) { g.fillStyle = '#152026e0'; g.beginPath(); g.roundRect(sx - w / 2, cy - h / 2, w, h, 7); g.fill(); } else { g.strokeStyle = '#152026e6'; g.lineWidth = 4; g.strokeText(t, sx, cy); } g.fillStyle = strong ? '#fff' : '#e9f1f6'; g.fillText(t, sx, cy); return; } };
      if (sel >= 0 && seen(sel)) put(sel, 1); if (line) for (const k of line) { const i = ix.get(k); if (i !== undefined && !hide[i] && seen(i)) put(i, 1); } if (hov >= 0 && hov !== sel) put(hov, 1);
      let c = 0; const cap = W < 700 ? 30 : 110; for (const i of order) { if (c > cap || (!foc && R[i] * z < 3.4 && z < fitZ * 2)) break; if (!seen(i) || hide[i] || (foc && !hot[i]) || i === sel || i === hov || line?.includes(id[i])) continue; if (R[i] * z < 1.6 && z < fitZ * 5) break; const sx = x + X[i] * z, sy = y + Y[i] * z; if (sx < 0 || sx > W || sy < 0 || sy > H) continue; put(i); c++; }
    };
    /* ---- طريق حديث أو سند واحد: الرواة وحدهم، كل واحد عند سنته، في صفوف لا تتداخل فيها الأسماء ---- */
    const info = (k) => {
      if (k === 'P') return { t: PT, y: 0, col: '#ffcf86' };
      if (typeof k === 'string' && k[0] === 'B') { const b = books.findIndex((q) => q.c === k.slice(2)); return { t: (auY[b] - .5) * U, y: auY[b], a: auY[b], b: auY[b], f: 0, k: 0, col: '#fcf6e8', nm: books[b].s, w: ar(auY[b]) + ' '+yearUnit() }; }
      const i = typeof k === 'number' ? ix.get(k) : undefined; if (i === undefined) return { col: COL.n, k: 4, nm: typeof k === 'number' ? name(k) : k[0] === 'C' ? 'بقية السند في موضع آخر' : k.split('~')[1], w: 'غير محسوم' };
      const o = i * 6, q = K[i]; return { t: tn[o], y: born[i], a: tn[o + 3], b: tn[o + 4], f: tn[o + 5], k: q, col: COL[C[i]], nm: name(k), w: when(q, tn[o + 3], tn[o + 4], tn[o + 5]) };
    };
    const lay = () => {
      const prev = new Map(); for (const [a, b] of path.links) { if (!prev.has(b)) prev.set(b, []); prev.get(b).push(a); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'rtl'; const tiny = !hor && W < 600, [f1_, f2_] = tiny ? [12.5, 11.5] : [14, 12.5]; path.font = [f1_, f2_];
      for (const [k, v] of path.nodes) { v.bw = 100; if (k === 'P') continue; g.font = `600 ${f1_}px Manrope,Readex,sans-serif`; v.nl = v.nm; const mx = hor ? 170 : tiny ? 104 : 150; while (g.measureText(v.nl).width > mx && v.nl.length > 4) v.nl = v.nl.replace(/…$/, '').slice(0, -1).trim() + '…'; const w = g.measureText(v.nl).width; g.font = `400 ${f2_}px Manrope,Readex,sans-serif`; v.bw = Math.max(w, g.measureText(v.w).width) + 12; }
      const room = hor ? area().h : area().w, sorted = [...path.nodes].sort((p, q) => p[1].t - q[1].t), dc = hor ? 66 : 34;
      /* إن زاد العرض عن الشاشة أطلنا خط الزمن، فتقل الصفوف ويصبح التصفح مع السنين. */
      const plan = (f) => {
        const kt = st * fitZ * f, put = [], C_ = new Map(), S_ = new Map(); let a0 = 0, a1 = 0;
        for (const [k, v] of sorted) {
          const s = v.t * kt, rect = (c, right) => (hor ? [s - v.bw / 2 - 5, c - 12, v.bw + 10, 60] : k === 'P' ? [c - 50, s - 22, 100, 44] : right ? [c - 12, s - 21, v.bw + 27, 42] : [c - v.bw - 15, s - 21, v.bw + 27, 42]);
          const ps = (prev.get(k) || []).map((q) => C_.get(q)).filter((q) => q !== undefined), want = ps.length ? Math.round(ps.reduce((p, q) => p + q, 0) / ps.length / dc) * dc : 0; let ok = false;
          for (let j = 0; j < 90 && !ok; j++) for (const right of hor || k === 'P' ? [0] : [0, 1]) { const c = want + Math.ceil(j / 2) * (j % 2 ? 1 : -1) * dc, q0 = rect(c, right); if (put.some((q) => q0[0] < q[0] + q[2] && q0[0] + q0[2] > q[0] && q0[1] < q[1] + q[3] && q0[1] + q0[3] > q[1])) continue; C_.set(k, c); S_.set(k, right); put.push(q0); const i = hor ? 1 : 0; a0 = Math.min(a0, q0[i]); a1 = Math.max(a1, q0[i] + q0[i + 2]); ok = true; break; }
          if (!ok) { C_.set(k, want); S_.set(k, 0); }
        }
        return { f, C_, S_, a0, a1 };
      };
      let best = null; for (const f of [1, 1.3, 1.7, 2.2, 2.9, 3.8]) { const q = plan(f); if (!best || q.a1 - q.a0 < best.a1 - best.a0 - 20) best = q; if (q.a1 - q.a0 <= room * 1.06) break; }
      const u = fitZ * best.f; path.f = best.f; path.span = [best.a0 / u, best.a1 / u]; for (const [k, v] of path.nodes) { const c = best.C_.get(k) / u; v.right = best.S_.get(k); v.x = hor ? -v.t * st : c; v.y = hor ? c : v.t * st; }
    };
    const cards = (used) => {
      const up = (v) => (v.y0 ?? 0) <= now, N = path.nodes; mv(g);
      for (const [w, a] of [[8, .16], [2.6, 1]]) for (const [p, q] of path.links) { const m1 = N.get(p), m2 = N.get(q); if (!up(m1) || !up(m2)) continue; g.strokeStyle = '#ffcf86'; g.globalAlpha = a; g.lineWidth = w / z; g.setLineDash(m1.k === 4 || m2.k === 4 || (p === 'P' && typeof q === 'number' && indirect(q)) ? [7 / z, 6 / z] : []); g.beginPath(); curve(g, m1.x, m1.y, m2.x, m2.y); g.stroke(); } g.globalAlpha = 1; g.setLineDash([]);
      for (const [k, v] of N) if (k !== 'P' && up(v) && (v.k === 1 || v.k === 2 || v.k === 3)) { const [a, b] = v.k === 1 ? span(v.a, v.b, v.f) : [v.a, v.b]; g.strokeStyle = v.col; g.lineWidth = (v.k === 1 ? 5 : 3) / z; g.globalAlpha = .55; g.setLineDash(v.k > 1 ? [4 / z, 6 / z] : []); g.beginPath(); whisk(g, a, b, v.x, v.y, v.f || 0, v.k === 1 ? 6 / z : 4 / z); g.stroke(); } g.globalAlpha = 1; g.setLineDash([]);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); if (N.get('P')) { const v = N.get('P'), w = 88, h = 40; g.shadowColor = '#ffcf86'; g.shadowBlur = 30; g.fillStyle = '#ffcf86'; g.beginPath(); g.roundRect(x + v.x * z - w / 2, y + v.y * z - h / 2, w, h, 20); g.fill(); g.shadowBlur = 0; g.font = '700 22px Amiri,serif'; g.fillStyle = '#2a1d04'; g.fillText(hub(), x + v.x * z, y + v.y * z + 1); }
      for (const [k, v] of N) {
        if (k === 'P' || !up(v)) continue; const sx = x + v.x * z, sy = y + v.y * z, me = k === path.sel, r = 7, bk = typeof k === 'string' && k[0] === 'B';
        const bx = hor ? sx - v.bw / 2 : v.right ? sx + 13 : sx - v.bw - 13, by = hor ? sy + 11 : sy - 19; g.fillStyle = bk ? '#fcf6e8' : me ? '#3c5261' : '#1a2932ee'; g.strokeStyle = v.col; g.lineWidth = 1.2; g.setLineDash(v.k > 1 ? [4, 3] : []); g.beginPath(); g.roundRect(bx, by, v.bw, 38, 9); g.fill(); g.stroke(); g.setLineDash([]);
        const cx = bx + v.bw / 2; g.font = `600 ${path.font[0]}px Manrope,Readex,sans-serif`; g.fillStyle = bk ? '#291f10' : '#fff'; g.fillText(v.nl, cx, by + 12); g.font = `400 ${path.font[1]}px Manrope,Readex,sans-serif`; g.fillStyle = bk ? '#5a4620' : v.k > 1 ? '#ffd6a0' : '#cfdfe9'; g.fillText(v.w, cx, by + 28);
        g.beginPath(); if (v.k === 0) g.arc(sx, sy, r, 0, TAU); else if (v.k === 1) hor ? g.roundRect(sx - 11, sy - 5.5, 22, 11, 5.5) : g.roundRect(sx - 5.5, sy - 11, 11, 22, 5.5); else { g.moveTo(sx + 8, sy); g.lineTo(sx, sy + 8); g.lineTo(sx - 8, sy); g.lineTo(sx, sy - 8); g.closePath(); }
        g.fillStyle = v.k > 1 ? '#152026' : v.col; g.fill(); g.strokeStyle = v.k > 1 ? v.col : '#152026'; g.lineWidth = 2; g.stroke(); v.hit = [Math.min(bx, sx - 12), Math.min(by, sy - 12), Math.max(bx + v.bw, sx + 12), Math.max(by + 38, sy + 12)];
      }
    };
    const setPath = (routes) => {
      path = null; line = null; sel = -1; hits(); if (routes) {
        const nodes = new Map(), links = new Map(); for (const r of routes) r.forEach((k, j) => { if (!nodes.has(k)) nodes.set(k, info(k)); if (j) links.set(r[j - 1] + '>' + k, [r[j - 1], k]); });
        /* من لا نعرف من هو: موضعه بين جاريه في السند فقط. */
        for (const r of routes) r.forEach((k, j) => { const v = nodes.get(k); if (v.t !== undefined) return; let a = j - 1, b = j + 1; while (a >= 0 && nodes.get(r[a]).t === undefined) a--; while (b < r.length && nodes.get(r[b]).t === undefined) b++; const ta = a >= 0 ? nodes.get(r[a]).t : 0, tb = b < r.length ? nodes.get(r[b]).t : END * U; v.t = Math.max(5, a < 0 ? tb / 2 : ta + (tb - ta) * (j - a) / (b - a)); v.y = yr(v.t); });
        for (const v of nodes.values()) v.y0 = v.y; path = { nodes, links: [...links.values()] };
      }
      moved = false; resize(); home(); ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); }, soon = () => { busy = performance.now() + 130; clearTimeout(soon.t); soon.t = setTimeout(ask, 150); ask(); };
    const keep = () => { const q = 110, a = hor ? -T1 * st * z : (path ? path.span[0] : -T.h * sc) * z, b = hor ? -T0 * st * z : (path ? path.span[1] : T.h * sc) * z, c = hor ? (path ? path.span[0] : -T.h * sc) * z : T0 * st * z, d = hor ? (path ? path.span[1] : T.h * sc) * z : T1 * st * z; x = clamp(x, q - b, W - q - a); y = clamp(y, q - d, H - q - c); };
    const zoom = (k, cx = W / 2, cy = H / 2) => { cancelAnimationFrame(anim); const v = clamp(z * k, fitZ * .7, Math.max(6, fitZ * 14)); x = cx - (cx - x) * v / z; y = cy - (cy - y) * v / z; z = v; moved = true; keep(); soon(); };
    const fly = (tz, tx, ty) => { cancelAnimationFrame(anim); const s = [z, x, y], t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 520; const go = (t) => { const k = clamp((t - t0) / dur, 0, 1), e = 1 - (1 - k) ** 3; z = s[0] * (tz / s[0]) ** e; const w = Math.abs(tz - s[0]) < 1e-6 ? e : (z - s[0]) / (tz - s[0]); x = s[1] + (tx - s[1]) * w; y = s[2] + (ty - s[2]) * w; soon(); if (k < 1) anim = requestAnimationFrame(go); }; anim = requestAnimationFrame(go); };
    const all = () => { moved = false; resize(); fly(...homeAt()); };
    const find = (cx, cy, slack) => {
      if (path) { for (const [k, v] of path.nodes) if (v.hit && typeof v.x === 'number' && (v.y0 ?? 0) <= now && cx >= v.hit[0] && cx <= v.hit[2] && cy >= v.hit[1] && cy <= v.hit[3]) return k; return null; }
      const u = (cx - x) / z, v = (cy - y) / z;
      let best = -1, bd = slack / z, hit = -1, hd = Infinity;
      for (let i = 0; i < n; i++) {
        if (!seen(i) || ((sel >= 0 || line) && !hot[i] && R[i] * z < 3)) continue;
        const dx = Math.abs(X[i] - u), dy = Math.abs(Y[i] - v), dist = Math.hypot(dx, dy);
        const r = Math.max(R[i], (K[i] > 1 ? .92 : 1.15) / z);
        const d = K[i] === 1 ? Math.hypot(Math.max(0, (hor ? dx : dy) - r * .63), hor ? dy : dx) - r * .72 : K[i] > 1 ? dx + dy - r : dist - r;
        if (d <= 0 && R[i] * z >= 6 && d < hd) { hit = i; hd = d; }
        if (dist - R[i] < bd) { best = i; bd = dist - R[i]; }
      }
      if (hit >= 0) return id[hit];
      for (const [a, b, w, h, i] of shown) if (cx >= a && cx <= a + w && cy >= b && cy <= b + h) return id[i];
      return best < 0 ? null : id[best];
    };
    const hits = () => { hot.fill(0); if (line) for (const k of line) { const i = ix.get(k); if (i !== undefined) hot[i] = 1; } if (sel < 0) return; hot[sel] = 1; for (const e of inn[sel]) if (on(D.e[e * 4 + 3])) hot[D.e[e * 4]] = 1; for (const e of out[sel]) if (on(D.e[e * 4 + 3])) hot[D.e[e * 4 + 1]] = 1; };
    const select = (k, go) => { if (path) { path.sel = k; ask(); return true; } line = null; const i = k === null ? -1 : ix.get(k) ?? -1; sel = i >= 0 && hide[i] ? -1 : i; hits(); if (sel >= 0 && go) { moved = true; const s = area(), tz = Math.max(z, fitZ * 1.8); fly(tz, s.i.l + s.w / 2 - X[sel] * tz, s.i.t + s.h / 2 - Y[sel] * tz); } ask(); return sel >= 0; };
    fr.querySelector('.zoom').onclick = (e) => { const d = e.target.closest('button')?.dataset.z; if (d) d === '0' ? all() : zoom(d === '+' ? 1.5 : 1 / 1.5); };
    const pos = (e) => { const r = fr.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    fr.addEventListener('wheel', (e) => { e.preventDefault(); point(null); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0024), ...pos(e)); }, { passive: false });
    const F = new Map(); let drag = false, gap = null, hk = null;
    const two = () => { const [a, b] = [...F.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
    const point = (k) => { if (k === hk) return; hk = k; hov = !path && typeof k === 'number' ? ix.get(k) : -1; cv.style.cursor = k !== null ? 'pointer' : ''; ask(); if (typeof k !== 'number') return hover(null); const r = fr.getBoundingClientRect(), v = path?.nodes.get(k), i = ix.get(k), q = v ? 12 : R[i] * z + 3, sx = r.left + x + (v ? v.x : X[i]) * z, sy = r.top + y + (v ? v.y : Y[i]) * z; hover(k, { isConnected: true, matches: () => hk === k && fr.isConnected, getBoundingClientRect: () => ({ left: sx - q, width: q * 2, top: sy - q, bottom: sy + q + (v && hor ? 40 : 0) }) }); };
    cv.onpointerdown = (e) => { if (e.button > 0) return; cancelAnimationFrame(anim); if (!F.size) drag = false; F.set(e.pointerId, [...pos(e), ...pos(e)]); try { cv.setPointerCapture(e.pointerId); } catch { /* مؤشر انتهى */ } if (F.size === 2) { gap = two(); drag = true; } };
    cv.onpointermove = (e) => {
      const p = pos(e), q = F.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse') point(find(...p, 5)); return; }
      if (!drag && Math.hypot(p[0] - q[2], p[1] - q[3]) < 6) return; if (!drag) { drag = true; point(null); } fr.classList.add('grab'); const dx = p[0] - q[0], dy = p[1] - q[1]; q[0] = p[0]; q[1] = p[1];
      if (F.size > 1) { const w = two(); x += w.m[0] - gap.m[0]; y += w.m[1] - gap.m[1]; zoom(w.d / gap.d, ...w.m); gap = w; } else { x += dx; y += dy; moved = true; keep(); soon(); }
    };
    cv.onpointerup = (e) => { const q = F.get(e.pointerId); F.delete(e.pointerId); if (F.size) return; fr.classList.remove('grab'); if (drag || !q) return; const k = find(...pos(e), e.pointerType === 'mouse' ? 5 : 16); if (k !== null) { hover(null); if (typeof k === 'number') select(k); onpick(k); } else { if (path) path.sel = null; else select(null); onclear(); ask(); } };
    cv.onpointercancel = (e) => { F.delete(e.pointerId); if (!F.size) fr.classList.remove('grab'); }; cv.onpointerleave = () => point(null);
    /* ---- التشغيل ---- */
    const setYear = (v) => { year = clamp(v, 0, END); onyear(Math.max(1, Math.floor(year))); ask(); };
    const stop = () => { if (!play) return; cancelAnimationFrame(play); play = 0; onplay(false); ask(); };
    const start = () => { if (play) return; if (year >= END) setYear(0); let last = performance.now(); const tick = (t) => { if (!fr.isConnected) { play = 0; return; } const d = Math.min(.1, (t - last) / 1000); last = t; const v = year + d * speed; if (z > fitZ * 1.05 && !F.size) { const s = area(), p = v * U * st * z; if (hor) x += (s.i.l + s.w * .4 + p - x) * .08; else y += (s.i.t + s.h * .6 - p - y) * .08; if (path?.f > 1 && v < 20) [, x, y] = homeAt(); busy = performance.now() + 130; clearTimeout(soon.t); soon.t = setTimeout(ask, 150); } if (v >= END) { setYear(END); return stop(); } setYear(v); play = requestAnimationFrame(tick); }; play = requestAnimationFrame(tick); onplay(true); };
    resize(); mask(); home(); ask(); document.fonts?.load('600 15px Readex', 'ا').then(() => { if (path) lay(); ask(); }); document.fonts?.load('700 20px Amiri', 'ا').then(ask);
    const ro = new ResizeObserver(() => { if (!fr.isConnected) return ro.disconnect(); if (fr.clientWidth === W && fr.clientHeight === H) return; const was = hor, k = z / fitZ, cx = (W / 2 - x) / (z * (hor ? st : sc)), cy = (H / 2 - y) / (z * (hor ? sc : st)); resize(); if (!moved || was !== hor) { moved = false; home(); } else { z = fitZ * k; x = W / 2 - cx * z * (hor ? st : sc); y = H / 2 - cy * z * (hor ? sc : st); } ask(); }); ro.observe(fr);
    /* صورة للنشر: نرسم بمقاسها ثم نعيد الشاشة كما كانت. والسند الواسع نوسّع له اللوحة حتى تظهر كل طرقه. */
    const shot = (w, h, q) => {
      const s0 = area(), old = [z, x, y, moved, hov], r = z / fitZ, u = (s0.i.l + s0.w / 2 - x) / z, v = (s0.i.t + s0.h / 2 - y) / z, tc = hor ? -u / st : v / st, cc = hor ? v / sc : u / sc; cancelAnimationFrame(anim); busy = 0; hov = -1;
      for (const m of [1, 1.25, 1.6, 2, 2.6, 3.4]) { size_ = [Math.round(w * m), Math.round(h * m), q / m]; resize(); if (!path || path.f <= 1) break; }
      home();
      if (!path && sel >= 0) { let a = P[0], b = a, c = P[1], d = c; for (let i = 0; i < n; i++) if (hot[i] && vis[i]) { a = Math.min(a, X[i]); b = Math.max(b, X[i]); c = Math.min(c, Y[i]); d = Math.max(d, Y[i]); } const s = area(); z = clamp(Math.min((s.w - 130) / (b - a + 1), (s.h - 70) / (d - c + 1)), fitZ, fitZ * 4); x = s.i.l + s.w / 2 - (a + b) / 2 * z; y = s.i.t + s.h / 2 - (c + d) / 2 * z; }
      else if (!path && moved) { const s = area(); z = fitZ * r; x = s.i.l + s.w / 2 - px(tc, cc) * z; y = s.i.t + s.h / 2 - py(tc, cc) * z; }
      draw(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0);
      size_ = null; resize(); [z, x, y, moved, hov] = old; draw(); return c;
    };
    return { shot, picked: () => (sel < 0 ? null : id[sel]), linked: (k) => { const e = pOf.get(ix.get(k)); return e !== undefined && on(D.p[e + 2]); },
      select, all, start, stop, setYear, setPath, fit: () => { if (!moved) { resize(); home(); ask(); } }, playing: () => !!play, speed: (v) => { speed = v; },
      chain: (l) => { sel = -1; line = l; hits(); ask(); }, filter: (b, t) => { book = b; test = t; mask(); hits(); ask(); let c = 0; for (const v of vis) c += v; return c; },
      top: (v) => { const l = order.filter((i) => vis[i] && K[i] < 2 && born[i] <= v && born[i] > v - 6); return l.slice(0, 1).map((i) => id[i])[0]; }, count: (v) => { let c = 0; for (let i = 0; i < n; i++) if (vis[i] && born[i] <= v) c++; return c; },
      deg: (k) => { const i = ix.get(k); return i === undefined ? [0, 0] : [inn[i].filter((e) => on(D.e[e * 4 + 3])).length, out[i].filter((e) => on(D.e[e * 4 + 3])).length]; },
      long: () => (path?.f || 1) > 1, date: (k) => { const v = info(k); return v.w; }, kind: (k) => { const i = ix.get(k); return i === undefined ? -1 : tn[i * 6 + 2]; }, at: (k) => { const v = path?.nodes.get(k), q = v ? [v.x, v.y] : at(k); return [x + q[0] * z, y + q[1] * z]; }, state: () => ({ z, fitZ, x, y, W, H, hor, year, moved }),
    };
  }
  return { mount, when };
})();
const allOption=()=>t('All','Barchasi','الكل')
const namesSelect=(id,names,tip)=>`<select id="${id}" aria-label="${tip}"><option value="">${tip}</option>${names.map((n,j)=>`<option value="${j}">${esc(n)}</option>`).join('')}</select>`
const bookFilter=()=>`<select id="book" aria-label="${libraryTitle()}">${groupNames().map((s,j)=>`<option value="${-1-j}">${s}</option>`).join('')}${atlas.b.slice(0,36).map((b,j)=>`<option value="${j}">${esc(titleB(j))}</option>`).join('')}</select>`
function networkAge(i){
 const p=people[i],d=String(p[4]||'').match(/\d+/g)
 return d?+d.at(-1):[0,60,80,110,125,140,150,170,185,205,235,255,275][p[0]<100000?p[3]:0]||ilmData.motion.year[i]
}
function directedPath(a,b,v){
 const cost=new Map([[a,0]]),prev=new Map(),done=new Set(),q=[[0,a]]
 while(q.length){
  let m=0;for(let j=1;j<q.length;j++)if(q[j][0]<q[m][0])m=j
  const [c,x]=q[m];q[m]=q.at(-1);q.pop()
  if(done.has(x))continue
  done.add(x)
  if(x===b){const path=[x];while(prev.has(path[0]))path.unshift(prev.get(path[0]));return path}
  for(const e of adjacency[x]){
   if(!e.student||!edgeOn(e.mask,v)||done.has(e.i))continue
   const diff=networkAge(e.i)-networkAge(x),d=c+1+6/Math.sqrt(e.weight)
   if(diff>78||diff< -30||d>=(cost.get(e.i)??Infinity))continue
   cost.set(e.i,d);prev.set(e.i,x);q.push([d,e.i])
  }
 }
}
const cardNode=i=>({cls:'grade-'+people[i][2],label:esc(nameAt(i)),html:`<b dir="auto">${esc(nameAt(i))}</b><small>${esc(people[i][4]||'')} · #${people[i][0]}</small>`})
function drawCards(type){
 const path=type==='path',dir=type==='roviy',v=newView()
 const title=path?tabs()[2]:dir?t('Narrator directory','Roviylar ro‘yxati','علم الرجال'):tabs()[1]
 const labels=places.map(x=>t(...x)),start=t('From','Kimdan','من'),end=t('To','Kimgacha','إلى')
 const input=(id,label,val)=>`<label>${label}<input id="${id}" type="search" dir="auto" autocomplete="off" value="${esc(val)}" list="${id}List"><datalist id="${id}List"></datalist></label>`
 main.innerHTML=networkMenu()+`<h1>${title}</h1><form class="graphFilters">${bookFilter()}
 ${path?input('start',start,actor(3320))+input('end',end,actor(atlas.a[22][0])):namesSelect('city',labels,t('City','Shahar','البلد'))+namesSelect('grade',grades(),t('Grade','Daraja','الدرجة'))+
  (dir?namesSelect('layer',rings(),t('Layer','Tabaqa','الطبقة'))+input('start',t('Name','Ism','الاسم'),''):'<select id="limit" aria-label="N"><option>30</option><option>60</option><option>100</option><option>150</option></select>')}
 <button class="show">${path?tabs()[2]:t('Show','Ko‘rsatish','اعرضه')}</button></form>
 <div id="cardResult" aria-live="polite"></div><div id="diagram" class="${dir?'grid':'grView'}"></div><div id="pages"></div>`
 const panel=$('#cardResult'),box=$('#diagram')
 const match=s=>matchesFor(s,newView()),resolve=s=>match(s).find(i=>nameAt(i)===s)??match(s)[0]
 let selected,group,chart
 const near=(i,st)=>adjacency[i].filter(e=>e.student===st&&edgeOn(e.mask,v)).sort((a,b)=>b.weight-a.weight)
 function pick(i){
  selected=i;chart.through(i)
  const extra=[...near(i,true).slice(0,6),...near(i,false).slice(0,6)].filter(e=>!group.has(e.i))
  panel.innerHTML=`<strong>${esc(nameAt(i))}</strong> · ${branchLabel(false)} ${fmt(near(i,false).length)} · ${branchLabel(true)} ${fmt(near(i,true).length)} <a href="#tarmoq/${people[i][0]}/profile">${profileText()}</a> ${extra.length&&!path?`<button id="addNear">${t('Add nearest connections','Yaqin aloqalarni qo‘shish','أضف أقربهم إلى الشبكة')}</button>`:''}`
  if($('#addNear'))$('#addNear').onclick=()=>{extra.forEach(e=>group.add(e.i));plot();pick(i);chart.show(i)}
 }
 function plot(paths){
  const routes=paths||Array.from(group,i=>[i])
  if(!paths)for(const i of group){
   const links=near(i,true).filter(e=>group.has(e.i))
   for(const e of links)if(e.weight>=(group.size>60?20:10)||selected===i||selected===e.i)routes.push([i,e.i])
  }
  if(!paths){
   const tied=new Set(routes.filter(r=>r.length>1).flat())
   for(const i of group)if(!tied.has(i))for(const st of [false,true]){
    const e=near(i,st).find(e=>group.has(e.i));if(e)routes.push(st?[i,e.i]:[e.i,i])
   }
  }
  if(!routes.length){box.innerHTML=notFound();return}
  chart=Graph.mount(box,routes,{node:cardNode,fill:true,W:path?170:128,H:74,gx:12,gy:38,free:()=>true,level:path?null:i=>{const p=people[i],y=ilmData.motion.year[i];return (p[0]<100000&&p[3])||(y<60?2:y<160?6:y<225?9:y<310?13:14)},onpick:pick,weight:e=>1+Math.min(5,Math.sqrt(adjacency[e.a].find(q=>q.student&&q.i===e.b)?.weight||1)/5)})
 }
 function run(){
  v.book=+$('#book').value;selected=null
  if(path){
   const a=resolve($('#start').value),b=resolve($('#end').value)
   const p=a!=null&&b!=null&&a!==b&&(directedPath(a,b,v)||directedPath(b,a,v))
   if(!p){box.innerHTML='';panel.textContent=t('Select two different names with a recorded teacher-to-student path.','Ustozdan shogirdga yo‘l topilmadi. Ikkita boshqa ismni tanlang.','لا يوجد طريق متصل بين الاسمين من شيخ إلى تلميذ.');return}
   group=new Set(p)
   panel.innerHTML=`<small>${t('Combined path from several reports. Verify in the sources.','Yo‘l turli rivoyatlardan yig‘ilgan. Manbalardan tekshiring.','طريق مجمّع من أسانيد مختلفة. راجع المصادر.')}</small><div>${p.map(i=>`<a href="#tarmoq/${people[i][0]}">${esc(nameAt(i))}</a>`).join(lang==='ar'?' ← ':' → ')}</div>`
   return plot([p])
  }
  const city=$('#city').value,grade=$('#grade').value,layer=dir?$('#layer').value:''
  const rows=(dir&&$('#start').value?match($('#start').value):ranks).filter(i=>(city===''||people[i][17].includes(+city)||String(people[i][5]).includes(places[+city][2]))&&(grade===''||classes[+grade]===people[i][2])&&(layer===''||people[i][3]===+layer+1)&&(dir&&v.book===-1||occurrences(i,v)>0)).sort((a,b)=>occurrences(b,v)-occurrences(a,v))
  if(!dir){group=new Set(rows.slice(0,+$('#limit').value));panel.textContent=fmt(group.size)+' / '+fmt(rows.length);return plot()}
  panel.textContent=fmt(rows.length);box.innerHTML='';let n=0
  $('#pages').innerHTML=`<button id="moreNames">${t('More','Yana','المزيد')}</button>`
  const more=()=>{box.insertAdjacentHTML('beforeend',rows.slice(n,n+40).map(i=>link('tarmoq/'+people[i][0]+'/profile',esc(nameAt(i)),fmt(occurrences(i,v))+' · '+esc(where(i)))).join(''));n+=40;$('#moreNames').hidden=n>=rows.length}
  $('#moreNames').onclick=more;more()
 }
 $('.graphFilters').onsubmit=e=>{e.preventDefault();run()}
 $('.graphFilters').onchange=e=>{if(e.target.tagName==='SELECT')run()}
 for(const el of main.querySelectorAll('input'))el.oninput=()=>{if(dir)run();else $('#'+el.id+'List').innerHTML=match(el.value).slice(0,18).map(i=>`<option value="${esc(nameAt(i))}">#${people[i][0]}</option>`).join('')}
 run()
}


const yearUnit=()=>t('AH','hijriy','هـ')
const playName=p=>p?t('Pause','To‘xtatish','إيقاف'):t('Play','Boshlash','تشغيل')
const spatialTitle=timeline=>timeline?t('Narrators by year','Roviylar yillar bo‘yicha','الرواة بالسنين'):t('Narrator globe','Roviylar globusi','خريطة الرواة')
const focusPerson=k=>`<a href="#tarmoq/${k}/profile">${esc(actor(k))} ↗</a>`
const spaceBar=label=>`<canvas tabindex="0" aria-label="${label}"></canvas><div class="zoom"><button data-z="+">+</button><button data-z="-">−</button><button data-z="0">${allOption()}</button><button data-shot>${pictureText()}</button></div>`
function geoPage(){
 const {world:W,geo,time6,net6}=ilmData.earth
 const regionNames=t(['Hijaz','Iraq','Levant','Egypt','Jazira','Khurasan','Yemen','Transoxiana'],['Hijoz','Iroq','Shom','Misr','Jazira','Xuroson','Yaman','Movarounnahr'],W.r.map(x=>x[0]))
 const zones=W.r.map(([_,ids],i)=>({key:'r'+i,keys:ids,name:regionNames[i]}))
 const cities=W.p.map(([lon,lat,w],i)=>({key:String(i),name:t(...places[i]),lon,lat,wide:!!w,keys:[i]}))
 const all=[...zones,...cities]
 const M=[]
 for(let i=0;i<net6.n.length;i+=4){
 const k=net6.n[i]
 if(![5495,6116,2577,10859,9712].includes(k))M.push([k,Math.max(0,Math.min(30,Math.ceil(time6.n[i/4*6]/100)-1)),geo.n[k]?.[2]||[]])
 }
 const kinds=t(['Residents','Born here','Visited','Died here','Any link'],['Yashagan','Tug‘ilgan','Safar qilgan','Vafot etgan','Barcha aloqalar'],['أهلها','وُلدوا بها','رحلوا إليها','توفوا بها','المجموع'])
 main.innerHTML=networkMenu()+`<h1>${spatialTitle(false)}</h1><div class="graphFilters"><select id="placePick" aria-label="${spatialTitle(false)}"><option value="">${allOption()}</option>${all.map(s=>`<option value="${s.key}">${esc(s.name)}</option>`).join('')}</select><select id="activity" aria-label="${kinds[4]}">${kinds.map((n,i)=>`<option value="${[17,4,2,8,31][i]}">${n}</option>`).join('')}</select><button id="globePlay">${playName(false)}</button><button id="whole">${t('All years','Barcha yillar','كل السنين')}</button></div>
 <div id="globe" class="grView"></div><div id="decades" class="bars"></div><div class="graphFilters"><input type="range" min="0" max="30" value="0" aria-label="1" id="fromYear"><output id="yr"></output><input type="range" min="0" max="30" value="30" aria-label="303" id="toYear"></div>
 <div id="areaNames"></div>`
 let selected=null,from=0,to=30,counts=[],timer=0
 const labels=z=>all.filter(s=>s.n&&(s===selected||s.key[0]==='r'&&z<2||s.key[0]!=='r'&&(z===2||!s.wide&&s.n>=(z?60:180))))
 const inset=()=>({l:10,r:10,t:12,b:45})
 const G=Globe.mount($('#globe'),W,cities,{inset,labels,onpick:k=>pick(k===selected?.key?'':k),onhover:k=>{$('#globe').title=all.find(s=>s.key===k)?.name||''}})
 function pick(key){
 selected=all.find(x=>x.key===key);$('#placePick').value=key||''
 G.select(key||null);if(selected)G.see(selected.keys)
 render()
 }
 function render(){
 const bit=+$('#activity').value
 const span=Array(31).fill(0),rows=[]
 counts=cities.map(()=>0)
 all.forEach(s=>s.n=0)
 for(const [k,y,p] of M){
 const ids=p.filter(x=>x[1]&bit).map(x=>x[0])
 if(!ids.length)continue
 const matches=!selected||ids.some(i=>selected.keys.includes(i))
 if(matches)span[y]++
 if(y<from||y>to)continue
 if(matches&&nodeIndex.has(k))rows.push(k)
 for(const j of ids)counts[j]++
 for(const z of zones)if(ids.some(i=>z.keys.includes(i)))z.n++
 }
 cities.forEach((s,j)=>s.n=counts[j])
 G.values(counts,Math.max(...counts,1))
 $('#fromYear').value=from;$('#toYear').value=to
 $('#yr').textContent=fmt(from*10+1)+'–'+fmt(Math.min(303,to*10+10))+' '+yearUnit()
 const max=Math.max(1,...span)
 $('#decades').innerHTML=span.map((x,i)=>`<button data-y="${i}" aria-pressed="${i>=from&&i<=to}" style="height:${4+95*x/max}%" title="${fmt(i*10+1)} · ${fmt(x)}">${fmt(x)}</button>`).join('')
 $('#areaNames').innerHTML=`<h2>${selected?.name||groupNames()[1]} · ${fmt(rows.length)}</h2><div class="grid"></div><button id="pageMore">${t('More','Yana','المزيد')}</button>`
 let j=0
 const page=()=>{$('#areaNames .grid').insertAdjacentHTML('beforeend',rows.slice(j,j+36).map(k=>focusPerson(k)).join(''));j+=36;$('#pageMore').hidden=j>=rows.length}
 $('#pageMore').onclick=page;page()
 }
 function stop(){clearInterval(timer);timer=0;$('#globePlay').textContent=playName(false)}
 $('#globePlay').onclick=()=>{if(timer)return stop();if(to===30)from=to=0;render();timer=setInterval(()=>{from=++to;render();if(to>=30)stop()},850);$('#globePlay').textContent=playName(true)}
 $('#decades').onclick=e=>{if(e.target.dataset.y!=null){stop();from=to=+e.target.dataset.y;render()}}
 $('#whole').onclick=()=>{stop();from=0;to=30;render()}
 $('#fromYear').oninput=e=>{stop();from=+e.target.value;to=Math.max(to,from);render()}
 $('#toYear').oninput=e=>{stop();to=+e.target.value;from=Math.min(from,to);render()}
 $('#placePick').onchange=e=>pick(e.target.value)
 $('#activity').onchange=render
 $('#globe [data-shot]').onclick=()=>saveGraph(spatialTitle(false),G.shot)
 render();cleanup=stop
}
function chronology(){
 const DA=sourceGraph(),TA=ilmData.motion.time,ixA=nodeIndex,AUX=new Map(atlas.a.map(q=>[q[0],q[1]])),NINE=[0,1,2,3,4,5,6,7,8],SIXOF=atlas.a.slice(0,6).map(a=>a[0])
 const nar=k=>people[nodeIndex.get(k)],nm=actor,nclass=k=>nar(k)?.[2]||'n',placesIn=(k,B)=>B.reduce((s,b)=>s+occurrences(ixA.get(k),{book:b}),0)
   const cut = (v) => {
    const B = v === 'all' ? null : v === 'nine' ? NINE : AUX.get(+v.slice(1)), mine = TA.au.filter(([i]) => !B || AUX.get(i).some((b) => B.includes(b))), M = new Map(mine.map(([i], k) => [ixA.get(i), k])), n = DA.n.length / 4, places = new Uint32Array(n), W = B && [0, 1].map((h) => B.reduce((a, b) => (b < 26 === !h ? a | 1 << (h ? b - 26 : b) : a), 0));
    const o = { n: DA.n, e: [], p: [], z: [], big: true, ak: mine.map((q) => q[0]), r: (i) => Math.min(22, 1.6 + Math.sqrt(DA.n[i * 4 + 3]) * .26) }; let end = Math.max(...mine.map((q) => q[1]));
    for (let i = 0; i < n; i++) { places[i] = B ? placesIn(DA.n[i * 4], B) : DA.n[i * 4 + 3]; if (!places[i] && !M.has(i)) continue; if (!M.has(i) && (TA.n[i * 6 + 2] & 3) < 3) end = Math.max(end, Math.min(TA.n[i * 6 + 3], 458)); if (nclass(DA.n[i * 4]) === 'c' && DA.n[i * 4] < 1e5) o.p.push(i, places[i], 0); }
    for (let k = 0; k < DA.e.length; k += 5) { const a = DA.e[k], b = DA.e[k + 1]; if (W && !(DA.e[k + 3] & W[0] || DA.e[k + 4] & W[1])) continue; if (M.has(b)) o.z.push(a, M.get(b), DA.e[k + 2]); else o.e.push(a, b, DA.e[k + 2], 0); }
    /* أسماء الأئمة في صفوف متباعدة: المتقاربون في السنة لا يتجاورون. */
    const N = mine.length, st = N > 20 ? 10 : N > 6 ? 4 : 1; o.end = Math.min(458, end);
    return [o, { n: TA.n, h: TA.h, au: mine.map(([, y], k) => [y, 0, 0, Math.round(((k * st % N + .5) / N * 2 - 1) * TA.h * .84)]) }, mine.map(([i, y]) => ({ c: String(i), id: i, y, p: SIXOF.includes(i) ? 3 : NINE.some((b) => AUX.get(i).includes(b)) ? 2 : 1, s: N < 10 ? `${nm(i)} ${ar(y)} ${yearUnit()}` : nm(i) })), places];
  };
 main.innerHTML=networkMenu()+`<h1>${spatialTitle(true)}</h1><div class="graphFilters">
 <select id="scopeTime" aria-label="${libraryTitle()}">${groupNames().map((s,i)=>`<option value="${['all','six','nine'][i]}">${s}</option>`).join('')}${atlas.a.map((a,i)=>`<option value="a${a[0]}">${titleA(i)}</option>`).join('')}</select>
 ${namesSelect('timeGrade',grades(),t('Grade','Daraja','الدرجة'))}
 <form id="seekTime"><input type="search" aria-label="${searchTitle()}" placeholder="${searchTitle()}"><button>${icon('search')}</button></form></div>
 <div id="chron" class="grView"></div><div class="graphFilters"><button id="timePlay">${playName(false)}</button><output id="yearLabel"></output><input id="yrTime" aria-label="${yearUnit()}" min="1" type="range"><select id="tempo" aria-label="×"><option value="4">0.5×</option><option selected value="8">1×</option><option value="16">2×</option><option value="32">4×</option></select></div><div id="clockCard"></div>`
 let G
 function mount(){
  G?.stop()
  const v=$('#scopeTime').value,six=v==='six',earth=ilmData.earth
  const [D,T,bks,counts]=six?[earth.net6,earth.time6,atlas.a.slice(0,6).map((a,j)=>({c:DA.bk[j],s:titleA(j),y:earth.time6.au[j][0],id:a[0]}))]:cut(v)
  const end=D.end||303
  $('#yrTime').max=end
  const clear=()=>{$('#clockCard').textContent=t('Each dot marks a death year or its estimate.','Nuqtalar ma’lum yoki taxminiy vafot yillarini bildiradi.','كل نقطة عند سنة الوفاة أو تقديرها.')}
  const select=k=>{if(!k||!nodeIndex.has(k))return clear();G.select(k,true);$('#clockCard').innerHTML=focusPerson(k)+' · '+esc(G.date(k))}
  G=Timeline.mount($('#chron'),D,T,{cls:nclass,indirect:()=>false,name:nm,size:(k,b=-1)=>six?nar(k)?.[b<0?6:b+7]||0:counts[ixA.get(k)],books:bks,onpick:select,onclear:clear,hover:k=>{$('#chron').title=nodeIndex.has(k)?nm(k):''},inset:()=>({t:20,b:56,l:15,r:15}),onyear:y=>{$('#yrTime').value=y;$('#yearLabel').textContent=fmt(y)+' '+yearUnit()},onplay:p=>$('#timePlay').textContent=playName(p)})
  G.speed(+$('#tempo').value);G.setYear(end)
  const grade=$('#timeGrade').value
  G.filter(-1,k=>(!counts||counts[ixA.get(k)])&&(grade===''||nclass(k)===classes[+grade]))
  $('#seekTime').onsubmit=e=>{e.preventDefault();const i=matchesFor($('#seekTime input').value,newView()).find(j=>!counts||counts[j]);if(i!=null)select(people[i][0]);else toast(t('No match','Topilmadi','لا نتيجة'))}
  $('#chron [data-shot]').onclick=()=>saveGraph(spatialTitle(true),G.shot)
  clear()
 }
 $('#scopeTime').onchange=$('#timeGrade').onchange=mount
 $('#timePlay').onclick=()=>G.playing()?G.stop():G.start()
 $('#yrTime').oninput=e=>{G.stop();G.setYear(+e.target.value)}
 $('#tempo').onchange=e=>G.speed(+e.target.value)
 cleanup=()=>G?.stop()
 mount()
}



// Orbit adapted from Madarat by Muhammad Abu Abdullah.
function orbitName(a){
 const i=({'مالك':6,'الشافعي':17,'أحمد بن حنبل':7,'البخاري':0,'مسلم':1,'أبو داود':2,'الترمذي':3,'النسائي':4,'ابن ماجه':5,'الطبراني':22,'البيهقي':13})[a]
 return i===undefined?a:titleA(i)
}
'use strict';
/* الشبكة ثلاثية الأبعاد في الواجهات: محرك واحد للرئيسية ومدارات القرآن ومدارات الحديث.
   الحديث: كل نقطة راوٍ، والطبقات مدارات حول اسم النبي ﷺ (الاسم مكتوبًا فقط). القرآن: كل نقطة آية، وكل مجموعة سورة بترتيب المصحف.
   تتحرك مع الفأرة أو السحب وتقف إذا وقف الزائر. البيانات: /home.json من scripts/home_data.py، و/shared/net-quran.json من scripts/quran_home.py. */
window.Orbit = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ar = (n) => fmt(n), noise = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }, RIM = 1.2;
  const get=async u=>(await data('wind'))[u.includes('net-quran')?'q':'h'];
  const circle = (O, r, y, w, g, h, ox = 0, oz = 0, n = 180) => { for (let j = 0; j < n; j++) for (const q of [j, j + 1]) { const a = q / n * TAU, x = ox + Math.cos(a) * r, z = oz + Math.sin(a) * r; O.push(Math.hypot(x, z), Math.atan2(z, x), y, w, g, h); } };
  const links = (at, pts, e, w) => { const L = []; for (let j = 0; j < e.length; j += 3) for (const s of [0, 1]) { const i = e[j + s]; L.push(...at[i], w(e[j + 2]), pts[i * 6 + 4], pts[i * 6 + 5]); } return L; };

  const SHAPE = {
    /* كل طبقة مدار من خمسة صفوف، والرواة موزعون عليها بالتساوي بترتيب زواياهم. */
    async hadith() {
      const D = await get('/home.json?v=1'), EDGE = [.14, .3, .47, .64, .81, .99, 1.09], n = D.p.length / 3, V = new Float32Array(n * 6), at = [], rings = Array.from({ length: 6 }, () => []), O = [];
      const hue = (r) => (r < .42 ? clamp((r - .1) / .32, 0, 1) / 2 : .5 + clamp((r - .42) / .53, 0, 1) / 2), put = (i, r, a, y, w, k, h = hue(r)) => { at[i] = [r, a, y]; V.set([r, a, y, w, k, h], i * 6); };
      for (let i = 0; i < n; i++) if (D.p[i * 3] < 6) rings[D.p[i * 3]].push(i);
      rings.forEach((l, k) => { l.sort((a, b) => D.p[a * 3 + 1] - D.p[b * 3 + 1]); const wide = EDGE[k + 1] - EDGE[k]; l.forEach((i, j) => put(i, EDGE[k] + wide * (.08 + .66 * ((j * 3 % 5) + noise(i) * .5) / 4.5), (j + .5) / l.length * TAU, (noise(i + 9) - .5) * .1 * (1.2 - EDGE[k]), D.p[i * 3 + 2], k)); });
      D.a.forEach(([i], j) => put(i, RIM, -Math.PI / 2 + j / D.a.length * TAU, 0, 3000, 6, 0));
      EDGE.slice(1, 6).forEach((r, k) => circle(O, r, 0, .55, k, hue(r))); circle(O, RIM, 0, 1, 6, 0);
      const SHOW = new Set(['مالك', 'الشافعي', 'أحمد بن حنبل', 'البخاري', 'مسلم', 'أبو داود', 'الترمذي', 'النسائي', 'ابن ماجه', 'الطبراني', 'البيهقي']), c = D.c;
      return { centre: hub(), V, O, L: links(at, V, D.e, (w) => Math.min(1, w / 90)), at, web: 1, names: D.a.filter((a) => SHOW.has(a[1])).map(([i, t]) => [i, orbitName(t), 6]), steps: [
        [t("All","Barchasi",'الكل'),t(`Each point represents one of ${ar(D.s.nar)} narrators in this collection.`,`Har bir nuqta ushbu to‘plamdagi ${ar(D.s.nar)} roviydan birini bildiradi.`,`كل نقطة راوٍ نقل الحديث إلى من بعده، وهنا ${ar(D.s.nar)} راويًا من أسانيد كتبنا، وليسوا كل رواة الحديث.`), {}],
        [t("Companions","Sahobalar",'الصحابة'),t(`${ar(c[0])} Companions in the network transmitted from the Prophet ﷺ.`,`Tarmoqdagi ${ar(c[0])} sahoba Payg‘ambarimiz ﷺ dan rivoyat qilgan.`,`${ar(c[0])} صحابيًا في رسمنا، سمعوا من النبي ﷺ ونقلوا عنه.`), { l: 0, zoom: 1.75, k: 1 }],
        [t("Successors","Tobeinlar",'التابعون'),t(`Successors and their contemporaries · ${ar(c[1]+c[2])}`,`Tobeinlar va ularning zamondoshlari · ${ar(c[1]+c[2])}`,`أخذوا عن الصحابة. ومعهم من عاصرهم من الطبقات التي تليهم، وعددهم ${ar(c[1] + c[2])} راويًا.`), { l: 1.5, zoom: 1.3, k: .86 }],
        [t("Later generations","Keyingi avlodlar",'من بعدهم'),t(`Later narrators and teachers of the imams · ${ar(c[3]+c[4]+c[5])}`,`Taba tobeinlar va imomlarning ustozlari · ${ar(c[3]+c[4]+c[5])}`,`أتباع التابعين وشيوخ الأئمة: ${ar(c[3] + c[4] + c[5])} راويًا حملوا الحديث إلى البلاد.`), { l: 4, zoom: 1.04 }],
        [t("Imams","Imomlar",'الأئمة'),t(`The outer ring contains the ${ar(D.a.length)} authors.`,`Tashqi halqada ${ar(D.a.length)} nafar muallif bor.`,`${ar(D.a.length)} إمامًا أصحاب الكتب، على المدار الأخير.`), { l: 6, zoom: .9, k: .95 }]] };
    },
    /* السور مجموعات على مدارات من المركز إلى الخارج، ومساحة كل سورة بعدد آياتها. المكي ذهبي، والمدني أزرق. */
    async quran() {
      const D = await get('/shared/net-quran.json?v=1'), S = D.l.map((c, s) => ({ s, c, r: .62 * Math.sqrt(c) + .7 })), rows = []; let R = 11, i0 = 0; for (const q of S) { q.i = i0; i0 += q.c; }
      for (let k = 0; k < 114;) { const l = [S[k++]]; let m = l[0].r, w = 2 * m + 1; while (k < 114) { const q = S[k], M = Math.max(m, q.r); if (w + 2 * q.r + 1 > TAU * (R + M) * .96) break; w += 2 * q.r + 1; m = M; l.push(q); k++; }
        const mid = R + m, rest = (TAU * mid - w) / l.length; let a = -Math.PI / 2; for (const q of l) { const h = (q.r + (1 + rest) / 2) / mid; a += h; q.x = Math.cos(a) * mid; q.z = Math.sin(a) * mid; a += h; } rows.push(mid); R += 2 * m + 1.6; }
      const f = 1.09 / R, V = new Float32Array(i0 * 6), at = [], O = [];
      for (const q of S) { const g = D.m[q.s] ? 0 : 2, h = g ? 1 : 0, y = (noise(q.s) - .5) * .09; for (let j = 0; j < q.c; j++) { const a = j * 2.39996, r = .62 * Math.sqrt(j + .5), x = (q.x + Math.cos(a) * r) * f, z = (q.z + Math.sin(a) * r) * f, i = q.i + j; at[i] = [Math.hypot(x, z), Math.atan2(z, x), y + .035 * (1 - (r / q.r) ** 2)]; V.set([...at[i], 34, g, h], i * 6); } circle(O, q.r * f, y, .8, g, h, q.x * f, q.z * f, 28); }
      rows.forEach((r) => circle(O, r * f, 0, .3, 1, .5)); circle(O, RIM, 0, 1, 1, 0);
      const su = S.flatMap((q) => Array(q.c).fill(q.s)), far = []; for (let j = 0; j < D.e.length; j += 3) if (su[D.e[j]] !== su[D.e[j + 1]]) far.push(D.e[j], D.e[j + 1], D.e[j + 2]);
      const NAMES = new Set([2, 3, 4, 5, 9, 24, 33, 7, 12, 18, 19, 20, 26, 36, 55]), meccan = D.m.filter((x) => x).length;
      return { centre: t('Quran','Qur’on','القرآن الكريم'), V, O, L: links(at, V, far, (s) => s / 100), at, web: .55, names: S.filter((q) => NAMES.has(q.s + 1)).map((q) => [q.i, suraName(q.s), D.m[q.s] ? 0 : 2]), steps: [
        [t("All","Barchasi",'الكل'),t(`One point per verse, one circle per surah, in Quran order from the centre out.`,`Har nuqta bir oyat, har doira bir sura. Markazdan tashqariga qarab Mushaf tartibida joylashgan.`,`كل نقطة آية، وكل دائرة سورة. والسور بترتيب المصحف من المركز إلى الخارج.`), {}],
        [t("Meccan","Makkiy",'المكي'),t(`${ar(meccan)} Meccan surahs in gold. Scholars differ over some classifications.`,`${ar(meccan)} makkiy sura oltin rangda. Ayrim suralar borasida ulamolar turli fikr bildirgan.`,`${ar(meccan)} سورة مكية بالذهبي. وفي بعض السور خلاف بين العلماء.`), { l: 0, k: .95 }],
        [t("Medinan","Madaniy",'المدني'),t(`${ar(114-meccan)} Medinan surahs in blue.`,`${ar(114-meccan)} madaniy sura ko‘k rangda.`,`${ar(114 - meccan)} سورة مدنية بالأزرق. وفي بعض السور خلاف بين العلماء.`), { l: 2, k: .95 }],
        [t("Similar verses","O‘xshash oyatlar",'المتشابهات'),t(`Each thread joins similarly worded verses in different surahs.`,`Har bir chiziq turli suralardagi lafzi o‘xshash oyatlarni bog‘laydi.`,'كل خيط يصل بين آيتين متقاربتين في اللفظ من سورتين، وهي التي يحتاج الحافظ إلى تمييزها.'), { web: 3.2, k: 1.05 }]] };
    },
  };

  const HEAD = `attribute vec3 p,q;uniform float open,turn,tilt,size,px,spot;uniform vec2 asp,mid;uniform vec3 c0,c1,c2;varying vec4 col;
  vec4 cam(){float o=clamp(open*1.7-p.x*.6,0.,1.);o=o*o*(3.-2.*o);float r=p.x*o,t=p.y+turn+(1.-o)*1.5;vec3 v=vec3(cos(t)*r,p.z*o,sin(t)*r);float C=cos(tilt),S=sin(tilt);v=vec3(v.x,v.y*C-v.z*S,v.y*S+v.z*C);float w=2.6+v.z;return vec4(v.xy*2.6*size*asp+mid*w,0.,w);}
  vec3 hue(){return q.z<.5?mix(c0,c1,q.z*2.):mix(c1,c2,q.z*2.-1.);}
  float near(){return spot<0.?1.:1.-.86*clamp(abs(q.y-spot)-.55,0.,1.);}`;
  const TONE = { dark: ['#f6cd73', '#f1f5f7', '#78b9ea'], light: ['#a56c00', '#3c5c70', '#1e6aa6'] }; for (const k in TONE) TONE[k] = TONE[k].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

  /** stage: العنصر الذي يُرسم فيه. nets: [{ kind, box }]، وbox مكان كل شبكة داخل stage. */
  async function mount(stage, nets) {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const all = await Promise.all(nets.map((n) => SHAPE[n.kind]())); if (!stage.isConnected) return null;
    const layer = document.createElement('div'); layer.className = 'olay'; layer.setAttribute('aria-hidden', 'true'); layer.append(cv); stage.prepend(layer);
    const N = nets.map((n, j) => { const d = all[j], tag = (t, c) => { const b = document.createElement('b'); b.textContent = t; b.className = c; layer.append(b); return b; }; return { ...n, ...d, pose: {}, S: null, turn: 0, spin: 0, wait: j * 250, open: calm ? 1 : 0, names: d.names.map(([i, t, l]) => [i, tag(t, 'otag'), l]), label: tag(d.centre, 'ocentre') }; });
    const api = { steps: N.map((n) => n.steps), set(j, pose) { N[j].pose = pose; ask(); } }; if(!g)return flatOrbits(N,layer,cv);
    const prog = (vs, fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, HEAD + vs], [g.FRAGMENT_SHADER, 'precision mediump float;varying vec4 col;uniform float glow;' + fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('webgl'); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p, u, a: ['p', 'q'].map((k) => g.getAttribLocation(p, k)) }; };
    const dots = prog('void main(){gl_Position=cam();float z=gl_Position.w,s=(q.y>5.5?9.:1.5+pow(q.x,.42)*.36);gl_PointSize=clamp(s*px*2.6/z*(.75+.25*size),1.3*px,22.*px);col=vec4(hue(),near()*clamp(1.8-z*.36,.4,1.)*smoothstep(.05,.6,open));}', 'void main(){float d=length(gl_PointCoord-.5)*2.,a=mix(smoothstep(1.,.55,d),smoothstep(1.,0.,d)*.5+smoothstep(.5,.2,d)*.8,glow)*col.a;gl_FragColor=vec4(col.rgb*a,a);}');
    const line = prog('uniform float force;void main(){gl_Position=cam();col=vec4(hue(),min(1.,q.x*force)*near()*smoothstep(.55,1.,open));}', 'void main(){gl_FragColor=vec4(col.rgb*col.a,col.a);}');
    const buf = (x) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, x instanceof Float32Array ? x : new Float32Array(x), g.STATIC_DRAW); return [b, x.length / 6]; }; for (const n of N) { n.B = { dots: buf(n.V), web: buf(n.L), ring: buf(n.O) }; n.V = n.L = n.O = null; }
    g.enable(g.BLEND);
    let W = 1, H = 1, dpr = 1, raf = 0, last = 0, mx = 0, my = 0, live = true, dead = false;
    const place = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };
    const draw = (t) => {
      raf = 0; if (dead) return; const real = Math.max(1, t - last || 16), dt = Math.min(400, real), light = root.classList.contains('light'), C = TONE[light ? 'light' : 'dark'], e = calm ? 1 : 1 - Math.exp(-dt / 170); let more = false; last = t;
      g.blendFuncSeparate(g.ONE, light ? g.ONE_MINUS_SRC_ALPHA : g.ONE, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (const n of N) {
        if (n.wait > 0 && !calm) { n.wait -= real; more = true; } else if (n.open < 1) { n.open = Math.min(1, n.open + real / 2400); more = true; }
        if (Math.abs(n.spin) > .00002 && !n.held) { n.turn += n.spin * dt; n.spin *= Math.exp(-dt / 420); more = true; }
        const { l = -1, zoom = 1, k = .72, web = 1 } = n.pose, b = n.rect, want = { s: Math.min(b.w * .86, b.h * 1.02) / (RIM * 1.06) / H * zoom, k: clamp(k + my * .12, .3, 1.4), r: n.turn + mx * .2, web, x: (b.x + b.w / 2) / W * 2 - 1, y: 1 - (b.y + b.h / 2) / H * 2 }, S = (n.S ||= { ...want });
        for (const q in want) { const d = want[q] - S[q]; if (Math.abs(d) > .0004 && !(n.held && q === 'r')) { S[q] += d * e; more = true; } else S[q] = want[q]; }
        const pass = (P, [bf, count], mode, force) => { const u = P.u; g.useProgram(P.p); g.bindBuffer(g.ARRAY_BUFFER, bf); P.a.forEach((a, i) => { g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 3, g.FLOAT, false, 24, i * 12); }); g.uniform1f(u.open, n.open); g.uniform1f(u.turn, S.r); g.uniform1f(u.tilt, -S.k); g.uniform1f(u.size, S.s); g.uniform1f(u.px, dpr * clamp(b.w / 560, .66, 1)); g.uniform1f(u.spot, l); g.uniform2f(u.asp, H / W, 1); g.uniform2f(u.mid, S.x, S.y); C.forEach((c, i) => g.uniform3f(u['c' + i], ...c)); g.uniform1f(u.glow, light ? 0 : 1); if (u.force) g.uniform1f(u.force, force); g.drawArrays(mode, 0, count); };
        pass(line, n.B.ring, g.LINES, light ? .5 : .34); pass(line, n.B.web, g.LINES, (light ? .3 : b.w > 480 ? .17 : .1) * n.web * S.web); pass(dots, n.B.dots, g.POINTS);
        /* الأسماء عناصر عادية فوق الرسم، فتبقى حادة. */
        const cx = (S.x + 1) / 2 * W, cy = (1 - S.y) / 2 * H, used = [], hit = (x, y, w, h) => used.some((q) => Math.abs(x - q[0]) < (w + q[2]) / 2 + 4 && Math.abs(y - q[1]) < (h + q[3]) / 2 + 3);
        n.label.style.fontSize = clamp(S.s * H * (n.kind === 'quran' ? .03 : .034), 13, 30) + 'px'; place(n.label, cx, cy); used.push([cx, cy, n.label.offsetWidth, n.label.offsetHeight]);
        for (const [i, el, group] of n.names) {
          if (l !== group || n.open < 1) { el.style.opacity = 0; continue; }
          const [r, a] = n.at[i], th = a + S.r, x = Math.cos(th) * r, z = Math.sin(th) * r, y = z * Math.sin(S.k), f = 2.6 * S.s / (2.6 + z * Math.cos(S.k)) * H / 2, w = el.offsetWidth, h = el.offsetHeight, X = clamp(cx + x * f, w / 2 + 2, W - w / 2 - 2), Y = clamp(cy - y * f + (y > 0 ? -18 : 18), h / 2 + 2, H - h / 2 - 2);
          if (hit(X, Y, w, h)) { el.style.opacity = 0; continue; } used.push([X, Y, w, h]); el.style.opacity = 1; place(el, X, Y);
        }
      }
      layer.classList.add('on'); if (more) ask();
    };
    const ask = () => { if (!raf && live && !dead && !document.hidden) raf = requestAnimationFrame(draw); };
    const size = () => {
      if (!stage.isConnected) { dead = true; ro.disconnect(); io.disconnect(); g.getExtension('WEBGL_lose_context')?.loseContext(); for (const [t, k, f] of on) t.removeEventListener(k, f); return; }
      const R = stage.getBoundingClientRect(); W = R.width || 1; H = R.height || 1; dpr = Math.min(devicePixelRatio || 1, W > 820 ? 2 : 1.75); cv.width = W * dpr; cv.height = H * dpr; for (const n of N) { const b = n.box.getBoundingClientRect(); n.rect = { x: b.left - R.left, y: b.top - R.top, w: b.width, h: b.height }; n.S = null; } ask();
    };
    const on = [], listen = (t, k, f) => { t.addEventListener(k, f, { passive: true }); on.push([t, k, f]); }, ro = new ResizeObserver(size), io = new IntersectionObserver(([x]) => { live = x.isIntersecting; last = performance.now(); ask(); });
    if (!calm) listen(window, 'pointermove', (e) => { if (e.pointerType === 'touch' || !live) return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; ask(); });
    listen(window, 'madarat:read', ask); listen(document, 'visibilitychange', () => { last = performance.now(); ask(); });
    if (stage.hasAttribute('data-drag')) for (const n of N) {
      let x = 0, t = 0; const box = n.box; box.style.touchAction = 'pan-y';
      box.addEventListener('pointerdown', (e) => { n.held = true; n.spin = 0; x = e.clientX; t = e.timeStamp; box.setPointerCapture(e.pointerId); });
      box.addEventListener('pointermove', (e) => { if (!n.held) return; const d = (x - e.clientX) * -.006, ms = Math.max(1, e.timeStamp - t); n.turn -= d; n.spin = calm ? 0 : clamp(-d / ms, -.004, .004); x = e.clientX; t = e.timeStamp; ask(); });
      for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, (e) => { if (e.timeStamp - t > 90) n.spin = 0; n.held = false; ask(); });
    }
    cv.addEventListener('webglcontextlost', () => { dead = true; layer.classList.add('flat'); }); last = performance.now(); ro.observe(stage); for (const n of N) ro.observe(n.box); io.observe(stage); size();
    /* لو أبطأ المتصفح الرسم، تظهر الشبكة كاملة بعد ثوانٍ على أي حال. */
    setTimeout(() => { if (dead || !live || document.hidden || N.every((n) => n.open === 1 && n.S)) return; for (const n of N) { n.open = 1; n.S = null; } cancelAnimationFrame(raf); draw(performance.now()); }, 4500);
    return api;
  }

  /** واجهة القسم: كلام القسم، وبجواره الشبكة وأزرار طبقاتها. */
  const html = (kind, text) => `<section class="ohero"><div class="ot">${text}</div><div class="og"><div class="ostage" data-drag data-kind="${kind}"><div class="obox"></div></div><div class="osteps" role="group" aria-label="${t('Network layers','Tarmoq qatlamlari','ماذا تعرض الشبكة؟')}"></div><p class="osay" role="status"></p></div></section>`;
  const hero = async (root) => {
    const stage = root.querySelector('.ostage'); if (!stage) return;
    const net = await mount(stage, [{ kind: stage.dataset.kind, box: stage.querySelector('.obox') }]).catch((e) => { console.error(e); return null; }); if (!net) return;
    const steps = net.steps[0], bar = root.querySelector('.osteps'), say = root.querySelector('.osay');
    bar.innerHTML = steps.map(([t], i) => `<button type="button" aria-pressed="${!i}">${t}</button>`).join(''); say.textContent = steps[0][1];
    bar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = [...bar.children].indexOf(b); [...bar.children].forEach((x) => x.setAttribute('aria-pressed', x === b)); say.textContent = steps[i][1]; net.set(0, steps[i][2]); };
  };
  return { mount, html, hero };
})();

function flatOrbits(N,layer,cv){
 const g=cv.getContext('2d'),n=N[0],box=n.box
 let tilt=.72,scale=0,spin=0,lastX=0,raf,pose={},active=false
 const draw=()=>{
  if(!layer.isConnected)return
  const w=layer.clientWidth,h=layer.clientHeight,d=Math.min(devicePixelRatio,2)
  cv.width=w*d;cv.height=h*d;g.scale(d,d)
  const want=pose.zoom||1,k=pose.k||.72,f=matchMedia('(prefers-reduced-motion:reduce)').matches?1:.11
  scale+=(want-scale)*f;tilt+=(k-tilt)*f
  const r=Math.min(w*.35,h*.42)*scale
  const point=([a,b,c])=>[w/2+Math.cos(b+spin)*a*r,h/2-(Math.sin(b+spin)*a*Math.sin(tilt)+c)*r]
  const colors=['#ffce72','#acacfd','#7bbcff','#ae8efa','#71e5da','#86bbff','#ffeea4']
  g.strokeStyle='#a69af6';g.globalAlpha=pose.web?.28:.045;g.beginPath()
  for(let j=0;j<n.L.length;j+=12){g.moveTo(...point(n.L.slice(j,j+3)));g.lineTo(...point(n.L.slice(j+6,j+9)))}g.stroke()
  n.at.forEach((p,i)=>{const [x,y]=point(p),l=n.V[i*6+4];g.fillStyle=colors[l];g.globalAlpha=pose.l==null||Math.abs(l-pose.l)<1.1?.92:.11;const a=l===6?6:1.7;g.fillRect(x,y,a,a)})
  const used=[]
  for(const [i,el,l] of n.names){
   const [x,y]=point(n.at[i]);el.style.opacity=used.some(([a,b])=>Math.abs(x-a)<95&&Math.abs(y-b)<26)||x<28||x>w-28||y<12||y>h-12||pose.l!=null&&Math.abs(pose.l-l)>1.1?0:1
   if(+el.style.opacity)used.push([x,y]);el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`
  }
  n.label.style.transform=`translate(${w/2}px,${h/2}px) translate(-50%,-50%)`
  if(Math.abs(want-scale)+Math.abs(tilt-k)>.001)ask()
 }
 function ask(){cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}
 box.onpointerdown=e=>{lastX=e.clientX;active=true;box.setPointerCapture(e.pointerId)}
 box.onpointermove=e=>{if(active){spin+=(e.clientX-lastX)*.007;lastX=e.clientX;ask()}}
 box.onlostpointercapture=()=>active=false
 const ro=new ResizeObserver(()=>layer.isConnected?ask():ro.disconnect());ro.observe(layer);ask()
 return {steps:[n.steps],set:(_,p)=>{pose=p;ask()}}
}
document.addEventListener('toggle',event=>{
 const pane=event.target
 if(!pane.matches?.('details.chain'))return
 const host=pane.querySelector('.chainMap')
 if(!host)return
 if(!pane.open){host.replaceChildren();return}
 const paths=JSON.parse(pane.dataset.paths)
 const names=new Map()
 const routes=paths.map((path,r)=>path.map((ids,j)=>{
 const k=ids.every(i=>typeof i==='number'&&i>0)?ids.join('_'):'q'+r+'_'+j
 names.set(k,ids);return k
 })).filter(p=>p.length)
 if(!routes.length)return
 host.innerHTML=`<div class="graphFilters"><button data-run>${playName(false)}</button><button data-again>↻ ${allOption()}</button><span class="who"></span></div><div class="grView"></div>`
 const box=host.lastElementChild,bar=host.querySelector('[data-run]'),info=host.querySelector('.who')
 const label=v=>typeof v==='string'?v:v>0?actor(v):noName()+(v<0?' · '+actor(-v)+' ?':'')
 let timer,index=0
 function stop(){clearInterval(timer);timer=0;bar.textContent=playName(false)}
 const keys=Array.from(names.keys())
 function select(k){chart.through(k);chart.show(k);info.innerHTML=names.get(k).map(i=>i>0&&nodeIndex.has(i)?focusPerson(i):esc(label(i))).join(' / ')}
 const chart=Graph.mount(box,routes,{fill:true,free:()=>true,onpick:k=>{stop();select(k)},node:k=>{
 const text=esc(names.get(k).map(label).join(' / '));return {cls:'',html:`<b dir="auto">${text}</b>`,label:text}
 }})
 host.querySelector('[data-again]').onclick=()=>{stop();index=0;chart.through(null);chart.reset();info.textContent=''}
 bar.onclick=()=>{if(timer)return stop();if(index===keys.length)index=0
 const tick=()=>{if(!box.isConnected||index>=keys.length)return stop();select(keys[index++])}
 timer=setInterval(tick,1350);bar.textContent=playName(true);tick()}
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)bar.click()
},true)


const studySections=q=>q?[
 ['dua',t('Supplications','Duolar','الأدعية')],['stories',t('Quran stories','Qur’on qissalari','القصص')],['themes',t('Quran atlas','Qur’on atlasi','أطلس القرآن')],['daily',t('Daily reading','Kunlik tilovat','الورد اليومي')]
]:[['plan',t('Daily hadith','Kunlik hadis','وردي')],['review',t('Check a report','Rivoyatni tekshirish','تحقّق من حديث')],['grades',t('Hadith grades','Hadis darajalari','درجات الحديث')],['terms',t('Terminology','Istilohlar','مصطلح الحديث')],['quiz',t('Test yourself','O‘zingizni sinang','اختبر نفسك')]]
const studyLinks=(q,active)=>`<div class="pills studyNav">${studySections(q).map(([id,s])=>`<a href="#read/${id}" ${active===id?'aria-current="page"':''}>${s}</a>`).join('')}</div>`
const srcText=x=>x?`<p lang="ar" dir="rtl" class="srcText">${esc(x)}</p>`:''
const ayatRef=i=>`<a href="#quron/${Math.floor(i/1000)}/${i%1000}">${suraName(Math.floor(i/1000)-1)} · ${fmt(i%1000)}</a>`
const sourceRef=([i,j,n])=>`<a href="#kitob/${i}/${j}">${titleB(i)} · ${esc(n)} ↗</a>`
const criticalRow=async j=>(await part('crit'+Math.floor(j/200)))[j%200]
const textSource=(id,page)=>`<a href="https://shamela.ws/book/${+id}/${+page}" target="_blank" rel="noopener">${fmt(id)} / ${fmt(page)} ↗</a>`
function reportUI(d,row){
 const [code,id,head,text,notes,grade,parallel]=row,b=d.wb.find(x=>x[0]===code)
 return `<article><h3 lang="ar" dir="rtl">${esc(b[1])} · ${esc(b[2])}</h3>${srcText(head)}${srcText(text)}${grade?`<strong dir="rtl" lang="ar">${esc(grade)}</strong>`:''}${srcText(notes)}${textSource(b[4],id)} ${parallel==null?'':madLink('h-'+parallel,t('Compare wording','Lafzlarni solishtiring','قارن اللفظ'))}</article>`
}
async function moreStudy(key,n,run){
 const isQ=studySections(true).some(([k])=>k===key),d=await data('study2')
 const q=isQ?await data('quran'):null
 if(run!==version)return
 const caption=studySections(isQ).find(([k])=>k===key)?.[1]||''
 main.innerHTML=back(isQ?'falak':'hadis',isQ?project(1)[0]:libraryTitle())+studyLinks(isQ,key)+`<h1>${caption}</h1><section id="shelf" class="reading"></section>`
 const el=$('#shelf')
 const ranges=a=>(a||[]).map(([x,y])=>`<details><summary>${ayatRef(x)}${y>x?' – '+fmt(y%1000):''}</summary>${srcText(q[Math.floor(x/1000)-1]?.slice(x%1000-1,y%1000).join(' '))}</details>`).join('')
 const extra=a=>Array.isArray(a)?a.map(extra).join(''):typeof a==='object'&&a?Object.values(a).map(extra).join(''):srcText(a)
 const paginate=(l,fn,box,limit=12)=>{
  box.replaceChildren()
  const more=document.createElement('button');more.textContent=t('Load more','Yana ko‘rsatish','المزيد');box.append(more)
  let j=0
  more.onclick=()=>{more.insertAdjacentHTML('beforebegin',l.length?l.slice(j,j+limit).map(fn).join(''):notFound());j+=limit;more.hidden=j>=l.length}
  more.click()
 }
 function searchTable(rows,fn,prompt=searchTitle()){
  el.innerHTML=searchBox(prompt)+'<output></output><div id="entries"></div>'
  const render=()=>{const qs=norm($('#q').value).split(/\s+/).filter(Boolean),l=rows.filter(v=>qs.every(s=>norm(JSON.stringify(v)).includes(s)))
   el.querySelector('output').textContent=fmt(l.length);paginate(l,fn,$('#entries'))}
  $('#q').oninput=render;render()
 }
 if(key==='terms')return searchTable(d.lessons,([g,name,def,txt,b,p])=>`<details><summary dir="rtl" lang="ar">${esc(name)} · ${esc(g)}</summary>${srcText(def)}${srcText(txt)}${textSource(b,p)}</details>`)
 if(key==='dua')return searchTable(d.duas.flatMap(g=>g.list.map(v=>({...v,type:g.t}))),v=>`<details><summary dir="rtl" lang="ar">${esc([v.who,v.t].filter(Boolean).join(' · '))}</summary>${srcText(v.type)}${srcText(v.state)}${srcText(v.ask)}${ranges(v.r)}${srcText(v.ans)}${ranges(v.ar)}${extra([v.note,v.kh,v.src])}${v.story?`<a href="#read/stories/${encodeURIComponent(v.story)}">${studySections(true)[1][1]}</a>`:''}</details>`)
 if(key==='stories'){
  const v=d.stories.find(x=>x.id===n)
  if(!v)return searchTable(d.stories,o=>link('read/stories/'+o.id,o.t,fmt(o.ev.length)))
  el.innerHTML=`<h2 lang="ar" dir="rtl">${esc(v.t)}</h2>${srcText(v.sum)}${srcText(v.note)}<div class="graphFilters"><button id="before">−</button><output></output><button id="after">+</button><button id="flow"></button></div><div id="event"></div>
   <details><summary>${t('People and places','Shaxslar va joylar','الأشخاص والأماكن')}</summary>${extra([v.who,v.at,v.phases])}</details>
   ${v.kh?.length?`<details><summary>${t('Scholarly views','Ulamolar fikri','أقوال العلماء')}</summary>${extra(v.kh)}</details>`:''}
   ${(v.near||[]).map(id=>d.stories.find(x=>x.id===id)).filter(Boolean).map(o=>link('read/stories/'+o.id,o.t)).join('')}`
  let i=0,clock
  const stop=()=>{clearInterval(clock);clock=null;$('#flow').textContent=playName(false)}
  function display(){
   const a=v.ev[i]
   $('#event').innerHTML=srcText(a.t)+srcText(a.d)+ranges(a.r)+extra(a.note)
   el.querySelector('output').textContent=fmt(i+1)+' / '+fmt(v.ev.length)
   $('#before').disabled=!i;$('#after').disabled=i===v.ev.length-1;if($('#after').disabled)stop()
  }
  $('#before').onclick=()=>{stop();i--;display()};$('#after').onclick=()=>{stop();i++;display()}
  $('#flow').onclick=()=>{if(clock)return stop();if(i===v.ev.length-1)i=0;display();if(v.ev.length===1)return;clock=setInterval(()=>{i++;display()},9000);$('#flow').textContent=playName(true)}
  cleanup=stop;stop();display();return
 }
 if(key==='themes'){
  const a=d.atlas,tags=Object.keys(a.o),id=tags[Number(n)]
  const pick=k=>tags.includes(k)?`<a href="#read/themes/${tags.indexOf(k)}">${esc(k.replaceAll('_',' '))}</a>`:esc(k.replaceAll('_',' '))
  if(!id)return searchTable(tags,k=>`<div class="row">${pick(k)} <small>${fmt(a.o[k][1].length)}</small></div>`)
  el.innerHTML=`<h2 dir="rtl" lang="ar">${pick(id)} · ${esc(a.species[id]||'')}</h2><div class="pills">${a.o[id][1].map(ayatRef).join('')}</div>`+
    [a.relations,a.scenes].map((arr,i)=>`<h3>${i?t('Scenes','Voqealar','المشاهد'):t('Relationships','Aloqalar','العلاقات')}</h3>`+arr.filter(o=>o[3].includes(a.aliases[id]||id)).map(([x,y,s,z])=>srcText(s)+ranges([[x,y]])+`<div class="pills">${z.map(pick).join('')}</div>`).join('')).join('');return
 }
 if(key==='daily'){
  const verses=q.flatMap((s,i)=>s.map((v,j)=>[(i+1)*1000+j+1,v]))
  function render(){
   const k=state.daily||0
   el.innerHTML=`<progress value="${k}" max="${verses.length}"></progress> ${fmt(k)} / ${fmt(verses.length)}<div class="graphFilters"><button id="prior" ${k?'':'disabled'}>−</button><button id="done">${k===verses.length?t('Start again','Boshidan','من البداية'):t('Mark as read','O‘qildi','تمّت القراءة')}</button></div>`+verses.slice(k,k+10).map(([x,v])=>ayatRef(x)+srcText(v)).join('')
   $('#done').onclick=()=>{state.daily=k===verses.length?0:Math.min(k+10,verses.length);save();render()}
   $('#prior').onclick=()=>{state.daily=Math.max(0,Math.ceil(k/10)*10-10);save();render()}
  }
  return render()
 }
 if(key==='plan')return hadithPlan(el)
 if(key==='quiz')return quizUI(el,d)
 const note=t('A collection title alone does not establish a grade. Read the commentary for the specific report.','Kitob nomi hukmni belgilamaydi. Aynan shu rivoyatga yozilgan izohni o‘qing.','لا يُحكم على الحديث من عنوان الكتاب وحده. اقرأ التعليق على الرواية.')
 if(key==='grades'){
  const names=t(['Weak','Very weak','Fabricated'],['Zaif','Juda zaif','To‘qima'],['ضعيف','ضعيف جدًا','موضوع'])
  el.innerHTML=`<p>${t('Al-Albani’s assessments in the four Sunan. Other scholars may differ.','To‘rt Sunandagi Alboniy hukmlari. Boshqa olimlar fikri farq qilishi mumkin.','أحكام الألباني في السنن الأربعة وقد يخالفه غيره.')}</p><select id="gradeSelect" aria-label="${caption}">${names.map((s,i)=>`<option value="${'dzw'[i]}">${s} · ${fmt(d.grades['dzw'[i]].length)}</option>`).join('')}</select><div id="graded"></div>`
  const render=()=>paginate(d.grades[$('#gradeSelect').value],ref=>`<div class="row">${sourceRef(ref)}</div>`,$('#graded'),36)
  $('#gradeSelect').onchange=render;return render()
 }
 if(key==='review'){
  el.innerHTML=`<p>${note}</p><form class="graphFilters">${searchBox(t('Arabic wording','Arabcha matn','نص الحديث'))}<select id="edition" aria-label="${libraryTitle()}"><option value="-1">${allOption()} · 10 056</option>${d.wb.map(([k,s,a,,,,c],i)=>`<option value="${i}">${esc(s)} · ${esc(a)} · ${fmt(c)}</option>`).join('')}</select><button>${searchTitle()}</button></form><div id="also"></div><output></output><div id="supp"></div>`
  let turn=0
  const render=async()=>{
   const seq=++turn,b=d.wb[+$('#edition').value],target=$('#supp'),qs=norm($('#q').value).split(/\s+/).filter(Boolean)
   const begin=b?b[5]:0,end=b?begin+b[6]:10056
   target.textContent='…'
   $('#also').innerHTML=qs.length?link('izlash/atlas/'+encodeURIComponent($('#q').value),libraryTitle()+' ↗'):''
   const found=[]
   for(let j=Math.floor(begin/200);j<Math.ceil(end/200);j++){
    const rows=await part('crit'+j)
    if(!el.isConnected||seq!==turn)return
    rows.forEach((v,k)=>{const i=j*200+k;if(i>=begin&&i<end&&qs.every(x=>norm(v[3]).includes(x)))found.push(v)})
    if(!qs.length&&found.length>=12)break
   }
   el.querySelector('output').textContent=fmt(qs.length?found.length:end-begin)
   if(qs.length)paginate(found,v=>reportUI(d,v),target,8)
   else{
    let i=begin
    target.innerHTML=`<button>${t('Load more','Yana ko‘rsatish','المزيد')}</button>`
    const btn=target.firstChild
    btn.onclick=async()=>{btn.disabled=true;const out=await Promise.all(Array.from({length:Math.min(8,end-i)},(_,j)=>criticalRow(i+j)));i+=out.length;btn.insertAdjacentHTML('beforebegin',out.map(v=>reportUI(d,v)).join(''));btn.hidden=i>=end;btn.disabled=false}
    btn.click()
   }
  }
  const safe=()=>render().catch(()=>{if(el.isConnected)$('#supp').textContent=t('Reconnect to load this edition.','Nashrni yuklash uchun internetga ulaning.','اتصل بالإنترنت لتحميل الكتاب.')})
  $('#edition').onchange=safe;el.querySelector('form').onsubmit=e=>{e.preventDefault();safe()};return safe()
 }
}


function quizUI(el,d){
 const options=t(['Reports','Terms','Missing narrator'],['Rivoyatlar','Istilohlar','Yetishmayotgan roviy'],['النصوص','المصطلحات','الراوي الناقص'])
 el.innerHTML=`<div class="graphFilters">${options.map((x,i)=>`<button data-game="${i}">${x}</button>`).join('')}</div><div id="exam"></div>`
 const box=el.lastElementChild
 const mix=a=>{a=[...a];for(let i=a.length-1;i>0;--i){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let seq=0
 const start=async mode=>{
  const run=++seq
  el.querySelectorAll('[data-game]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
  box.textContent='…'
  let round=0,score=0,questions=[]
  if(mode===0)questions=mix([0,1].flatMap(f=>mix(d.quiz.filter(x=>x[1]===f)).slice(0,5))).map(([s,f,k,ref])=>({
   prompt:srcText(s),choices:t(['Bukhari or Muslim','Graded fabricated'],['Buxoriy yoki Muslimda kelgan','To‘qima deb baholangan'],['ورد في البخاري أو مسلم','حكم العلماء بأنه موضوع']),correct:f?0:1,
   why:async()=>f?sourceRef(ref):reportUI(d,await criticalRow(k-40000))
  }))
  if(mode===1)questions=mix(d.lessons.filter(v=>v[0]!=='أساسيات')).slice(0,10).map(v=>{
   const picks=mix([v,...mix(d.lessons.filter(x=>x!==v)).slice(0,3)])
   return {prompt:srcText(v[2].replaceAll(v[1],'…')),choices:picks.map(q=>q[1]),correct:picks.indexOf(v),why:async()=>srcText(v[3])+textSource(v[4],v[5])}
  })
  if(mode===2){
   await prepareGraph()
   const block=Math.floor(Math.random()*6),rows=await part('vol0_'+block)
   for(const i of mix(rows.keys())){
    const chain=rows[i][2][0]
    if(!chain||chain.length<5||!chain.every(g=>g.length===1&&nodeIndex.has(g[0])))continue
    const ids=chain.flat(),m=1+Math.floor(Math.random()*(ids.length-2)),k=ids[m],p=people[nodeIndex.get(k)]
    const options=mix(people.filter(a=>a[2]===p[2]&&Math.abs(a[3]-p[3])<=1&&!ids.includes(a[0])&&a[7]>40))
    if(options.length<3)continue
    const picks=mix([k,...options.slice(0,3).map(x=>x[0])])
    if(new Set(picks.map(actor)).size!==4)continue
    questions.push({prompt:`<p>${ids.map((id,j)=>j===m?'❓':esc(actor(id))).join(lang==='ar'?' ← ':' → ')}</p>`,choices:picks.map(actor),correct:picks.indexOf(k),why:async()=>sourceRef([0,block*1200+i,rows[i][0]])})
    if(questions.length===10)break
   }
  }
  if(run!==seq||!box.isConnected)return
  const show=()=>{
   const item=questions[round]
   if(!item){box.innerHTML=`<h2>${fmt(score)} / ${fmt(round)}</h2><button>↻ ${studySections(false)[4][1]}</button>`;box.querySelector('button').onclick=()=>start(mode);return}
   box.innerHTML=`<progress max="${questions.length}" value="${round}"></progress> ${fmt(round+1)} / ${fmt(questions.length)} ${item.prompt}<div class="graphFilters">${item.choices.map((x,i)=>`<button dir="auto" data-answer="${i}">${esc(x)}</button>`).join('')}</div><div class="answer"></div>`
   box.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{
    box.querySelectorAll('button').forEach((z,j)=>{z.disabled=true;if(j===item.correct)z.classList.add('rightChoice')})
    const yes=i===item.correct
    if(yes)score++
    const why=await item.why().catch(()=>warning())
    if(run!==seq||!box.isConnected)return
    const a=box.lastElementChild
    a.innerHTML=`<strong>${yes?t('Correct','To‘g‘ri','صحيح'):t('Correct answer','To‘g‘ri javob','الجواب الصحيح')} · ${esc(item.choices[item.correct])}</strong><div>${why}</div><button>${t('Next','Keyingi','التالي')}</button>`
    a.querySelector('button').onclick=()=>{round++;show()}
   })
  }
  show()
 }
 el.querySelectorAll('[data-game]').forEach((b,i)=>b.onclick=()=>start(i))
 return start(0)
}



const RECITERS = [['الحصري', 'Husary_128kbps'], ['الحصري (المعلّم)', 'Husary_Muallim_128kbps'], ['العفاسي', 'Alafasy_128kbps'], ['المنشاوي', 'Minshawy_Murattal_128kbps'],
  // نسخة ١٢٨ ينقصها ملفان، فنأخذ الناقص من نسخة ٦٤.
  ['ماهر المعيقلي', 'MaherAlMuaiqly128kbps', 'Maher_AlMuaiqly_64kbps'],
  // أسرع تلاوة مكتملة آية آية (نحو نصف وقت الحصري). في آيات قليلة، مثل النساء ١٠٧، يعيد القارئ الآية.
  ['صلاح البدير (أسرع)', 'Salah_Al_Budair_128kbps'],
  // الجديد في الآخر دائمًا: اختيار الزائر محفوظ برقم الترتيب. والملفات الـ٦٢٣٦ موجودة كلها (فُحصت ١ يناير ٢٠٢٧).
  ['سعود الشريم', 'Saood_ash-Shuraym_128kbps']];
const TAFSIRS = [
  ['التفسير الميسّر', 'ar-tafsir-muyassar', 'الأسهل للبداية'],
  ['المختصر في التفسير', 'ar-tafsir-al-mukhtasar', 'شرح قصير واضح'],
  ['تفسير السعدي', 'ar-tafseer-al-saddi', 'شرح متوسط'],
  ['تفسير ابن كثير', 'ar-tafsir-ibn-kathir', 'شرح طويل بالأحاديث'],
  ['تفسير القرطبي', 'ar-tafseer-al-qurtubi', 'شرح طويل وأحكام'],
  ['إعراب الآية', 'al-i-rab-al-muyassar', 'لدارسي النحو'],
];
const GHARIB = 'al-muyassar-fi-al-gharib';
const remote = new Map();
async function tafsir(id, r) {
  const path = `${id}/${chapterNo(r)}/${verseNo(r)}.json`;
  if (remote.has(path)) return remote.get(path);
  let missing = false;
  for (const base of ['https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/', 'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/']) {
    try {
      const res = await fetch(base + path, { signal: AbortSignal.timeout(9000), referrerPolicy: 'no-referrer' });
      if (res.status === 404) { missing = true; continue; }
      if (!res.ok) continue;
      const j = await res.json();
      if ((j.ayah && +j.ayah !== verseNo(r)) || (j.surah && +j.surah !== chapterNo(r))) continue;
      const t = String(j.text || '').replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]*>/g, '')
        .replaceAll('&nbsp;', ' ').replaceAll('&quot;', '"').replaceAll('&amp;', '&').trim();
      remote.set(path, t);
      return t;
    } catch { /* نجرّب المصدر الثاني */ }
  }
  if (missing) { remote.set(path, ''); return ''; }
  return null; // null = مشكلة اتصال، و'' = لا يوجد شرح لهذه الآية
}

const tafUrl = (id, r) => (/^ar-(tafsir-muyassar|tafseer-al-saddi|tafsir-ibn-kathir|tafseer-al-qurtubi|tafsir-al-tabari|tafsir-al-baghawi)$/.test(id) ? `https://quran.com/ar/${chapterNo(r)}:${verseNo(r)}/tafsirs/${id}` : `https://github.com/spa5k/tafsir_api/blob/main/tafsir/${id}/${chapterNo(r)}/${verseNo(r)}.json`);

// Source selection and commentary lookup adapted from Madarat Quran.
const chapterNo=r=>Math.floor(r/1000),verseNo=r=>r%1000
const reciteTitle=()=>t('Listen','Tinglash','استمع')
function mountPlayer(box,s,a,last,done){
 const names=t(['Husary','Husary · Teacher','Alafasy','Minshawy','Maher Al-Muaiqly','Salah Al-Budair','Saud Al-Shuraim'],['Husariy','Husariy · Muallim','Afosiy','Minshoviy','Mohir Muayqiliy','Saloh Budayr','Saud Shuraym'],RECITERS.map(x=>x[0]))
 const label=t('Repeat','Takrorlash','التكرار')
 box.innerHTML=`<div class="graphFilters"><select aria-label="${reciteTitle()}" data-voice>${names.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select><select data-repeat aria-label="${label}">${[1,2,3,5,10].map(v=>`<option value="${v}">${label} ×${fmt(v)}</option>`).join('')}</select><button data-begin>▶ ${reciteTitle()}</button><output></output></div><audio controls preload="none" hidden></audio>`
 const voice=box.querySelector('[data-voice]'),audio=box.querySelector('audio'),out=box.querySelector('output'),button=box.querySelector('[data-begin]')
 voice.value=String(state.reciter||0)
 let verse=a,repeats=0,spare=false
 const file=()=>[s,verse].map(v=>String(v).padStart(3,'0')).join('')+'.mp3'
 function error(){out.textContent=t('Audio unavailable. Check your connection.','Tilovat ochilmadi. Internetni tekshiring.','تعذّر تشغيل التلاوة. تحقق من الاتصال.')}
 function play(){
  if(!box.isConnected)return
  const r=RECITERS[+voice.value]
  audio.hidden=false;audio.src='https://everyayah.com/data/'+(spare?r[2]:r[1])+'/'+file()
  out.textContent=suraName(s-1)+' · '+fmt(verse)
  const row=$('#rquron-'+s+'-'+verse)
  document.querySelectorAll('.audible').forEach(e=>e.classList.remove('audible'))
  row?.classList.add('audible')
  if(row&&verse!==a)row.scrollIntoView({block:'center',behavior:'smooth'})
  audio.play().catch(e=>{if(e.name==='NotAllowedError')error()})
 }
 audio.onerror=()=>{if(!box.isConnected||!audio.hasAttribute('src'))return;if(!spare&&RECITERS[+voice.value][2]){spare=true;play()}else error()}
 audio.onended=()=>{if(++repeats<+box.querySelector('[data-repeat]').value)return play()
  if(verse===last){box.parentElement?.querySelector('.audible')?.classList.remove('audible');done?.();return}
  repeats=0;verse++;spare=false;play()}
 voice.onchange=()=>{state.reciter=+voice.value;save();if(!audio.paused){spare=false;play()}}
 button.onclick=()=>{verse=a;repeats=0;spare=false;play()}
 return ()=>{audio.onended=audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load()}
}
function commentary(ref){
 const names=t(['Al-Muyassar','Al-Mukhtasar','As-Sa‘di','Ibn Kathir','Al-Qurtubi','Grammar'],['Muyassar','Muxtasar','Sa’diy','Ibn Kasir','Qurtubiy','I’rob'],TAFSIRS.map(a=>a[0]))
 const target=$('#commentary')
 target.innerHTML=`<select aria-label="${t('Commentary','Tafsir','تفسير')}">${names.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select><div aria-live="polite"></div>`
 const select=target.firstChild
 select.value=String(state.commentary||0)
 const render=async()=>{
  const n=+select.value
  state.commentary=n;save()
  const [title,id]=TAFSIRS[n]
  target.lastChild.textContent='…'
  const text=await tafsir(id,ref)
  if(!target.isConnected||+select.value!==n)return
  target.lastChild.innerHTML=`<p><a target="_blank" rel="noopener" href="${tafUrl(id,ref)}">${esc(title)} ↗</a></p>`+(text?srcText(text):text===''?notFound():t('Connect to load the commentary.','Tafsir uchun internetga ulaning.','اتصل بالإنترنت لعرض التفسير.'))
 }
 select.onchange=render;render()
}
function hadithPlan(box){
 const today=new Date().toLocaleDateString('sv-SE')
 const w=state.hadithDaily||{i:0,next:0,rate:5}
 if(w.day!==today){w.day=today;w.read=0}
 function render(){
  const total=atlas.b[w.i][4]
  box.innerHTML=`<div class="graphFilters"><select id="dailyBook" aria-label="${libraryTitle()}">${atlas.b.slice(0,6).map((_,j)=>`<option value="${j}">${titleB(j)}</option>`).join('')}</select><select id="dailyRate" aria-label="${t('Daily goal','Kunlik reja','الورد اليومي')}">${[3,5,10,20].map(x=>`<option value="${x}">${fmt(x)}</option>`).join('')}</select><progress max="${w.rate}" value="${w.read}"></progress>${fmt(w.read)} / ${fmt(w.rate)}</div>
  <div id="dailyText"></div><button id="completed">${w.next>=total?t('Restart','Boshidan','من جديد'):t('Mark as read','O‘qildi','تمّت القراءة')}</button>`
  const b=$('#dailyBook'),r=$('#dailyRate'),entry=$('#dailyText'),button=$('#completed')
  b.value=w.i;r.value=w.rate
  const persist=()=>{state.hadithDaily=w;save();render()}
  r.onchange=()=>{w.rate=+r.value;persist()}
  b.onchange=()=>{w.i=+b.value;w.next=0;w.read=0;persist()}
  button.onclick=()=>{if(w.next>=total)w.next=w.read=0;else{w.next++;w.read++}persist()}
  if(w.next<total){
   button.disabled=true
   getRow(w.i,w.next).then(row=>{if(!entry.isConnected)return;entry.innerHTML=rowUI(w.i,w.next,row,false);button.disabled=false}).catch(()=>entry.textContent=notFound())
  }
 }
 render()
}


