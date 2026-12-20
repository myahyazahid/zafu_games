# Zafu: Wild Odyssey

**Dokumen kebutuhan produk (PRD) · v0.1 · 18 Desember 2026 · Praproduksi**

## 01. Zafu: Wild Odyssey

Seekor serigala menerkam. Pemain membidik kristal yang berdenyut di antara akar. Saat kristal terakhir pecah, serigala mendekat untuk mengendus bunga putih. Beberapa menit kemudian, pemain harus mengenali tanda yang sama pada raksasa setinggi pohon.

**Tujuan pemain.** Pulihkan Aetheria dengan membebaskan makhluk yang terikat kristal. Pertarungan berakhir saat Wildkeeper menyentuh wajah Ancient Guardian dan Pohon Dunia kembali berbunga.

**Untuk siapa.** Pemain itch.io yang mencoba game gratis di browser desktop dengan papan ketik dan mouse. Mereka perlu merasakan perubahan dunia sejak langkah pertama, tanpa membaca panduan atau membuat akun.

### Keputusan untuk ditinjau

| Pokok | Rekomendasi draf |
| --- | --- |
| Pengalaman inti | Eksplorasi orang ketiga, sihir tangan kosong, dan pemulihan lingkungan yang terlihat saat pemain masih memegang kendali. |
| Versi Game Jam | Satu area terpadu, satu kuil, satu penjaga, 5–8 menit. Dapat dimainkan dari awal sampai akhir. |
| Cerita lengkap | Tiga kuil dalam urutan bebas dan pertarungan tiga fase. Storyboard memperkirakan 12 menit untuk satu rute. |
| Tolok ukur utama | Pemain mengerti bahwa kristal harus dihancurkan dan penjaga harus diselamatkan. Gerakan tetap responsif selama perubahan lingkungan. |

**Status.** Storyboard dan model dasar tersedia. Gameplay, rig, angka keseimbangan, dan performa masih perlu diuji. Rekomendasi cakupan dan kontrol di dokumen ini menunggu keputusan Zafu Games.

## 02. Batas versi Game Jam

Pemain menempuh satu jalur pendek dari tebing ke hutan, lalu kembali ke gerbang yang kini terbuka. Pohon Dunia terlihat di dua sisi perjalanan sehingga perubahan alam mudah dikenali.

### Urutan prioritas

| Prioritas | Isi versi | Kapan dikerjakan |
| --- | --- | --- |
| P0 · Inti | Gerak dan kamera, jejak bunga, relief gerbang, serigala, tiga simpul, altar, akar, duel penjaga, pemurnian, akhir cerita, pengaturan dan ulang dari titik aman. | Harus berfungsi dari awal sampai akhir sebelum menambah konten. |
| P1 · Tambahan | Serangan bermuatan, kunci target manual, efek menghindar sempurna, syal dinamis, dan satu arus angin untuk lompatan panjang. | Tambahkan satu per satu setelah uji P0 lolos. |
| P2 · Cerita lengkap | Danau dan puncak, penerbangan bebas, serangan udara, tiga fase bos, kemampuan gabungan, eksplorasi setelah tamat dan mode foto. | Kerjakan setelah versi pendek stabil dan cakupannya ditinjau ulang. |

**Di luar rilis pertama.** Multiplayer, akun pemain, transaksi, inventaris, dunia terbuka luas, kontrol layar sentuh, dan layanan AI saat bermain.

### Yang sudah tersedia

[Model Wildkeeper v01](../assets/characters/wildkeeper/hasil/wildkeeper-v01-hair-fix.glb) memiliki 19.836 segitiga, satu material dan tiga tekstur 4K. Rambut sudah dikoreksi. Model masih dalam A-pose tanpa rig. [Empat tampak karakter](karakter/wildkeeper/README.md) menjadi acuan proporsi.

**Ketergantungan utama.** Siapkan rig dan uji deformasi bahu, siku, jari, lutut, serta tunik. Gunakan pengganti sederhana untuk menguji pertarungan sambil menyiapkan gerak serigala dan tangan penjaga. Sayap dan ujung syal panjang dibuat terpisah.

### Keputusan yang masih terbuka

- **Durasi.** Uji jalur enam menit sebelum menambah dua kuil. Jika pemain kesulitan mengenali sasaran, perbaiki petunjuk terlebih dahulu.
- **Kontrol.** Uji tombol terpisah untuk lari dan menghindar. Bandingkan dengan usulan awal memakai Shift pendek dan panjang jika penguji kesulitan berlari.
- **Distribusi.** Pertahankan satu HTML sebagai pilihan awal. Ukur waktu muat dengan model yang sudah dioptimalkan sebelum memilih ZIP.

## 03. Perjalanan pemain

Contoh rute enam menit berikut memakai satu kuil dan satu segel daun. Gerbang menampilkan relief raksasa yang melindungi tunas. Pemain dapat mengenali pose itu kembali pada akhir duel.

| Waktu | Pemain melakukan | Respons dan syarat lanjut |
| --- | --- | --- |
| 00:00–00:30 | Pilih Main, gerakkan kamera lalu ikuti bunga di tebing. | Benih menyala di telapak tangan. Langkah pertama menumbuhkan bunga. Pembuka bisa dilewati. |
| 00:30–01:00 | Dekati relief, tekan F, lalu ikuti jalur daun ke hutan. | Segel gelap. Kamera menyorot sumber denyut ungu. Tujuan berubah menjadi “Bebaskan serigala”. |
| 01:00–02:20 | Hindari terkaman. Bidik dan hancurkan tiga simpul di akar. | Setiap simpul padam sekali. Penghitung maju sampai 3/3. Serigala berhenti menyerang dan jalan menuju altar terbuka. |
| 02:20–02:50 | Tahan F di altar selama satu detik. | Bunga mekar, warna kembali, serigala mendekat. Pemain mendapat akar dan melihat gerbang terbuka. Progres tersimpan. |
| 02:50–05:00 | Pancing pukulan, hindari, ikat lengan dengan Q lalu pecahkan kristal di kedua pergelangan. | Setiap tangan yang bebas berhenti menyerang. Setelah keduanya terbuka, penjaga melindungi tunas. |
| 05:00–05:30 | Dekati wajah dan tahan F selama tiga detik. | Bidikan berubah menjadi bunga. Duri luruh dan tunas menyala. Versi pendek memberi waktu bebas untuk mengenali perubahan tujuan. |
| 05:30–06:00 | Lihat kembali panorama pembuka lalu pilih Main Lagi atau Menu. | Pohon Dunia rimbun. Bunga kedua tumbuh di tempat Wildkeeper terbangun. Kredit tersedia. |

**Jika pemain tersesat.** Setelah 15 detik tanpa kemajuan di satu tujuan, tampilkan petunjuk singkat ke sasaran yang masih aktif. Hilangkan petunjuk ketika pemain kembali maju.

## 04. Kontrol dan kamera

Usulan awal memakai kamera bebas orang ketiga, sihir tangan kosong, bantuan bidik ringan, dan kesulitan normal. Setiap tombol baru diperkenalkan saat bisa digunakan.

| Input | Perilaku | Prioritas |
| --- | --- | --- |
| W A S D dan mouse | Gerak relatif kamera. Mouse memutar pandangan. Kecepatan diagonal sama dengan gerak lurus. | P0 |
| Space | Lompat saat menapak. Fase melayang dan terbang dikunci pada versi pendek dasar. | P0 |
| Shift dan C | Shift langsung menghindar. Tahan C untuk berlari. Dua tombol terpisah menghindari jeda saat membaca ketukan. | P0 |
| Klik kiri | Tembak Spirit Bloom. Klik beruntun membentuk kombo. Saat serangan muatan aktif, tahan lalu lepas untuk Solar Lance. | P0 / P1 |
| Q | Setelah altar aktif, keluarkan akar dan pulihkan nyawa. Ikat tangan penjaga yang sedang tertancap. | P0 |
| F | Ketuk untuk membaca relief. Tahan untuk altar atau pemurnian. Tampilkan progres dan durasi di dekat sasaran. | P0 |
| Esc | Lepaskan kursor dan jeda. Klik Lanjut untuk mengambil kendali kembali. | P0 |
| Klik kanan dan Tab | Kunci atau lepas target. Tab berpindah hanya saat terkunci dan kanvas memiliki fokus. | P1 |
| Space di udara, Ctrl | Tahan untuk melayang, ketuk dua kali untuk terbang setelah mendapat sayap. Saat terbang, Space naik dan Ctrl turun. | P2 |
| E dan R | E untuk Wind Surge setelah kuil angin. R untuk kekuatan gabungan setelah tiga kuil aktif. | P2 |

### Aturan kamera

Kamera mengikuti bahu Wildkeeper dan mendekat saat terhalang dinding. Tarik kamera saat penjaga mengangkat tangan agar tinju dan zona bahaya terlihat bersamaan. Ketika sasaran hilang, lepaskan kunci tanpa memutar pandangan secara mendadak.

**Pemulihan input.** Saat tab kehilangan fokus, kosongkan tombol yang ditahan, hentikan waktu simulasi dan tampilkan Lanjut. Bila penguncian kursor ditolak, sediakan putar kamera dengan menyeret mouse sambil menahan tombol tengah.

## 05. Pertarungan dan pemurnian

Serangan pemain memecahkan kristal. Hewan yang terikat hanya bisa dihalau sementara. Bidikan memprioritaskan kristal terbuka yang paling dekat dengan pusat layar, terlihat, dan berada dalam jangkauan.

### Angka awal untuk uji rasa bermain

| Aksi atau status | Nilai awal | Aturan |
| --- | --- | --- |
| Nyawa | 100 HP | Terkaman mengurangi 15 HP, pukulan penjaga 25 HP. Satu serangan hanya mengenai pemain sekali. |
| Stamina | 100 poin | Lari memakai 8/detik. Menghindar memakai 20. Pulih 15/detik setelah 0,5 detik tanpa konsumsi di tanah. |
| Spirit Bloom | 15 / 15 / 25 / 45 | Empat tembakan memberi total 100 kerusakan. Jarak minimal antartembakan 0,35 detik. Jeda lebih dari satu detik mengulang kombo. Serangan dasar selalu tersedia. |
| Menghindar | Kebal 0,25 detik | Mulai saat Shift ditekan. Jika stamina kurang, ikon berkedip. Pemain tetap bisa berjalan keluar dari zona serang. |
| Nature’s Embrace | Pulih 25 HP, jeda 12 detik | Akar menahan lengan selama empat detik. Jika gagal mengikat, kesempatan berikutnya selalu muncul. |
| Solar Lance · P1 | 120 kerusakan | Tahan 1,2 detik dan lepas. Usulan biaya 20 dari 100 mana, pulih 10/detik. P0 tidak bergantung pada mana. |

### Dua pola yang harus bisa dipelajari

**Serigala.** Mata serigala dan simpul berdenyut serempak. Setelah ancang-ancang 0,8 detik, serigala menerkam lurus, lalu berhenti sesaat. Setiap simpul memiliki 60 HP. Pecahnya ketiga simpul menghentikan serangan, termasuk serangan yang sedang disiapkan.

**Ancient Guardian.** Tanda tanah muncul satu detik sebelum pukulan. Lengan tertancap tiga detik. Gunakan Q untuk membuka kristal 200 HP di satu pergelangan. Kerusakan bertahan antarsiklus. Ketika satu tangan bebas, hanya tangan lain yang menyerang.

**Akhir duel.** Setelah kedua kristal pecah, hapus bahaya aktif, matikan bantuan bidik dan munculkan aksi Pulihkan. Melepas F lebih awal membatalkan progres tahan. Pemain bisa mencoba lagi. Serangan biasa tidak bisa membunuh penjaga.

## 06. Cerita lengkap

[Storyboard 16 panel](storyboard/README.md) menjadi acuan cerita lengkap. Versi ini memakai tiga segel dan mengembalikan setiap kemampuan ke dalam pertarungan terakhir.

| Lokasi | Tantangan mandiri | Dampak permanen |
| --- | --- | --- |
| Whispering Forest | Hindari serigala dan pecahkan simpul dengan serangan dasar. | Hutan kembali hijau. Q membuka akar dan penyembuhan. |
| Azure Lake | Putar prisma untuk memantulkan sinar ke saluran air. Setiap sambungan yang tepat membasahi batu. | Danau terisi. Batas nyawa dan stamina naik dari 100 menjadi 150. |
| Skyfall Peaks | Gunakan luncuran dasar dan arus naik sebelum memiliki sayap. Saat jatuh, kembali ke pijakan terakhir. | Terbang dengan sayap emas dan gunakan Wind Surge setiap enam detik. |

**Urutan bebas.** Segel ketiga membuka gerbang dan kemampuan gabungan. Uji keenam urutan kuil. Setiap rute harus bisa diselesaikan dari kemampuan awal dan memberi setiap hadiah satu kali.

### Tiga fase Ancient Guardian

**1 · Kedua tangan.** Hindari pukulan dan ikat lengan. Hancurkan kristal di kedua pergelangan. Setiap fase berakhir ketika objektifnya terpenuhi. Indikator korupsi mengikuti status kristal agar tidak ada syarat HP kedua yang bertentangan.

**2 · Luka di punggung.** Gunakan sayap untuk melewati berkas energi dan hancurkan kristal punggung saat terbuka. Terbang menghabiskan 10 stamina/detik. Arus naik memulihkan stamina. Saat kehabisan tenaga, luncurkan pemain ke pijakan aman.

**3 · Satu menit untuk percaya.** Saat kendali kembali, mulai penghitung 60 detik. Arahkan tiga pantulan ke pusaran. Setelah pantulan ketiga, isi R otomatis agar pemain selalu bisa membelah badai. Dekati penjaga dan tahan F selama tiga detik sebelum waktu habis.

**Tamat.** Jika pemurnian selesai tepat saat waktu habis, kemenangan didahulukan. Jika gagal, ulangi fase ketiga dengan 60 detik penuh. Jika berhasil, pemain dapat menjelajah kembali dan mengambil foto.

## 07. Sistem permainan

Usulan teknis memakai TypeScript, Vite dan Three.js dengan WebGL 2. Simulasi berjalan lokal. Setiap sistem harus bisa diuji melalui perilaku yang tampak saat bermain.

| Sistem | Tanggung jawab | Perilaku saat ada gangguan |
| --- | --- | --- |
| Sesi dan input | Kelola menu, pemuatan, bermain, sinematik, jeda, gagal, dan tamat. Pisahkan waktu simulasi dari laju gambar. | Putus fokus menghentikan input, musuh, penghitung dan jeda kemampuan. |
| Gerak dan animasi | Gunakan pengendali kinematik dengan tabrakan kapsul. Padukan animasi diam, lari, lompat, menghindar, menembak dan menyentuh. | Jika jatuh dari batas dunia, kembalikan ke tanah aman dan nolkan kecepatan. |
| Bidikan dan serangan | Uji garis pandang, benturan proyektil, serta identitas setiap serangan. Gunakan ulang proyektil yang sudah selesai. | Sasaran di balik batu tidak terkena. Proyektil lama hilang saat memuat ulang fase. |
| Musuh dan bos | Atur patroli, waspada, ancang-ancang, serang, pemulihan, dan bebas. Setiap fase mengatur daftar bahaya sendiri. | Batalkan serangan saat sumber korupsi hilang. Tangan yang bebas tidak boleh menyerang lagi. |
| Lingkungan | Satu status kuil mengendalikan warna tanah, bunga, audio, hadiah dan gerbang. Tanaman jauh memakai model sederhana. | Memuat ulang status kuil memulihkan semua dampak tanpa menggandakan hadiah. |
| Kamera dan sinematik | Gunakan kamera permainan saat transisi, batasi tabrakan dan sediakan Lewati. | Melewati adegan menjalankan perubahan cerita tepat satu kali lalu mengembalikan kendali. |
| Berkas dan audio | Muat aset awal lebih dulu. Mulai audio setelah klik Main dan tampilkan progres yang sesuai. | Sediakan Coba Lagi jika aset utama gagal. Permainan tetap berjalan jika audio diblokir. |

**Urutan pemrosesan.** Baca input, gerakkan karakter, proses benturan, perbarui objektif, lalu tampilkan hasil. Saat jeda, antarmuka tetap merespons tanpa memajukan simulasi.

## 08. Antarmuka dan progres

Saat bermain, pemain perlu melihat tujuan, kemampuan yang siap, serta lokasi bahaya. Tampilkan petunjuk di dekat objek dan kurangi tampilan saat panorama pemulihan berlangsung.

### Informasi yang terlihat

| Situasi | Perilaku yang harus tersedia |
| --- | --- |
| Menu utama | Main, Lanjut jika ada simpanan yang cocok, Pengaturan dan Kredit. Memulai ulang meminta konfirmasi jika sudah ada progres. |
| Eksplorasi | Satu tujuan aktif, penanda arah dan petunjuk interaksi. Sembunyikan ikon kemampuan yang belum terbuka. |
| Pertarungan | Nyawa, stamina, bidikan, ikon Q beserta waktu tunggu, serta jumlah kristal yang tersisa. Beri tanda arah jika serangan datang dari luar layar. |
| Aksesibilitas | Bedakan bahaya dan pemulihan dengan bentuk, warna, gerak dan suara. Sediakan teks dialog, volume, sensitivitas mouse, pengurangan kilatan dan opsi mematikan guncangan kamera. |
| Menang atau kalah | Tampilkan penyebab gagal dan tombol Ulangi. Setelah menang, hentikan bahaya dan tampilkan perubahan dunia sebelum menu akhir. |

### Penyimpanan dan titik aman

Simpan versi data, mode permainan, ID titik aman, daftar kuil aktif, kemampuan yang terbuka, fase bos, status tamat dan preferensi di penyimpanan lokal browser. Validasi isi saat memuat. Hindari menyimpan posisi jatuh atau serangan yang masih bergerak.

**Versi pendek.** Simpan saat mencapai gerbang, setelah altar aktif, dan saat memasuki duel. Jika gagal di hutan, ulangi tantangan hutan. Jika gagal dalam duel, kedua kristal pergelangan kembali utuh. Pulihkan nyawa dan stamina. Jika Q sudah terbuka, atur agar siap digunakan.

**Versi lengkap.** Tambahkan simpanan setelah setiap kuil dan pada awal setiap fase. Pertahankan kuil yang pulih dan buka kembali kemampuan yang sesuai.

**Jika simpanan tidak tersedia.** Gunakan memori selama sesi dan tampilkan pesan “Progres hanya tersimpan selama tab ini terbuka.” Jika data rusak atau versinya berbeda, tawarkan mulai baru tanpa langsung menimpa data.

## 09. Kualitas visual dan performa

Pertahankan siluet rambut putih, syal merah, motif daun, dan tanda serangan pada setiap tingkat grafis. Kurangi kerapatan rumput, jarak bayangan dan partikel latar lebih dahulu.

| Ukuran | Rendah · Intel UHD | Tinggi · RTX 3050 Laptop |
| --- | --- | --- |
| Resolusi internal uji | 1280 × 720 | 1920 × 1080 |
| Sasaran median | 30 FPS atau lebih | 60 FPS atau lebih |
| Waktu frame persentil 95 | Maksimal 42 ms | Maksimal 23 ms |
| Anggaran gambar awal | 100 panggilan gambar, 200 ribu segitiga | 250 panggilan gambar, 700 ribu segitiga |
| Tekstur umum dan bayangan | 1K, bayangan 512 piksel | 2K, bayangan 2048 piksel |

**Cara mengukur.** Catat browser, GPU aktif, resolusi dan preset. Matikan resolusi adaptif selama pengukuran. Setelah pemanasan, ambil tiga rekaman 30 detik untuk setiap skenario. Ukur putaran kamera di rumput, pemulihan hutan dan pukulan penjaga. Laporkan median FPS serta persentil 95 waktu frame per skenario. Hasil pada satu GPU tidak mewakili GPU lain.

**Batas muatan awal.** Usulan target 15 MB sebelum bisa bergerak dan paling lama 10 detik sampai kendali aktif pada 20 Mbps dengan cache kosong, dihitung setelah klik Main. Target keseluruhan aset terkompresi 100 MB atau kurang. Uji di halaman sematan itch.io dan layar penuh. Simpan tekstur 4K sebagai master, lalu buat turunan untuk game.

**Jika target gagal.** Uji ulang setelah mengurangi bayangan, rumput jauh dan efek layar. Tawarkan preset rendah secara manual. Jika WebGL 2 tidak tersedia, tampilkan pesan dukungan grafis dan cara kembali ke menu halaman.

**Status pengukuran.** Semua angka di halaman ini adalah sasaran awal. Belum ada hasil uji game. Kinerja demo hutan eksternal tidak mengukur kinerja Wild Odyssey.

## 10. Kriteria penerimaan

Uji jalur P0 pada Chrome dan Edge desktop, dalam sematan dan layar penuh. Catat versi browser, perangkat, langkah reproduksi, hasil aktual dan bukti untuk setiap kegagalan.

| ID | Skenario uji | Kriteria lulus |
| --- | --- | --- |
| U01 | Mulai dari cache kosong, lewati pembuka. | Pemain bisa bergerak, bunga muncul dan sasaran pertama terlihat. Tidak ada perubahan cerita ganda. |
| U02 | Abaikan serigala, hancurkan simpul dari urutan berbeda. | Serigala berhenti pada 3/3. Altar terkunci sebelum 3/3. Tembakan ke simpul yang sudah pecah tidak menambah hitungan. |
| U03 | Aktifkan altar, keluar lalu gunakan Lanjut. | Hutan tetap hijau, Q tersedia dan gerbang terbuka. Hadiah tidak berulang. |
| U04 | Gunakan Q terlalu cepat lalu bebaskan tangan kanan lebih dulu. | Penjaga memberi kesempatan lain. Satu lengan bebas tidak menyerang lagi. Pemain tetap bisa menang tanpa skill tambahan. |
| U05 | Lepas F setelah dua detik lalu tahan penuh. | Percobaan pertama batal. Percobaan kedua memicu satu akhir cerita. Tidak ada serangan tersisa. |
| U06 | Kalah, ulangi duel tiga kali, lalu pindah tab saat serangan. | Tidak ada musuh ganda, input tersangkut, waktu yang terus berkurang atau kehilangan hadiah altar. |
| U07 | Blokir penyimpanan dan suara. Turunkan kualitas grafis. | Pemain melihat peringatan simpanan, mengenali bahaya tanpa audio dan tetap dapat menamatkan game. |
| U08 | Jalankan tiga skenario performa dan uji muat pada kedua GPU sasaran. | Capai target FPS, waktu frame dan waktu muat di bagian 09. Data yang belum diukur tetap berstatus belum diuji. |
| U09 · P2 | Selesaikan enam urutan kuil, lalu gagal di tiap fase. | Tidak ada rute buntu. Pemain mengulang fase yang benar. Uji batas waktu pemurnian hingga detik terakhir. |

**Uji pemain baru.** Dari lima penguji tanpa arahan lisan, targetkan empat mengenali simpul sebagai sasaran dalam 30 detik sejak bertemu serigala dan tiga menamatkan versi pendek dalam delapan menit. Sesudah bermain, tanyakan “Apa yang sebenarnya dilindungi raksasa?” Catat jawaban dan titik kebingungan tanpa mengunggah data pemain.

## 11. Rencana produksi dan rilis

Jadwal kerja di bawah adalah usulan dalam WIB. Dahulukan satu putaran permainan yang bisa ditamatkan. Jika waktu menipis, tunda P1 dan pendekkan sinematik.

| Tanggal | Hasil yang dituju | Bukti untuk melanjutkan |
| --- | --- | --- |
| 19–21 Des 2026 | Tinjau tema, tentukan cakupan, uji rig, kamera dan padang bunga. | Karakter bisa berjalan dan berputar. Catat performa awal di mesin pengembangan. |
| 22–26 Des | Susun hutan, serigala, altar, penjaga dan akhir cerita dengan aset sementara bila perlu. | Satu sesi bisa ditamatkan, termasuk gagal dan mulai ulang. |
| 27–30 Des | Ganti aset sementara, uji gerak, audio, efek pemulihan dan keterbacaan serangan. | Uji U01–U07. Perbaiki jalur buntu sebelum menambah efek. |
| 31 Des–1 Jan 2027 | Uji pemain baru dan performa, siapkan versi unggah. | Hasil uji, daftar masalah dan kredit aset tersedia. |
| 2–3 Jan | Target internal 2 Januari. Sisakan waktu untuk koreksi dan pemeriksaan halaman. | Konfirmasi edisi rilis, format paket dan persetujuan publikasi. |

### Pemeriksaan sebelum publikasi

**Acara.** [AI Browser Game Jam 6](https://itch.io/jam/ai-jam-6) menerima karya pada 19 Desember 2026 pukul 11.00 hingga 4 Januari 2027 pukul 11.00 WIB. Per 18 Desember tema belum diumumkan. Tema opsional dan ikut dinilai. Setelah pengumuman, catat interpretasinya serta dampak pada tindakan pemain.

**Aset dan AI.** Game harus gratis, langsung dimainkan di browser dan mayoritas dihasilkan dengan bantuan AI generatif. Jika meneruskan proyek lama, mayoritas konten kiriman harus baru. Catat hak distribusi, alat, kontribusi AI, sumber dan kredit. Isi [AI Disclosure](https://itch.io/docs/creators/quality-guidelines) sesuai penggunaan sebenarnya.

**Paket.** Pilih HTML tunggal bila semua aset termuat mandiri. Untuk pemuatan bertahap, usulkan ZIP dengan index.html di akar. Ikuti [panduan HTML5 itch.io](https://itch.io/docs/creators/html5). Batas ZIP setelah ekstraksi adalah 500 MB total, 200 MB per file, 1.000 file, dan panjang jalur maksimal 240 karakter.

**Keputusan rilis.** Tahan rilis jika ada layar kosong, progres buntu, akhir tidak dapat dicapai, atau hak aset belum jelas. Tinjau hasil performa dan uji pemain sebelum publikasi. Pendaftaran, unggah dan pengiriman ke jam memerlukan persetujuan pemilik proyek.
