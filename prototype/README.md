# Wildkeeper · Latihan di Emerald Plains

**Status arena latihan.** F masih untuk layar penuh. Mode cerita dalam [PRD v0.2](../docs/PRD.md) memakai F untuk interaksi, E untuk berubah wujud dan Q untuk akar. Coba urutannya di [simulasi UI](../docs/ui/index.html). Penggantian audio dan integrasi cerita mengikuti [tahapan pengerjaan](../docs/TAHAPAN.md).

Buka [index.html](index.html) di Chrome atau Edge desktop dengan WebGL 2 aktif. Klik **Mulai latihan**. File sekitar 4,8 MB ini sudah memuat model, delapan animasi, Three.js, dunia dan efek. Untuk mencoba di komputer lain cukup salin satu file HTML. Tidak memerlukan server, akun atau koneksi internet.

## Tantangan

Hancurkan tiga kristal ungu. Wajik emas menandai sasaran yang dibantu bidikannya. Kunci dengan Tab atau arahkan kamera. Coba empat klik cepat ke satu sasaran dan satu tembakan bermuatan ke sasaran lain. Setiap kristal memiliki 100 HP. Spirit Bloom memberi 15, 15, 25 dan 45 kerusakan. Solar Lance memberi 120 kerusakan dengan biaya 20 mana. Kristal yang hancur meninggalkan lingkaran bunga.

| Kontrol | Fungsi |
| --- | --- |
| W A S D | Berlari relatif terhadap kamera |
| Tahan X / C | Berjalan / sprint sambil bergerak |
| Mouse / roda | Memutar kamera / memperbesar atau memperkecil |
| Seret tombol kanan atau tombol panah | Memutar kamera jika kursor tidak terkunci |
| Tab | Mengunci atau mengganti sasaran. Gerakkan kamera untuk melepasnya. |
| Klik kiri atau J | Ketuk beruntun untuk empat tahap Spirit Bloom |
| Tahan klik kiri atau J | Lepas saat indikator penuh setelah 1,2 detik untuk Solar Lance |
| Spasi / Shift | Lompat dan mendarat / berguling |
| Esc atau H | Jeda, pengaturan grafis dan suara, panduan kontrol |
| F / G | Layar penuh / statistik FPS, animasi aktif dan beban gambar |
| R | Atur ulang latihan |

Bar hijau menunjukkan stamina dan bar biru menunjukkan mana. Sprint serta roll menghabiskan stamina. Perpindahan tab menjeda permainan. Saat kembali pilih **Lanjut bermain**. Mode otomatis mengurangi kepadatan rumput, jumlah partikel dan resolusi ketika FPS rendah.

## Suara alam

Di layar awal atau menu jeda (H), klik **Alam** untuk memilih **Pelan** (bawaan), **Samar** (setengah volume) atau **Mati**. Opsi ini hanya mengatur angin, daun dan burung. Tombol **Suara** mengatur seluruh audio. [Dengarkan contoh saat diam, bergerak dan merapal sihir](../output/wildkeeper-v4/audio/emerald-plains.mp3).

## Batas prototipe

Arena kecil ini menguji gerak dan serangan dengan target diam. Pulau, pepohonan dan reruntuhan dibuat secara prosedural. Permainan belum mencakup cerita, musuh bergerak atau penyimpanan progres. Nama aksi dan penanda pelepasan berasal dari [Wildkeeper v4](../assets/characters/wildkeeper/animations/v4.md). Pengendali memindahkan karakter secara horizontal. Tinggi lompat mengikuti Root dan tabrakan disederhanakan untuk lantai datar.

[Video permainan](../output/wildkeeper-v4/wildkeeper-v4.mp4) · [Gerak dari dua sudut](../output/wildkeeper-v4/gerakan.mp4) · [Langkah dan lompat](../output/wildkeeper-v4/audio/gerak-rumput.mp4) · [Rekaman dan lisensi](foley/README.md) · [Efek sihir stereo](../output/wildkeeper-v4/sihir.wav)

## Membangun ulang

Jalankan dari folder ini dengan Node.js, npm, Python dan Pillow terpasang. Langkah ini hanya untuk menyunting source.

1. `npm ci` memasang dependensi sesuai lockfile.
2. `python prepare.py` menurunkan tekstur warna menjadi 2K dan dua tekstur lain menjadi 1K. GLB sumber tidak diubah.
3. `node build.cjs` menyatukan antarmuka, logika permainan, player.glb dan seluruh sampel audio di sounds ke index.html. Untuk membangun ulang sampel, jalankan `python sound_design.py` dan `python ambience.py` dengan NumPy, SciPy dan FFmpeg sebelum langkah ini.
4. `node check.cjs` menjalankan tes browser lokal dan menyimpan tangkapan layar di tmp/wk-browser pada root proyek. Setel BROWSER_EXE jika executable Chromium atau Chrome berada di lokasi berbeda. Tes menggunakan SwiftShader untuk memeriksa fungsi. Gunakan G pada laptop dengan akselerasi grafis aktif untuk menilai performa GPU.
5. `node check-audio.cjs` memeriksa pergantian kaki, transisi, lompat dan tombol suara pada simulasi 12 FPS. Tambahkan `--record` untuk merekam frame dan pemicu audio pada 30 FPS di tmp/wk-audio.
