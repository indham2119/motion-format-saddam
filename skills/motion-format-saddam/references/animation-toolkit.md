# Toolkit animasi: kemampuan ala aplikasi animasi populer

Skill ini **tidak memakai** aplikasi-aplikasi di bawah. Yang ditiru adalah teknik intinya, lalu dibangun ulang dalam kode (`motion-kit.js`, `mk3d.js`, `render.py`), supaya bisa dikerjakan lewat chat dan dirender otomatis. Contoh semua modul ada di `examples/kemampuan_v21.html` dan `examples/kemampuan_v22.html`.

| Teknik (aplikasi rujukan) | API | Catatan |
|---|---|---|
| Frame-by-frame, garis gambar tangan (Krita, OpenToonz) | `MK.onTwos(t,12)`, `MK.boil(el,t)`, `MK.frames(el,t,fps)` | animasi 12/8 fps, garis pensil bergetar, urutan gambar per frame, onion skin manual (gambar ulang posisi t-1/12 dengan opacity rendah) |
| Vector tweening (Synfig) | `MK.tween(keys,t)`, `MK.hold(keys,t)` | keyframe angka/array + easing per segmen, pose-to-pose |
| Shape morph (Synfig) | `MK.morph(dA,dB,k)`, `MK.blob(pts)`, `MK.ring(...)` | morph path dengan jumlah titik sama, contoh lingkaran → bintang → hati |
| Bone, rig cut-out (Synfig bones, Toon Boom Harmony, Adobe Animate) | `MK.rig(def)`, `MK.pose(R,pose)`, `MK.poseTween`, `MK.ik2(...)`, `MK.cycle.walk/wave/breathe` | bagian tubuh = `<g>` bersarang dengan pivot; IK 2 tulang untuk tangan/kaki mengikuti target |
| 3D: model, lampu, bayangan, kamera (Blender) | `mk3d.js`: `MK3D.init`, `MK3D.mesh`, `MK3D.extrude`, `MK3D.outline`, `MK3D.camKeys`, `MK3D.orbit`, `MK3D.stars` | three.js r158 (`npm i three@0.158.0`). Look: studio / toon (cel-shading ala anime) / night. Model rumit (.glb) bisa dimuat dengan GLTFLoader kalau user punya file-nya |
| Motion graphics & efek (After Effects) | `MK.wiggle`, `MK.fx.glow/chroma/mask/layer3d/handheld/glitch`, `MK.lightLeak()`, `render.py --mblur 2` | mask: circle / wipe / iris / blinds. Motion blur = rata-rata sub-frame (render 2–3× lebih lama) |
| Komik/manga: panel, screentone, garis fokus & kecepatan, balon kata, efek bunyi (Clip Studio Paint EX) | `MK.comic.panels/tone/focusLines/speedLines/balloon` | balon: round / shout / think. Efek bunyi = teks tebal + stroke + pop + shake |
| Bend deformer, rubber-hose (Toon Boom Harmony curve deformer, Moho smart bones) | `MK.limb(x0,y0,len,a1,a2,w0,w1)` | tungkai melengkung dan meruncing, `end` untuk posisi tangan/kaki |
| Drawing substitution, lip sync (Harmony, Moho switch layer) | `MK.swap(group,key)`, `MK.lipsync(group, ENV, t)`, `MK.blink` | `build_audio.py` otomatis menulis `vo_env.json` (level suara per frame). Mulut: X / A / E / O |
| Fisika pegas / follow-through (Moho physics) | `MK.spring(id, targetFn, t, stiff, damp)` | rambut, antena, ekor, telinga yang ikut bergoyang |
| Kamera multiplane (Harmony, Moho) | `MK.multiplane([[el,z],...], {x,y,zoom})` | z=0 dekat, z=1 jauh |
| Partikel (Moho particle layer) | `MK.particles(ctx, t, {...})` di `<canvas>` | kunang-kunang, salju, debu, bintang; deterministik |
| Kuas raster & paint-on (TVPaint) | `MK.paint(ctx, pts, k, {color,size,alpha,jitter,wet})`, `MK.pathPts(path,n)` | sapuan bertekstur yang terlukis bertahap; `blend:'multiply'` untuk efek cat air |
| Editor & preview di browser (Wick Editor) | buka `scene.html#player` | play/pause, scrub timeline, penanda scene, panah kiri/kanan per frame, spasi untuk play. Audio `mix.mp3` diputar kalau ada di folder yang sama |

## Pola cepat

**Rig karakter**
```html
<g id="g-body"> … <g id="g-armR"><path d="M590 670 L590 770"/><g id="g-foreR"><path d="M590 770 L590 860"/></g></g> … </g>
```
```js
const R = MK.rig({ body:['g-body',540,820], armR:['g-armR',590,670], forearmR:['g-foreR',590,770], thighL:['g-thighL',515,820], shinL:['g-shinL',515,930] });
MK.scene('s03', lt => MK.pose(R, { ...MK.cycle.walk(lt), ...MK.cycle.wave(lt) }));
```

**Morph**
```js
const A = MK.ring(540,720,230,20), B = titikBintang20;   // jumlah titik harus sama
MK.scene('s02', lt => { const f = MK.tween([[0,A.flat()],[1.5,B.flat()]], lt), pts = [];
  for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i+1]]);
  el('blob').setAttribute('d', MK.blob(pts)); });
```

**3D di satu scene**
```html
<canvas id="gl"></canvas>
<script src="node_modules/three/build/three.min.js"></script><script src="mk3d.js"></script>
```
```js
const W3 = MK3D.init({ canvas:'gl', w:1080, h:1920, bg:'#15131a', look:'toon' }); MK.on3d = null; // render manual per scene
const star = W3.add(MK3D.extrude(titikBintang, .45, { color:'#ff9f43' })); MK3D.outline(star);
MK.scene('s04', lt => { star.rotation.y = lt; MK3D.camKeys([[0,[0,1,16]],[3,[6,3,13]]], lt, [0,-1.3,0]); W3.renderer.render(W3.scene, W3.camera); });
```

**Lip sync**
```js
// ENV = isi vo_env.json; t global = lt + PLAN[i].a
MK.scene('s03', (lt, s) => { MK.lipsync(el('mouth'), ENV, lt + s.a); MK.blink(el('eyes'), lt); });
```
```html
<g id="mouth"><g data-key="X">…tutup…</g><g data-key="A">…</g><g data-key="E">…</g><g data-key="O">…lebar…</g></g>
```

## Batasan yang harus disampaikan jujur
- Ini **bukan** aplikasi-aplikasi tersebut dan tidak menghasilkan file proyek mereka (.clip, .tvpp, .moho, .xstage). Yang ditiru adalah tekniknya, untuk dipakai lewat chat.
- Lip sync berbasis amplitudo suara (buka-tutup mulut), bukan pengenalan fonem seperti Papagayo/Rhubarb. Cukup meyakinkan untuk kartun, tapi belum akurat per huruf.
- Gaya frame-by-frame di sini adalah **simulasi** (garis bergetar + on twos) dari gambar vektor buatan kode, bukan lukisan tangan sungguhan. Kalau user ingin gaya lukisan, minta ilustrasi dari mereka (atau gambar AI), lalu animasikan.
- 3D memakai primitif dan ekstrusi. Model kompleks (karakter 3D realistis) butuh file .glb dari user.
- WebGL dirender dengan SwiftShader (software), jadi scene 3D render lebih lambat. Batasi 3D di scene yang memang perlu.
