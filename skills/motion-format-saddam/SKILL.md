---
name: "motion-format-saddam"
description: "Buat video motion graphics MP4 dari chat (9:16 Reels/TikTok/Shorts atau 16:9 YouTube): naskah, animasi HTML yang dirender per frame, voiceover Edge-TTS gratis, dan subtitle. Pakai saat diminta bikin video motion, explainer, atau fakta animasi."
---

# Motion Format (versi Saddam)

Alur kerjanya: ide → naskah → voiceover → animasi HTML → render tiap frame → MP4. Tidak butuh After Effects atau ElevenLabs.

## 0. Cek kebutuhan (sekali di awal)
Skill ini butuh Python 3, ffmpeg, edge-tts, Playwright, dan Chromium.
- **Claude Code / komputer user:** jalankan `bash <folder skill ini>/scripts/setup.sh`. Script ini mengecek semuanya dan memasang yang belum ada (brew di macOS, apt di Linux, pip untuk paket Python). Kalau Homebrew atau sudo diminta, beri tahu user dan tunggu persetujuannya.
- **Windows:** `winget install Python.Python.3.12 Gyan.FFmpeg`, lalu `pip install edge-tts playwright` dan `python -m playwright install chromium`.
- **Sandbox cloud (Claude web/HP):** pasang paket yang kurang dengan pip (`--break-system-packages`). Server Edge-TTS biasanya diblok di sini. Kalau chat tersambung ke komputer user lewat aplikasi desktop, buat VO di komputer itu, lalu bawa MP3-nya ke sandbox. Kalau tidak, ikuti fallback di langkah 3.
Kalau `scripts/render.py` ada di folder skill, pakai file itu. Kalau tidak ada, tulis ulang dari kode di langkah 5.

## 1. Intake (satu kali tanya, pakai AskUserQuestion)
Yang sudah dijawab di prompt tidak perlu ditanyakan lagi. Kalau tidak dijawab, pakai default.
- Format: 9:16 (1080x1920, default) atau 16:9 (1920x1080)
- Durasi: 30 dtk (default), 60 dtk, atau 90 dtk
- Bahasa dan suara VO: id-ID-ArdiNeural (pria, default), id-ID-GadisNeural (wanita), en-US-GuyNeural / en-US-JennyNeural (untuk channel Fact), atau tanpa VO
- Gaya visual: Dark bold (default), Clean putih, Neon, atau Peta/infografis

## 2. Naskah dan scene plan
- Hook kuat di 2 detik pertama. Isi dibagi 5–10 scene, tiap scene 1–2 kalimat VO. Tutup dengan CTA (follow/komentar).
- Kalimat antar-scene harus nyambung sebagai satu alur cerita (pakai kata penghubung, jangan loncat topik).
- Simpan rencana di `plan.json`: `[{id, vo, judul, teks_layar, visual}]`.
- Fakta atau angka yang berlaku sekarang dicek dulu lewat WebSearch.

## 3. Voiceover (Edge-TTS)
```bash
pip install --break-system-packages -q edge-tts
edge-tts --voice id-ID-ArdiNeural --rate=+8% --text "..." --write-media vo/s1.mp3 --write-subtitles vo/s1.srt
```
- Buat satu file per scene, lalu ukur durasinya: `ffprobe -v error -show_entries format=duration -of csv=p=0 vo/s1.mp3`.
- Durasi scene = durasi VO + 0,3 dtk jeda. Gabungkan semua VO jadi `vo.mp3` (ffmpeg concat, dengan apad 0,3 dtk per scene).
- **Kalau edge-tts gagal (DNS/koneksi diblok di sandbox):** jangan diulang berkali-kali. Durasi scene diperkirakan dari jumlah kata (sekitar 2,6 kata/dtk), lalu video dirender tanpa audio. Kirim juga `naskah_vo.txt` per scene dan beri tahu user bahwa VO bisa dibuat di Mac-nya dengan perintah di atas, atau dia upload MP3-nya untuk saya gabungkan.

## 4. Bangun scene.html
Aturan wajib:
- Satu file HTML yang ukurannya persis sesuai format.
- Harus mendefinisikan `window.DURATION` (detik) dan `window.renderFrame(t)`.
- Semua animasi dihitung dari `t`. Jangan pakai CSS animation, setTimeout, atau Math.random tanpa seed.
- Tiap scene punya animasi masuk (ease-out 0,4–0,6 dtk) dan keluar (0,3 dtk), plus gerak halus selama tampil (zoom 1→1,05, partikel, atau progress bar) supaya layar tidak terasa diam.
- Teks besar dengan maksimal 6–8 kata di layar. Satu kata kunci diberi warna aksen. Untuk 9:16, sisakan area aman 250 px di atas dan 400 px di bawah (UI TikTok).
- Caption karaoke boleh diambil dari SRT edge-tts.
- Visual dibuat dari SVG, CSS, atau canvas sendiri. Jangan pakai foto orang terkenal atau karakter berhak cipta.

Kerangka minimal:
```html
<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#0d1b2a;font-family:system-ui,sans-serif}
.s{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
h1{color:#ffd166;font-size:110px;margin:0;text-align:center} p{color:#fff;font-size:56px;text-align:center;padding:0 80px}
</style></head><body>
<div class="s" id="s1"><h1>Fakta #1</h1><p>Madu tidak pernah basi</p></div>
<div class="s" id="s2"><h1>3000 tahun</h1><p>Madu di makam Mesir masih bisa dimakan</p></div>
<script>
const SCENES=[{id:'s1',start:0,end:2.5},{id:'s2',start:2.5,end:5}];
window.DURATION=5;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>1-Math.pow(1-x,3);
window.renderFrame=t=>{for(const s of SCENES){const el=document.getElementById(s.id);
 const k=ease(clamp((t-s.start)/0.5)), out=clamp((s.end-t)/0.3);
 el.style.opacity=(t>=s.start&&t<s.end)?Math.min(k,out):0;
 el.style.transform=`translateY(${(1-k)*80}px) scale(${0.9+0.1*k})`;}};
</script></body></html>
```

## 5. Render (render.py)
Pakai `scripts/render.py` dari folder skill, atau tulis ulang dari kode di bawah. Jalankan: `python3 render.py scene.html out.mp4 --w 1080 --h 1920 --audio vo.mp3`. Untuk 16:9 pakai `--w 1920 --h 1080`.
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
        b=await pw.chromium.launch(executable_path=exe,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':a.w,'height':a.h})
        await pg.goto('file://'+os.path.abspath(a.html)); await pg.wait_for_function('window.renderFrame&&window.DURATION')
        await pg.evaluate('document.fonts.ready')
        dur=await pg.evaluate('window.DURATION'); n=int(dur*a.fps)
        cmd=['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(a.fps),'-i','-']
        if a.audio: cmd+=['-i',a.audio,'-c:a','aac','-b:a','192k','-shortest']
        cmd+=['-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',a.out]
        ff=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        for i in range(n):
            await pg.evaluate(f'window.renderFrame({i/a.fps})')
            ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close(); ff.wait(); await b.close(); print('OK',a.out,n,'frames')
asyncio.run(main())
```
- Kalau Chromium tidak ada di /opt/pw-browsers, jalankan `python3 -m playwright install chromium`, lalu `exe=None`.
- Kecepatannya sekitar 20 frame/dtk, jadi video 60 dtk butuh kira-kira 1,5 menit.

## 6. Cek sebelum kirim
- Buat contact sheet: `ffmpeg -i out.mp4 -vf "fps=1/3,scale=270:-1,tile=5x2" sheet.png`, lalu lihat dengan Read. Pastikan tidak ada teks terpotong atau keluar area aman, tidak ada frame kosong, dan transisi tiap scene ada.
- Durasi video harus sama dengan durasi VO (cek dengan ffprobe).

## 7. Kirim
SendUserFile berisi `out.mp4`, plus `naskah_vo.txt` dan `.srt` kalau ada. Sertakan satu baris saran caption/judul upload. Revisi ("lebih cepat", "ganti warna", "scene 3 diganti") cukup mengedit scene.html, lalu render ulang.