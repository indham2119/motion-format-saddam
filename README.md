# Motion Format Saddam v2

**Cerita di chat → jadi video motion MP4.** Skill Claude untuk membuat video motion graphics 9:16 (TikTok/Reels/Shorts) dan 16:9 (YouTube). Kodenya ditulis dan dirender oleh Claude. Tanpa After Effects, tanpa langganan suara.

| Contoh | Format | Gaya |
|---|---|---|
| [kemampuan_v22.mp4](assets/kemampuan_v22.mp4) | 9:16 · 32 dtk | Komik/manga, kuas cat, rig lentur + lip sync, multiplane + partikel |
| [kemampuan_v21.mp4](assets/kemampuan_v21.mp4) | 9:16 · 42 dtk · motion blur | Frame-by-frame, morph, rig tulang, 3D, efek |
| [showcase.mp4](assets/showcase.mp4) | 9:16 · 48 dtk | Neon Showcase |
| [dijajah_350_tahun.mp4](assets/dijajah_350_tahun.mp4) | 9:16 · 1:40 · subtitle EN + 中文 | Arsip + Peta Google-style (mode debat) |
| [danau_toba_16x9.mp4](assets/danau_toba_16x9.mp4) | 16:9 · 19 dtk · subtitle EN + 中文 | Malam Sinematik + Peta |

## 10 preset siap pilih
![Galeri preset](assets/preset-gallery.png)

Pilih preset (`arsip`, `songket`, `peta`, `neon`, `fakta-ceria`, `sinematik`, `komik`, `cat-air`, `kartun`, `3d`), tulis isi per scene, dan animasinya tersusun otomatis. Tipe scene yang tersedia: hook, judul, kartu fakta, angka berjalan, daftar, kutipan, perbandingan, timeline, peta, dan CTA. Detail di [`presets.md`](skills/motion-format-saddam/references/presets.md).

## Yang membuatnya beda
Teknik yang biasanya butuh Krita, OpenToonz, Synfig, Clip Studio Paint, TVPaint, Moho, Toon Boom Harmony, Blender, atau After Effects, di sini ditiru dalam kode supaya bisa dikerjakan lewat chat. Ini bukan pengganti aplikasi-aplikasi tersebut, dan tidak menghasilkan file proyek mereka.

- **VO gratis**: Edge-TTS (suara neural Microsoft, Indonesia & Inggris), otomatis per scene. VO rekaman sendiri atau ElevenLabs juga bisa dipakai.
- **Musik & SFX otomatis**: musik latar disintesis sendiri (bebas royalti, 4 mood), whoosh di setiap transisi, boom di momen penekanan, dan volume musik turun otomatis saat ada suara.
- **Subtitle multi-bahasa**: sampai 3 bahasa sekaligus (EN, 中文, 日本語, …), sinkron dengan VO.
- **Peta asli gaya Google Maps**: garis pantai dari data Natural Earth, pin yang jatuh, rute yang tumbuh, kamera zoom. Bisa untuk wilayah mana pun.
- **Art direction per topik**: setiap video dapat konsep, palet, font, dan tekstur sendiri yang diturunkan dari topiknya, ditambah cek anti-generik sebelum dikirim. Tersedia 6 contoh gaya sebagai inspirasi: Arsip, Songket Emas, Peta, Neon, Fakta Ceria, Malam Sinematik.
- **Toolkit animasi lengkap (v2.1)**: teknik yang biasanya butuh aplikasi animasi khusus, kini bisa lewat chat:
  - gaya gambar tangan frame-by-frame (garis pensil bergetar, on twos, onion skin)
  - keyframe tween dan morph bentuk vektor
  - karakter ber-rig tulang dengan IK dan siklus jalan/lambai
  - 3D dengan three.js (cahaya, bayangan, toon shading, kamera keyframe)
  - efek motion graphics (glow, glitch, mask, light leak, kamera handheld, motion blur)
  - preview di browser (`scene.html#player`)
  - komik & manga (panel, screentone, garis fokus, balon kata)
  - kuas cat yang terlukis bertahap
  - tungkai lentur (rubber-hose), lip sync dari suara, kedip, fisika pegas
  - kamera multiplane dan partikel

  Detail di [`animation-toolkit.md`](skills/motion-format-saddam/references/animation-toolkit.md).
- **motion-kit.js**: library animasi (easing, transisi, tekstur kertas/kayu/songket, stempel + layar bergetar, angka berjalan, garis yang tergambar).
- **Slide "Sumber" wajib di setiap video**: hanya jurnal, lembaga resmi, universitas, arsip/museum, atau buku. Wikipedia, portal berita, blog, dan media sosial ditolak otomatis oleh `check_sources.py`.
- **Mode fakta & debat anti-overclaim**: riset web wajib, daftar sumber ikut dikirim, hook berbentuk pertanyaan, dua sisi ditampilkan adil.
- **Naskah dicek dulu**: Claude mengirim naskah (VO + subtitle + rencana visual) sebelum render.
- **Prompt Builder**: alat bantu prompt di [`docs/index.html`](docs/index.html). Pilih format, gaya, suara, dan subtitle, lalu salin prompt-nya.

## Pasang

**Claude Code**
```
/plugin marketplace add indham2119/motion-format-saddam
/plugin install motion-format-saddam@motion-format-saddam
```
Sudah pasang versi lama? Jalankan `/plugin marketplace update motion-format-saddam`.

**Claude (web/desktop/mobile)**
Ketik ke Claude: *"Tolong pasangkan skill dari github.com/indham2119/motion-format-saddam"*, lalu klik **Simpan** di kartu skill yang muncul.

## Kebutuhan
Python 3, ffmpeg, `edge-tts`, `playwright` + Chromium, `numpy`. Node.js hanya diperlukan untuk peta dan 3D (`npm i three@0.158.0`). Pasang semuanya dengan:
```bash
bash skills/motion-format-saddam/scripts/setup.sh   # macOS / Linux
```
Windows: `winget install Python.Python.3.12 Gyan.FFmpeg OpenJS.NodeJS`, lalu `pip install edge-tts playwright numpy` dan `python -m playwright install chromium`.

### Catatan voiceover
| Dipakai di | Video | Suara (Edge-TTS) |
|---|---|---|
| Claude Code di komputer sendiri | ✅ | ✅ |
| Claude desktop, tersambung ke komputer | ✅ | ✅ (VO dibuat di komputer) |
| Claude web / HP saja | ✅ | ❌ server suara diblok di sandbox, naskah VO ikut dikirim |

## Isi repo
```
skills/motion-format-saddam/
  SKILL.md                 alur kerja utama
  scripts/
    setup.sh               cek & pasang kebutuhan
    build_audio.py         VO per scene + musik + SFX -> mix.mp3 + plan.json
    motion-kit.js          library animasi
    map.mjs                peta asli (Natural Earth) -> map.json
    mk3d.js                modul 3D (three.js)
    render.py              HTML -> MP4 (Playwright + ffmpeg)
    presets.js             10 preset gaya
    build_scene.py         storyboard.json + preset -> scene.html
  references/              preset gaya, prinsip motion, mode fakta, subtitle, integrasi
  examples/                contoh scene lengkap
docs/index.html            Prompt Builder
assets/                    video contoh
```

Data peta: [Natural Earth](https://www.naturalearthdata.com/) (domain publik) melalui paket `world-atlas`.

## Lisensi
MIT © Saddam Ramadhan
