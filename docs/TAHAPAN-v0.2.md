# Tahapan pengerjaan · Zafu: Wild Odyssey

**Game Jam v0.2 · Semua tanggal dan jam dalam WIB · 19 Desember 2026 sampai 4 Januari 2027**

[PRD dan U01–U10](PRD-v0.2.md) · [Storyboard](storyboard/v0.2.md) · [Peta jam](environment/jam-v02.md) · [Simulasi UI](ui/index.html) · [Aturan acara](https://itch.io/jam/ai-jam-6)

Target internal 2 Januari untuk versi siap rilis. Sisakan 3 Januari untuk perbaikan dan proses unggah jika disetujui. Penutupan resmi 4 Januari 2027 pukul 11.00 WIB. Tanggal berikut adalah rencana kerja solo. Lanjutkan berdasarkan hasil uji setiap tahap.

## 01. Jalur produksi utama

| Tahap dan waktu | Urutan pekerjaan | Hasil yang harus bisa diperiksa |
| --- | --- | --- |
| 0 · 19–20 Des | Tetapkan cerita dan kontrol. Catat versi awal. Pisahkan latihan dan mode cerita. Mulai musik dan hapus bunyi langkah. | PRD, storyboard dan rute saling cocok. Arena awal tetap bisa dijalankan. Ada daftar aset lama dan baru. |
| 1 · 21–23 Des | Bangun rute sederhana, tanah, gerbang, tepi aman, kamera, interaksi F dan pengendali tujuan. Uji jembatan sedini mungkin dengan bentuk sederhana. | U01. Pemain mencapai hutan tanpa minimap. Gerbang terkunci. Uji awal 200–280 m dan performa kamera. |
| 2 · 24–25 Des | Tambahkan HP, satu serigala, tanda terkam, tiga simpul, penghalang, altar dan titik aman. | U02–U03. Pemain harus bergerak, bisa kalah, mencoba lagi, lalu memulihkan hutan tanpa hadiah ganda. |
| 3 · 26–27 Des | Gunakan rig serigala yang sama dengan material berbeda. Hubungkan E, dash, lompatan roh, pemulihan jatuh dan gerbang. | U04. Pemain memahami wujud baru melalui jembatan. Uji E berulang, jatuh dua kali, stamina kosong dan lanjutan sesi. |
| 4 · 28–29 Des | Buat kepala dan dua lengan Guardian, pukulan, Q, kristal, sentuhan F dan epilog. | U05–U07. Satu sesi lengkap dari Main hingga kredit, termasuk kalah, jeda, ulang dan tamat. Bekukan fitur baru. |
| 5 · 30–31 Des | Integrasikan HUD, efek pemulihan, musik orisinal, aksesibilitas dan kredit. Optimalkan adegan terberat. | U08–U09. Satu HTML offline. Simpan hasil ukur yang tersedia dan daftar kasus yang belum diuji. |
| 6 · 1–2 Jan | Uji lima pemain, perbaiki hambatan terbesar. Uji ulang awal hingga tamat di Chrome dan Edge. | U10. Kandidat rilis dengan catatan hasil, ukuran, kredit, bukti kontribusi AI, dan daftar perubahan setelah pembukaan. |
| 7 · 3–4 Jan | Tinjau bersama pemilik. Jika diizinkan, uji draf itch.io, periksa sematan, lalu publikasikan dan kirim sesuai izin. | Usahakan selesai 3 Januari. Verifikasi halaman kiriman sebelum 4 Januari pukul 11.00. Tanpa izin, berhenti di paket lokal siap tinjau. |

## 02. Langkah pertama dan pembagian kerja

**Progres lokal sampai Tahap 3.** [Mode cerita](../story/index.html) dapat dimainkan sampai pintu Arena Guardian. Pertahankan prototype/index.html sebagai pembanding. Tahap 3.5 dikerjakan sebelum duel Guardian.

### Tahap 3.5 · Pembaruan visual

- [x] Siapkan [katalog Tripo AI](tripo/index.html) dengan 29 prompt dan empat tampak per aset.
- [x] Integrasikan 17 [model CC0 Kenney](../assets/environment/README.md) dan simpan lisensi. Buat gerbang, pintu relief, prasasti, altar, jembatan serta tiga variasi pulau di Three.js.
- [x] Pasang model Tripo serigala dengan rig 17 tulang untuk kedua wujud tanpa syal.
- [ ] Pemilik membuat Guardian di Tripo. Simpan GLB bertekstur beserta catatan sumber.
- [ ] Periksa skala, rig, material, tekstur dan ukuran. Pasang model secara bertahap tanpa mengubah rute U01–U04.
- [x] Perbarui rumput, tajuk pohon, batu berlumut, pencahayaan siang, kabut dan bayangan dinamis. Periksa kualitas tinggi dan rendah dengan `node story/check-landscape.cjs`.
- [ ] Bandingkan FPS dan waktu frame pada GPU perangkat sebelum dan sesudah integrasi.

### Hasil Tahap 3

- [x] Buka jalur utara setelah altar dan tutup rute lama dengan sulur.
- [x] Tampilkan jejak cakar, dua tepi jembatan dan pijakan tujuan. Hanya lompatan roh dapat melewati celah 6 m.
- [x] Kembalikan pemain ke sisi aman saat jatuh dan perluas zona setelah dua kegagalan.
- [x] Buka gerbang setelah mendarat dan simpan titik aman saat memasuki arena.
- [x] U04 lulus dalam simulasi Chromium offline melalui `node story/check-forest.cjs`. Cakupan meliputi sprint dengan lompat manusia, roll, jatuh dua kali, E berulang, E di udara, stamina kosong, jeda saat melompat dan muat ulang kedua titik aman. Performa GPU dan uji pemain belum diukur.

**Checklist awal dan pengukuran yang tersisa**

- [ ] Catat status Git dan arsipkan file sumber terpilih. Periksa aset berukuran besar sebelum memasukkannya ke kontrol versi. Hindari tmp, node_modules dan keluaran proyek lain.
- [x] Buat lantai dan jalur 01–06 dengan gerbang tertutup, penanda altar, dua sisi jembatan dan batas jatuh. Tempatkan kamera pembuka.
- [x] Pindahkan F dari layar penuh ke interaksi. Uji baca relief, tujuan ke barat, dan pemulihan fokus. Hubungkan satu status cerita ke UI.
- [x] Uji E dan lompatan dalam kedua wujud. Buka kemampuan setelah altar pulih.
- [ ] Rekam durasi perjalanan, jarak, masalah kamera, input, FPS median dan waktu frame p95 di area uji. Putuskan skala sebelum menambah detail.
- [ ] Kerjakan lagu eksplorasi dan tombol Musik terpisah. Hapus pemicu dan sampel langkah dari bundel, lalu sesuaikan tes audio. Pertahankan lompat dan pendaratan.

**Pembagian yang disarankan.** Codex menyiapkan logika, pengujian, integrasi, panduan aset dan dokumentasi. Zafu Games menilai rasa kontrol, tampilan dan audio serta memutuskan rilis. Jika memakai alur konversi 3D eksternal, pemilik dapat memasok GLB. Pengujian rute tetap berjalan dengan model sementara.

| Aset | Kapan diperlukan | Alternatif jika terlambat |
| --- | --- | --- |
| Serigala abu-abu dan putih | Bentuk uji 21 Des, versi pertarungan 24 Des, versi roh 26 Des | Satu rig, dua material. Utamakan lari, terkam, tunduk dan lompat. Gunakan pita merah sederhana. |
| Gerbang, altar, jembatan | Bentuk uji 21 Des, tampilan akhir 30 Des | Gunakan ulang batu dan pilar. Sisakan satu lambang daun yang mudah dibaca. |
| Guardian | Bentuk uji sebelum 28 Des | Kepala, bahu, dua lengan dan telapak dari bongkah batu. Putar sendi terpisah tanpa rig tubuh penuh. |
| Lagu, efek dan kredit | Contoh 20 Des, campuran akhir 30 Des | Satu lagu pendek berulang, motif tiga nada dan rekaman alam dengan sumber tercatat. |

## 03. Keputusan saat waktu menipis

| Batas pemeriksaan | Jika tertinggal | Pertahankan |
| --- | --- | --- |
| 23 Des | Pendekkan jalan, pakai medan bertingkat sederhana dan abaikan editor dunia. | Arah yang jelas, penghalang, gerbang, celah dan titik aman. |
| 27 Des | Pakai satu rig serigala, perubahan material dan kelopak sederhana. Kurangi sinematik. | Transformasi yang dikendalikan pemain untuk menyeberang dan menghindar. |
| 29 Des | Hentikan P1. Sederhanakan Guardian menjadi bagian tubuh bergerak. | Dua tangan, Q, tunas, sentuhan akhir dan kemampuan mengulang. |
| 31 Des | Kurangi vegetasi jauh, partikel, bayangan dan tekstur. Ulang pengukuran. | Syal, siluet, tanda bahaya, jejak cakar dan perubahan panorama. |
| 2 Jan | Jika ada layar kosong, progres buntu atau sumber aset meragukan, hentikan persiapan publikasi. | Perbaiki, uji ulang dan minta keputusan pemilik sebelum rilis. |

## 04. Catatan pengujian dan kelayakan

**Versi pembanding.** Saat diperiksa pada 19 Desember, HTML latihan berukuran 4.839.350 byte dengan SHA-256 `DF79BEB91696A6BFA37CCA6273285D073C593AF1D6BE6BC3F266C2267E179469`. Commit d0992f0 belum mencakup semua berkas lokal. Nilai tersebut mencatat file yang ditinjau, tanpa membuktikan waktu pembuatan.

**Yang sudah ada sebelum jam menurut riwayat kerja.** Wildkeeper, delapan klip, arena latihan, kamera, dua sihir, tiga sasaran diam, suara dasar, ilustrasi v1. Catat terpisah aset atau desain lama yang diadaptasi.

**Yang dirancang untuk jam.** Peta pendek, pertemuan serigala, Spirit Shift, jembatan, Guardian, akar, pemurnian, perubahan lingkungan, UI cerita dan simpanan. Tandai baru setelah implementasi tersedia. Konsep dan gambar tidak membuktikan mayoritas konten game sudah baru.

Catat per perubahan tanggal, fitur, bukti sebelum/sesudah, sumber dan izin aset, alat AI, hasil generasi, penyesuaian manusia serta pengujian. Verifikasi [syarat jam](https://itch.io/jam/ai-jam-6) dan [panduan HTML5](https://itch.io/docs/creators/html5) sebelum mengunggah.

| Bukti | Status per 19 Desember | Sasaran |
| --- | --- | --- |
| Arena awal | Uji offline mencapai 3/3 dari titik awal dengan Tab dan Solar Lance. | Pengulangan strategi ini gagal di hutan baru. |
| Desain v0.2 | Dokumen dan simulasi untuk review. | Validasi rute dan kontrol langsung di game. |
| U01–U08 | Belum diuji di build cerita. | Catat langkah, hasil, kondisi awal dan rekaman bug per ID. |
| U09 | Belum ada benchmark pada kedua GPU sasaran. | Tiga rekaman per adegan dan perangkat, ukuran HTML serta waktu muat. |
| U10 | Belum ada data penguji baru. | Catat waktu menemukan simpul, jumlah jatuh, waktu tamat dan pemahaman cerita. |

**Format satu hasil uji.** Tanggal WIB · ID · versi build · perangkat dan browser · langkah · hasil aktual · lulus/gagal/belum diuji · bukti · tindak lanjut.
