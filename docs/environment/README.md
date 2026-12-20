# Aetheria · Panduan pengembangan dunia

[Dokumentasi Zafu](../README.md) · [Koordinat terrain](aetheria-terrain-v1.md) · [Alur UI](../ui/README.md) · [PRD](../PRD.md)

## SHAPE UP · Game Jam v0.2

Gunakan [koordinat jam](jam-v02.md) dan [denah berskala](jam-v02.svg) untuk tahap 1–4 di [jadwal](../TAHAPAN.md). Satu unit per meter. Bidang 200 × 150 m. Rute uji 01 → 02 → 03 → 02 → 04 → J → 03 → 05. Pohon Dunia di 06 tetap menjadi patokan arah. Jarak lurus antartitik sekitar 234 m.

![Jalur manusia dan Spirit Wolf melalui Jembatan Akar](jam-v02.svg)

Tampilkan jurang dari sisi altar. Begitu hutan pulih, sulur mengarahkan pemain ke jejak cakar di J. Hanya lompatan roh dari tanda itu yang dapat melewati celah 6 m. Di seberang, bingkai gerbang terbuka dengan akar dan sisakan jalur bersih menuju 05.

## Referensi dunia lengkap v1

Aetheria terdiri dari satu pulau utama besar dan beberapa pulau satelit terapung. Dari Spawn Cliff di selatan, pemain melihat Pohon Dunia di utara. Di tengah pulau, simpang Emerald Plains menghubungkan hutan di barat, danau di tenggara dan puncak di timur. Jembatan batu mengarah ke reruntuhan barat. Pijakan terapung mengarah ke kuil angin di timur.

### Acuan visual dan medan versi lengkap

| Acuan | Kapan dipakai |
| --- | --- |
| [Master map dan prompt](aetheria-master-map-v1.md) | Menentukan siluet pulau, vegetasi, gaya reruntuhan, warna dan pencahayaan setelah pemulihan. |
| [Ilustrasi dari atas](aetheria-terrain-v1.png) | Menelusuri batas wilayah, tepian danau, arah jalan dan posisi relatif antarpulau. |
| [Denah SVG](aetheria-plan-v1.svg) | Menempatkan titik awal, jalur, altar dan arena dalam proyeksi tegak lurus. |
| [Tabel koordinat dan prompt terrain](aetheria-terrain-v1.md) | Memindahkan sembilan titik ke Three.js serta memeriksa arah sumbu dan tinggi pijakan. |

![Pulau utama dan pulau satelit Aetheria dalam kondisi pulih](aetheria-master-map-v1.png)

### Rute dan skala lama

Garis emas pada [denah lama](aetheria-plan-v1.svg) merekam rute v0.1. Koordinat itu memakai titik nol berbeda dan belum memuat Jembatan Akar.

**Dunia lengkap** menambah Azure Lake di 07 dan Skyfall Peaks di 08 sebagai pilihan kuil. Keduanya harus bisa dicapai sebelum pemain memiliki sayap. Reruntuhan barat di 09 adalah usulan tempat eksplorasi tambahan.

Bidang uji dunia lengkap berukuran **600 × 400 m** dengan kotak 25 m. Simpang 02 menjadi titik nol horizontal. Satu unit Three.js mewakili satu meter. Ukuran dan elevasi masih bisa berubah setelah uji gerak. Gunakan denah untuk menempatkan objek. Buat data ketinggian secara terpisah agar label, pohon dan jalur pada gambar tidak menjadi tonjolan tanah.

## Langkah pembuatan medan

| Tahap | Pekerjaan | Cara memeriksa hasil |
| --- | --- | --- |
| 1. Uji skala | Buat petak 50 × 50 m di sekitar jalur awal. Pasang karakter atau kapsul, kamera orang ketiga, tanah dan batas jatuh. | Putar kamera sambil berlari. Pastikan siluet Pohon Dunia terlihat dari titik awal dan karakter bisa kembali ke tanah aman. |
| 2. Susun rute | Gunakan bentuk sederhana untuk gerbang, hutan dan arena. Uji lompatan dari J ke pijakan bertanda. | Tempuh rute tanpa minimap. Pastikan pemain tidak bisa masuk arena sebelum altar aktif. |
| 3. Bentuk medan | Gunakan heightmap untuk kontur atas. Buat sisi tebing, bagian bawah pulau, jembatan dan pijakan sebagai mesh terpisah dengan collider sederhana. | Uji lereng, tepi tebing, pijakan dan jalur kembali. Pastikan ruang kosong antarpulau tetap bisa dilalui saat jatuh. |
| 4. Siapkan aset | Pakai gambar konsep sebagai acuan model AI 3D. Rapikan skala, titik asal, geometri dan material di Blender. Ekspor GLB. | Bandingkan ukuran pintu, tangga dan pohon dengan Wildkeeper. Periksa material saat model dimuat di browser. |
| 5. Editor setelah jam | Prioritaskan pilih, geser, putar, ubah skala, tempel ke tanah, simpan dan muat. Simpan ID aset, transformasi dan wilayah di JSON. | Buka kembali peta dan bandingkan posisi objek. Uji langsung dari kamera pemain sebelum menambah fitur kuas. |
| 6. Isi lingkungan | Sebarkan vegetasi dari seed yang sama setiap kali peta dimuat. Sisakan jalan, area altar, arena dan garis pandang ke sasaran. | Pastikan tanaman tidak menutupi kristal atau tanda bahaya. Uji kerapatan rendah dan tinggi. |
| 7. Hubungkan pemulihan | Satukan status kuil dengan perubahan material, tumbuhan, suara, gerbang, kemampuan dan UI. | Muat ulang titik aman sesudah altar aktif. Hutan harus tetap hijau, E dan Q tersedia dan hadiah tidak terulang. |
| 8. Ukur performa | Uji perjalanan, gelombang pemulihan dan pukulan penjaga dengan sasaran di bagian 10 PRD. | Catat perangkat, waktu muat, FPS dan waktu frame. Kurangi vegetasi jauh, bayangan dan partikel lebih dulu. |

## Perubahan dunia yang terlihat pemain

| Momen | Lingkungan | Antarmuka |
| --- | --- | --- |
| Terbangun | Pohon meranggas, tanah retak, satu bunga putih mekar. | Satu tujuan menuju gerbang. |
| Serigala menyerang | Mata dan simpul ungu berdenyut serentak. | Hitung simpul yang pecah dari 0 hingga 3. |
| Altar aktif | Gelombang hijau menyebar, bunga mekar dan burung kembali. | Beri waktu untuk melihat perubahan, lalu tandai progres tersimpan dan perkenalkan E serta Q. |
| Jembatan | Cakar emas di tanah dan dua tepi terlihat. | Tunjukkan E untuk berubah, lalu Space ketika roh siap melompat. |
| Hantaman | Cincin bergerigi melebar dan lengan tertancap. | Tunjukkan jalan keluar, lalu E dan Q ketika aman. |
| Penjaga bebas | Kedua tangannya terbuka dan tunas terlihat. | Ganti bidikan dengan bunga. Tahan F selama tiga detik. |
| Tamat | Pohon Dunia rimbun. Bunga kedua mekar di tempat awal. | Kembali ke menu dengan panorama yang sudah pulih. |

**Status v0.2** · Peta, denah, koordinat usulan dan prototipe UI tersedia. Heightmap, mesh terrain, editor dunia dan integrasi gameplay masih dalam rencana pengembangan.
