# The Hollow Guardian · Chapter 6

> **G06 v0.7** — [Aturan penjaga](spirit-wolf.md) · [P34–37](../storyboard/gerhana/index.html#g06). Serigala menahan bayangan sekali saat krisis. Lepas serangan selama dua denyut visual dan serang cincin, tanpa tombol E wajib. Bagian di bawah merupakan arsip prototipe lama.

[Model dan render V1](../../assets/characters/guardian/README.md) · [Naskah panel 17–21](../storyboard/gerhana/alur.md) · [Persyaratan dan uji G06](../PRD.md) · [Tahap 4F](../TAHAPAN.md)

**Pilihan visual A, Ancient God.** Guardian berwajah patung dewa manusia, dengan tanduk sabit, mata ungu dan lingkaran gerhana di belakang kepala. Model V1 berhenti di pinggang. Pertarungan dirancang agar kedua tangannya bisa menjangkau arena tanpa memerlukan animasi berjalan.

![Guardian V1 dari depan, dengan dua kristal ungu di pergelangan dan rongga gelap di dada](../../assets/characters/guardian/hasil/guardian-v01-front.png)

**Pilihan combat C.** Pemain bebas menyerang tubuh Guardian untuk mengurangi HP. Untuk membuka fase berikutnya, pemain harus memecahkan kristal pergelangan. Serangan biasa tetap berguna di antara kesempatan membidik kristal.

## Urutan duel

Setelah duel Captain, ritual menarik energi dari tanda di pergelangan Lyra. Tujuan Zafu adalah memutus ritual sekaligus mempertahankan kendali atas wujudnya. Semakin banyak kristal yang pecah, semakin dekat ia dengan wujud Shadow Wolf.

| Momen | Yang terlihat | Tindakan pemain |
| --- | --- | --- |
| CS10 · 15 detik | Kamera mundur sampai dua tinju dan Eclipse Ring terlihat. Seutas cahaya menghubungkan Lyra dengan lingkaran. | Baca bayangan benturan dan pilih tangan pertama. |
| Pergelangan pertama | Bahu terangkat sebelum tinju menghantam lantai. Pelat pergelangan terbuka saat tangan tertancap. | Menghindar, ikat dengan Root Bind (Q), lalu bidik kristal dengan Solar Lance. Kerusakan kristal bertahan antarkesempatan. |
| Gelombang dan pergelangan kedua | Celah gelombang terlihat di bawah lengan yang bebas. | Berubah dengan E, dash dengan Shift, kembali ke wujud manusia, lalu ikat dan hancurkan kristal tersisa. |
| CS11 · 15 detik | Pantulan Zafu berubah menjadi serigala hitam. Lyra mengangkat liontin dan bersiul dua kali. | Setelah adegan, tahan E sepanjang dua denyut emas. Jika terlepas, ulangi bagian denyut saja. |
| Tembakan akhir | Guardian menunduk. Jalur cahaya dari Lyra mengarahkan mata pemain ke Eclipse Ring. | Pemain membidik dan melepas Solar Lance ke lingkaran untuk membebaskan Lyra, lalu masuk Chapter 7. |

## Implementasi saat ini

[Gameplay 4F](../../story/guardian.js) memakai [model turunan V1](../../assets/characters/guardian/runtime/guardian-v01.glb). Pemain dapat memilih sisi kiri atau kanan. Data simpan mencatat sisi pertama dan tahap duel. HP kristal yang belum pecah bertahan antarsiklus dalam satu sesi. Memuat ulang tahap mengembalikan HP kristal yang masih utuh. Kalah mengulang dari awal pertarungan.

Satu kristal punya 200 HP. Solar Lance memberikan 120 damage ketika terikat. Q mengikat 4 detik, mengembalikan hingga 25 HP dan perlu 12 detik untuk siap kembali. Serangan ke tubuh menurunkan 1.000 HP sampai batas 700 atau 350. Mencapai batas memperpanjang kesempatan mengikat dari 3,6 ke 5,6 detik. Kristal dapat dipecahkan lebih awal. Setelah kristal kedua, cerita langsung beralih ke CS11.

CS10 menggunakan kamera 3D. CS11 berpindah dari Lyra ke panel 20 dengan dua kilatan. Pantulan serigala menggunakan ilustrasi. Gerak jari masih berkelompok. [Galeri](../../output/previews/guardian-v04.html) menampilkan posisi awal, serangan dan sasaran akhir.

## Usulan untuk playtest

Angka ini belum dikunci. PRD menggunakan **200 HP per kristal** sebagai titik awal. Persentase di bawah mengacu pada HP tubuh yang terpisah dari HP kristal.

| Fase | HP tubuh | Usulan perilaku |
| --- | --- | --- |
| Awakening | 100–70% | Hantaman tunggal dan ganda, sapuan tangan, lontaran batu. Batas 70% terbuka setelah salah satu kristal pecah. |
| Unbound | 70–35% | Guardian berpindah lewat kabut ungu. Lengan menyerang bergantian, gelombang memaksa pemain berpindah wujud. Kristal kedua membuka batas 35%. |
| Hollow God | 35–1% | Usulan fase tambahan sebelum CS11. Dada terbuka, memancarkan sinar dan menarik pemain. Pada 1%, masuk CS11. |

Jika kristal pecah lebih awal, simpan hasilnya. Saat HP tertahan, tampilkan ikon pengunci dan sorot kristal yang tersisa. Guardian harus tetap memberikan kesempatan mengikat tangan. Pisahkan area benturan tinju dari sasaran kristal.

Usulan pengali damage awal adalah 0,5× untuk armor, 1× untuk kepala, 2,5× untuk kristal dan 3× untuk Hollow Core. **Hollow Core di dada dan Eclipse Ring di belakang kepala punya fungsi berbeda.** Hanya lingkaran yang mengakhiri ritual setelah dua denyut. Uji apakah pemain bisa membedakannya tanpa petunjuk suara.

Naskah saat ini langsung masuk CS11 setelah kristal kedua pecah. Uji fase dada dalam target duel 4–5 menit sebelum mengubah naskah. Perfect dodge, stagger, lantai runtuh dan adegan Guardian melindungi kakak beradik masih opsional.

## Uji penerimaan G06

- [x] Selesaikan duel dengan kedua urutan tangan. Uji Root Bind saat HP tubuh masih penuh dan kristal pecah sebelum batas fase.
- [x] Pastikan pemain tetap bisa maju setelah ikatan gagal atau tembakan akhir meleset.
- [x] Lepaskan E di antara dua denyut. Ulangi hanya denyut, dengan kedua kristal tetap pecah.
- [x] Mainkan tanpa suara. Bayangan tinju, celah gelombang, dua denyut dan sasaran terakhir harus terbaca.
- [x] Bandingkan hasil menonton dan melewati CS10 serta CS11. Pastikan kontrol kembali dan transisi ke Escape hanya terjadi sekali.

## Senjata Guardian V2

Pilihan pengguna untuk [Guardian tubuh penuh](../../assets/characters/guardian/hasil/guardian-v02.glb) adalah [Magma-Forged Hook Sword](https://sketchfab.com/3d-models/free-magma-forged-hook-sword-fantasy-sword-3e6fba48a13e4bd9b3335bc6451d21a1) karya nodgerty di Sketchfab, sekitar 5.300 segitiga, CC Attribution. [Kedua pedang dan kredit](../../assets/environment/spirit-blade/README.md) sudah tersedia di arena uji 5A v02. Pedang Guardian mengikuti titik GripR.

**5D / G06 · The Hollow Guardian V01** — [Play](../../output/builds/hollow-guardian-v01.html) / [Frames](../../output/previews/hollow-guardian-v01.html) / [Tests and build](../../docs/environment/hollow-guardian-v01.md). Guardian V2, optional wrist stagger, two calls and the ring finisher. Zafu has 250 HP. Private standalone review. First-run pacing remains open. The older waist-only model and mandatory wrist sequence below describe 4F.
