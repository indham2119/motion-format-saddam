# Prinsip motion: easing, timing, layout

## Easing (semua ada di motion-kit.js)
| Gerakan | Fungsi | Durasi |
|---|---|---|
| Elemen masuk (teks, kartu) | `MK.ease` (ease-out cubic) atau `MK.pop` | 0,4–0,6 dtk |
| Elemen keluar | `MK.easeIn`, lebih cepat dari masuk | 0,25–0,35 dtk |
| Kamera / zoom peta / kapal berjalan | `MK.eio` (ease-in-out) | 1,5–5 dtk |
| Ikon, pin, tombol "pop" | `MK.back` (membal sedikit) | 0,4–0,5 dtk |
| Aksen lucu (jarang) | `MK.elastic` | 0,6–0,8 dtk |
Jangan pakai linear untuk gerak benda. Linear hanya untuk hal yang memang konstan (partikel, rotasi lambat, aliran rute bertitik).

## Timing
- Patokan bicara: sekitar 2,6 kata per detik (Ardi +4%). Durasi scene = durasi VO + jeda 0,4–0,6 dtk (sudah otomatis di `build_audio.py`).
- Visual utama muncul **0,1–0,3 dtk sebelum** kata kuncinya diucapkan. Jangan sampai terlambat.
- Stagger antar elemen 0,15–0,3 dtk. Lebih dari 4 elemen sekaligus terasa ramai.
- Saat tertahan, layar tidak boleh diam total. Selalu ada drift atau zoom 3% (default kit), partikel, detak, atau goyangan kecil.
- Momen penekanan besar (stempel, boom, shake) maksimal 2–3 kali per video, supaya tetap terasa.
- Hook: dalam 2 detik pertama harus ada gerak besar + teks besar + suara.

## Transisi
- Default kit: crossfade 0,5 dtk + zoom-in halus + whoosh (otomatis dari `build_audio.py`).
- Variasi: layar terbelah (dua sisi geser ke tengah), flash diagonal, blur saat tanda tanya muncul, peta yang zoom lalu berpindah ke peta lain dengan zoom berlawanan.

## Layout & area aman
| | 9:16 (1080×1920) | 16:9 (1920×1080) |
|---|---|---|
| Area konten utama | y 250–1300 | x 120–1800, y 60–820 |
| Subtitle (kit) | mulai y 1330 | mulai y 860 |
| Hindari | 250 px atas, 380 px bawah (UI TikTok/Reels), 120 px kanan (tombol like) | 60 px tepi |
| Judul besar | 110–170 px | 120–170 px |
| Label | 40–60 px | 34–48 px |
- Maksimal 6–8 kata teks di layar (di luar subtitle). Angka dan nama boleh besar sekali.
- 16:9 lebih lega: taruh elemen kiri-kanan (peta di kiri, kartu fakta di kanan), jangan sekadar memperbesar layout vertikal.

## Suara
- `--mood`: dark (misteri/konspirasi), epic (sejarah besar/bencana), upbeat (promo/daftar), calm (alam/anak).
- `--boom id:detik` untuk stempel, angka jatuh, ledakan. Detiknya dihitung relatif terhadap awal scene. Samakan dengan waktu `MK.shake` di scene.
