# Preset siap pilih

User cukup memilih **satu preset**. Isi video ditulis sebagai `storyboard.json`, lalu `build_scene.py` menyusun animasinya otomatis: warna, font, tekstur, dekorasi, transisi, dan gerak sesuai preset. Galeri: `assets/preset-gallery.png` di repo.

| Preset (`--preset`) | Nama | Cocok untuk | Mood musik |
|---|---|---|---|
| `arsip` | Arsip / Konspirasi | mitos vs fakta, sejarah kontroversial | dark |
| `songket` | Songket Emas | sejarah & legenda Nusantara, kerajaan | epic |
| `peta` | Peta Google-style | geografi, rute, lokasi | calm |
| `neon` | Neon Showcase | promo, teknologi, daftar, data | upbeat |
| `fakta-ceria` | Fakta Ceria | fakta unik hewan/sains, channel Fact | upbeat |
| `sinematik` | Malam Sinematik | misteri, bencana, luar angkasa | epic |
| `komik` | Komik & Manga | cerita lucu, review, drama ringan | upbeat |
| `cat-air` | Lukisan Cat Air | alam, puisi, kisah inspiratif, anak | calm |
| `kartun` | Kartun Maskot | edukasi anak, explainer santai; maskot bicara dengan lip sync | upbeat |
| `3d` | 3D Toon | sains, teknologi, produk (objek 3D di latar) | upbeat |

Pakai mood musik dari tabel sebagai `--mood` di `build_audio.py`, kecuali user minta lain.

## Alur dengan preset
```bash
python3 <SKILL>/scripts/build_audio.py naskah.txt --voice id-ID-ArdiNeural --mood dark   # -> plan.json, mix.mp3, vo_env.json
python3 <SKILL>/scripts/build_scene.py storyboard.json --preset arsip                    # -> scene.html (+ salinan script)
python3 render.py scene.html out.mp4 --audio mix.mp3                                     # 16:9: --format 16:9 di build_scene + --w 1920 --h 1080
```
Preset `3d`: jalankan `npm i three@0.158.0` dulu di folder kerja. Scene `map`: buat `map.json` dulu dengan `map.mjs` (titik-titiknya dipakai sebagai `pins`).

## storyboard.json
```json
{ "preset": "arsip", "format": "9:16",
  "scenes": [
    {"id":"s01","type":"hook","kicker":"Fakta sejarah","title":"Dijajah *350 tahun*?","stamp":"MITOS?","stampAt":1.6},
    {"id":"s02","type":"card","label":"1908","title":"Klungkung jatuh","text":"Bali termasuk wilayah *terakhir* yang ditaklukkan."},
    {"id":"s03","type":"number","from":350,"to":37,"suffix":" tahun","label":"versi *Resink*"},
    {"id":"s04","type":"list","title":"Tiga hal penting","items":["Datang *1596*","VOC *1602*","Merdeka *1945*"]},
    {"id":"s05","type":"quote","quote":"Kami sudah *300 tahun* di sini.","by":"Gubernur Jenderal de Jonge"},
    {"id":"s06","type":"compare","left":{"title":"Hukum","text":"…"},"right":{"title":"Ekonomi","text":"…"},"vs":"VS"},
    {"id":"s07","type":"timeline","items":[["1596","de Houtman tiba"],["1908","Klungkung jatuh"],["1945","Merdeka"]]},
    {"id":"s08","type":"map","title":"Aceh & Klungkung","map":"map.json","pins":[["aceh","Aceh"],["klungkung","Klungkung"]],"route":true},
    {"id":"s09","type":"title","title":"Jadi, *yang mana*?","sub":"Tergantung arti kata dijajah"},
    {"id":"s10","type":"cta","title":"Menurutmu?","sub":"Tulis di komentar","button":"FOLLOW","handle":"@namachannel"}
  ] }
```
- `id` harus sama dengan baris di `naskah.txt`. Timing diambil dari `plan.json`. Kalau `plan.json` tidak ada, pakai `"dur"` per scene (default 5 dtk).
- Tulis `*kata*` untuk memberi warna aksen. Teks layar singkat saja (maksimal 6–8 kata per baris). Penjelasan panjang biar disampaikan lewat VO.
- Batas: `list` dan `timeline` maksimal 5 item.
- Preset `kartun`: maskot muncul di scene `hook`, `quote`, dan `cta`, dengan mulut bergerak mengikuti `vo_env.json`.
- `subs.json` (subtitle multi-bahasa) otomatis dipakai kalau ada di folder kerja.
- **Sumber wajib**: `sumber.json` di folder kerja (atau field `"sources"` di storyboard) jadi slide "Sumber" otomatis di akhir video. Build ditolak kalau sumbernya kosong atau berasal dari Wikipedia/portal berita. Judul slide bisa diganti dengan `"sourcesTitle":"Sources"`.

## Kapan tidak pakai preset
Kalau user minta gaya khusus ("kayak koran 1945", "ala Kurzgesagt"), atau videonya butuh adegan unik (karakter berjalan, kapal berlayar di peta, lukisan bertahap), tulis `scene.html` sendiri dengan motion-kit (SKILL.md langkah 5). Bisa juga digabung: bangun dulu dari preset, lalu tambahkan/ubah scene tertentu di `scene.html` hasil build.
