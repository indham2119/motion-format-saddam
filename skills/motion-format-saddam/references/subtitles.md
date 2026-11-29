# Subtitle multi-bahasa

`motion-kit.js` menampilkan sampai 3 baris bahasa sekaligus (misalnya Inggris putih, Mandarin kuning, Arab/Jepang biru muda). Subtitle muncul per potongan kalimat, sinkron dengan durasi VO tiap scene.

## Format `subs.json`
Satu array per scene (urutannya sama dengan `plan.json`). Isinya potongan-potongan, dan tiap potongan berisi teks per bahasa:
```json
[
  [ ["Colonized by the Dutch for 350 years…", "被荷兰殖民350年……"],
    ["a conspiracy theory?", "是阴谋论吗？"] ],
  [ ["Klungkung in Bali only fell in 1908.", "巴厘岛的克隆孔直到1908年才陷落。"] ]
]
```
Dipanggil dengan `MK.setup({plan, subs, ...})`. Tanpa `subs`, subtitle tidak ditampilkan.

## Aturan
- Potong di batas kalimat atau koma. Satu potongan maksimal sekitar 60 karakter latin atau 22 karakter CJK, supaya muat 2 baris.
- Urutan potongan harus mengikuti urutan VO. Timing dihitung dari panjang potongan bahasa pertama, jadi taruh bahasa yang paling mirip struktur VO di posisi pertama.
- Terjemahkan maknanya, bukan kata per kata. Nama orang dan tempat di Mandarin pakai transliterasi yang lazim (Banten 万丹, Aceh 亚齐, Bali 巴厘岛).
- Subtitle bahasa VO sendiri (misalnya Indonesia) hanya dipasang kalau diminta.
- Font: Latin `Inter Display`, CJK `Noto Sans CJK SC` (Linux: `fonts-noto-cjk`; macOS: font sistem PingFang otomatis jadi cadangan).
- Opsi `MK.setup`: `subTop`, `subSize`, `subColors`, `subFonts`.
- Label penting di layar (stempel, kartu) boleh dwibahasa kecil, misalnya "CONSPIRACY THEORY? 阴谋论？".
