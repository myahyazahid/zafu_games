# Simulasi UI · SHAPE UP v0.2

[Buka simulasi](index.html) · [Storyboard](../storyboard/README.md) · [PRD](../PRD.md) · [Tahapan](../TAHAPAN.md)

**Cara review.** Pilih Main lalu klik tombol pada ilustrasi. Gunakan F, E, Space, Shift atau Q ketika petunjuknya muncul. Klik tombol tembak untuk mewakili rangkaian serangan. Esc menjeda selama permainan. Satu ketukan mewakili aksi tahan. Untuk melihat satu layar secara terpisah, pilih nama di bawah ilustrasi atau pakai panah. Klik kembali area permainan setelah memakai daftar pilihan.

Simulasi membaca gambar dari folder output/imagegen dan menyimpan data di memori tab. Memilih layar langsung menyetel ulang progres contoh. Angka HUD, volume dan waktu adalah contoh. Belum ada audio, gerak 3D, bidikan sungguhan, hitung waktu, atau penyimpanan permanen.

| Layar | Yang diperiksa | Hasil berikutnya |
| --- | --- | --- |
| 01–03 · Menu, pemuatan, prolog | Main, Masuk, Lewati atau Ikuti benih | Kedua pilihan prolog sampai ke petunjuk bunga. |
| 04–05 · Padang dan gerbang | Ikuti bunga dan baca relief dengan F | Satu segel masih gelap. Titik aman pertama aktif setelah relief. |
| 06–09 · Hutan dan altar | Tembak tiga simpul. Ikuti serigala. Tahan F satu detik. | Hutan hijau. Tersimpan. E dan Q diperkenalkan. |
| 10–12 · Spirit Shift dan Jembatan Akar | E di tanah, Space pada jejak cakar, dekati penjaga | Syal tetap merah. Pemain tiba sebagai Spirit Wolf. |
| 13–17 · Duel | Shift untuk melesat, E kembali ke manusia, Q mengikat, klik untuk memecah kristal. E kembali menjadi roh. | Contoh memakai dua hantaman lebar. Ulangi sampai kedua tangan bebas. |
| 18–20 · Tunas, pemurnian, epilog | Lihat apa yang dilindungi tangan itu. Dekati pipi dan tahan F tiga detik. | Bidikan digantikan bunga. Panorama awal kembali dalam kondisi pulih. |
| 21–22 · Menu akhir dan kredit | Cek Kembali dari Kredit, lalu Menu utama. | Panorama hijau tetap terlihat. Main Lagi meminta konfirmasi. Kredit sementara perlu verifikasi sumber. |
| 23–26 · Jeda, pengaturan, kalah, konfirmasi | Uji Lanjut, Simulasi kalah, Ulangi dan Batal. | Jeda mempertahankan progres. Ulangi mengatur ulang pertemuan. Batal mempertahankan simpanan. |

## Empat titik review

| [Perubahan wujud](preview/spirit-shift.png) | [Arah lompatan](preview/jembatan.png) |
| --- | --- |
| ![Manusia dan serigala terhubung oleh syal merah](preview/spirit-shift.png) | ![Spirit Wolf melompati Jembatan Akar](preview/jembatan.png) |
| [Tanda serangan](preview/guardian.png) | [Tunas terakhir](preview/tunas.png) |
| ![Spirit Wolf menghindari pukulan](preview/guardian.png) | ![Guardian melindungi tunas](preview/tunas.png) |

## Perilaku yang harus diuji di game

- Tampilkan satu tujuan di kiri atas. Sesudah 15 detik tanpa kemajuan, beri petunjuk untuk hambatan saat ini. Kiri bawah untuk nyawa dan stamina, kanan bawah untuk kemampuan dan waktu tunggu. Sembunyikan aksi terkunci.
- Gunakan serif untuk judul dan sans-serif untuk instruksi. Wajik emas untuk tujuan, gerigi ungu untuk bahaya, bunga putih dan daun hijau untuk pemulihan. Setiap tanda harus terbaca tanpa warna maupun suara.
- Saat Q tersedia, tunjukkan apakah akar dapat mengikat atau hanya menyembuhkan. Jauhkan tulisan dari area hantaman. Saat dua tangan bebas, hapus bahaya dan seluruh petunjuk serangan.
- Jeda saat tab kehilangan fokus. Lepas kursor dan kosongkan input. Uji volume utama, musik dan alam secara terpisah. Sertakan sensitivitas mouse, kualitas grafis, teks dialog, pengurangan kilatan dan guncangan kamera.
- Kalah di hutan mengulang tiga simpul. Kalah di arena mengulang kedua tangan sebagai manusia dengan Q siap. Lanjut dari menu setelah altar mengembalikan pemain ke awal penyeberangan sampai arena dimasuki. Jatuh cukup mengulang lompatan.
- Tawarkan Coba Lagi saat aset gagal dimuat. Jika penyimpanan diblokir, tampilkan “Progres hanya tersimpan selama tab ini terbuka.” Minta izin sebelum menimpa versi yang tidak cocok.

**Pemeriksaan desain.** Semua 26 layar dan gambar dimuat lokal di Chromium 1280 × 800. Alur utama, jeda, ulang di dua pertemuan, kembali ke titik aman, kredit dan konfirmasi telah diuji melalui simulasi. Uji game U01–U10 tetap terpisah.
