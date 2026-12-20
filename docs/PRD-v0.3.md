# Zafu: Wild Odyssey

**PRD v0.3 · SHAPE UP · Zafu Games · 20 Desember 2026**

[Indeks](README.md) · [Storyboard 24 panel](storyboard/v0.3.md) · [Tahapan](TAHAPAN-v0.3.md) · [Arsip v0.2](PRD-v0.2.md)

## 01. Air yang hilang

**Target produk.** Petualangan pemain tunggal di browser desktop selama **20–30 menit** pada permainan pertama. Rancangan tengahnya 25 menit dalam delapan bab. Tidak ada batas waktu atau gerbang yang terbuka karena pemain menunggu.

Air di Desa Sunyi berhenti mengalir. Di dasar sumur, Wildkeeper menemukan benih dan pesan terakhir penjaga desa. Jejak air membawanya ke makhluk yang terlilit duri. Serigala yang semula menerkamnya menjadi guru pertamanya. Pada akhirnya pemain memahami mengapa dua tangan batu yang menyerang selalu kembali ke tempat yang sama.

**Janji permainan.** Pemain belajar membedakan makhluk dari belenggunya. Wujud manusia membaca tanda, merapal sihir dan merawat. Spirit Wolf menyeberangi celah dan menghindari bahaya. Pemain menang setelah memulihkan Guardian dan menanam benih di desa. Bunga kedua menandai bahwa air telah kembali.

## 02. Kondisi awal dan batas pekerjaan

**Yang bisa dimainkan.** [Build cerita](../story/index.html) sekitar 10,43 MB mencakup gerbang, hutan, tiga simpul, altar, E, pemulihan HP dengan Q, satu penyeberangan dan pintu arena. Serigala Tripo memiliki rig 17 tulang. Keduanya tanpa syal. [Latihan](../prototype/index.html) tetap terpisah. [Simulasi UI](ui/index.html) dan [denah lama](environment/jam-v02.md) menggambarkan versi pendek.

**Alasan revisi.** Pemilik mencapai ujung konten saat ini dalam sekitar satu menit. Itu satu percobaan pada build yang berakhir sebelum duel. Belum ada median waktu tamat. Jalur langsung ke arena akan diganti dengan rangkaian keputusan, eksplorasi dan pertemuan yang memberi keterampilan baru.

| Prioritas | Cakupan | Batas |
| --- | --- | --- |
| P0 · Cerita | Delapan bab, satu desa yang dikunjungi dua kali, satu segel daun, dua wujud, satu akhir. | Rute utama tetap bisa tamat tanpa rahasia. |
| P0 · Aksi | Satu jenis musuh kecil, serigala, dua teka-teki ruang, dua celah, satu miniboss, Guardian dua fase. | Gunakan ulang sihir, akar dan batu. Tanpa inventaris, level, mata uang atau penambahan HP demi durasi. |
| P0 · Pengalaman | Dialog singkat, kamera yang bisa dilewati, satu tujuan, petunjuk, titik aman, audio, kredit dan satu HTML offline. | Setiap adegan yang dilewati menerapkan hasilnya tepat sekali. |
| P1 · Setelah stabil | Tiga kenangan desa, interaksi tambahan dengan serigala, variasi musik dan Perfect Dodge. | Kenangan di sumur, balik reruntuhan dan balkon kuil memberi potongan cerita saja. |
| P2 · Pascajam | Spirit Eagle, Spirit Stag, Azure Lake, Skyfall Peaks dan mode foto. | Lihat [cerita lengkap v1](storyboard/full-v1.md). |

## 03. Rute dan durasi permainan pertama

| Bab | Rentang contoh | Menit | Syarat lanjut | Titik masuk |
| --- | --- | ---: | --- | --- |
| 01 · The Awakening | 00:00–03:00 | 3 | Hidupkan aliran air desa dan temukan pesan penjaga sumur. | `village` |
| 02 · Emerald Plains | 03:00–06:00 | 3 | Bebaskan dua mata air dari duri dan pelajari cara memutus ikatan. | `plains` |
| 03 · Ancient Ruins | 06:00–09:00 | 3 | Baca relief dan arahkan tiga batu aliran menuju hutan. | `ruins` |
| 04 · Whispering Forest | 09:00–13:00 | 4 | Lacak serigala, pecahkan tiga simpul dan pulihkan altar. | `forest` |
| 05 · Spirit Awakening | 13:00–16:00 | 3 | Seberangi dua celah dan tumbuhkan pijakan dengan dua wujud. | `altar` |
| 06 · Forgotten Sanctuary | 16:00–20:00 | 4 | Arahkan cahaya ke dua cermin dan bebaskan miniboss dengan Q. | `sanctuary` |
| 07 · Ancient Guardian | 20:00–24:00 | 4 | Bebaskan pergelangan dalam dua fase lalu sentuh pipi Guardian. | `arena` |
| 08 · World Rebirth | 24:00–25:00 | 1 | Tanam benih di desa dan saksikan air kembali. | `rebirth` |
| **Total** | **00:00–25:00** | **25** | **Kredit setelah air kembali** | |

**Arah perjalanan.** Tebing → desa → dua cabang padang → reruntuhan di kaki gerbang → hutan barat → altar → Jembatan Akar → teras atas → Ancient Gate → kuil → arena → desa. Buka jalan balik singkat setelah kedua cabang padang selesai. Di ujung jembatan, alihkan jalan lama ke kuil. Arena hanya terbuka setelah miniboss bebas. Kembali ke desa lewat transisi singkat setelah duel.

### Interaksi wajib dan cara mengulang

- **Bab 1.** Ikuti saluran kering dari sumur ke kincir. Tembak duri di poros, lalu gunakan F di sumur untuk mengambil benih dan mendengar pesan. Jika duri sudah ditembak sebelum sumur diperiksa, langsung lanjutkan ke pesan.
- **Bab 2.** Dua mata air dapat dikerjakan dalam urutan apa pun. Di kebun, hindari serbuan satu Bibit Duri. Di bawah jembatan batu, gunakan pilar sebagai pelindung dari dua bibit. Garis ungu mengarah ke inti masing-masing mata air. Bibit memberi tanda 0,9 detik sebelum menerjang, memberi 10 kerusakan sekali per serbuan, lalu pulih 2 detik. Tembakan pada bibit menghentikannya sebentar. Hancurkan inti 60 HP agar seluruh kelompok bebas. Air mengalir ke reruntuhan pada 2/2. Kalah hanya mengulang kelompok aktif.
- **Bab 3.** F membaca relief di gerbang. Putar tiga batu bersiku seperempat putaran per F untuk menyambungkan saluran dari sumur melalui daun dan telapak ke pohon. Aliran berhenti di sambungan keliru. Batu dapat terus diputar. Jika pemain macet, sorot sambungan pertama yang kering. Jalur barat terbuka setelah relief dibaca dan saluran tersambung.
- **Bab 4.** Ikuti suara dan bekas cakar ke tempat serigala terjerat. Gunakan aturan bagian 06. Serigala menunjukkan altar, lalu menunggu di sana. Jejak emas menjadi panduan sesudahnya.
- **Bab 5.** Gunakan lompatan pertama, kembali menjadi manusia di teras dan tekan F pada benih sulur untuk menumbuhkan landasan kedua. Pilih jalur aman di antara dua sapuan duri, lalu gunakan E dan Spasi lagi. Ada tepi aman di setiap celah. Segel altar dan pendaratan kedua membuka gerbang menuju kuil.
- **Bab 6.** Putar dua cermin dengan F dari sisi berbeda ruangan. Masing-masing berkas harus mengenai lambang telapak pasangannya. Satu lambang menyala per berkas benar. Kedua berkas membangunkan Penjaga Ambang. Hindari hantamannya dengan wujud roh. Setelah lengan batu tertancap, kembali ke manusia dan gunakan Q, lalu pecahkan satu kristal 100 HP. Gunakan aturan jarak dan jeda bagian 07. Kerusakan bertahan antarsiklus. Kalah mengulang miniboss dengan cermin aktif. Ia membuka pintu arena.
- **Bab 7–8.** Terapkan bagian 07. Sesudah sentuhan, kembalikan kendali di sumur. Gunakan F untuk menanam benih sekali. Air melewati kincir pertama, bunga kedua mekar, lalu kredit dan panorama menu pulih. Jika pemain melewati sinematik, aksi menanam tetap wajib.

**Panduan.** Tanpa minimap. Tampilkan satu tujuan aktif dan penghitung lokal. Setelah 15 detik tanpa kemajuan, sorot satu petunjuk lingkungan. Setelah 30 detik, tambahkan tindakan dan tombol. Hapus petunjuk setelah berhasil. Gunakan teks dan bentuk saat audio mati. Dialog tidak mengunci gerak selama pertempuran.

## 04. Kontrol dan kamera

| Input | Manusia | Spirit Wolf |
| --- | --- | --- |
| WASD dan mouse | Lari 3,50 m/detik relatif kamera. X untuk berjalan 1,18 m/detik. | Berlari 7 m/detik. Jejak cakar menunjukkan lokasi loncat. |
| C / Shift | Tahan C untuk sprint 5,60 m/detik. Shift untuk berguling. | C tidak diperlukan. Shift untuk melesat 5 m menjauhi bahaya. |
| Space | Lompat biasa di tanah. | Lompat biasa atau lompat roh dari tanda cakar. |
| E | Setelah altar, menjadi Spirit Wolf. | Kembali menjadi manusia saat menapak. |
| Klik kiri / J | Ketuk untuk Spirit Bloom. Tahan 1,2 detik lalu lepas untuk Solar Lance. | Tampilkan petunjuk kembali ke manusia. |
| Q | Akar mengikat lengan yang tertancap dan memulihkan HP. | Tampilkan petunjuk E, tanpa memakai jeda Q. |
| F | Periksa, putar mekanisme, pulihkan altar, sentuh penjaga atau tanam benih. | Tampilkan petunjuk E bila perlu berinteraksi. |
| Klik kanan / Tab | Klik kanan mengunci atau melepas. Tab berganti sasaran saat terkunci. | Lepas kunci saat berubah. Kamera mengikuti arah lari. |
| Esc / H | Jeda, lepas kursor, buka pengaturan. | Sama. |
| Layar penuh | Gunakan tombol menu atau F11 bawaan browser. | Sama. |

**Peralihan dari arena.** Pindahkan layar penuh dari F ke menu. Hapus reset langsung dengan R di rilis, gunakan konfirmasi Mulai Lagi. Saat kursor bebas, seret tombol tengah atau pakai panah untuk kamera. Tab berlaku hanya saat kanvas aktif dan bidikan terkunci.

**Kamera.** Pertahankan orientasi saat berubah. Jauhkan kamera sedikit dalam wujud roh dan saat tinju terangkat. Dekatkan ketika terhalang, perlihatkan zona bahaya dan arah keluar. Lepas kunci bila sasaran hancur atau terhalang.

**Jeda.** Saat kehilangan fokus, jeda simulasi, suara dan waktu tunggu. Batalkan interaksi yang perlu ditahan. Kosongkan tombol dan batalkan muatan. Saat lanjut, minta input tahan baru dan pulihkan kendali meski kursor tidak bisa dikunci.

## 05. Spirit Shift dan jembatan

**Aturan inti.** Satu pemain mempunyai dua wujud. Serigala abu-abu yang dibebaskan tetap hidup di altar. Wujud roh berwarna putih gading, berpendar hijau di tepi bulu, bermata ambar, dan tanpa syal.

| Situasi | Respons | Jaminan untuk pemain |
| --- | --- | --- |
| Sebelum altar | E dan Q disembunyikan. Segel gerbang gelap. | Tidak ada petunjuk kemampuan terkunci. |
| Altar aktif | Satu perubahan status menyalakan segel, membuka E dan Q serta menyimpan titik aman. | Mengulang F tidak memberi hadiah kedua. |
| E saat menapak | Efek kelopak 0,30 detik. Tukar model, animasi dan bentuk tabrakan sekali pada pertengahan efek. | HP, mana, stamina, arah dan posisi kaki tetap. Pergantian gratis dan tidak memberi kekebalan. |
| E saat aksi lain | Tolak saat jatuh, melompat, menghindar, merapal, memurnikan atau sedang berubah. | Tidak mengantre input lama. Jika ruang sempit, pertahankan wujud dan beri pesan. |
| Jembatan | Celah 6 m. Dalam wujud roh, tekan Space di zona cakar untuk melompat sekitar 8 m menuju pijakan bertanda. | Kunci arah saat lepas landas. Abaikan E hingga mendarat. Tidak perlu stamina atau kombinasi tombol. |
| Dalam duel | Lari keluar dari zona luas dengan wujud roh. Kembali ke manusia untuk Q dan sihir. | Dash memakai stamina, tetapi lari roh tetap tersedia saat stamina kosong. |

### Mencegah jalan buntu

Jalur utara setelah altar menjadi rute kembali. Sulur membuka akses ke jembatan dan menutup jalan pintas lama. Periksa altar dan kedua pendaratan sebelum membuka kuil. Kemenangan atas Penjaga Ambang membuka arena. Manusia, sprint dan roll tidak boleh melompati celah secara tidak sengaja.

Bila jatuh, kembalikan ke tepi terakhir, nolkan kecepatan dan arahkan pandangan ke jejak. Setelah dua kegagalan, perlebar zona aktivasi dan tampilkan perintah kontekstual. Uji kedua wujud di lereng, tepi, dinding dan saat jeda.

## 06. Serigala dan tiga simpul

**Pelajaran pertama.** Mata serigala menyala bersamaan dengan duri di akar. Satu garis ungu menghubungkan makhluk dan simpul aktif. Menembak serigala tidak melukainya. Jika pemain mengulanginya, tampilkan “Pecahkan simpul di akar”.

| Aturan | Nilai awal | Perilaku yang diuji |
| --- | --- | --- |
| Pemain | 100 HP, 100 stamina, 100 mana | Satu serangan hanya boleh mengurangi HP sekali. |
| Terkaman | Ancang-ancang 0,8 detik, 15 kerusakan | Garis tanah terkunci sebelum lompatan. Serigala pulih 1,5 detik sesudahnya. |
| Tiga simpul | Masing-masing 60 HP | Atur di tiga sudut hutan. Akar dan batu menutup sebagian garis tembak dari pintu. |
| Spirit Bloom | 15 / 15 / 25 / 45 | Kombo empat tembakan tanpa mana. Tembakan akhir bisa menghalau serigala sebentar tanpa melukainya. |
| Solar Lance | 120 kerusakan, 20 mana | Saat mengisi pemain diam dan rentan. Lepas sebelum penuh membatalkan. Mana pulih 10/detik di luar muatan. |
| Roll / dash | 20 stamina, kebal 0,25 detik | Sprint manusia memakai 8/detik. Pulih 15/detik di tanah sesudah jeda 0,5 detik. |
| Penembakan | Jarak bantuan bidik 14 m | Pilih simpul terbuka dekat pusat layar. Uji jalur kamera dan proyektil. Batu atau akar padat dapat menghalangi. |

**Urutan bebas.** Tiap simpul hanya menambah hitungan sekali. Hitung prioritas pemecahan terakhir sebelum benturan serigala pada langkah simulasi yang sama. Pada 3/3, batalkan terkamannya dan hilangkan tanda bahaya. Buka altar.

**Keseimbangan.** Satu Solar Lance dapat memecahkan satu simpul yang terbuka. Pemain harus berpindah untuk mendapat garis tembak berikutnya. Uji bahwa tiga tembakan dari titik masuk tidak cukup dan kombo dasar selalu bisa menuntaskan hutan.

## 07. Dua tangan, satu tunas

**Tujuan.** Lepaskan belenggu pada kedua pergelangan. Tidak ada bar HP untuk tubuh Guardian.

**Fase 1 · Dua kepalan.** Serangan bergilir. Kedua pergelangan dapat dibebaskan lebih dahulu. Pemain membaca ancang-ancang dan mengulang teknik dari kuil.

**Fase 2 · Satu tangan terbuka.** Tangan pertama melindungi tunas dan keluar dari daftar sasaran. Tangan yang masih terikat menyapu satu sisi arena dengan duri sebelum pukulan lebar. Tampilkan jalur kosong 1,6 detik sebelum sapuan. Pemain dapat melesat atau berlari tanpa stamina. Setelah kristal kedua pecah, akhiri fase tempur dan buka interaksi F.

**Umpan balik.** Perlihatkan dua ikon tangan, status akar dan kristal yang bisa ditembak.

| Tahap | Aksi pemain | Aturan duel |
| --- | --- | --- |
| Baca pola | Lihat kepalan terangkat dan cincin bergerigi di tanah. | Awali dengan pukulan sempit bertanda 1 detik, lalu pukulan lebar. Keduanya memberi 25 kerusakan jika mengenai pemain. |
| Hindari | Dalam wujud roh, lari atau tekan Shift untuk keluar dari lingkaran lebar. | Radius awal 6 m, tanda 1,6 detik. Hantaman lebar meninggalkan duri 0,6 detik agar diam sambil roll berisiko. Maksimal satu hit per serangan. |
| Ikat | Kembali ke manusia dan tekan Q dalam jarak 10 m. | Lengan tertancap 3 detik. Q menahan 4 detik dan membuka kristal. Saat Q belum siap, ulangi pola dan beri kesempatan lagi. |
| Pecahkan | Tembak kristal 200 HP selama akar aktif. | Kerusakan bertahan antarsiklus. Satu tangan bebas berhenti menyerang. Dua kombo dasar yang mengenai sasaran cukup, meski perlu dua ikatan. |
| Pulihkan | Dekati pipi dalam jarak 2 m. Tahan F 3 detik sebagai manusia. | Saat dua tangan bebas, hapus bahaya dan proyektil, lepaskan kunci, ganti bidikan dengan bunga. Tidak ada hitung mundur. |

**Nature’s Embrace.** Q memulihkan 25 HP, maksimal 100, dengan jeda 12 detik. Prioritaskan ikatan valid meski HP penuh. Di luar jangkauan, gunakan hanya untuk menyembuhkan jika HP berkurang. Tunjukkan dampak Q sebelum digunakan.

**Akhir yang aman.** Bila F dilepas atau pemain menjauh, kosongkan kelopak progres dan izinkan mencoba lagi. Setelah berhasil, jalankan epilog sekali. Guardian menunduk dan tunas menyala. Pohon Dunia berbunga setelah benih ditanam di desa.

**P1.** Menghindar dalam 0,10 detik terakhir sebelum benturan dapat memperlambat waktu sejenak. Nonaktifkan jika mengganggu pembacaan pola atau pengujian waktu.

## 08. Dunia yang berubah

**Komposisi.** Pohon Dunia terlihat di utara dari titik awal dan akhir. Pertahankan sudut kamera, garis cakrawala dan bunga pertama saat mengulang panorama. Kontras keadaan sebelum dan sesudah harus terbaca bahkan ketika suara mati.

| Keadaan | Gambar dan arah | Suara |
| --- | --- | --- |
| Terbangun | Rumput pucat, pohon meranggas. Bunga putih tumbuh di belakang kaki, jejak terpisah di depan menunjuk arah. | Angin tipis, tetes air dan tiga nada benih. |
| Hutan terikat | Cabang hitam, denyut ungu dan bentuk duri tajam. Sisakan ruang di sekitar sasaran. | Daun mereda. Geraman bertepatan dengan denyut simpul. |
| Altar pulih | Gelombang hijau 2–3 detik mengembalikan warna dan menumbuhkan bunga. Pemain tetap bisa bergerak. | Kicau kembali, gesekan daun menguat di dekat pohon. |
| Spirit Wolf | Bulu putih dan mata ambar menandai perubahan. Jejak cakar emas dan garis pendaratan terlihat di celah. | Desir pendek ketika berganti wujud. |
| Penjaga bebas | Ungu menghilang, tangan terbuka. Bunga kedua dan kanopi emas terlihat dari tebing. | Musik mereda saat tunas terlihat. Tiga nada kembali bersama burung dan air. |

**Musik.** Buat melodi eksplorasi orisinal dengan harpa, flute dan senar yang jarang. Jaga ruang untuk angin dan daun, dengan kontrol Musik terpisah. P0 cukup satu lagu berulang dan motif tiga nada. Peralihan orkestrasi per wilayah masuk P1.

**Gerakan.** Hapus bunyi langkah jalan, lari dan sprint. Tetap bunyikan tolakan, pendaratan dan peringatan. Kurangi kilatan serta guncangan lewat pengaturan tanpa menghilangkan tanda bahaya.

## 09. Sistem dan penyimpanan

Pertahankan JavaScript dan Three.js dengan bundel esbuild. Pisahkan sistem cerita dari arena latihan. Satu status sesi memandu masukan, dunia dan UI. Gambar baru boleh tampil sesudah perubahan status selesai diproses.

| Sistem | Tanggung jawab | Pengaman |
| --- | --- | --- |
| Sesi | Menu, muat, prolog, bermain, jeda, gagal, epilog, tamat. | Lewati adegan menjalankan perubahan cerita tepat satu kali. |
| Dunia dan gerak | Gunakan bagian 03 dan [koordinat awal v0.2](environment/jam-v02.md), elevasi, tabrakan kapsul, zona aman dan batas jatuh. | Terapkan posisi akar yang sama untuk kedua wujud. Pisahkan tabrakan kamera dari tubuh. |
| Pertarungan | Proses input, gerak, proyektil dan benturan, lalu perubahan tujuan. | Catat ID serangan dan sasaran. Hapus bahaya lama saat fase berubah atau diulang. |
| Pemulihan | Satu status altar mengendalikan warna, audio, hadiah dan akses jembatan. | Memuat ulang langsung menerapkan keadaan akhir tanpa menggandakan hadiah. |
| Tampilan | Satu tujuan, HP, stamina, mana saat perlu, E, Q dan arah serang. | Gunakan teks dan bentuk di samping warna. Sediakan sensitivitas, teks dialog, suara dan grafis. |
| Berkas | Aset, kode, musik, kredit dan efek disematkan di satu index.html. | Tampilkan progres nyata, pesan WebGL 2, dan opsi Coba Lagi. Game tetap berjalan jika audio gagal. |

### Titik aman dan migrasi

Simpan otomatis saat memasuki setiap bab dengan ID bagian 03. Simpan juga cabang padang yang selesai, orientasi batu dan cermin, landasan terakhir, status sulur, miniboss serta kenangan opsional. Turunkan kemampuan dan akses dari kemajuan yang sah. Kembali sebagai manusia, HP, mana dan stamina penuh, Q siap. Jangan menyimpan proyektil, posisi jatuh atau serangan aktif.

| Peristiwa | Hasil pemulihan |
| --- | --- |
| Kalah di hutan | Kembali ke pintu hutan dengan tiga simpul utuh. Saluran tetap tersambung. |
| Altar pulih | Tulis `altar` dan buka E, Q serta hutan hijau bersamaan. Mulai dari pangkal jembatan. |
| Jatuh atau muat ulang di teras | Tepi aman terakhir. Landasan yang sudah tumbuh tetap ada. |
| Dua cermin tepat | Simpan sebelum miniboss. Saat kalah, mulai dengan kristal utuh. |
| Kalah saat duel | Mulai dari `arena` dengan dua kristal utuh. Kuil tetap selesai. |
| F penuh di pipi | Simpan `rebirth` sebelum transisi. Saat lanjut, langsung ke sumur. |
| Benih ditanam | Simpan `complete`. Kredit dan hadiah satu kali. Main Lagi meminta konfirmasi. |

**Kompatibilitas.** Baca `zafu.story.v2` dahulu. Jika belum ada, tawarkan lanjut dari `zafu.story.v1`. Petakan `gate` ke `ruins` dengan relief terbaca, `altar` ke `altar`, dan `arena` ke `arena` dengan kuil selesai. Tandai prasyarat bab terdahulu terpenuhi. Jelaskan bahwa Main Baru memulai delapan bab dari desa setelah konfirmasi. Pertahankan simpanan lama sampai migrasi berhasil. Hindari memuat ulang v1 setelah pemain memilih permainan baru. Preferensi tetap terpisah.

Jika penyimpanan diblokir, gunakan memori sesi dan beri tahu pemain. Jangan menimpa data rusak tanpa konfirmasi.

## 10. Performa dan pengujian

**Target, belum hasil ukur.** Gunakan Chrome dan Edge desktop, mode sematan serta layar penuh. Catat GPU aktif, peramban, resolusi internal dan pengaturan. Matikan adaptasi otomatis saat mengukur setiap preset.

| Ukuran | Rendah · Intel UHD | Tinggi · RTX 3050 Laptop |
| --- | --- | --- |
| Resolusi dan median | 1280 × 720, minimal 30 FPS | 1920 × 1080, minimal 60 FPS |
| Waktu frame persentil 95 | Maksimal 42 ms | Maksimal 23 ms |
| Anggaran awal | 100 panggilan gambar, 200 ribu segitiga | 250 panggilan gambar, 700 ribu segitiga |

Ukur tiga kali 30 detik setelah pemanasan untuk putaran kamera, gelombang altar dan hantaman Guardian. Turunkan rumput jauh, bayangan dan partikel dahulu. Gunakan instancing dan pakai ulang proyektil. Pertahankan siluet, jejak cakar, garis bahaya dan siluet musuh.

**Muatan.** Target HTML lengkap maksimal 15 MB dan kendali aktif dalam 10 detik pada 20 Mbps dengan cache kosong, diukur dari navigasi hingga siap bermain tanpa waktu menunggu klik pengguna. Uji juga tanpa jaringan. Jangan memakai angka SwiftShader untuk menyimpulkan kinerja GPU laptop.

### Syarat penerimaan

| ID | Uji | Hasil yang harus terlihat |
| --- | --- | --- |
| U01 | Buka offline, lewati prolog, selesaikan desa dan padang, baca relief. | Kontrol pulih, satu tujuan aktif, E dan Q tersembunyi. |
| U02 | Tembak dari pintu dan balik batu, lalu pindah posisi. | Posisi awal tidak cukup. Tiga simpul dapat dipecahkan dengan serangan dasar. Terkaman berhenti di 3/3. |
| U03 | Batalkan F di altar, ulang dan muat ulang. | Hadiah hanya sekali. Hutan, segel, E dan Q konsisten. |
| U04 | Coba lompat sebagai manusia, lalu serigala. Tekan E di udara dan jatuh dua kali. | Penyeberangan membutuhkan roh. Tidak ada penggandaan tubuh, jalan pintas atau progres hilang. |
| U05 | Pakai Q terlalu dini dan bebaskan tangan kanan dahulu. | Ada kesempatan ulang. Tangan bebas tetap aman. Ulangi dengan urutan sebaliknya. |

## 11. Uji akhir dan rilis

| ID | Uji | Hasil yang harus terlihat |
| --- | --- | --- |
| U06 | Lepas F pada detik kedua, lalu tahan penuh. | Guardian tetap aman. Masuk desa sekali, tanam benih, cek bunga kedua dan menu pulih. |
| U07 | Kalah tiga kali. Jeda dan pindah tab saat transformasi atau serangan. | Tidak ada musuh ganda, input tertahan, atau waktu simulasi berjalan saat jeda. |
| U08 | Blokir penyimpanan dan audio. Periksa tiap volume satu per satu. | Sesi tetap bisa tamat. Musik tidak menutupi alam. Tidak ada langkah jalan, lari dan sprint. |
| U09 | Ukur tiga adegan, waktu muat, dukungan offline dan sematan. | Laporkan hasil bagian 10 per perangkat. Tandai yang belum diuji. |
| U10 | Lima pemain baru, tanpa arahan lisan. | Minimal 4/5 tamat tanpa bantuan, 4/5 mengenali simpul dalam 30 detik sejak masuk pertempuran hutan dan 4/5 melewati kedua celah. Median durasi utama 20–30 menit dengan sedikitnya empat data tamat. |
| U11 | Tembak duri kincir lebih dulu. Coba kedua urutan mata air dan kalah pada cabang kedua. | Pesan tetap tersedia. Cabang pertama tersimpan. Jalan ke relief hanya terbuka pada 2/2. |
| U12 | Putar batu dan cermin sampai salah, muat ulang, lalu perbaiki. | Arah tersimpan. Petunjuk bisa dibaca tanpa audio. Setiap pintu hanya terbuka sekali saat rangkaian benar. |
| U13 | Jatuh di celah kedua, coba lewati sulur dan masuk arena lebih awal. | Kembali ke teras. Jalan pintas tertutup. Selesaikan kedua lompatan dan miniboss agar arena terbuka. |
| U14 | Lawan miniboss saat HP penuh dan Q dalam jeda. Kalah lalu ulang. | Cermin tetap aktif. Q dapat mengikat saat siap. Tidak ada miniboss ganda. |
| U15 | Lanjutkan tiap bab, tiga ID v1, penyimpanan rusak dan sesi tanpa penyimpanan. | Prasyarat dan hadiah konsisten. Konfirmasi Main Baru bekerja. Tamat tetap mungkin. |
| U16 | Lewati sinematik akhir, muat ulang di desa sebelum menanam dan setelah kredit. | Benih tetap bisa ditanam sekali. Tidak perlu mengulang duel. |

### Pengukuran tempo

Mulai saat kendali pertama diberikan di tebing menuju desa. Berhenti saat kredit dimulai. Catat waktu masuk dan keluar tiap bab, hambatan, jumlah percobaan, petunjuk dan adegan yang dilewati. Durasi utama mencakup eksplorasi wajib, membaca, pemecahan teka-teki dan pertarungan yang berhasil. Pisahkan waktu muat, jeda, tab tidak aktif, adegan tanpa kendali, cabang opsional dan percobaan gagal. Catat juga waktu sesi utuh serta bab terakhir pemain yang berhenti.

Jika median di bawah 20 menit, cari bagian yang dapat dilewati atau diselesaikan dari satu posisi. Tambahkan pilihan rute atau kombinasi aksi yang bermakna di bab terpendek. Jika melewati 30 menit, periksa bagian yang paling sering diulang, perjelas petunjuk atau pangkas perjalanan balik. Uji ulang dengan pemain baru. Jangan menahan pemain dengan hitung mundur, dialog wajib panjang atau HP tambahan.

**Pertanyaan setelah main.** “Kapan kamu memilih menjadi serigala?” dan “Apa yang sebenarnya dilindungi raksasa?” Catat tindakan dan tempat pemain bingung. Hindari mengarahkan jawaban.

### Ketentuan jam

[AI Browser Game Jam 6](https://itch.io/jam/ai-jam-6) berlangsung 19 Desember 2026 pukul 11.00 sampai 4 Januari 2027 pukul 11.00 WIB. SHAPE UP bersifat opsional dan dinilai. Target internal versi siap uji akhir 2 Januari. Ikuti [tahapan produksi](TAHAPAN-v0.3.md).

Game wajib gratis dan bisa langsung dimainkan di browser. Mayoritas game harus dihasilkan dengan bantuan AI. Karena ada proyek lama, mayoritas konten kiriman harus baru. Catat kondisi awal, pengerjaan baru, kontribusi manusia dan AI, sumber, izin distribusi serta kredit alat dan aset pihak ketiga.

**Paket rilis.** Gunakan [HTML tunggal](https://itch.io/docs/creators/html5) yang memuat semua kebutuhan lokal. Uji layar sematan di halaman draf setelah ada izin unggah. Tahan rilis bila game buntu, layar kosong, hak aset belum jelas atau persyaratan acara belum terpenuhi. Pendaftaran, unggah dan pengiriman membutuhkan persetujuan pemilik proyek.
