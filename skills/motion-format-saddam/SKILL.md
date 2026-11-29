---
name: motion-format-saddam
description: Buat video motion graphics MP4 dari chat (9:16 TikTok/Reels/Shorts atau 16:9 YouTube) lengkap dengan VO gratis Edge-TTS, musik & SFX otomatis, subtitle multi-bahasa, peta asli gaya Google Maps, dan 6 preset gaya. Pakai saat diminta bikin video motion, explainer, fakta, sejarah, peta rute, atau video debat.
---

# Motion Format Saddam v2

Cerita di chat, lalu jadi MP4 siap upload. Tanpa After Effects, tanpa ElevenLabs berbayar.

**Isi folder skill** (`<SKILL>` = folder file ini):
- `scripts/setup.sh`: cek dan pasang kebutuhan
- `scripts/build_audio.py`: VO per scene + musik + SFX → `mix.mp3` + `plan.json`
- `scripts/motion-kit.js`: library animasi (easing, transisi, tekstur, subtitle, shake, counter)
- `scripts/map.mjs`: peta asli dari data Natural Earth
- `scripts/render.py`: HTML → MP4
- `references/`: `styles.md` (6 preset), `motion-principles.md` (easing, timing, area aman), `fact-mode.md` (riset & anti-overclaim), `subtitles.md`, `integrations.md`
- `examples/`: contoh lengkap tiap gaya

Kalau folder `scripts/` tidak ada (skill dipasang hanya dari SKILL.md), ambil dulu: `git clone --depth 1 https://github.com/indham2119/motion-format-saddam /tmp/mfs` lalu pakai `/tmp/mfs/skills/motion-format-saddam` sebagai `<SKILL>`.

## 0. Siapkan (sekali)
- Komputer user / Claude Code: `bash <SKILL>/scripts/setup.sh`. Kalau ada yang butuh sudo atau Homebrew, tanya user dulu.
- Sandbox cloud: `pip install --break-system-packages edge-tts playwright numpy`, lalu `python3 -m playwright install chromium` kalau Chromium belum ada. Server Edge-TTS biasanya diblok di sini. Kalau chat tersambung ke komputer user (Desktop Commander / device bash), jalankan `build_audio.py` di komputer itu lalu bawa `mix.mp3` + `plan.json` ke sandbox. Kalau tidak tersambung, VO dilewati dan naskahnya ikut dikirim.
- Folder kerja baru per video. Salin `motion-kit.js` dan `render.py` ke sana.

## 1. Intake (satu kali tanya, AskUserQuestion)
Hanya tanyakan yang belum disebut user. Pakai default kalau user bilang "terserah".
- Format: **9:16** (default) atau 16:9 · Durasi: **30 dtk** / 60 / 90
- Gaya: Arsip, Songket Emas, Peta, Neon, Fakta Ceria, Malam Sinematik (lihat `references/styles.md`). Kalau tidak dipilih, tentukan sendiri sesuai topik.
- Suara: **id-ID-ArdiNeural** / id-ID-GadisNeural / en-US-GuyNeural / en-US-JennyNeural / tanpa VO
- Subtitle: tidak ada / bahasa VO / bahasa lain (EN, 中文, dst., maksimal 3)

## 2. Riset & naskah
- Topik fakta/sejarah/sains: **ikuti `references/fact-mode.md`** (riset web wajib, `sumber.md`, checklist anti-overclaim). Untuk topik yang diperdebatkan, pakai format debat.
- Hook kuat ≤2 dtk. 5–12 scene, tiap scene 1–2 kalimat. Antar-scene harus nyambung (pakai kata penghubung, jangan loncat topik). Tutup dengan CTA.
- **Kirim naskah ke user dulu** (VO + terjemahan subtitle + catatan visual per scene) sebelum render, kecuali user minta langsung jadi.
- Tulis `naskah.txt` (`s01|teks VO` per baris) dan `subs.json` kalau ada subtitle (`references/subtitles.md`).

## 3. Audio
```bash
python3 <SKILL>/scripts/build_audio.py naskah.txt --voice id-ID-ArdiNeural --mood dark --boom s01:2.1
```
Mood: dark / epic / upbeat / calm / none. `--boom id:detik` untuk momen penekanan. VO rekaman sendiri cukup ditaruh di `vo/<id>.mp3` dan tidak akan ditimpa.

## 4. Peta (kalau perlu)
```bash
npm i world-atlas@2 topojson-client d3-geo
node <SKILL>/scripts/map.mjs map-config.json    # bbox, extent, canvas, points -> map.json
```
Masukkan `map.json.land` & `.borders` ke `<path>` SVG, lalu `pts` untuk pin, rute, dan label. Gaya warna ada di `styles.md`.

## 5. Bangun scene.html dengan motion-kit
Satu `<div class="s" id="s01">` per scene (absolute, inset 0), dibungkus `<div id="world">` supaya efek shake jalan. Tekstur cukup lewat `data-tex="paper|parchment|wood|dark|navy|songket|night"`.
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
Aturan: semua gerak dihitung dari `lt` (tanpa CSS animation, setTimeout, atau random tanpa seed). Ikuti `references/motion-principles.md` untuk easing, timing, area aman, dan maksimal 6–8 kata di layar. Mulai dari file di `examples/` yang gayanya paling dekat.

## 6. Render & cek
```bash
python3 render.py scene.html out.mp4 --w 1080 --h 1920 --audio mix.mp3     # 16:9: --w 1920 --h 1080
ffmpeg -i out.mp4 -vf "fps=1/3,scale=200:-1,tile=8x3" sheet.png             # lihat dengan Read
```
Sebelum render penuh, cek dulu beberapa frame (screenshot `renderFrame(t)` dengan Playwright; tunggu dengan `wait_for_function('!!window.renderFrame')`, bukan `'window.renderFrame'`, karena Playwright akan memanggil fungsinya). Lalu cek contact sheet: tidak ada teks terpotong, tidak bertabrakan dengan subtitle, tidak ada frame kosong, durasi sama dengan audio. Perbaiki, lalu render ulang.

## 7. Kirim
MP4 + `naskah.txt` + `sumber.md` (mode fakta) + saran judul/hashtag. Sebutkan dengan jujur apa yang disederhanakan (misalnya bentuk danau di peta itu ilustrasi). Langkah lanjutan opsional (thumbnail, versi 16:9, jadwal posting) ada di `references/integrations.md`.
