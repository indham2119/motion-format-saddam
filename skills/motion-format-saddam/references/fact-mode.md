# Mode Fakta & Debat (anti-overclaim)

Video fakta dan sejarah akan dipercaya penonton, jadi isinya harus bisa dipertanggungjawabkan.

## Kebijakan sumber (berlaku untuk SEMUA video)
Setiap video **wajib** ditutup slide "Sumber" (`MK.sources`, otomatis di `build_scene.py`), dan daftar yang sama ditaruh di deskripsi upload.

**Boleh dipakai:**
- Jurnal ilmiah / artikel ber-DOI (termasuk jurnal kampus `.ac.id`, Garuda, SINTA, DOAJ)
- Lembaga pemerintah & resmi (`.go.id`, BRIN, ANRI, BPS, BMKG, Kemendikbud, NASA, NOAA, USGS, dll.)
- Universitas & lembaga riset (`.ac.id`, `.edu`), museum, arsip, perpustakaan nasional
- Organisasi internasional (UNESCO, WHO, FAO, World Bank, dll.)
- Buku dengan penulis + penerbit + tahun yang jelas; naskah/prasasti/dokumen primer

**Tidak boleh dipakai (ditolak otomatis oleh `check_sources.py`):**
- Wikipedia dan turunannya (Wikiwand, wiki fandom)
- Portal berita & media online (Detik, Kompas, Tribun, CNN/CNBC, Kumparan, Tirto, Tempo, BBC, Reuters, dll.), termasuk media sains populer (IFLScience, Live Science)
- Blog, forum, media sosial, situs agregator/bimbel

Berita atau Wikipedia **boleh dipakai untuk mencari petunjuk**, misalnya untuk menemukan judul buku, nama jurnal, atau dokumen asli. Tapi yang dikutip dan ditampilkan harus sumber aslinya. Kalau sebuah klaim tidak punya sumber terpercaya, **hapus atau lunakkan klaimnya**; jangan memasukkan sumber lemah.

`sumber.json`: `[{"title":"…","by":"penulis/lembaga","pub":"penerbit/jurnal","year":2021,"url":"https://…"}]` (maksimal 6 di layar; sisanya di deskripsi). Cek dengan `python3 <SKILL>/scripts/check_sources.py sumber.json`.

## Wajib sebelum menulis naskah
1. **Riset web** untuk setiap angka, tahun, nama, dan klaim "ter-" (terbesar, tertua, pertama). Pakai sumber primer atau media kredibel, bukan pengetahuan dari ingatan saja.
2. Simpan `sumber.json` (format di atas) dan `sumber.md` (klaim → sumber). Keduanya ikut dikirim bersama video.
3. Kalau sumber saling bertentangan, tampilkan sebagai perdebatan, jangan pilih salah satu diam-diam.

## Checklist anti-overclaim (cek naskah & layar)
- Hook provokatif **berbentuk pertanyaan** kalau klaimnya diperdebatkan ("…teori konspirasi?"). Jangan dinyatakan sebagai fakta.
- Hindari kata absolut ("100%", "pasti", "satu-satunya") kecuali sumbernya memang menyatakan begitu.
- Data contoh atau grafik ilustrasi wajib diberi label "contoh" / "data fiktif" / "ilustrasi".
- Cek anakronisme: nama tempat dan istilah harus sesuai tahunnya (misalnya Batavia baru ada tahun 1619).
- Kerajaan atau tokoh yang sudah tidak ada: "berdiri 1293", bukan "sejak 1293".
- Tokoh nyata ditampilkan sebagai siluet atau ilustrasi. Jangan membuat wajah yang terlihat seperti foto asli, dan jangan mengarang kutipan.
- Peta yang disederhanakan (danau, provinsi) adalah ilustrasi. Jangan menyebutnya "peta akurat".
- Klaim tentang skill atau produk itu sendiri harus jujur, misalnya VO otomatis hanya jalan di Claude Code atau desktop.

## Format video debat (terbukti di contoh `dijajah_350_tahun.html`)
1. **Hook pertanyaan** + stempel ("…teori konspirasi?")
2. **Fakta kilat** yang bikin penasaran (2 kartu)
3. **Asal klaim populer** (kapan, siapa, kenapa angka itu dipakai)
4. **Kubu A** + bukti (nama ahli, judul karya, angka)
5. **Twist**: "Tapi tunggu dulu…" (layar terbelah)
6. **Kubu B** + bukti
7. **Inti perdebatan** (biasanya soal definisi): timbangan
8. **CTA komentar**: "Menurutmu yang mana?" dengan tombol YA/TIDAK
Durasi 60–100 dtk. Jangan menyimpulkan pemenangnya kalau sejarawan sendiri masih berbeda pendapat.

## Ide topik yang memancing diskusi (tetap faktual)
- Indonesia dijajah 350 tahun? (Resink vs R. Mohammad Ali)
- Wajah Gajah Mada: dari celengan terakota? (Muhammad Yamin)
- Gunung Padang piramida tertua? (studi 2023 ditarik jurnal 2024)
- Majapahit menguasai Nusantara, atau hanya pengaruh? (Negarakertagama)
- Di mana ibu kota Sriwijaya? (Palembang / Jambi / Chaiya)
Tetap riset ulang sebelum dipakai. Info bisa berubah.
