/* motion-kit.js — library animasi untuk skill motion-format-saddam.
 * Semua animasi deterministik: dihitung dari waktu t (detik), tanpa CSS animation/setTimeout.
 *
 * Pemakaian minimal di scene.html:
 *   <script src="motion-kit.js"></script>
 *   <script>
 *     MK.setup({ plan: PLAN, subs: SUBS, w: 1080, h: 1920 });   // PLAN dari plan.json
 *     MK.scene('s01', (lt, s) => { MK.pop(el('title'), lt - 0.2); });
 *     // renderFrame & DURATION otomatis dipasang oleh MK.setup
 *   </script>
 *
 * PLAN: [{id, a, b, voDur}]  (a/b = detik mulai/selesai scene)
 * SUBS: [[ [baris_bahasa1, baris_bahasa2, ...], ... ], ...]  — satu array chunk per scene
 */
(function () {
  const MK = {};
  // ---------- math & easing ----------
  MK.cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  MK.lerp = (a, b, k) => a + (b - a) * k;
  MK.ease = x => 1 - Math.pow(1 - x, 3);                       // ease-out cubic (default masuk)
  MK.easeIn = x => x * x * x;                                   // untuk keluar
  MK.eio = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // gerak kamera / perjalanan
  MK.back = x => { const c = 1.7; x = x - 1; return 1 + (c + 1) * x * x * x + c * x * x; }; // pop membal
  MK.elastic = x => (x === 0 || x === 1) ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI / 3)) + 1;
  MK.prog = (lt, start, dur) => MK.cl((lt - start) / dur);     // progress 0..1 sebuah aksi
  let seed = 7; MK.seed = s => { seed = s; }; MK.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const $ = id => document.getElementById(id); MK.el = $; window.el = window.el || $;

  // ---------- helper animasi ----------
  /** Pop-in: fade + naik + scale membal. k = waktu sejak mulai (detik). */
  MK.pop = (node, t, o = {}) => {
    if (!node) return 0; const dur = o.dur || .5, k = MK.cl(t / dur), dy = o.dy ?? 60, base = o.base || '';
    node.style.opacity = MK.cl(k * 1.6);
    node.style.transform = `${base} translateY(${(1 - MK.ease(k)) * dy}px) scale(${(o.from ?? .85) + (1 - (o.from ?? .85)) * MK.back(k)})`;
    return k;
  };
  /** Gambar path SVG secara bertahap (k 0..1). */
  MK.draw = (path, k) => { const L = path.__len || (path.__len = path.getTotalLength()); path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - MK.cl(k)); };
  /** Titik pada path di progress k (untuk kapal/titik yang berjalan). */
  MK.along = (path, k) => { const L = path.__len || (path.__len = path.getTotalLength()); return path.getPointAtLength(L * MK.cl(k)); };
  /** Angka berjalan. */
  MK.count = (node, from, to, k, fmt) => { const v = MK.lerp(from, to, MK.cl(k)); node.textContent = fmt ? fmt(v) : Math.round(v).toLocaleString('id-ID'); };
  /** Mesin ketik. */
  MK.type = (node, text, k) => { node.textContent = text.slice(0, Math.floor(MK.cl(k) * text.length)); };
  /** Getar layar (dipanggil di dalam scene; nilai px). */
  let shakeAmt = 0; MK.shake = px => { shakeAmt = Math.max(shakeAmt, px); };
  /** Stempel: scale besar -> 1 + shake. */
  MK.stamp = (node, t, o = {}) => { const k = MK.cl(t / (o.dur || .18)); node.style.opacity = k; node.style.transform = `${o.base || ''} rotate(${o.rot ?? -12}deg) scale(${2.4 - 1.4 * MK.ease(k)})`; if (t > 0 && t < .45) MK.shake((1 - t / .45) * (o.shake || 20)); };

  // ---------- tekstur prosedural ----------
  const TEX = { paper: ['#e8d9b5', 30, 0, .35], parchment: ['#dcc79a', 26, 0, .3], wood: ['#3b2414', 26, 1, .25], dark: ['#1a100a', 18, 0, .2],
    navy: ['#1f2d66', 30, 1, .15], songket: ['#5a2a1c', 34, 1, .2], night: ['#0a0c14', 12, 0, .1] };
  const texCache = {};
  MK.texture = name => {
    if (texCache[name]) return texCache[name];
    const [base, v, fib, stain] = TEX[name] || TEX.paper, W = 1400, H = 2200, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, W, H); const d = x.getImageData(0, 0, W, H), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const n = (MK.rnd() - .5) * v; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0);
    if (fib) { x.globalAlpha = .09; for (let y = 0; y < H; y += 6) { x.strokeStyle = y % 12 ? '#000' : '#fff'; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y + MK.rnd() * 2); x.stroke(); } for (let X = 0; X < W; X += 6) { x.strokeStyle = X % 12 ? '#000' : '#fff'; x.beginPath(); x.moveTo(X, 0); x.lineTo(X + MK.rnd() * 2, H); x.stroke(); } }
    x.globalAlpha = stain; for (let i = 0; i < 30; i++) { const cx = MK.rnd() * W, cy = MK.rnd() * H, g = x.createRadialGradient(cx, cy, 0, cx, cy, 150 + MK.rnd() * 350); g.addColorStop(0, 'rgba(60,35,15,.5)'); g.addColorStop(1, 'rgba(60,35,15,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.globalAlpha = 1; const g = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1400); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    return (texCache[name] = 'url(' + c.toDataURL('image/jpeg', .9) + ')');
  };

  // ---------- setup & render ----------
  const handlers = {}; MK.scene = (id, fn) => { handlers[id] = fn; };
  MK.setup = (o) => {
    const W = o.w || 1080, H = o.h || 1920, vertical = H > W; MK.W = W; MK.H = H; MK.plan = o.plan; MK.subs = o.subs || null;
    window.DURATION = o.duration || o.plan[o.plan.length - 1].b;
    document.documentElement.style.cssText += `;width:${W}px;height:${H}px;overflow:hidden`;
    document.body.style.cssText += `;margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative`;
    document.querySelectorAll('[data-tex]').forEach(e => { e.style.backgroundImage = MK.texture(e.dataset.tex); e.style.backgroundSize = 'cover'; });
    // world wrapper for shake
    MK.world = $(o.world || 'world') || document.body;
    // overlays
    const add = (html) => { const d = document.createElement('div'); d.innerHTML = html; const n = d.firstElementChild; document.body.appendChild(n); return n; };
    if (o.dust !== false) { MK.dustC = add(`<canvas width="${W}" height="${H}" style="position:absolute;inset:0;pointer-events:none;z-index:50"></canvas>`); MK.dust = []; for (let i = 0; i < (o.dustCount || 50); i++) MK.dust.push({ x: MK.rnd() * W, y: MK.rnd() * H, s: 1 + MK.rnd() * 2.5, v: 8 + MK.rnd() * 25, p: MK.rnd() * 6 }); MK.dustColor = o.dustColor || '#ffe2a8'; }
    if (o.vignette !== false) add(`<div style="position:absolute;inset:0;pointer-events:none;z-index:51;background:radial-gradient(ellipse at 50% 42%,transparent 50%,rgba(0,0,0,${o.vignette ?? .55}))"></div>`);
    if (o.progress) MK.progEl = add(`<div style="position:absolute;left:0;top:0;height:8px;width:0;z-index:60;background:${o.progress}"></div>`);
    if (MK.subs) {
      const top = o.subTop ?? (vertical ? 1330 : 860), fs = o.subSize || (vertical ? 46 : 40), langs = MK.subs[0][0].length;
      const colors = o.subColors || ['#ffffff', '#ffd36b', '#9ee7ff'], fonts = o.subFonts || ["'Inter Display',sans-serif", "'Noto Sans CJK SC','Noto Sans CJK JP',sans-serif", "'Inter Display',sans-serif"];
      add(`<div style="position:absolute;left:0;right:0;top:${top - 60}px;height:${120 + langs * fs * 1.6}px;z-index:52;pointer-events:none;background:linear-gradient(transparent,rgba(0,0,0,.55) 30%,rgba(0,0,0,.55) 75%,transparent)"></div>`);
      MK.subBox = add(`<div style="position:absolute;left:${vertical ? 60 : 160}px;right:${vertical ? 60 : 160}px;top:${top}px;text-align:center;z-index:53"></div>`);
      MK.subLines = [...Array(langs)].map((_, i) => { const d = document.createElement('div'); d.style.cssText = `font-family:${fonts[i] || fonts[0]};font-weight:${i ? 700 : 800};font-size:${i ? fs * 1.04 : fs}px;color:${colors[i] || '#fff'};line-height:1.25;margin-top:${i ? 12 : 0}px;text-shadow:0 3px 10px #000,0 0 4px #000`; MK.subBox.appendChild(d); return d; });
    }
    MK.xfade = o.xfade ?? .25; MK.zoomIn = o.zoomIn ?? .08; MK.drift = o.drift ?? .03;
    window.renderFrame = MK.render;
  };
  let lastSub = -1;
  MK.render = (t) => {
    shakeAmt = 0; const P = MK.plan, X = MK.xfade;
    for (let i = 0; i < P.length; i++) {
      const s = P[i], node = $(s.id); if (!node) continue; const lt = t - s.a;
      let o = 0; if (t >= s.a - X && t < s.b + X) o = Math.min(i === 0 ? 1 : MK.cl((lt + X) / (2 * X)), i === P.length - 1 ? 1 : MK.cl((s.b + X - t) / (2 * X)));
      node.style.opacity = o; node.style.visibility = o ? 'visible' : 'hidden'; if (!o) continue;
      const k = i === 0 ? 1 : MK.ease(MK.cl((lt + X) / .6));
      node.style.transform = `scale(${1 + MK.zoomIn - MK.zoomIn * k + MK.drift * MK.cl(lt / (s.b - s.a))})`;
      if (handlers[s.id]) handlers[s.id](lt, s, t);
    }
    if (MK.world && MK.world !== document.body) MK.world.style.transform = shakeAmt ? `translate(${Math.sin(t * 90) * shakeAmt}px,${Math.cos(t * 77) * shakeAmt}px)` : '';
    if (MK.progEl) MK.progEl.style.width = (t / window.DURATION * MK.W) + 'px';
    if (MK.dustC) { const c = MK.dustC.getContext('2d'); c.clearRect(0, 0, MK.W, MK.H); c.fillStyle = MK.dustColor; MK.dust.forEach(d => { const y = (d.y - t * d.v + MK.H) % MK.H; c.globalAlpha = .25 + .25 * Math.sin(t * 2 + d.p); c.beginPath(); c.arc(d.x + Math.sin(t + d.p) * 12, y, d.s, 0, 7); c.fill(); }); }
    if (MK.subs) {
      const si = P.findIndex(s => t >= s.a && t < s.b), idx = si < 0 ? P.length - 1 : si, s = P[idx], ch = MK.subs[idx] || [[' ']];
      const len = c => c[0].length, tot = ch.reduce((a, c) => a + len(c), 0), dur = s.voDur || (s.b - s.a), lt = t - s.a - .12;
      let acc = 0, ci = 0; for (let i = 0; i < ch.length; i++) { if (lt >= acc / tot * dur) ci = i; acc += len(ch[i]); }
      const key = idx * 100 + ci; if (key !== lastSub) { lastSub = key; MK.subLines.forEach((d, i) => d.textContent = ch[ci][i] || ''); }
      let st = 0; for (let i = 0; i < ci; i++) st += len(ch[i]); const k = MK.cl((lt - st / tot * dur) / .15);
      MK.subBox.style.opacity = lt < 0 ? 0 : k; MK.subBox.style.transform = `translateY(${(1 - k) * 12}px)`;
    }
  };
  // =====================================================================
  // MODUL ANIMASI LANJUTAN (v2.1)
  // =====================================================================

  // ---------- Keyframe tween (ala Synfig / After Effects) ----------
  /** keys: [[t, nilai, easing?], ...] nilai = angka atau array angka. easing berlaku menuju key berikutnya. */
  MK.tween = (keys, t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, v0, e] = keys[i], [t1, v1] = keys[i + 1];
      if (t < t1) { const k = (e || MK.eio)((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((x, j) => MK.lerp(x, v1[j], k)) : MK.lerp(v0, v1, k); }
    }
    return keys[keys.length - 1][1];
  };
  /** Hold / step keys (pose-to-pose tanpa in-between, ala animasi tradisional). */
  MK.hold = (keys, t) => { let v = keys[0][1]; for (const [tk, vk] of keys) if (t >= tk) v = vk; return v; };

  // ---------- Shape morph (ala Synfig vector tweening) ----------
  /** Interpolasi dua path SVG dengan struktur perintah sama (jumlah angka sama). */
  MK.morph = (a, b, k) => { const nb = b.match(/-?\d*\.?\d+(e-?\d+)?/g).map(Number); let i = 0;
    return a.replace(/-?\d*\.?\d+(e-?\d+)?/g, m => (MK.lerp(+m, nb[i++], MK.cl(k))).toFixed(2)); };
  /** Buat path poligon/blob dari titik [[x,y],...] (halus bila smooth=true) — enak untuk morph bentuk bebas. */
  MK.blob = (pts, smooth = true) => { if (!smooth) return 'M' + pts.map(p => p.join(' ')).join(' L') + 'Z';
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = 'M' + mid(pts[n - 1], pts[0]).join(' ');
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += ` Q${pts[i][0]} ${pts[i][1]} ${m[0]} ${m[1]}`; } return d + 'Z'; };
  /** Titik lingkaran beraturan (untuk morph lingkaran <-> bentuk lain dengan jumlah titik sama). */
  MK.ring = (cx, cy, r, n = 12, wob = 0, t = 0) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, rr = r * (1 + wob * Math.sin(a * 3 + t * 2)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });

  // ---------- Bone / rig cut-out (ala Toon Boom, Adobe Animate, Synfig bones) ----------
  /** Rig = bagian tubuh dalam <g> bersarang (anak di dalam induk). Definisikan pivot tiap tulang:
   *  const R = MK.rig({ body:['g-body',540,900], armL:['g-armL',470,760], forearmL:['g-foreL',430,860], ... })
   *  MK.pose(R, {body:0, armL:-30, forearmL:20})   // derajat, relatif ke induk
   *  Pose bisa di-tween: MK.pose(R, MK.poseTween([[0,P1],[1,P2]], lt)) */
  MK.rig = def => { const r = {}; for (const [k, [id, px, py]] of Object.entries(def)) r[k] = { el: $(id), px, py, x: 0, y: 0 }; return r; };
  MK.pose = (rig, pose, off = {}) => { for (const [k, b] of Object.entries(rig)) { if (!b.el) continue; const a = pose[k] || 0, o = off[k] || [0, 0];
    b.el.setAttribute('transform', `translate(${o[0]} ${o[1]}) rotate(${a} ${b.px} ${b.py})`); } };
  MK.poseTween = (keys, t) => { const names = Object.keys(keys[0][1]), out = {}; for (const n of names) out[n] = MK.tween(keys.map(([tk, p, e]) => [tk, p[n] || 0, e]), t); return out; };
  /** IK 2-tulang: panjang l1,l2, sendi akar (x0,y0), target (tx,ty) -> sudut [akar, siku] dalam derajat (sudut absolut tulang 1, relatif tulang 2). */
  MK.ik2 = (x0, y0, l1, l2, tx, ty, flip = 1) => { let dx = tx - x0, dy = ty - y0, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .001);
    const a2 = Math.acos(MK.cl((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)) * flip;
    const a1 = Math.atan2(dy, dx) - Math.atan2(l2 * Math.sin(a2), l1 + l2 * Math.cos(a2)); return [a1 * 180 / Math.PI, a2 * 180 / Math.PI]; };
  /** Siklus jalan / lari / lambai siap pakai (derajat). speed = langkah per detik. */
  MK.cycle = {
    walk: (t, speed = 1.6, amp = 1) => { const p = t * speed * Math.PI * 2, s = Math.sin(p), c = Math.cos(p);
      return { thighL: 25 * s * amp, shinL: Math.max(0, -30 * c) * amp, thighR: -25 * s * amp, shinR: Math.max(0, 30 * c) * amp,
        armL: -20 * s * amp, armR: 20 * s * amp, forearmL: -10 * amp, forearmR: -10 * amp, body: 2 * Math.sin(p * 2) * amp, bob: -Math.abs(s) * 10 * amp }; },
    wave: (t, speed = 2.2) => ({ armR: -150 + 8 * Math.sin(t * speed * 6.28), forearmR: -25 + 30 * Math.sin(t * speed * 6.28) }),
    breathe: (t) => ({ body: 1.2 * Math.sin(t * 2.2), head: 2 * Math.sin(t * 1.3 + 1) }),
  };

  // ---------- Frame-by-frame look (ala Krita / OpenToonz) ----------
  /** Waktu terkuantisasi: animasi "on twos" (12 fps) / "on threes" (8 fps). */
  MK.onTwos = (t, fps = 12) => Math.floor(t * fps) / fps;
  /** Garis "boiling" khas gambar tangan: displacement noise yang berganti tiap gambar. */
  let boilReady = false;
  MK.boil = (node, t, o = {}) => {
    if (!node) return; if (!boilReady) { boilReady = true; const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute';
      s.innerHTML = [0, 1, 2].map(i => `<filter id="mk-boil-${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || .03}" numOctaves="2" seed="${i * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="${o.amount || 4}"/></filter>`).join(''); document.body.appendChild(s); }
    node.style.filter = `url(#mk-boil-${Math.floor(t * (o.fps || 12)) % 3})`;
  };
  /** Urutan gambar frame-by-frame: anak-anak `node` (tiap anak = 1 gambar) ditampilkan bergantian. */
  MK.frames = (node, t, fps = 12, loop = true) => { const kids = node.children, n = kids.length; let i = Math.floor(t * fps); i = loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i));
    for (let j = 0; j < n; j++) kids[j].style.display = j === i ? '' : 'none'; };
  /** Tekstur kertas animasi + garis pensil: data-tex="paper" + MK.boil pada <g> garis. */

  // ---------- Ekspresi & efek ala After Effects ----------
  /** wiggle(freq, amp): noise halus deterministik (mirip ekspresi wiggle AE). */
  MK.wiggle = (t, freq = 2, amp = 10, seed = 1) => { const f = (x) => { const i = Math.floor(x), fr = x - i, h = n => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
    const u = fr * fr * (3 - 2 * fr); return MK.lerp(h(i), h(i + 1), u) * 2 - 1; }; return (f(t * freq) * .65 + f(t * freq * 2.1 + 9) * .35) * amp; };
  MK.fx = {
    glow: (node, color = '#ffd36b', px = 18, k = 1) => { node.style.filter = `drop-shadow(0 0 ${px * k}px ${color}) drop-shadow(0 0 ${px * k * .4}px ${color})`; },
    chroma: (node, px = 4) => { node.style.textShadow = `${px}px 0 rgba(255,0,60,.75), ${-px}px 0 rgba(0,220,255,.75)`; },
    /** Reveal dengan mask: type circle | wipe | iris | blinds. k 0..1 */
    mask: (node, k, type = 'circle', o = {}) => { k = MK.cl(k);
      if (type === 'circle') node.style.clipPath = `circle(${k * 150}% at ${o.x || '50%'} ${o.y || '50%'})`;
      else if (type === 'wipe') node.style.clipPath = `polygon(0 0, ${k * 130}% 0, ${k * 130 - 30}% 100%, 0 100%)`;
      else if (type === 'iris') node.style.clipPath = `inset(${(1 - k) * 50}% ${(1 - k) * 50}% round 40px)`;
      else if (type === 'blinds') { const n = o.n || 8, h = 100 / n; let p = []; for (let i = 0; i < n; i++) { const y = i * h, hh = h * k; p.push(`0 ${y}%,100% ${y}%,100% ${y + hh}%,0 ${y + hh}%,0 ${y}%`); } node.style.clipPath = `polygon(evenodd, ${p.join(',')})`; } },
    /** Layer 3D (pseudo-3D CSS, ala AE 3D layer). Pasang parent: style="perspective:1400px" */
    layer3d: (node, rx = 0, ry = 0, z = 0, x = 0, y = 0) => { node.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`; },
    /** Kamera goyang handheld */
    handheld: (node, t, amp = 6) => { node.style.transform = `translate(${MK.wiggle(t, 1.3, amp, 3)}px,${MK.wiggle(t, 1.1, amp, 7)}px) rotate(${MK.wiggle(t, .8, amp * .08, 11)}deg)`; },
    /** Glitch singkat (RGB split + geser irisan) */
    glitch: (node, t, k = 1) => { const on = MK.wiggle(t, 14, 1, 5) > .55 ? k : 0; node.style.transform = `translateX(${on * MK.wiggle(t, 40, 18, 2)}px) skewX(${on * 6}deg)`; node.style.filter = on ? `drop-shadow(${6 * on}px 0 #ff003c) drop-shadow(${-6 * on}px 0 #00dcff)` : ''; },
  };
  /** Light leak / flare berjalan (overlay). Panggil sekali di setup: MK.lightLeak() lalu otomatis bergerak. */
  MK.lightLeak = (color1 = 'rgba(255,170,60,.35)', color2 = 'rgba(255,60,120,.25)') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:49;mix-blend-mode:screen'; document.body.appendChild(d); MK._leak = { d, color1, color2 }; };

  // ---------- Player preview di browser (ala Wick Editor) ----------
  // Buka scene.html#player di browser: play/pause, scrub timeline, penanda scene, audio mix.mp3 (kalau ada).
  MK.player = () => {
    const W = MK.W, H = MK.H, sc = Math.min((innerWidth - 20) / W, (innerHeight - 110) / H, 1);
    document.documentElement.style.cssText += ';overflow:auto;background:#111;width:auto;height:auto';
    document.body.style.cssText += `;transform:scale(${sc});transform-origin:0 0;margin:10px`;
    const bar = document.createElement('div'); bar.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:90px;background:#1b1b1b;color:#eee;font:14px system-ui;display:flex;align-items:center;gap:12px;padding:0 16px;z-index:9999;transform:none`;
    bar.innerHTML = `<button id="mkp-play" style="font:700 16px system-ui;min-width:90px;height:44px;border:0;border-radius:6px;background:#e4002b;color:#fff;cursor:pointer">▶ Play</button>
      <div style="flex:1;position:relative"><input id="mkp-t" type="range" min="0" max="${window.DURATION}" step="0.0333" value="0" style="width:100%"><div id="mkp-marks" style="position:relative;height:18px"></div></div><span id="mkp-time" style="min-width:110px;text-align:right;font-variant-numeric:tabular-nums">0.00 / ${window.DURATION.toFixed(2)}s</span>`;
    document.documentElement.appendChild(bar);
    const marks = bar.querySelector('#mkp-marks'); MK.plan.forEach(s => { const m = document.createElement('span'); m.textContent = s.id; m.style.cssText = `position:absolute;left:${s.a / window.DURATION * 100}%;font-size:11px;color:#999;border-left:1px solid #666;padding-left:3px`; marks.appendChild(m); });
    const audio = new Audio('mix.mp3'); let playing = false, t0 = 0, start = 0; const slider = bar.querySelector('#mkp-t'), lab = bar.querySelector('#mkp-time'), btn = bar.querySelector('#mkp-play');
    const show = t => { MK.render(t); slider.value = t; lab.textContent = `${t.toFixed(2)} / ${window.DURATION.toFixed(2)}s`; };
    const loop = () => { if (!playing) return; const t = t0 + (performance.now() - start) / 1000; if (t >= window.DURATION) { playing = false; btn.textContent = '▶ Play'; show(window.DURATION - .001); return; } show(t); requestAnimationFrame(loop); };
    btn.onclick = () => { playing = !playing; btn.textContent = playing ? '⏸ Pause' : '▶ Play'; if (playing) { t0 = +slider.value; start = performance.now(); audio.currentTime = t0; audio.play().catch(() => {}); loop(); } else audio.pause(); };
    slider.oninput = () => { playing = false; btn.textContent = '▶ Play'; audio.pause(); show(+slider.value); };
    addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); btn.click(); } if (e.code === 'ArrowRight') { slider.value = Math.min(window.DURATION, +slider.value + 1 / 30); slider.oninput(); } if (e.code === 'ArrowLeft') { slider.value = Math.max(0, +slider.value - 1 / 30); slider.oninput(); } });
    show(0);
  };

  // hook: light leak di dalam render + mode player otomatis
  const baseRender = MK.render;
  MK.render = (t) => { baseRender(t); if (MK._leak) { const L = MK._leak, x = 50 + 40 * Math.sin(t * .35), y = 30 + 25 * Math.cos(t * .27);
      L.d.style.background = `radial-gradient(circle at ${x}% ${y}%, ${L.color1}, transparent 45%), radial-gradient(circle at ${100 - x}% ${100 - y}%, ${L.color2}, transparent 40%)`; }
    if (MK.on3d) MK.on3d(t); };
  const baseSetup = MK.setup;
  MK.setup = (o) => { baseSetup(o); window.renderFrame = MK.render; if (/player/.test(location.hash)) addEventListener('load', () => setTimeout(MK.player, 50)); };

  window.MK = MK;
})();
