#!/usr/bin/env python3
"""build_scene.py — storyboard.json + preset -> scene.html (siap render)

Pakai (di folder kerja yang sudah berisi plan.json dari build_audio.py):
  python3 <SKILL>/scripts/build_scene.py storyboard.json
  python3 <SKILL>/scripts/build_scene.py storyboard.json --preset komik --format 16:9

storyboard.json:
{ "preset": "arsip", "format": "9:16", "progress": true,
  "scenes": [ {"id":"s01","type":"hook","title":"Dijajah *350 tahun*?","stamp":"MITOS?"},
              {"id":"s02","type":"number","to":37,"suffix":" tahun","label":"menurut *Resink*"}, ... ] }
- id harus sama dengan naskah.txt / plan.json. *kata* = diberi warna aksen.
- Tipe: hook, title, card, number, list, quote, compare, timeline, map, cta (detail di references/presets.md)
- Scene "map": isi "map":"map.json" (hasil map.mjs) + "pins":[["nama_titik","Label"],...]
- subs.json (opsional) dan vo_env.json (lip sync, preset kartun) otomatis dipakai kalau ada.
Wajib: "sources" di storyboard.json atau sumber.json (dicek otomatis: tanpa Wikipedia/portal berita) -> slide "Sumber" di akhir video.
Output: scene.html + salinan motion-kit.js, presets.js (+ mk3d.js untuk preset 3d) di folder kerja.
"""
import argparse, json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
PRESETS = ['arsip', 'songket', 'peta', 'neon', 'fakta-ceria', 'sinematik', 'komik', 'cat-air', 'kartun', '3d']
ap = argparse.ArgumentParser(); ap.add_argument('storyboard'); ap.add_argument('--preset'); ap.add_argument('--format'); ap.add_argument('--plan', default='plan.json'); ap.add_argument('--out', default='scene.html'); ap.add_argument('--sources', default='sumber.json', help='daftar sumber (wajib)'); ap.add_argument('--no-sources', action='store_true', help='hanya kalau user secara eksplisit tidak mau slide sumber')
a = ap.parse_args()
sb = json.load(open(a.storyboard, encoding='utf-8'))
if a.preset: sb['preset'] = a.preset
if a.format: sb['format'] = a.format
if sb.get('preset') not in PRESETS: sys.exit(f"preset tidak dikenal: {sb.get('preset')} (pilihan: {', '.join(PRESETS)})")
W, H = (1920, 1080) if sb.get('format') == '16:9' else (1080, 1920)
if os.path.exists(a.plan): plan = json.load(open(a.plan, encoding='utf-8'))
else:
    t = 0; plan = []
    for sc in sb['scenes']: d = sc.get('dur', 5); plan.append({'id': sc['id'], 'a': t, 'b': t + d, 'voDur': d - .5}); t += d
    print('! plan.json tidak ada: durasi dari field "dur" (default 5 dtk/scene), tanpa audio')
ids = [p['id'] for p in plan]
for sc in sb['scenes']:
    if sc['id'] not in ids: sys.exit(f"scene {sc['id']} tidak ada di plan.json (cek id di naskah.txt)")
    if sc.get('type') == 'map':
        sc['_map'] = json.load(open(sc.get('map', 'map.json'), encoding='utf-8'))
order = {i: k for k, i in enumerate(ids)}; sb['scenes'].sort(key=lambda s: order[s['id']])
sys.path.insert(0, HERE); from check_sources import check
srcs = sb.get('sources')
if srcs is None and os.path.exists(a.sources): srcs = json.load(open(a.sources, encoding='utf-8'))
if not a.no_sources:
    if not srcs: sys.exit('✗ Wajib ada sumber: isi "sources" di storyboard.json atau buat sumber.json (lihat references/fact-mode.md). Pakai --no-sources hanya kalau user memintanya.')
    bad, warn = check(srcs)
    for w in warn: print('! ' + w)
    if bad: sys.exit('\n'.join('✗ ' + b for b in bad) + '\nGanti dengan jurnal, lembaga resmi, universitas, arsip/museum, atau buku.')
else: srcs = None
subs = json.load(open('subs.json', encoding='utf-8')) if os.path.exists('subs.json') else None
env = json.load(open('vo_env.json')) if os.path.exists('vo_env.json') else None
need3d = sb['preset'] == '3d'
for f in ['motion-kit.js', 'presets.js', 'render.py'] + (['mk3d.js'] if need3d else []):
    if os.path.abspath(os.path.join(HERE, f)) != os.path.abspath(f): shutil.copy(os.path.join(HERE, f), f)
three = ''
if need3d:
    if os.path.exists('node_modules/three/build/three.min.js'): three = '<script src="node_modules/three/build/three.min.js"></script><script src="mk3d.js"></script>'
    else: print('! preset 3d: jalankan `npm i three@0.158.0` dulu di folder ini untuk objek 3D (tanpa itu latar 3D dilewati)')
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>*{{box-sizing:border-box}}</style></head><body>
<div id="world" style="position:absolute;inset:0"></div>
<script src="motion-kit.js"></script>{three}<script src="presets.js"></script>
<script>
const SB={json.dumps(sb, ensure_ascii=False)}, PLAN={json.dumps(plan, ensure_ascii=False)}, SUBS={json.dumps(subs, ensure_ascii=False)};
window.VO_ENV={json.dumps(env)};
const T=MKP.build(SB,{W},{H});
MK.setup({{plan:PLAN,subs:SUBS,w:{W},h:{H},progress:SB.progress===false?null:T.a1,dust:!!T.dust,dustColor:T.dust||'#fff',vignette:.35}});
MKP.after(SB,{W},{H});
const SRC={json.dumps(srcs, ensure_ascii=False)}; if(SRC) MK.sources(SRC,{{title:SB.sourcesTitle||'Sumber',bg:T.card&&T.card.startsWith('#')&&T.card!=='#ffffff'?T.card:T.bg,ink:T.ink,accent:T.a1,font:T.fontB}});
</script></body></html>'''
open(a.out, 'w', encoding='utf-8').write(html)
print(f"OK {a.out}: preset={sb['preset']} ({W}x{H}), {len(sb['scenes'])} scene. Render: python3 render.py {a.out} out.mp4 --w {W} --h {H}" + (' --audio mix.mp3' if os.path.exists('mix.mp3') else ''))
