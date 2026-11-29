# Motion Format (Saddam)

Claude skill untuk membuat video motion graphics MP4 dari chat: naskah → voiceover Edge-TTS → animasi HTML → render per frame (Playwright + ffmpeg).

## Isi
- `skills/motion-format-saddam/SKILL.md` — instruksi skill
- `skills/motion-format-saddam/scripts/setup.sh` — cek & pasang semua kebutuhan
- `skills/motion-format-saddam/scripts/render.py` — render `scene.html` jadi MP4 (`python3 render.py scene.html out.mp4 --audio vo.mp3`)
- `skills/motion-format-saddam/examples/` — contoh scene: Octopus Fact (9:16), gaya Sriwijaya, Majapahit

## Pasang

**Claude Code**
```
/plugin marketplace add indham2119/motion-format-saddam
/plugin install motion-format-saddam@motion-format-saddam
```

**Claude (web/desktop/mobile)**
Ketik ke Claude: *"Tolong pasangkan skill dari github.com/indham2119/motion-format-saddam"*, lalu klik **Simpan** di kartu skill yang muncul.
Atau manual: download folder `skills/motion-format-saddam` sebagai .zip, lalu upload di Settings → Capabilities → Skills.

## Kebutuhan
Python 3, ffmpeg, `edge-tts`, `playwright` + Chromium. Semuanya bisa dipasang dengan satu perintah:

```bash
bash skills/motion-format-saddam/scripts/setup.sh   # macOS / Linux
```
Windows: `winget install Python.Python.3.12 Gyan.FFmpeg`, lalu `pip install edge-tts playwright` dan `python -m playwright install chromium`.

Claude Code juga akan menjalankan pengecekan ini sendiri saat skill pertama kali dipakai.

### Catatan voiceover
| Dipakai di | Video | Suara (Edge-TTS) |
|---|---|---|
| Claude Code di komputer sendiri | ✅ | ✅ |
| Claude desktop, tersambung ke folder komputer | ✅ | ✅ (VO dibuat di komputer) |
| Claude web / HP saja | ✅ | ❌ server suara diblok di sandbox, naskah VO ikut dikirim |
