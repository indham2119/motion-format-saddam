# Motion Format Saddam v2

**Cerita di chat → jadi video motion MP4.** Skill Claude untuk membuat video motion graphics 9:16 (TikTok/Reels/Shorts) dan 16:9 (YouTube). Kodenya ditulis dan dirender oleh Claude. Tanpa After Effects, tanpa langganan suara.

| Contoh | Format | Gaya |
|---|---|---|
| [showcase.mp4](assets/showcase.mp4) | 9:16 · 48 dtk | Neon Showcase |
| [dijajah_350_tahun.mp4](assets/dijajah_350_tahun.mp4) | 9:16 · 1:40 · subtitle EN + 中文 | Arsip + Peta Google-style (mode debat) |
| [danau_toba_16x9.mp4](assets/danau_toba_16x9.mp4) | 16:9 · 19 dtk · subtitle EN + 中文 | Malam Sinematik + Peta |

## Yang membuatnya beda
- **VO gratis**: Edge-TTS (suara neural Microsoft, Indonesia & Inggris), otomatis per scene. VO rekaman sendiri atau ElevenLabs juga bisa dipakai.
- **Musik & SFX otomatis**: musik latar disintesis sendiri (bebas royalti, 4 mood), whoosh di setiap transisi, boom di momen penekanan, dan volume musik turun otomatis saat ada suara.
- **Subtitle multi-bahasa**: sampai 3 bahasa sekaligus (EN, 中文, 日本語, …), sinkron dengan VO.
- **Peta asli gaya Google Maps**: garis pantai dari data Natural Earth, pin yang jatuh, rute yang tumbuh, kamera zoom. Bisa untuk wilayah mana pun.
- **Art direction per topik**: setiap video dapat konsep, palet, font, dan tekstur sendiri yang diturunkan dari topiknya, ditambah cek anti-generik sebelum dikirim. Tersedia 6 contoh gaya sebagai inspirasi: Arsip, Songket Emas, Peta, Neon, Fakta Ceria, Malam Sinematik.
- **motion-kit.js**: library animasi (easing, transisi, tekstur kertas/kayu/songket, stempel + layar bergetar, angka berjalan, garis yang tergambar).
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
Python 3, ffmpeg, `edge-tts`, `playwright` + Chromium, `numpy`. Node.js hanya diperlukan untuk peta. Pasang semuanya dengan:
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
    render.py              HTML -> MP4 (Playwright + ffmpeg)
  references/              preset gaya, prinsip motion, mode fakta, subtitle, integrasi
  examples/                contoh scene lengkap
docs/index.html            Prompt Builder
assets/                    video contoh
```

Data peta: [Natural Earth](https://www.naturalearthdata.com/) (domain publik) melalui paket `world-atlas`.

## Lisensi
MIT © Saddam Ramadhan
