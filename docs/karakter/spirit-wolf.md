# The Silent Guardian · Desain karakter v0.7

[PRD](../PRD.md) · [Panel G02](../storyboard/gerhana/whispering-forest-v01/index.html) · [Peta](../storyboard/gerhana/whispering-forest-v01/map.svg) · [Aset dan lisensi](../../assets/characters/wolf/README.md) · [Tugas 5F.2](../TAHAPAN.md)

**Status** — Panduan implementasi setelah Campaign V09. Rig dan motion lama tetap tersedia. Keberadaan serigala, pengenalan, dan Spectral Fang di bawah ini masih rancangan.

## Mengapa ia kembali

Ayah Zafu membagi segel saat ritual tujuh belas tahun lalu. Zafu menampung The Hollow. Serigala penjaga keluarga menstabilkan kekuatan itu dari sisi roh. Keduanya melemah selama terpisah. Ini menghubungkan penyakit tangan Zafu, riset Lyra, kutukan hutan dan kemampuan bilah. Sebelum Mirror Hall, penonton hanya melihat petunjuk. Jangan bocorkan pemisahan segel melalui HUD atau nama musuh.

## Kehadiran yang diizinkan

| Bab | Tubuh fisik atau memori | Batas |
| --- | --- | --- |
| G01 | Ukiran di rute, bila cocok dengan aset | Tidak ada aktor hidup atau E. |
| G02 | F04 siluet opsional. F10–12 intersep dan mundur. F13–15 duel dan kontak. | Kosong di kamp. Hapus aktor setelah ia masuk kabut dan sebelum E bisa dipakai. |
| G03 | P23 satu penyelamatan di Broken Span | Satu dorongan aman atau menahan batu bila Zafu sudah mendarat. Jangan jadikan AI penentu hasil lompatan. |
| G04 | Tidak ada | Fokus pada Lyra dan Zafu. E tetap milik pemain saat combat. |
| G05 | P31 bayangan kenangan di dalam cermin | Tidak ada serigala hidup di lantai aula atau saat duel Captain. |
| G06 | P36 sekali di tepi arena saat krisis pertama | Ia menahan bayangan selama dua denyut, lalu lenyap. Jika gagal, ulangi jendela tanpa aktor. |
| G07 | Tidak ada penjaga dalam pelarian atau shot akhir | Pursuing Shadows tetap musuh. Hanya dua saudara di bukit. Jangan tetapkan kematian atau penyatuan sebagai canon. |

## Pembacaan visual dan motion

Pertahankan tubuh kelabu, punggung lebih gelap, mata ambar, tanpa syal, perhiasan atau kristal. Gunakan [rig V2](../../assets/characters/wolf/runtime/wolf-rig-v02.glb) dan klip Quaternius/Soresa yang sudah ada. Verifikasi telapak, rotasi bahu, berat saat mendarat dan tatapan di kamera belakang serta samping. Bedakan serigala musuh dari penjaga lewat ukuran, perilaku dan arah gerak. Antar titik, jangan tampilkan model diam di kejauhan.

- Intersep di jembatan harus melindungi Zafu sebelum asap muncul. Kamera tetap bebas dan sumber ancaman terbaca dari arah busur.
- Predator di atas 70% mengitari lalu menerkam. Frenzy antara 70 dan 35% memakai dua cakar dan charge. Desperation di bawahnya memperlihatkan perlawanan terhadap kutukan dan kesempatan counter. Pertahankan kemampuan kabur. Jangan menambah fase kebal.
- Akhiri duel sekali pada hit nonletal. Hentikan target lock dan hitbox. Pertemukan dahi dengan telapak, bukan ujung pedang. Jika Zafu bergerak, pendekkan pose tanpa perebutan kamera. Kain dipegang sebelum G04. Liontin tetap bersama Lyra.
- Kembalikan kendali penuh tanpa prompt. Momen masa kecil singkat boleh dihilangkan pada reduced motion. Setelah ia pergi, aliran air menunjukkan jalan keluar.

## Status kemampuan dan penyimpanan

Pisahkan hak pakai E, kemunculan aktor sementara, serta efek serangan. Nama internal bebas. Kehadiran tidak pernah diturunkan hanya dari ikatan terbuka.

| Titik pulih | E | Kondisi |
| --- | --- | --- |
| Mountain Pass dan Split Cedar | Terkunci | Tidak ada penjaga di samping pemain. |
| Moon Basin sebelum duel | Terkunci | Reset kutukan dan fase duel sekali. Tidak perlu memutar ulang jembatan. |
| Shrine Echo setelah kontak | Terbuka | Tanpa tubuh, tanpa pengulangan hadiah. Arah keluar Misty Canyon. |
| G03–07 | Terbuka dalam combat | Spawn sementara hanya pada peristiwa di tabel. Lewati beat yang sudah selesai setelah checkpoint. |

Simpan hasil pengenalan secara atomik. Jika keluar saat kontak, restore ke titik stabil tanpa dua aktor atau dua unlock. Jangan menyimpan transform atau referensi objek. Matikan pathfinding, hitbox, shadow, aggro, audio, target dan update pengikut saat tidak hadir. Aset bersama boleh tetap dalam cache bila hemat.

## E · Spectral Fang

Dash milik Zafu. Pakai batas jarak dan cooldown existing sebagai titik uji. Validasi arah input, permukaan dan penghalang sebelum bergerak. Bila jalur tertutup atau target hilang, hentikan di posisi aman. Jangan paksa auto-lock, menembus dinding atau berpindah antar-arena. Satu resolusi damage per target per aktivasi. Siluet kepala serigala turquoise mengikuti bilah selama 0,6–0,9 detik. Bentuk boleh menghilang saat hit atau dibatalkan. Saat aktor fisik hadir, cukup lintasan bilah supaya tidak tampak dua serigala. Efek tidak punya skeleton navigasi, HP, body collision atau AI.

Uji E terkunci, meleset, berhasil, spam, tepi jurang, sudut sempit, mute, low FX, pause, retry dan pergantian chapter. Bandingkan waktu frame saat diam dan saat dash. Catat aktor aktif setelah 3 lintasan. Efek hilang setelah aksi. Jangan mengklaim hemat FPS sebelum pengukuran.
