# Integrasi opsional

Skill ini **tidak butuh** aplikasi lain. Integrasi di bawah ini hanya dipakai **kalau tool-nya tersedia di sesi user**. Cek dulu daftar tool atau skill yang ada. Kalau tidak ada, lewati tanpa memberi tahu user. Aksi yang mengirim atau memposting keluar (jadwal posting, unggah ke cloud) wajib minta persetujuan user dulu.

## Suara
- **VO rekaman sendiri / ElevenLabs:** taruh file `vo/<id>.mp3` sebelum menjalankan `build_audio.py`. File yang sudah ada tidak akan ditimpa.
- **Adobe (kalau terhubung):** `media_enhance_speech` untuk membersihkan rekaman VO user yang berisik sebelum dipakai.

## Aset visual
- **Adobe Stock (kalau terhubung):** cari ilustrasi atau tekstur berlisensi. Lisensi hanya setelah user setuju.
- **Gambar AI dari user** (Google Flow / Gemini / Firefly): minta user generate ilustrasi per scene dengan satu gaya seragam. Gambarnya dimasukkan sebagai `<img>` lalu dianimasikan (parallax, pan/zoom, garis emas di atasnya). Buatkan paket prompt-nya, contohnya ada di repo.
- Jangan memakai foto tokoh publik, karakter berhak cipta, atau logo merek.

## Setelah render
- **Thumbnail:** ambil frame terbaik (`ffmpeg -ss <detik> -i out.mp4 -frames:v 1 thumb.png`), lalu tambahkan judul besar dengan HTML dan render 1 frame. Kalau Canva terhubung, bisa juga dibuat di Canva.
- **Format lain:** render ulang dengan `--w/--h`. Ini lebih baik daripada crop, karena layout-nya memang disusun ulang. Adobe `video_resize` atau skill resize Canva hanya dipakai sebagai alternatif cepat.
- **Paket upload:** kalau skill `video-seo-pack` ada, pakai untuk judul, deskripsi, tag, dan hashtag. Kalau tidak ada, buat sendiri: 3 judul, 1 deskripsi, dan 10 hashtag.
- **Jadwal posting:** kalau Metricool terhubung, tawarkan jadwal di jam terbaik (`getBestTimeToPostByNetwork`). Posting hanya setelah user setuju.
- **Simpan:** kalau Google Drive terhubung dan user minta, unggah MP4 ke sana. Kalau chat tersambung ke komputer user, simpan ke folder yang dia pilih.

## Ide topik
- Skill `niche-trend-finder` / `content-calendar-30day` (kalau ada) untuk mencari topik dan menyusun jadwal seri.
- Skill `kaz-map-animation` (kalau ada) sebagai alternatif untuk video peta satelit.
