# Motion Format (Saddam)

Claude skill untuk membuat video motion graphics MP4 dari chat: naskah → voiceover Edge-TTS → animasi HTML → render per frame (Playwright + ffmpeg).

## Isi
- `motion-format-saddam/SKILL.md` — instruksi skill
- `motion-format-saddam/scripts/render.py` — render `scene.html` jadi MP4 (`python3 render.py scene.html out.mp4 --audio vo.mp3`)
- `motion-format-saddam/examples/` — contoh scene: Octopus Fact (9:16), gaya Sriwijaya, Majapahit

## Pasang
Upload folder `motion-format-saddam` sebagai skill di Claude (Settings → Capabilities → Skills), atau salin ke `~/.claude/skills/`.

## Kebutuhan
Python 3, `playwright` + Chromium, `ffmpeg`, `edge-tts`.
