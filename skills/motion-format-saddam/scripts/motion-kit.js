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
  window.MK = MK;
})();
