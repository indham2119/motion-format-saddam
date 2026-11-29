---
name: motion-format-saddam
description: Buat video motion graphics MP4 dari chat (9:16 TikTok/Reels/Shorts atau 16:9 YouTube) lengkap dengan VO gratis Edge-TTS, musik & SFX otomatis, subtitle multi-bahasa, peta asli gaya Google Maps, dan 10 preset gaya siap pilih. Pakai saat diminta bikin video motion, explainer, fakta, sejarah, peta rute, atau video debat.
---

# Motion Format Saddam v2

Alurnya: ide → naskah → VO → art direction → animasi HTML → render per frame → MP4. Tanpa After Effects, tanpa ElevenLabs berbayar.

**Isi folder skill** (`<SKILL>` = folder file ini):
- `scripts/setup.sh`: cek dan pasang kebutuhan
- `scripts/build_audio.py`: VO per scene + musik + SFX → `mix.mp3` + `plan.json`
- `scripts/motion-kit.js`: library animasi (easing, transisi, tekstur, subtitle multi-bahasa, shake, counter, draw)
- `scripts/map.mjs`: peta asli dari data Natural Earth
- `scripts/mk3d.js`: modul 3D (three.js): model, lampu, bayangan, toon shading, kamera
- `scripts/render.py`: HTML → MP4
- `scripts/check_sources.py`: validasi sumber (menolak Wikipedia, portal berita, blog, sosmed)
- `scripts/presets.js` + `scripts/build_scene.py`: **10 preset siap pilih**, `storyboard.json` → `scene.html` otomatis
- `references/`: `presets.md` (daftar preset & format storyboard), `styles.md` (contoh art direction), `motion-principles.md` (easing, timing, area aman), `fact-mode.md` (riset & anti-overclaim), `subtitles.md`, `integrations.md`, `animation-toolkit.md` (frame-by-frame, morph, rig tulang/IK, 3D, efek ala AE, komik, lip sync, multiplane, kuas cat)
- `examples/`: contoh scene lengkap

Kalau folder `scripts/` tidak ada (skill dipasang hanya dari SKILL.md), ambil dulu: `git clone --depth 1 https://github.com/indham2119/motion-format-saddam /tmp/mfs`, lalu pakai `/tmp/mfs/skills/motion-format-saddam` sebagai `<SKILL>`. Kalau clone gagal, tulis `render.py` dari kode di bagian paling bawah, lalu kerjakan sisanya secara manual (edge-tts + ffmpeg).

## 0. Siapkan (sekali)
- **Komputer user / Claude Code:** `bash <SKILL>/scripts/setup.sh`. Kalau ada yang butuh sudo atau Homebrew, tanya user dulu.
- **Windows:** `winget install Python.Python.3.12 Gyan.FFmpeg OpenJS.NodeJS`, lalu `pip install edge-tts playwright numpy` dan `python -m playwright install chromium`.
- **Sandbox cloud (Claude web/HP):** `pip install --break-system-packages edge-tts playwright numpy`. Server Edge-TTS biasanya diblok di sini. Kalau chat tersambung ke komputer user (Desktop Commander / device bash), jalankan `build_audio.py` di komputer itu lalu bawa `mix.mp3` + `plan.json` ke sandbox. Kalau tidak tersambung, VO dilewati dan naskahnya ikut dikirim.
- Buat folder kerja baru per video. Salin `motion-kit.js` dan `render.py` ke sana.

## 1. Intake (satu kali tanya)
Yang sudah dijawab user tidak perlu ditanyakan lagi. Kalau tidak dijawab, pakai default.
- **Di aplikasi Claude (ada tool `show_widget` / visualizer):** tampilkan form pilihan dari `references/intake-form.html` (panggil `read_me` modul `elicitation` dulu, lalu `show_widget` dengan isi file itu apa adanya; buang grup yang sudah dijawab user). Form ini memuat topik, 10 preset + Custom, format, durasi, suara, dan subtitle. Jawaban datang di pesan berikutnya.
- **Di Claude Code / tanpa visualizer:** pakai AskUserQuestion (maksimal 4 pertanyaan, maksimal 4 opsi per pertanyaan).
- Format: **9:16** (1080x1920, default) atau 16:9 (1920x1080) · Durasi: **30 dtk** / 60 / 90
- Suara: **id-ID-ArdiNeural** / id-ID-GadisNeural / en-US-GuyNeural / en-US-JennyNeural (channel Fact) / tanpa VO
- Subtitle: tidak ada / bahasa VO / bahasa lain (EN, 中文, dst., maksimal 3)
- **Preset gaya** (tawarkan sebagai pilihan; lihat `references/presets.md`): `arsip` Arsip/Konspirasi · `songket` Songket Emas · `peta` Peta Google-style · `neon` Neon Showcase · `fakta-ceria` Fakta Ceria · `sinematik` Malam Sinematik · `komik` Komik & Manga · `cat-air` Lukisan Cat Air · `kartun` Kartun Maskot (lip sync) · `3d` 3D Toon · **Custom** (art direction khusus, langkah 2b). AskUserQuestion maksimal 4 opsi: tampilkan 3 preset yang paling cocok dengan topik + "Custom". User tetap bisa mengetik nama preset lain. Kalau user sudah menyebut preset, langsung pakai.

## 2. Riset & naskah
- **Setiap video wajib punya sumber terpercaya dan ditutup slide "Sumber".** Tidak boleh Wikipedia, portal berita, blog, atau media sosial. Yang dipakai: jurnal/DOI, lembaga resmi (.go.id, BRIN, ANRI, NASA…), universitas, museum/arsip, buku. Aturan lengkap ada di `references/fact-mode.md`. Tulis `sumber.json` lalu cek dengan `scripts/check_sources.py`.
- Topik fakta/sejarah/sains: **ikuti `references/fact-mode.md`** (riset web wajib, `sumber.md`, checklist anti-overclaim). Untuk topik yang diperdebatkan, pakai format debat.
- Hook harus spesifik dan mengejutkan (angka, kontradiksi, pertanyaan), bukan "Tahukah kamu…?". Panjang ≤2 dtk.
- 5–12 scene, tiap scene 1–2 kalimat VO, masing-masing dengan satu detail konkret (nama, angka, tempat, tahun). Antar-scene harus nyambung sebagai satu cerita (pakai kata penghubung, jangan loncat topik). Tutup dengan CTA.
- **Kirim naskah ke user dulu** (VO + terjemahan subtitle + rencana visual per scene) sebelum render, kecuali user minta langsung jadi.
- Tulis `naskah.txt` (`s01|teks VO` per baris) dan `subs.json` kalau ada subtitle (`references/subtitles.md`).

## 2b. Art direction (untuk pilihan Custom)
Kalau user memilih preset, langkah ini dilewati dan langsung ke langkah 5A. Kalau Custom: sebelum menulis HTML, tulis `style.md` singkat (5–8 baris) yang diturunkan dari topik:
- **Konsep visual / metafora**: satu ide yang mengikat semua scene. Contoh: madu → sel heksagon & tetesan; Romawi → batu, serif terukir, terakota; luar angkasa → grid bintang, orbit garis tipis; mitos sejarah → arsip, stempel, kartu indeks.
- **Palet**: 1 latar, 1 teks, 1 aksen, 1 aksen kedua, diambil dari dunia topiknya. **Jangan pakai palet yang sama dengan video sebelumnya di chat ini.**
- **Tipografi**: 1 font display berkarakter + 1 font body (Google Fonts via `<link>`, atau font lokal dari `fc-list` kalau offline). Jangan `system-ui`/Arial.
- **Tekstur**: minimal satu (grain, kertas, kain, scanline). `motion-kit` punya `data-tex="paper|parchment|wood|dark|navy|songket|night"`.
- **Signature channel**: elemen kecil yang konsisten antar-video (nomor fakta di pojok, progress bar warna aksen, teks nama channel).
`references/styles.md` berisi contoh art direction yang sudah terbukti (Arsip, Songket Emas, Peta Google-style, Neon, Fakta Ceria, Malam Sinematik). Pakai sebagai **inspirasi atau titik awal**, bukan template yang disalin mentah.

## 3. Audio
```bash
python3 <SKILL>/scripts/build_audio.py naskah.txt --voice id-ID-ArdiNeural --mood dark --boom s01:2.1
```
Hasilnya `plan.json` (timing per scene), `vo_env.json` (level suara per frame untuk lip sync), dan `mix.mp3` (VO + musik yang di-duck + whoosh tiap transisi + boom). Mood: dark / epic / upbeat / calm / none. `--boom id:detik` untuk momen penekanan, samakan dengan `MK.shake`/`MK.stamp`. VO rekaman sendiri cukup ditaruh di `vo/<id>.mp3` dan tidak akan ditimpa. Kalau TTS gagal, durasi diperkirakan dari jumlah kata (sekitar 2,6 kata/dtk) dan mix berisi musik + SFX saja.

## 4. Peta (kalau perlu)
```bash
npm i world-atlas@2 topojson-client d3-geo
node <SKILL>/scripts/map.mjs map-config.json    # bbox, extent, canvas, points -> map.json
```
Masukkan `map.json.land` & `.borders` ke `<path>` SVG, lalu `pts` untuk pin, rute, dan label. Cek anakronisme nama tempat (misalnya 1596 → "Jakarta", bukan "Batavia").

## 5A. Bangun dengan preset (paling cepat)
Tulis `storyboard.json` (tipe scene: hook, title, card, number, list, quote, compare, timeline, map, cta), lalu:
```bash
python3 <SKILL>/scripts/build_scene.py storyboard.json --preset <nama> [--format 16:9]
```
Hasilnya `scene.html` siap render, dan slide "Sumber" dari `sumber.json` otomatis ditambahkan di akhir (build gagal kalau sumbernya kosong atau dilarang). Format lengkap ada di `references/presets.md`. Kalau ada scene yang butuh adegan khusus, edit `scene.html` hasil build dengan motion-kit (langkah 5B).

## 5B. Bangun custom dengan motion-kit
Satu `<div class="s" id="s01">` per scene (absolute, inset 0), dibungkus `<div id="world">` supaya efek shake jalan.
```html
<script src="motion-kit.js"></script><script>
MK.setup({ plan: PLAN, subs: SUBS, w: 1080, h: 1920, progress: '#b3122e' });
MK.scene('s01', (lt) => {               // lt = detik sejak scene mulai
  MK.pop(el('judul'), lt - 0.2);          // pop-in
  MK.stamp(el('cap'), lt - 2.1);          // stempel + shake (samakan dengan --boom)
  MK.draw(el('garis'), MK.prog(lt, .3, 1.5));
  MK.count(el('angka'), 350, 37, MK.prog(lt, 1, 3));
});
</script>
```
Aturan:
- **Wajib** tutup dengan slide sumber: setelah `MK.setup(...)` panggil `MK.sources(SUMBER, {bg, ink, accent})`, isi dari `sumber.json` yang sudah lolos `check_sources.py`.
- Semua gerak dihitung dari `lt` (tanpa CSS animation, setTimeout, atau random tanpa seed).
- **Variasi tipe scene.** Maksimal 2 scene berturut-turut dengan tipe yang sama: (1) kinetic type sinkron VO, (2) counter angka, (3) ilustrasi SVG yang tergambar, (4) split screen / perbandingan, (5) chart/infografis/timeline, (6) peta + pin + rute, (7) grid ikon atau daftar staggered, (8) zoom-through ke elemen untuk pindah scene, (9) kartu bukti / stempel / dokumen.
- **Transisi bervariasi** sesuai konsep (wipe miring, mask lingkaran, push, morph, zoom-through, layar terbelah, glitch singkat), bukan crossfade terus. Crossfade + zoom bawaan kit hanya default dasar. Easing berkarakter (`MK.back`, `MK.eio`, `MK.elastic`), stagger 40–80 ms.
- Selalu ada gerak sekunder selama scene tampil (drift parallax, partikel bertema, zoom 1→1,05).
- Maksimal 6–8 kata di layar, satu kata kunci diberi warna aksen. Area aman ada di `references/motion-principles.md`.
- Visual dibuat sendiri dari SVG, CSS, atau canvas. Tokoh nyata hanya sebagai siluet. Jangan pakai foto tokoh terkenal atau karakter berhak cipta.
- **Teknik animasi lanjutan** (lihat `references/animation-toolkit.md`): gaya gambar tangan frame-by-frame (`MK.onTwos`, `MK.boil`, `MK.frames`), keyframe tween dan morph bentuk (`MK.tween`, `MK.morph`, `MK.blob`), karakter ber-rig tulang (`MK.rig`, `MK.pose`, `MK.ik2`, `MK.cycle.walk/wave`), 3D (`mk3d.js`), efek glow/glitch/mask/light leak/handheld (`MK.fx.*`), komik/manga (`MK.comic.*`), tungkai lentur (`MK.limb`), lip sync dari suara (`MK.lipsync` + `vo_env.json`), fisika pegas (`MK.spring`), kamera multiplane (`MK.multiplane`), partikel (`MK.particles`), dan kuas cat (`MK.paint`). Pilih yang mendukung konsep, jangan semua sekaligus.
- Mulai dari file di `examples/` yang paling dekat, tapi ganti art direction-nya.

## 6. Render & cek
```bash
python3 render.py scene.html out.mp4 --w 1080 --h 1920 --audio mix.mp3     # 16:9: --w 1920 --h 1080, motion blur: --mblur 2
ffmpeg -i out.mp4 -vf "fps=1/3,scale=200:-1,tile=8x3" sheet.png             # lihat dengan Read
```
- **Preview di browser:** buka `scene.html#player` (play, scrub, penanda scene, audio). Berguna untuk user yang ingin melihat sebelum render.
- Sebelum render penuh, cek dulu beberapa frame (screenshot `renderFrame(t)` dengan Playwright; tunggu dengan `wait_for_function('!!window.renderFrame')`, bukan `'window.renderFrame'`, karena Playwright akan memanggil fungsinya).
- Contact sheet: tidak ada teks terpotong atau keluar area aman, tidak bertabrakan dengan subtitle, tidak ada frame kosong, durasi sama dengan audio.
- **Cek anti-generik** (wajib untuk Custom; untuk preset cukup cek variasi tipe scene). Kalau satu saja jawabannya "ya", perbaiki dulu:
  - Apakah semua frame terlihat seperti template teks di latar polos?
  - Apakah ada >2 scene berturut-turut dengan layout yang sama?
  - Kalau logo/channel ditutup, apakah orang tidak bisa menebak topiknya dari visual saja?
  - Apakah font/palet sama dengan video sebelumnya atau default (system-ui, navy + kuning)?

## 7. Kirim
MP4 (dengan slide Sumber di akhir) + `naskah.txt` + `sumber.json`/`sumber.md` + daftar sumber untuk deskripsi + saran judul/hashtag. Sebutkan dengan jujur apa yang disederhanakan (misalnya bentuk danau di peta itu ilustrasi). Revisi ("lebih cepat", "ganti warna", "scene 3 diganti") cukup mengedit scene.html, lalu render ulang. Langkah lanjutan opsional (thumbnail, versi 16:9, jadwal posting) ada di `references/integrations.md`.

---
### Cadangan: render.py (kalau repo tidak bisa di-clone)
```python
#!/usr/bin/env python3
import argparse, asyncio, subprocess, os, glob
from playwright.async_api import async_playwright
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('out')
p.add_argument('--fps',type=int,default=30);p.add_argument('--w',type=int,default=1080);p.add_argument('--h',type=int,default=1920)
p.add_argument('--audio');a=p.parse_args()
async def main():
    async with async_playwright() as pw:
        exe=(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome') or [None])[0]
        b=await pw.chromium.launch(executable_path=exe,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':a.w,'height':a.h})
        await pg.goto('file://'+os.path.abspath(a.html)); await pg.wait_for_function('window.renderFrame&&window.DURATION')
        await pg.evaluate('document.fonts.ready')
        dur=await pg.evaluate('window.DURATION'); n=int(dur*a.fps)
        cmd=['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(a.fps),'-i','-']
        if a.audio: cmd+=['-i',a.audio,'-af','apad','-c:a','aac','-b:a','192k','-t',f'{dur:.3f}']
        cmd+=['-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',a.out]
        ff=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        for i in range(n):
            await pg.evaluate(f'window.renderFrame({i/a.fps})')
            ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close(); ff.wait(); await b.close(); print('OK',a.out,n,'frames')
asyncio.run(main())
```
