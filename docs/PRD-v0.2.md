# Zafu: Wild Odyssey

**PRD v0.2 · SHAPE UP · Zafu Games · 19 Desember 2026 · Rancangan Game Jam**

[Indeks](README.md) · [Storyboard](storyboard/v0.2.md) · [Tahapan kerja](TAHAPAN-v0.2.md) · [Arsip v0.1](PRD-v0.1.md)

## 01. Satu pulau, dua wujud

Serigala yang tadi menerkam kini menunduk untuk mengendus sekuntum bunga. Saat ia menyentuh tangan Wildkeeper, jejak cakar bercahaya muncul di jalan yang putus. Pemain menekan E. Syal merah yang tadi berkibar di pundak kini melingkari leher serigala putih.

**Janji permainan.** Selamatkan makhluk yang menyerangmu. Pinjam wujudnya untuk melewati jalan yang runtuh. Pakai kemampuan itu sekali lagi untuk menyelamatkan penjaga terakhir Aetheria.

| Keputusan | Versi Game Jam |
| --- | --- |
| Pemain | Satu pemain di browser desktop, papan ketik dan mouse. Bisa mulai tanpa akun atau panduan terpisah. |
| Durasi | 6–8 menit untuk pemain baru. Contoh perjalanan 7 menit, tanpa batas waktu akhir. |
| Dunia | Satu jalur di area 200 × 150 m. Satu kuil, satu segel daun, satu Guardian dengan dua pergelangan. |
| SHAPE UP | Pemain berubah untuk bergerak dan kembali menjadi manusia untuk merawat. Hutan serta postur penjaga berubah sebagai akibat tindakan pemain. |
| Menang | Bebaskan dua tangan lalu sentuh pipi Guardian. Pohon Dunia dan panorama menu kembali berbunga. |
| Kalah | HP habis mengulang pertemuan aktif. Jatuh di jembatan mengembalikan pemain ke tepi aman tanpa menghapus hadiah. |

**Ukuran keberhasilan.** Seusai bermain, pemain bisa menjelaskan kapan harus menjadi serigala, apa yang dilindungi Guardian, dan perubahan alam yang mereka sebabkan.

## 02. Cakupan dan kondisi awal

**Sudah tersedia.** [Arena latihan](../prototype/index.html) memakai JavaScript, Three.js, WebGL 2 dan esbuild. [Wildkeeper v4](../assets/characters/wildkeeper/animations/v4.md) memiliki rig dan delapan klip. Gerak, lompat, roll, kombo, Solar Lance, bidikan, bunga lokal dan ambience berjalan. Ukuran HTML saat peninjauan sekitar 4,84 MB.

**Masalah yang hendak dipecahkan.** Dalam uji offline, tiga Solar Lance dengan Tab mencapai 3/3 dari posisi awal. Arena tidak menguji keputusan bergerak atau risiko terkena serangan. Prototipe [UI](ui/index.html) merupakan simulasi alur yang terpisah dari arena.

| Prioritas | Hasil yang harus tampak | Batas pekerjaan |
| --- | --- | --- |
| P0 · Perjalanan | Tebing, relief satu segel, hutan, altar, jembatan, gerbang dan duel sampai epilog. | Bentuk sederhana boleh dipakai sampai seluruh jalur lolos uji. |
| P0 · Aksi | HP, serigala, tiga simpul, E, lompatan roh, Q, dua tangan dan sentuhan F. | Satu bentuk roh. Tidak ada inventaris atau pengembangan statistik. |
| P0 · Pengalaman | Pemulihan bertahap, musik pelan, petunjuk, kegagalan, titik aman, kredit dan HTML offline. | Hilangkan suara langkah tiga kecepatan. Pertahankan tolakan dan pendaratan. |
| P1 · Jika stabil | Perfect Dodge, syal dinamis, musik adaptif tambahan, efek benturan. | Tambah satu per satu setelah alur P0 lulus. |
| P2 · Pascajam | Spirit Eagle, Spirit Stag, Azure Lake, Skyfall Peaks, tiga fase, jelajah dan foto. | [Cerita lengkap v1](storyboard/full-v1.md) tetap menjadi referensi. E dicadangkan untuk transformasi. |

### Perubahan dari v0.1

Peta dipadatkan, altar memberi dua kemampuan, jembatan mengajarkan perubahan wujud, dan duel menguji kedua wujud. Pertahankan sistem yang sudah bekerja. Migrasi ke TypeScript, Vite atau editor dunia khusus ditunda.

**Status dokumen.** Semua fitur di luar daftar kondisi awal adalah target desain. Angka gerak dan pertarungan baru merupakan nilai awal untuk diuji.

## 03. Tujuh menit di Aetheria

| Waktu | Yang dilakukan pemain | Perubahan yang terlihat |
| --- | --- | --- |
| 00:00–00:25 | Bangun di Spawn Cliff atau lewati prolog. | Benih menjawab, tetapi bayangan serigala di tangan Wildkeeper segera pudar. |
| 00:25–01:00 | Ikuti bunga ke gerbang. Tekan F pada relief. | Raksasa memayungi tunas. Segel gelap mengirim jejak daun ke barat. |
| 01:00–02:35 | Masuki hutan, hindari serigala dan pecahkan tiga simpul. | Tiap simpul melepaskan satu duri. Pada 3/3, serigala mengendus bunga. |
| 02:35–03:05 | Tahan F selama 1 detik di altar. | Hutan pulih. Q dan E terbuka, gerbang menyala dan progres tersimpan. |
| 03:05–03:55 | Ubah wujud dengan E. Gunakan Space di jejak cakar. | Spirit Wolf menyeberangi jembatan. Jalur ke arena terbuka. |
| 03:55–06:10 | Hindari hantaman, kembali menjadi manusia, ikat lengan dengan Q lalu tembak kristalnya. | Setiap pergelangan yang bebas berhenti menyerang. Kedua telapak akhirnya melindungi tunas seperti pada relief. |
| 06:10–06:35 | Dekati wajah dan tahan F selama 3 detik. | Bidikan menjadi bunga. Duri terakhir luruh. |
| 06:35–07:00 | Lihat kembali panorama awal. | Bunga kedua mekar. Menu menampilkan Pohon Dunia yang pulih. |

**Arah tanpa minimap.** Satu tujuan aktif setiap saat. Setelah 15 detik tanpa kemajuan, munculkan satu petunjuk sesuai hambatan. Hilangkan saat pemain berhasil. Waktu di atas hanya perkiraan. Aksi pemain menentukan perpindahan adegan.

## 04. Kontrol dan kamera

| Input | Manusia | Spirit Wolf |
| --- | --- | --- |
| WASD dan mouse | Lari 3,50 m/detik relatif kamera. X untuk berjalan 1,18 m/detik. | Berlari 7 m/detik. Jejak cakar menunjukkan lokasi loncat. |
| C / Shift | Tahan C untuk sprint 5,60 m/detik. Shift untuk berguling. | C tidak diperlukan. Shift untuk melesat 5 m menjauhi bahaya. |
| Space | Lompat biasa di tanah. | Lompat biasa atau lompat roh dari tanda cakar. |
| E | Setelah altar, menjadi Spirit Wolf. | Kembali menjadi manusia saat menapak. |
| Klik kiri / J | Ketuk untuk Spirit Bloom. Tahan 1,2 detik lalu lepas untuk Solar Lance. | Tampilkan petunjuk kembali ke manusia. |
| Q | Akar mengikat lengan yang tertancap dan memulihkan HP. | Tampilkan petunjuk E, tanpa memakai jeda Q. |
| F | Baca relief, pulihkan altar atau sentuh penjaga. | Tampilkan petunjuk E bila perlu berinteraksi. |
| Klik kanan / Tab | Klik kanan mengunci atau melepas. Tab berganti sasaran saat terkunci. | Lepas kunci saat berubah. Kamera mengikuti arah lari. |
| Esc / H | Jeda, lepas kursor, buka pengaturan. | Sama. |
| Layar penuh | Gunakan tombol menu atau F11 bawaan browser. | Sama. |

**Peralihan dari arena.** Pindahkan layar penuh dari F ke menu. Hapus reset langsung dengan R di rilis, gunakan konfirmasi Mulai Lagi. Saat kursor bebas, seret tombol tengah atau pakai panah untuk kamera. Tab berlaku hanya saat kanvas aktif dan bidikan terkunci.

**Kamera.** Pertahankan orientasi saat berubah. Jauhkan kamera sedikit dalam wujud roh dan saat tinju terangkat. Dekatkan ketika terhalang, perlihatkan zona bahaya dan arah keluar. Lepas kunci bila sasaran hancur atau terhalang.

**Jeda.** Saat kehilangan fokus, jeda simulasi, suara dan waktu tunggu. Batalkan interaksi yang perlu ditahan. Kosongkan tombol dan batalkan muatan. Saat lanjut, minta input tahan baru dan pulihkan kendali meski kursor tidak bisa dikunci.

## 05. Spirit Shift dan jembatan

**Aturan inti.** Satu pemain mempunyai dua wujud. Serigala abu-abu yang dibebaskan tetap hidup di altar. Wujud roh berwarna putih gading, berpendar hijau di tepi bulu, bermata ambar, dan memakai syal merah milik Wildkeeper.

| Situasi | Respons | Jaminan untuk pemain |
| --- | --- | --- |
| Sebelum altar | E dan Q disembunyikan. Segel gerbang gelap. | Tidak ada petunjuk kemampuan terkunci. |
| Altar aktif | Satu perubahan status menyalakan segel, membuka E dan Q serta menyimpan titik aman. | Mengulang F tidak memberi hadiah kedua. |
| E saat menapak | Efek kelopak 0,30 detik. Tukar model, animasi dan bentuk tabrakan sekali pada pertengahan efek. | HP, mana, stamina, arah dan posisi kaki tetap. Pergantian gratis dan tidak memberi kekebalan. |
| E saat aksi lain | Tolak saat jatuh, melompat, menghindar, merapal, memurnikan atau sedang berubah. | Tidak mengantre input lama. Jika ruang sempit, pertahankan wujud dan beri pesan. |
| Jembatan | Celah 6 m. Dalam wujud roh, tekan Space di zona cakar untuk melompat sekitar 8 m menuju pijakan bertanda. | Kunci arah saat lepas landas. Abaikan E hingga mendarat. Tidak perlu stamina atau kombinasi tombol. |
| Dalam duel | Lari keluar dari zona luas dengan wujud roh. Kembali ke manusia untuk Q dan sihir. | Dash memakai stamina, tetapi lari roh tetap tersedia saat stamina kosong. |

### Mencegah jalan buntu

Jalur utara setelah altar menjadi rute kembali. Sulur membuka akses ke jembatan dan menutup jalan pintas lama. Periksa hadiah serta pendaratan di seberang sebelum menerima pemain di arena. Manusia, sprint dan roll tidak boleh melompati celah secara tidak sengaja.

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

**Tujuan.** Lepaskan belenggu pada kedua pergelangan. Tidak ada bar HP untuk tubuh Guardian. Perlihatkan dua ikon tangan, status akar dan kristal yang bisa ditembak.

| Tahap | Aksi pemain | Aturan duel |
| --- | --- | --- |
| Baca pola | Lihat kepalan terangkat dan cincin bergerigi di tanah. | Awali dengan pukulan sempit bertanda 1 detik, lalu pukulan lebar. Keduanya memberi 25 kerusakan jika mengenai pemain. |
| Hindari | Dalam wujud roh, lari atau tekan Shift untuk keluar dari lingkaran lebar. | Radius awal 6 m, tanda 1,6 detik. Hantaman lebar meninggalkan duri 0,6 detik agar diam sambil roll berisiko. Maksimal satu hit per serangan. |
| Ikat | Kembali ke manusia dan tekan Q dalam jarak 10 m. | Lengan tertancap 3 detik. Q menahan 4 detik dan membuka kristal. Saat Q belum siap, ulangi pola dan beri kesempatan lagi. |
| Pecahkan | Tembak kristal 200 HP selama akar aktif. | Kerusakan bertahan antarsiklus. Satu tangan bebas berhenti menyerang. Dua kombo dasar yang mengenai sasaran cukup, meski perlu dua ikatan. |
| Pulihkan | Dekati pipi dalam jarak 2 m. Tahan F 3 detik sebagai manusia. | Saat dua tangan bebas, hapus bahaya dan proyektil, lepaskan kunci, ganti bidikan dengan bunga. Tidak ada hitung mundur. |

**Nature’s Embrace.** Q memulihkan 25 HP, maksimal 100, dengan jeda 12 detik. Prioritaskan ikatan valid meski HP penuh. Di luar jangkauan, gunakan hanya untuk menyembuhkan jika HP berkurang. Tunjukkan dampak Q sebelum digunakan.

**Akhir yang aman.** Bila F dilepas atau pemain menjauh, kosongkan kelopak progres dan izinkan mencoba lagi. Setelah berhasil, jalankan epilog sekali. Guardian menunduk, tunas menyala dan Pohon Dunia berbunga.

**P1.** Menghindar dalam 0,10 detik terakhir sebelum benturan dapat memperlambat waktu sejenak. Nonaktifkan jika mengganggu pembacaan pola atau pengujian waktu.

## 08. Dunia yang berubah

**Komposisi.** Pohon Dunia terlihat di utara dari titik awal dan akhir. Pertahankan sudut kamera, garis cakrawala dan bunga pertama saat mengulang panorama. Kontras keadaan sebelum dan sesudah harus terbaca bahkan ketika suara mati.

| Keadaan | Gambar dan arah | Suara |
| --- | --- | --- |
| Terbangun | Rumput pucat, pohon meranggas. Bunga putih tumbuh di belakang kaki, jejak terpisah di depan menunjuk arah. | Angin tipis, tetes air dan tiga nada benih. |
| Hutan terikat | Cabang hitam, denyut ungu dan bentuk duri tajam. Sisakan ruang di sekitar sasaran. | Daun mereda. Geraman bertepatan dengan denyut simpul. |
| Altar pulih | Gelombang hijau 2–3 detik mengembalikan warna dan menumbuhkan bunga. Pemain tetap bisa bergerak. | Kicau kembali, gesekan daun menguat di dekat pohon. |
| Spirit Wolf | Syal merah menyambung dua siluet. Jejak cakar emas dan garis pendaratan terlihat di celah. | Desir pendek ketika berganti wujud. |
| Penjaga bebas | Ungu menghilang, tangan terbuka. Bunga kedua dan kanopi emas terlihat dari tebing. | Musik mereda saat tunas terlihat. Tiga nada kembali bersama burung dan air. |

**Musik.** Buat melodi eksplorasi orisinal dengan harpa, flute dan senar yang jarang. Jaga ruang untuk angin dan daun, dengan kontrol Musik terpisah. P0 cukup satu lagu berulang dan motif tiga nada. Peralihan orkestrasi per wilayah masuk P1.

**Gerakan.** Hapus bunyi langkah jalan, lari dan sprint. Tetap bunyikan tolakan, pendaratan dan peringatan. Kurangi kilatan serta guncangan lewat pengaturan tanpa menghilangkan tanda bahaya.

## 09. Sistem dan penyimpanan

Pertahankan JavaScript dan Three.js dengan bundel esbuild. Pisahkan sistem cerita dari arena latihan. Satu status sesi memandu masukan, dunia dan UI. Gambar baru boleh tampil sesudah perubahan status selesai diproses.

| Sistem | Tanggung jawab | Pengaman |
| --- | --- | --- |
| Sesi | Menu, muat, prolog, bermain, jeda, gagal, epilog, tamat. | Lewati adegan menjalankan perubahan cerita tepat satu kali. |
| Dunia dan gerak | Baca [rute jam](environment/jam-v02.md), elevasi, tabrakan kapsul, zona aman dan batas jatuh. | Terapkan posisi akar yang sama untuk kedua wujud. Pisahkan tabrakan kamera dari tubuh. |
| Pertarungan | Proses input, gerak, proyektil dan benturan, lalu perubahan tujuan. | Catat ID serangan dan sasaran. Hapus bahaya lama saat fase berubah atau diulang. |
| Pemulihan | Satu status altar mengendalikan warna, audio, hadiah dan akses jembatan. | Memuat ulang langsung menerapkan keadaan akhir tanpa menggandakan hadiah. |
| Tampilan | Satu tujuan, HP, stamina, mana saat perlu, E, Q dan arah serang. | Gunakan teks dan bentuk di samping warna. Sediakan sensitivitas, teks dialog, suara dan grafis. |
| Berkas | Aset, kode, musik, kredit dan efek disematkan di satu index.html. | Tampilkan progres nyata, pesan WebGL 2, dan opsi Coba Lagi. Game tetap berjalan jika audio gagal. |

### Titik aman

- **Gerbang.** Setelah relief dibaca, simpan tujuan hutan. Kalah di hutan mengulang pertemuan dari tepi hutan dengan tiga simpul utuh.
- **Altar.** Simpan E, Q, hutan hijau dan segel aktif. Lanjut dari sini membawa pemain ke sisi awal jembatan. Jatuh hanya mengulang penyeberangan.
- **Arena.** Simpan penyeberangan. Saat kalah atau memuat ulang, mulai di pintu arena sebagai manusia, dua kristal utuh, HP dan sumber daya penuh, Q siap.
- **Tamat.** Simpan panorama pulih. Main Lagi meminta konfirmasi. Pisahkan preferensi dari progres.

Simpan versi data dan ID titik aman secara lokal. Turunkan status cerita dari ID itu. Jangan simpan posisi jatuh, serangan, atau efek berjalan. Saat penyimpanan diblokir gunakan memori sesi dan beri tahu pemain. Jangan menimpa data rusak tanpa konfirmasi.

## 10. Performa dan pengujian

**Target, belum hasil ukur.** Gunakan Chrome dan Edge desktop, mode sematan serta layar penuh. Catat GPU aktif, peramban, resolusi internal dan pengaturan. Matikan adaptasi otomatis saat mengukur setiap preset.

| Ukuran | Rendah · Intel UHD | Tinggi · RTX 3050 Laptop |
| --- | --- | --- |
| Resolusi dan median | 1280 × 720, minimal 30 FPS | 1920 × 1080, minimal 60 FPS |
| Waktu frame persentil 95 | Maksimal 42 ms | Maksimal 23 ms |
| Anggaran awal | 100 panggilan gambar, 200 ribu segitiga | 250 panggilan gambar, 700 ribu segitiga |

Ukur tiga kali 30 detik setelah pemanasan untuk putaran kamera, gelombang altar dan hantaman Guardian. Turunkan rumput jauh, bayangan dan partikel dahulu. Gunakan instancing dan pakai ulang proyektil. Pertahankan syal, jejak cakar, garis bahaya dan siluet musuh.

**Muatan.** Target HTML lengkap maksimal 15 MB dan kendali aktif dalam 10 detik pada 20 Mbps dengan cache kosong, diukur dari navigasi hingga siap bermain tanpa waktu menunggu klik pengguna. Uji juga tanpa jaringan. Jangan memakai angka SwiftShader untuk menyimpulkan kinerja GPU laptop.

### Syarat penerimaan

| ID | Uji | Hasil yang harus terlihat |
| --- | --- | --- |
| U01 | Buka offline, lewati prolog, baca relief. | Kontrol pulih, satu tujuan aktif, E dan Q tersembunyi. |
| U02 | Tembak dari pintu dan balik batu, lalu pindah posisi. | Posisi awal tidak cukup. Tiga simpul dapat dipecahkan dengan serangan dasar. Terkaman berhenti di 3/3. |
| U03 | Batalkan F di altar, ulang dan muat ulang. | Hadiah hanya sekali. Hutan, segel, E dan Q konsisten. |
| U04 | Coba lompat sebagai manusia, lalu serigala. Tekan E di udara dan jatuh dua kali. | Penyeberangan membutuhkan roh. Tidak ada penggandaan tubuh, jalan pintas atau progres hilang. |
| U05 | Pakai Q terlalu dini dan bebaskan tangan kanan dahulu. | Ada kesempatan ulang. Tangan bebas tetap aman. Ulangi dengan urutan sebaliknya. |

## 11. Uji akhir dan rilis

| ID | Uji | Hasil yang harus terlihat |
| --- | --- | --- |
| U06 | Lepas F pada detik kedua, lalu tahan penuh. | Guardian tetap aman. Epilog sekali, bunga kedua dan menu pulih terlihat. |
| U07 | Kalah tiga kali. Jeda dan pindah tab saat transformasi atau serangan. | Tidak ada musuh ganda, input tertahan, atau waktu simulasi berjalan saat jeda. |
| U08 | Blokir penyimpanan dan audio. Periksa tiap volume satu per satu. | Sesi tetap bisa tamat. Musik tidak menutupi alam. Tidak ada langkah jalan, lari dan sprint. |
| U09 | Ukur tiga adegan, waktu muat, dukungan offline dan sematan. | Laporkan hasil bagian 10 per perangkat. Tandai yang belum diuji. |
| U10 | Uji lima pemain baru tanpa arahan lisan. | Minimal 4/5 mengenali simpul dalam 30 detik, 4/5 menyeberang tanpa bantuan, 3/5 tamat dalam 8 menit. |

**Pertanyaan setelah main.** “Kapan kamu memilih menjadi serigala?” dan “Apa yang sebenarnya dilindungi raksasa?” Catat tindakan dan tempat pemain bingung. Hindari mengarahkan jawaban.

### Ketentuan jam

[AI Browser Game Jam 6](https://itch.io/jam/ai-jam-6) berlangsung 19 Desember 2026 pukul 11.00 sampai 4 Januari 2027 pukul 11.00 WIB. SHAPE UP bersifat opsional dan dinilai. Target internal versi siap uji akhir 2 Januari. Ikuti [tahapan produksi](TAHAPAN-v0.2.md).

Game wajib gratis dan bisa langsung dimainkan di browser. Mayoritas game harus dihasilkan dengan bantuan AI. Karena ada proyek lama, mayoritas konten kiriman harus baru. Catat kondisi awal, pengerjaan baru, kontribusi manusia dan AI, sumber, izin distribusi serta kredit alat dan aset pihak ketiga.

**Paket rilis.** Gunakan [HTML tunggal](https://itch.io/docs/creators/html5) yang memuat semua kebutuhan lokal. Uji layar sematan di halaman draf setelah ada izin unggah. Tahan rilis bila game buntu, layar kosong, hak aset belum jelas atau persyaratan acara belum terpenuhi. Pendaftaran, unggah dan pengiriman membutuhkan persetujuan pemilik proyek.
