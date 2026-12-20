# Aetheria · Rute Game Jam v0.2

[PRD](../PRD.md) · [Tahapan](../TAHAPAN.md) · [Peta penuh v1](aetheria-terrain-v1.md)

![Denah satu kuil dan satu jembatan](jam-v02.svg)

## Titik untuk uji awal

Ukuran bidang 200 × 150 m. Titik nol bidang berada 16 m di utara simpang. Gunakan koordinat dunia secara langsung. Utara menuju −Z dan timur menuju +X. Satu unit Three.js sama dengan satu meter. Ketinggian masih usulan.

| ID jam | Titik | X | Y | Z | Fungsi |
| --- | --- | ---: | ---: | ---: | --- |
| 01 | Spawn Cliff | 0 | 6 | 53 | Pandangan awal dan epilog menghadap utara. |
| 02 | Emerald Plains | 0 | 4 | 16 | Simpang kembali ke barat setelah relief. |
| 03 | Ancient Gate | 0 | 8 | -14 | Segel daun dan relief. Halaman selatan gerbang menjadi tujuan setelah jembatan. |
| 04 | Whispering Forest | -50 | 5 | 6 | Tiga simpul di sekitar altar dalam radius 12 m. |
| J | Jembatan Akar | -32 | 7 | -13 | Titik tolakan. Celah 6 m ke timur, tujuan mendarat di X -24, Y 7, Z -13. |
| 05 | Arena Guardian | 0 | 9 | -42 | Arena radius 16 m, lantai rata dan kamera bebas. |
| 06 | Pohon Dunia | 0 | 20 | -69 | Patokan visual di latar, tanpa jalur masuk. |

**Urutan** 01 → 02 → 03 → 02 → 04 → J → 03 → 05. Total horizontal lurus antartitik sekitar 234 m. Jarak ini mencakup lompatan dan belum menghitung belokan, duel maupun gerak mencari sasaran. Uji jalur utama 200–280 m di game. Kalibrasi setelah uji lima pemain.

## Pemeriksaan medan

- Arahkan kamera dari 01 agar siluet 06 tidak tertutup gerbang. Pasang jalur bunga putih dan satu tanda daun ke 04 setelah interaksi F.
- Sebelum relief, tahan akses pertemuan hutan. Sesudah altar, tumbuhkan sulur yang menutup jalan balik ke 02. Pastikan Wildkeeper berada di sisi yang benar sebelum sulur menjadi padat.
- Dari J, tampilkan kedua bibir jurang. Hindari jalan pintas dengan roll atau sprint manusia. Sediakan pijakan aman sebelum dan setelah celah. Uji posisi kamera dari samping.
- Gerbang menyala setelah altar. Akses arena membutuhkan penyeberangan. Lindungi sisi arena dari pintasan. Pastikan lingkar bahaya di 05 tetap terbaca di preset rendah.
- Buat tinggi pijakan dan tabrakan secara terpisah dari ilustrasi. Bangun bentuk sederhana dahulu. Haluskan lereng dan dekorasi setelah uji gerak dan durasi lulus.
