# Zafu: Wild Odyssey

**Zafu Games · Petualangan fantasi 3D untuk satu pemain di browser · Praproduksi**

Wildkeeper terbangun di pulau Aetheria saat Pohon Dunia meranggas. Setiap langkahnya menumbuhkan bunga putih. Ia harus memulihkan tiga kuil dan membebaskan raksasa yang selama ini melindungi tunas terakhir.

## Bahan kerja

| Kebutuhan | Lokasi |
| --- | --- |
| Gambar untuk konversi 3D | [Wildkeeper dari tiga sudut](karakter/wildkeeper/README.md) |
| Tempat menyimpan model hasil konversi | [Folder hasil](../assets/characters/wildkeeper/hasil/) |
| Urutan adegan dan aksi pemain | [Storyboard 16 panel](storyboard/README.md) |
| Review dengan kolom catatan | [PDF storyboard](../output/pdf/Zafu-Wild-Odyssey-Storyboard-v1.pdf) |
| Catatan pembuatan aset | [Prompt karakter](karakter/wildkeeper/prompts.md) dan [prompt storyboard](../output/imagegen/prompts.md) |

## Pengalaman bermain

Pemain melihat dampak tindakannya langsung di dunia. Hutan yang gelap kembali dipenuhi bunga, air mengalir ke danau, dan angin membuka jalan di antara pulau terapung. Kamera mengikuti Wildkeeper dari belakang. Syal merah, bunga putih, dan warna kristal membantu pemain mengenali arah serta bahaya.

Setelah mencapai gerbang di Emerald Plains, pemain bebas memilih urutan kuil. Setiap kuil bisa diselesaikan dengan kemampuan awal. Ketiga kekuatan dipakai bersama saat menghadapi Ancient Guardian.

| Lokasi | Aksi utama | Hasil |
| --- | --- | --- |
| Whispering Forest | Hindari serigala dan pecahkan tiga simpul kristal yang mengendalikannya. | Hutan pulih. Wildkeeper bisa mengikat musuh dengan akar dan memulihkan diri. |
| Azure Lake | Putar prisma dan arahkan sinar ke lambang air. | Air terjun mengisi danau. Batas nyawa dan energi naik. |
| Skyfall Peaks | Ikuti burung dan gunakan arus naik untuk melintasi jurang. | Wildkeeper mendapat sayap emas untuk terbang selama energi tersedia. |
| Pohon Dunia | Bebaskan pergelangan raksasa, pecahkan kristal di punggungnya, lalu belah badai dengan pantulan cahaya. | Pemain bisa menyentuh wajah penjaga dan memulihkannya. |

**Menang.** Selesaikan fase terakhir dalam 60 detik, termasuk menahan aksi Pulihkan selama tiga detik. Pohon Dunia kembali rimbun dan pemain bisa menjelajahi pulau.

**Gagal.** Jika nyawa atau waktu habis saat melawan penjaga, pemain mengulang fase yang sedang dimainkan. Kuil yang sudah dipulihkan tetap aktif. Jatuh di Skyfall Peaks mengembalikan pemain ke pijakan terakhir.

## Ruang lingkup dan performa

| Tahap | Sasaran | Status |
| --- | --- | --- |
| Referensi visual | Storyboard 12 menit dan tiga tampak Wildkeeper | Draf tersedia |
| Model karakter | Pemilik proyek mengonversi PNG dengan alat pilihannya dan menaruh hasil di folder aset | Menunggu model |
| Uji visual | Satu padang bunga, Wildkeeper bergerak, kamera bisa diputar, Pohon Dunia di kejauhan | Usulan |
| Versi jam | Satu area, satu pemulihan alam, satu pertarungan penjaga, sekitar 5–8 menit | Usulan jika waktu terbatas |
| Cerita lengkap | Tiga kuil dan seluruh alur storyboard, sekitar 12 menit | Rancangan |

Rencana teknis memakai Three.js, TypeScript, dan Vite. Permainan berjalan lokal di browser tanpa layanan AI saat bermain. Opsi distribusi mencakup satu HTML mandiri atau ZIP HTML5 dengan aset terpisah untuk itch.io. Format akhir menunggu ukuran model dan hasil pengujian.

**Target yang perlu diukur** adalah 60 FPS pada RTX 3050 Laptop di 1080p dan 30 FPS pada grafis terintegrasi di 720p dengan kualitas rendah. Saat prototipe tersedia, catat GPU yang aktif, waktu muat, FPS dan jeda saat kamera berputar, bunga bermekaran, serta efek bos muncul. Kurangi kerapatan rumput jauh dan jarak bayangan terlebih dahulu bila perlu.

## Produksi dan kredit

ImageGen menghasilkan ilustrasi konsep dan referensi karakter. Catat alat konversi, pembuat, sumber, lisensi, serta perubahan tiap aset sebelum distribusi. Ketentuan acara tersedia di [AI Browser Game Jam 6](https://itch.io/jam/ai-jam-6) dan panduan unggah tersedia di [itch.io HTML5](https://itch.io/docs/creators/html5). Tema resmi belum dimasukkan ke draf ini.
