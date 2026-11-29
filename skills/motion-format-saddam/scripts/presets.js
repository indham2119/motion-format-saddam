/* presets.js — 10 preset gaya siap pakai untuk motion-format-saddam.
 * Dipakai oleh build_scene.py: storyboard.json + plan.json -> scene.html otomatis.
 * Butuh motion-kit.js dimuat lebih dulu. Preset "3d" juga butuh three.min.js + mk3d.js (opsional; tanpa itu jatuh ke backdrop 2D).
 *
 * Tipe scene (field storyboard):
 *  hook     {title, kicker?, stamp?}                  judul pembuka besar (+ stempel opsional)
 *  title    {title, sub?}                             judul bab
 *  card     {title, text?, label?}                    kartu fakta
 *  number   {from?, to, suffix?, prefix?, label?}     angka berjalan
 *  list     {title?, items:[...]}                     daftar muncul bertahap (maks 5)
 *  quote    {quote, by?}                              kutipan (preset kartun: diucapkan maskot + lip sync)
 *  compare  {left:{title,text}, right:{title,text}, vs?}  dua sisi
 *  timeline {items:[[tahun,label],...]}               garis waktu (maks 5)
 *  map      {map:'map.json', pins:[[nama,label],...], route?:true, title?}   peta asli (pakai map.mjs)
 *  cta      {title, sub?, handle?}                    ajakan follow/komentar
 */
(function () {
  const MK = window.MK, $ = MK.el, cl = MK.cl, ease = MK.ease, back = MK.back;

  // ---------------- TEMA ----------------
  const P = {
    arsip:      { name: 'Arsip / Konspirasi', bg: '#e8d9b5', ink: '#2a1a10', a1: '#b3122e', a2: '#c9a24f', card: '#f4ead2', tex: 'paper', fontD: "'Cardo',serif", fontB: "'Inter Display',sans-serif", mood: 'dark', mask: 'wipe', deco: 'lines', dust: '#5a3a22' },
    songket:    { name: 'Songket Emas', bg: '#1f2d66', ink: '#fff6d8', a1: '#f3c969', a2: '#8e1f35', card: '#2a1a44', tex: 'navy', fontD: "'Cardo',serif", fontB: "'Inter Display',sans-serif", mood: 'epic', mask: 'iris', deco: 'border', dust: '#ffd98a', goldText: true },
    peta:       { name: 'Peta Google-style', bg: '#aad3df', ink: '#202124', a1: '#ea4335', a2: '#1a73e8', card: '#ffffff', tex: null, fontD: "'Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'calm', mask: 'circle', deco: 'grid', dust: null, roundCard: true },
    neon:       { name: 'Neon Showcase', bg: '#06080f', ink: '#ffffff', a1: '#ff6bd6', a2: '#7cf5ff', card: 'rgba(255,255,255,.06)', tex: null, fontD: "'Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'upbeat', mask: 'blinds', deco: 'blobs', dust: '#ffffff', gradText: true, roundCard: true },
    'fakta-ceria': { name: 'Fakta Ceria', bg: '#14304f', ink: '#ffffff', a1: '#ffd166', a2: '#ff6b8b', card: '#1d4470', tex: null, fontD: "'Archivo Black','Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'upbeat', mask: 'circle', deco: 'bubbles', dust: null, roundCard: true },
    sinematik:  { name: 'Malam Sinematik', bg: '#0a0c14', ink: '#f4f1ea', a1: '#ffb347', a2: '#ff3d00', card: 'rgba(20,16,12,.7)', tex: 'night', fontD: "'Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'epic', mask: 'iris', deco: 'glow', dust: '#ffcf8a', spaced: true },
    komik:      { name: 'Komik & Manga', bg: '#ffffff', ink: '#111111', a1: '#ffcc00', a2: '#2b59c3', card: '#ffffff', tex: null, fontD: "'Archivo Black','Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'upbeat', mask: 'wipe', deco: 'focus', dust: null, inkBorder: true },
    'cat-air':  { name: 'Lukisan Cat Air', bg: '#f3ecdc', ink: '#2b2b2b', a1: '#2b59c3', a2: '#e25555', card: 'rgba(255,255,255,.55)', tex: 'paper', fontD: "'Cardo',serif", fontB: "'Inter Display',sans-serif", mood: 'calm', mask: 'circle', deco: 'paint', dust: null },
    kartun:     { name: 'Kartun Maskot', bg: '#ffd85e', ink: '#141414', a1: '#2b59c3', a2: '#e25555', card: '#ffffff', tex: null, fontD: "'Archivo Black','Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'upbeat', mask: 'circle', deco: 'rays', dust: null, inkBorder: true, mascot: true },
    '3d':       { name: '3D Toon', bg: '#15131a', ink: '#f4f1ea', a1: '#ff9f43', a2: '#3ddc97', card: 'rgba(255,255,255,.06)', tex: null, fontD: "'Archivo Black','Inter Display',sans-serif", fontB: "'Inter Display',sans-serif", mood: 'upbeat', mask: 'iris', deco: 'three', dust: '#fff3dd', roundCard: true },
  };
  window.PRESETS = P;

  // ---------------- CSS ----------------
  function css(t, W, H) {
    const v = H > W, top = v ? 300 : 90, bot = v ? 1290 : 820, padX = v ? 80 : 160;
    const accentText = t.goldText ? `background:linear-gradient(100deg,#b8872c,#ffe7a3 45%,#fff6d8 50%,#ffe7a3 55%,#b8872c);background-size:300% 100%;-webkit-background-clip:text;color:transparent`
      : t.gradText ? `background:linear-gradient(90deg,#7cf5ff,#a78bfa,#ff6bd6,#ffd166);background-size:300% 100%;-webkit-background-clip:text;color:transparent` : `color:${t.a1}`;
    return `
    body{background:${t.bg};color:${t.ink};font-family:${t.fontB}}
    .s{position:absolute;inset:0;opacity:0;overflow:hidden;background:${t.bg}}
    .bgtex{position:absolute;inset:-60px}
    .deco{position:absolute;inset:0;pointer-events:none}
    .stage{position:absolute;left:${padX}px;right:${padX}px;top:${top}px;height:${bot - top}px;display:flex;flex-direction:column;justify-content:center;align-items:${v ? 'stretch' : 'stretch'};gap:${v ? 40 : 28}px}
    .kick{font:800 ${v ? 34 : 30}px ${t.fontB};letter-spacing:4px;text-transform:uppercase;color:${t.a2}}
    .big{font-family:${t.fontD};font-weight:900;font-size:${v ? 120 : 110}px;line-height:1.02;letter-spacing:${t.spaced ? '8px' : '-1px'}}
    .mid{font-family:${t.fontD};font-weight:800;font-size:${v ? 84 : 76}px;line-height:1.05}
    .txt{font-size:${v ? 46 : 40}px;line-height:1.3;font-weight:600;opacity:.9}
    .acc{${accentText}}
    .card{background:${t.card};border-radius:${t.roundCard ? 32 : 8}px;padding:${v ? 50 : 40}px;${t.inkBorder ? `border:8px solid ${t.ink};box-shadow:14px 14px 0 ${t.ink}` : t.tex === 'paper' ? 'box-shadow:0 18px 40px rgba(0,0,0,.35)' : 'border:2px solid rgba(255,255,255,.15)'}}
    .label{display:inline-block;align-self:flex-start;background:${t.a1};color:${t.bg === '#ffffff' || t.bg === '#ffd85e' ? '#111' : t.bg};font:800 ${v ? 32 : 28}px ${t.fontB};padding:8px 20px;border-radius:${t.roundCard ? 40 : 6}px;letter-spacing:2px}
    .num{font-family:${t.fontD};font-weight:900;font-size:${v ? 260 : 220}px;line-height:1;${accentText}}
    .li{display:flex;gap:28px;align-items:center;font-size:${v ? 58 : 50}px;font-weight:800}
    .li b{flex:none;width:${v ? 84 : 72}px;height:${v ? 84 : 72}px;border-radius:50%;background:${t.a1};color:${t.bg === '#ffffff' || t.bg === '#ffd85e' ? '#111' : t.bg};display:flex;align-items:center;justify-content:center;font-size:${v ? 40 : 34}px}
    .q{font-family:${t.fontD};font-style:${t.fontD.includes('Cardo') ? 'italic' : 'normal'};font-size:${v ? 76 : 66}px;line-height:1.15}
    .by{font:700 ${v ? 36 : 32}px ${t.fontB};color:${t.a2};letter-spacing:3px}
    .cmp{display:grid;grid-template-columns:${v ? '1fr' : '1fr 1fr'};gap:${v ? 34 : 40}px}
    .vs{font:900 ${v ? 70 : 60}px ${t.fontD};text-align:center;color:${t.a1}}
    .tl{position:relative;display:flex;flex-direction:column;gap:${v ? 44 : 30}px;padding-left:70px}
    .tl:before{content:'';position:absolute;left:24px;top:10px;bottom:10px;width:8px;border-radius:4px;background:${t.a2};transform-origin:top;transform:scaleY(var(--k,0))}
    .ti{position:relative}.ti:before{content:'';position:absolute;left:-60px;top:16px;width:30px;height:30px;border-radius:50%;background:${t.a1};border:6px solid ${t.bg}}
    .ty{font:900 ${v ? 64 : 54}px ${t.fontD};${accentText}}.tt{font-size:${v ? 40 : 34}px;font-weight:600}
    .cta-btn{align-self:center;background:${t.a1};color:${t.bg === '#ffffff' || t.bg === '#ffd85e' ? '#111' : t.bg};font:900 ${v ? 64 : 56}px ${t.fontD};padding:26px 64px;border-radius:${t.roundCard ? 80 : 12}px}
    .center{text-align:center}
    .stamp{align-self:center;padding:14px 40px;border:10px solid ${t.a1};color:${t.a1};font:900 ${v ? 84 : 72}px ${t.fontB};letter-spacing:4px;border-radius:14px;transform:rotate(-10deg)}
    .handle{font:700 ${v ? 40 : 34}px ${t.fontB};opacity:.75;text-align:center}
    svg.full{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible}`;
  }

  // ---------------- DEKORASI LATAR ----------------
  function deco(t, W, H, id) {
    if (t.deco === 'border') { let b = ''; for (let x = 40; x < W - 40; x += 40) b += `<path d="M${x} 90 l20 34 l20 -34 M${x} ${H - 90} l20 -34 l20 34" fill="none" stroke="#d9a648" stroke-width="3"/>`; return `<svg class="full">${b}<rect x="30" y="60" width="${W - 60}" height="${H - 120}" fill="none" stroke="#d9a648" stroke-width="4"/></svg>`; }
    if (t.deco === 'grid') return `<svg class="full"><defs><pattern id="g-${id}" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="rgba(26,115,232,.12)" stroke-width="2"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#g-${id})"/></svg>`;
    if (t.deco === 'focus') return `<svg class="full" style="opacity:.16">${MK.comic.focusLines(W / 2, H * .38, Math.min(W, H) * .32, Math.max(W, H) * 1.2, 90, 3, '#111')}</svg>`;
    if (t.deco === 'rays') { let r = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, cx = W / 2, cy = H * .4; r += `<path d="M${cx} ${cy} L${cx + Math.cos(a - .06) * 2400} ${cy + Math.sin(a - .06) * 2400} L${cx + Math.cos(a + .06) * 2400} ${cy + Math.sin(a + .06) * 2400}Z"/>`; } return `<svg class="full rays" style="opacity:.22"><g fill="#fff" class="rayg" style="transform-origin:${W / 2}px ${H * .4}px">${r}</g></svg>`; }
    if (t.deco === 'blobs') return `<div class="deco blobs"><div class="blob" style="position:absolute;width:900px;height:900px;border-radius:50%;filter:blur(120px);opacity:.5;background:#4f46e5"></div><div class="blob" style="position:absolute;width:800px;height:800px;border-radius:50%;filter:blur(120px);opacity:.5;background:#db2777"></div></div>`;
    if (t.deco === 'bubbles') { let b = ''; for (let i = 0; i < 18; i++) b += `<circle class="bub" r="${10 + (i * 7) % 30}" fill="none" stroke="rgba(160,220,255,.35)" stroke-width="3" data-x="${(i * 137) % W}" data-s="${40 + (i * 23) % 80}" data-o="${(i * 311) % H}"/>`; return `<svg class="full">${b}</svg>`; }
    if (t.deco === 'glow') return `<div class="deco" style="background:radial-gradient(circle at 50% 70%,rgba(255,120,40,.28),transparent 55%)"></div>`;
    if (t.deco === 'lines') { let l = ''; for (let i = 0; i < 8; i++) l += `<rect x="${W * .1}" y="${H * .82 + i * 30}" width="${W * (.4 + ((i * 37) % 40) / 100)}" height="10" rx="5" fill="#5a3a22" opacity=".18"/>`; return `<svg class="full">${l}</svg>`; }
    if (t.deco === 'paint') return `<canvas class="deco paintc" width="${W}" height="${H}"></canvas>`;
    if (t.deco === 'three') return `<canvas class="deco gl3" id="gl-${id}"></canvas>`;
    return '';
  }

  // ---------------- MASKOT (preset kartun) ----------------
  const MASCOT = (x, y, s) => `<g class="mascot" transform="translate(${x} ${y}) scale(${s})">
    <path class="mArmL" fill="#141414"/><path class="mArmR" fill="#141414"/>
    <path d="M-120 420 Q0 470 120 420 L100 200 Q0 160 -100 200Z" fill="#2b59c3" stroke="#141414" stroke-width="8"/>
    <g class="mHead"><line x1="0" y1="-140" x2="0" y2="-260" stroke="#141414" stroke-width="10" stroke-linecap="round" class="mAnt"/><circle cx="0" cy="-270" r="24" fill="#e25555" stroke="#141414" stroke-width="8" class="mAntB"/>
     <circle cx="0" cy="0" r="150" fill="#fff" stroke="#141414" stroke-width="10"/>
     <g class="mEyes"><g data-key="open"><ellipse cx="-58" cy="-30" rx="20" ry="32" fill="#141414"/><ellipse cx="58" cy="-30" rx="20" ry="32" fill="#141414"/></g><g data-key="closed"><path d="M-82 -25 q24 16 48 0 M34 -25 q24 16 48 0" stroke="#141414" stroke-width="9" fill="none"/></g></g>
     <g class="mMouth" transform="translate(0 62)"><g data-key="X"><path d="M-40 0 Q0 14 40 0" stroke="#141414" stroke-width="9" fill="none" stroke-linecap="round"/></g><g data-key="A"><path d="M-36 -6 Q0 22 36 -6 Q0 6 -36 -6Z" fill="#141414"/></g><g data-key="E"><path d="M-44 -10 Q0 40 44 -10 Q0 0 -44 -10Z" fill="#141414"/></g><g data-key="O"><ellipse cx="0" cy="10" rx="30" ry="40" fill="#141414"/></g></g></g></g>`;

  // ---------------- BUILD HTML PER SCENE ----------------
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = s => esc(s).replace(/\*(.+?)\*/g, '<span class="acc">$1</span>'); // *kata* = kata aksen
  function sceneHTML(sc, t, W, H) {
    const v = H > W; let body = '';
    switch (sc.type) {
      case 'hook': body = `${sc.kicker ? `<div class="kick a">${esc(sc.kicker)}</div>` : ''}<div class="big a">${hl(sc.title)}</div>${sc.stamp ? `<div class="stamp st">${esc(sc.stamp)}</div>` : ''}`; break;
      case 'title': body = `<div class="big a center">${hl(sc.title)}</div>${sc.sub ? `<div class="txt a center">${hl(sc.sub)}</div>` : ''}`; break;
      case 'card': body = `<div class="card a">${sc.label ? `<div class="label" style="margin-bottom:28px">${esc(sc.label)}</div>` : ''}<div class="mid">${hl(sc.title)}</div>${sc.text ? `<div class="txt" style="margin-top:24px">${hl(sc.text)}</div>` : ''}</div>`; break;
      case 'number': body = `<div class="num a center cnt">${esc(sc.prefix || '')}0${esc(sc.suffix || '')}</div>${sc.label ? `<div class="mid a center">${hl(sc.label)}</div>` : ''}`; break;
      case 'list': body = `${sc.title ? `<div class="mid a">${hl(sc.title)}</div>` : ''}${(sc.items || []).slice(0, 5).map((it, i) => `<div class="li a"><b>${i + 1}</b><span>${hl(it)}</span></div>`).join('')}`; break;
      case 'quote': body = t.mascot ? `<div class="card a" style="margin-bottom:${v ? 560 : 0}px;${v ? '' : 'margin-right:520px'}"><div class="q">${hl(sc.quote)}</div>${sc.by ? `<div class="by" style="margin-top:20px">— ${esc(sc.by)}</div>` : ''}</div>`
          : `<div class="q a">“${hl(sc.quote)}”</div>${sc.by ? `<div class="by a">— ${esc(sc.by)}</div>` : ''}`; break;
      case 'compare': body = `<div class="cmp"><div class="card a"><div class="mid">${hl(sc.left?.title)}</div><div class="txt" style="margin-top:16px">${hl(sc.left?.text)}</div></div>${v ? `<div class="vs a">${esc(sc.vs || 'VS')}</div>` : ''}<div class="card a"><div class="mid">${hl(sc.right?.title)}</div><div class="txt" style="margin-top:16px">${hl(sc.right?.text)}</div></div></div>`; break;
      case 'timeline': body = `<div class="tl">${(sc.items || []).slice(0, 5).map(([y, l]) => `<div class="ti a"><div class="ty">${esc(y)}</div><div class="tt">${hl(l)}</div></div>`).join('')}</div>`; break;
      case 'map': body = `${sc.title ? `<div class="card a" style="align-self:flex-start;padding:22px 36px;border-radius:60px;margin-top:${v ? -880 : -560}px"><div class="txt" style="opacity:1;font-weight:800">${hl(sc.title)}</div></div>` : ''}`; break;
      case 'cta': body = `<div class="big a center">${hl(sc.title)}</div>${sc.sub ? `<div class="txt a center">${hl(sc.sub)}</div>` : ''}<div class="cta-btn a">${esc(sc.button || 'FOLLOW')}</div>${sc.handle ? `<div class="handle a">${esc(sc.handle)}</div>` : ''}`; break;
    }
    const mapLayer = sc.type === 'map' && sc._map ? `<svg class="full mapl"><rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="#aad3df"/><g class="mapg"><path d="${sc._map.land}" fill="#f2efe9" stroke="#c8c3b9" stroke-width="2"/><path d="${sc._map.borders}" fill="none" stroke="#9e9aa8" stroke-width="2" stroke-dasharray="10 6"/>
      ${sc.route ? `<path class="route" fill="none" stroke="#1a73e8" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 20" d="M${(sc.pins || []).map(([n]) => (sc._map.pts[n] || [0, 0]).join(' ')).join(' L')}"/>` : ''}
      ${(sc.pins || []).map(([n, lab], i) => { const p = sc._map.pts[n] || [0, 0]; return `<g class="pin" data-i="${i}" data-x="${p[0]}" data-y="${p[1]}" transform="translate(${p[0]},${p[1]})"><path d="M0 0 C-8 -18 -26 -30 -26 -50 A26 26 0 1 1 26 -50 C26 -30 8 -18 0 0Z" fill="#ea4335" stroke="#a52714" stroke-width="3"/><circle cy="-50" r="9" fill="#a52714"/><text y="-92" text-anchor="middle" font-size="40" font-weight="800" font-family="Inter Display" fill="#202124" stroke="#fff" stroke-width="8" paint-order="stroke">${esc(lab || n)}</text></g>`; }).join('')}</g></svg>` : '';
    const mascot = t.mascot && (sc.type === 'quote' || sc.type === 'hook' || sc.type === 'cta') ? `<svg class="full">${v ? MASCOT(W / 2, H * .70, .82) : MASCOT(W * .78, H * .42, .8)}</svg>` : '';
    return `<div class="s" id="${sc.id}">${t.tex ? `<div class="bgtex" data-tex="${t.tex}"></div>` : ''}${deco(t, W, H, sc.id)}${mapLayer}${mascot}<div class="stage">${body}</div></div>`;
  }

  // ---------------- ANIMASI PER SCENE ----------------
  function animate(sc, t, lt, s, T) {
    const node = $(sc.id); if (!node) return;
    if (lt < .9) MK.fx.mask(node, ease(cl((lt + .25) / .8)), t.mask); else node.style.clipPath = '';
    // dekorasi bergerak
    node.querySelectorAll('.bub').forEach(b => { const y = ((+b.dataset.o - lt * +b.dataset.s) % 2200 + 2200) % 2200 - 140; b.setAttribute('cx', +b.dataset.x + Math.sin(lt + +b.dataset.o) * 20); b.setAttribute('cy', y); });
    const rg = node.querySelector('.rayg'); if (rg) rg.style.transform = `rotate(${lt * 5}deg)`;
    node.querySelectorAll('.blob').forEach((b, i) => { b.style.transform = i ? `translate(${400 + Math.cos(lt * .3) * 200}px,${900 + Math.sin(lt * .35) * 250}px)` : `translate(${-200 + Math.sin(lt * .3) * 200}px,${200 + Math.cos(lt * .25) * 250}px)`; });
    node.querySelectorAll('.acc').forEach(a => a.style.backgroundPosition = `${(lt * 30) % 300}% 0`);
    const pc = node.querySelector('.paintc'); if (pc) { const c = pc.getContext('2d'), W = pc.width, H = pc.height; c.clearRect(0, 0, W, H);
      [[.12, t.a1], [.88, t.a2]].forEach(([yy, col], j) => MK.paint(c, [...Array(30)].map((_, i) => [W * .02 + i / 29 * W * .96, H * yy + Math.sin(i * .5 + j) * 18]), ease(cl((lt - j * .3) / 1.4)), { color: col, size: 120, alpha: .14, jitter: .35, seed: j + 1, blend: 'multiply' })); }
    // elemen masuk berurutan
    const items = node.querySelectorAll('.stage .a'); items.forEach((e, i) => MK.pop(e, lt - .25 - i * .22, { dy: 50 }));
    const st = node.querySelector('.st'); if (st) MK.stamp(st, lt - (sc.stampAt ?? 1.6), { rot: -10 });
    if (sc.type === 'number') { const k = MK.eio(cl((lt - .3) / 1.8)), v = MK.lerp(sc.from || 0, sc.to, k); node.querySelector('.cnt').innerHTML = esc(sc.prefix || '') + (Number.isInteger(sc.to) ? Math.round(v).toLocaleString('id-ID') : v.toFixed(1)) + (sc.suffix ? `<span style="font-size:.38em">${esc(sc.suffix)}</span>` : ''); }
    if (sc.type === 'timeline') node.querySelector('.tl').style.setProperty('--k', MK.eio(cl((lt - .2) / ((sc.items || []).length * .35 + .3))));
    if (sc.type === 'map') { const pins = node.querySelectorAll('.pin'), mg = node.querySelector('.mapg');
      pins.forEach((p, i) => { const k = cl((lt - .5 - i * .6) / .45); p.style.opacity = cl(k * 3); p.setAttribute('transform', `translate(${p.dataset.x},${+p.dataset.y - (1 - ease(k)) * 150})`); });
      const r = node.querySelector('.route'); if (r) { r.style.strokeDashoffset = -lt * 30; r.style.opacity = cl((lt - .8) / .5); }
      if (mg && sc._map.pts[(sc.pins || [[]])[0][0]]) { const p0 = sc._map.pts[sc.pins[0][0]]; mg.style.transformOrigin = `${p0[0]}px ${p0[1]}px`; mg.style.transform = `scale(${1 + .12 * cl(lt / (s.b - s.a))})`; } }
    // maskot: lip sync + kedip + lengan lentur + antena pegas
    const m = node.querySelector('.mascot'); if (m) { const tg = lt + s.a;
      MK.lipsync(m.querySelector('.mMouth'), window.VO_ENV, tg); MK.blink(m.querySelector('.mEyes'), lt);
      const talk = (window.VO_ENV || [])[Math.floor(tg * 30)] || 0, hr = MK.wiggle(lt, 1.6, 4) + talk * 6; m.querySelector('.mHead').setAttribute('transform', `rotate(${hr} 0 120)`);
      const ant = MK.spring(sc.id + 'ant', x => MK.wiggle(x, 1.6, 4), lt, 70, 5); m.querySelector('.mAnt').setAttribute('transform', `rotate(${-ant * 3} 0 -140)`); m.querySelector('.mAntB').setAttribute('transform', `rotate(${-ant * 3} 0 -140)`);
      const g = MK.wiggle(lt, .7, 60, 2) - 40, aL = MK.limb(-110, 220, 220, 30 + g * .4, g * .5, 32, 24), aR = MK.limb(110, 220, 220, -30 - g * .3, -g * .4, 32, 24);
      m.querySelector('.mArmL').setAttribute('d', aL.d); m.querySelector('.mArmR').setAttribute('d', aR.d); }
    // 3D backdrop
    if (t.deco === 'three' && window.MK3D && P3D[sc.id]) { const o = P3D[sc.id]; o.obj.rotation.set(.3 * Math.sin(lt), lt * 1.2, 0); const c = o.W.camera; c.position.set(Math.sin(lt * .25) * 18, 3, Math.cos(lt * .25) * 18); c.lookAt(0, 1.2, 0); o.W.renderer.render(o.W.scene, o.W.camera); }
  }
  const P3D = {};

  // ---------------- API ----------------
  window.MKP = {
    /** Bangun semua scene ke dalam #world. sb = storyboard {preset, scenes:[...]}; dipanggil SEBELUM MK.setup */
    build(sb, W, H) {
      const t = P[sb.preset] || P.neon; this.t = t; const st = document.createElement('style'); st.textContent = css(t, W, H); document.head.appendChild(st);
      $('world').innerHTML = sb.scenes.map(sc => sceneHTML(sc, t, W, H)).join('');
      return t;
    },
    after(sb, W, H) {
      const t = this.t;
      if (t.deco === 'three' && window.THREE && window.MK3D) { sb.scenes.forEach((sc, i) => { const cv = $('gl-' + sc.id); if (!cv) return;
        const Wd = MK3D.init({ canvas: cv, w: W, h: H, bg: t.bg, look: 'toon', groundY: -.5 }); MK.on3d = null;
        const kinds = ['knot', 'torus', 'box', 'sphere', 'cone']; const obj = Wd.add(MK3D.mesh(kinds[i % kinds.length], { size: 2.2, color: [t.a1, t.a2, '#7aa7ff'][i % 3], type: 'toon', pos: [0, H > W ? 5.2 : 2.2, H > W ? 0 : -1] })); MK3D.outline(obj, '#111', .04);
        P3D[sc.id] = { W: Wd, obj }; cv.style.opacity = .55; }); }
      sb.scenes.forEach(sc => MK.scene(sc.id, (lt, s, T) => animate(sc, t, lt, s, T)));
    },
  };
})();
