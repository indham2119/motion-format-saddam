# Preset gaya visual

Pilih satu preset per video, atau gabungkan maksimal dua (misalnya hook Arsip lalu isi Peta). Setiap preset punya contoh lengkap di `examples/`. Buka dulu contohnya, lalu sesuaikan, jangan mulai dari kosong.

| Preset | Cocok untuk | Contoh |
|---|---|---|
| **Arsip / Konspirasi** | mitos vs fakta, sejarah kontroversial, "ternyata…" | `dijajah_350_tahun.html` |
| **Songket Emas** | sejarah & legenda Nusantara, kerajaan | `majapahit.html`, `sriwijaya_style.html` |
| **Peta Google-style** | rute, lokasi, geografi, sebaran wilayah | `dijajah_350_tahun.html` (scene 2–3), `danau_toba_16x9.html` |
| **Neon Showcase** | promo produk/skill, tech, daftar, data | `showcase.html` |
| **Fakta Ceria** | fakta unik hewan/sains, anak-anak, channel Fact | `octopus_fact.html` |
| **Malam Sinematik** | gunung api, luar angkasa, bencana, misteri | `danau_toba_16x9.html` (scene 1) |

## Arsip / Konspirasi
- Tekstur: `data-tex="paper"` (dokumen), `wood` (meja), `dark` (ruang arsip).
- Warna: tinta `#2a1a10`, merah stempel `#b3122e`, kertas `#f4ead2`, emas pudar `#c9a24f`.
- Font: angka/judul `Cardo` (serif), label `Inter Display` tebal + letter-spacing, catatan `Courier` (mesin ketik).
- Elemen khas: stempel merah miring (`MK.stamp`, boleh 1× per video), kartu indeks dengan pin, retakan (`MK.draw`), angka dicoret X merah, siluet tokoh (jangan wajah asli), timbangan, layar terbelah dua kubu.
- SFX: boom + shake saat stempel/coretan.

## Songket Emas
- Tekstur: `navy`, `songket` (marun-cokelat), `parchment`.
- Warna: emas `#f3c969` / `#ffd36b`, marun `#8e1f35`, navy `#1f2d66`, cokelat `#6b4325`.
- Font: judul `Cardo` dengan gradasi emas berkilau (background-clip text), caption pita marun berbingkai emas.
- Elemen khas: garis emas yang tergambar sendiri dengan "pena" bercahaya di ujungnya, bingkai motif segitiga songket, Surya Majapahit (bintang 8 sudut), candi bentar bata merah, sungai biru berliku, debu emas.

## Peta Google-style (data asli)
- Jalankan `scripts/map.mjs` (data Natural Earth, domain publik). Laut `#aad3df`, darat `#f2efe9` stroke `#c8c3b9`, batas negara `#9e9aa8` putus-putus.
- Label pulau: abu `#5f6368`, huruf kapital, letter-spacing 4–6, stroke putih (`paint-order="stroke"`). Laut: biru miring `#4a7aa5`.
- Pin merah Google `#ea4335` (teardrop) yang jatuh dari atas, rute biru `#1a73e8` bertitik yang tumbuh bertahap, kotak pencarian putih berbayang di atas.
- Kamera: zoom pelan ke titik penting (`transform-origin` = koordinat titik, `MK.eio`).
- Cek anakronisme nama: misalnya tahun 1596 tulis "Jakarta", jangan "Batavia" (berdiri 1619).
- Peta Natural Earth tidak punya batas provinsi atau danau. Area seperti danau atau provinsi digambar sebagai bentuk perkiraan, dan harus disebut "ilustrasi" kalau ditanya.

## Neon Showcase
- Background `#06080f` + 3 blob gradasi blur (indigo/pink/cyan) yang bergerak pelan, grain halus.
- Teks besar `Inter Display` 900, gradasi `#7cf5ff → #a78bfa → #ff6bd6 → #ffd166` yang mengalir.
- Elemen: kartu kaca (rgba putih .05 + border), chip label "GAYA: …", progress bar, mockup chat/ponsel, grafik batang + garis, frame 9:16 ↔ 16:9 yang berubah bentuk.
- Musik `--mood upbeat`.

## Fakta Ceria
- Background radial navy `#16314f → #0a1424`, gelembung naik.
- Karakter SVG sederhana yang bergerak terus (tentakel bergoyang, jantung berdetak), angka besar kuning `#ffd166`, caption karaoke.
- Musik `--mood calm` atau `upbeat`.

## Malam Sinematik
- Tekstur `night`, glow radial oranye-merah, garis bercahaya (`filter: drop-shadow`), cincin gelombang kejut, shake saat ledakan.
- Musik `--mood epic`, boom di momen puncak.
