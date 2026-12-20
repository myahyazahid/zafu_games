# Tahapan pengerjaan · Zafu: Wild Odyssey

**Game Jam v0.3 · 20 Desember 2026 · Semua waktu dalam WIB**

[PRD dan U01–U16](PRD-v0.3.md) · [Storyboard 24 panel](storyboard/v0.3.md) · [Build saat ini](../story/index.html) · [Arsip v0.2](TAHAPAN-v0.2.md)

**Sasaran.** Satu petualangan delapan bab dengan median 20–30 menit untuk pemain baru. Anggaran desain 25 menit. Nomor tahap menunjukkan urutan produksi. Nomor bab menunjukkan urutan bermain.

## 01. Posisi proyek

Tahap 0–3 menghasilkan rute pendek sampai pintu arena. Tahap 3.5 mencakup pembaruan visual dan rig. Tes Chromium offline pada build pendek mencakup menu, gerbang, hutan, altar, satu penyeberangan dan simpanan. Pemilik melaporkan sekitar satu menit sampai batas konten. Delapan bab belum diimplementasikan atau diukur.

### Tahap 3.5 · Pembaruan visual

- [x] Siapkan [katalog Tripo AI](tripo/index.html) dengan 29 prompt dan empat tampak per aset.
- [x] Siapkan 17 [model CC0 Kenney](../assets/environment/README.md) dan simpan lisensi. Buat gerbang, pintu relief, prasasti, altar, jembatan serta tiga variasi pulau di Three.js.
- [x] Pasang model Tripo serigala dengan rig 17 tulang untuk kedua wujud tanpa syal.
- [ ] Pemilik membuat Guardian di Tripo. Simpan GLB bertekstur beserta catatan sumber.
- [ ] Periksa skala, rig, material, tekstur dan ukuran. Pasang model secara bertahap tanpa mengubah rute U01–U04.
- [x] Perbarui rumput, tajuk pohon, batu berlumut, pencahayaan siang, kabut dan bayangan dinamis. Periksa kualitas tinggi dan rendah dengan `node story/check-landscape.cjs`.
- [ ] Bandingkan FPS dan waktu frame pada GPU perangkat sebelum dan sesudah integrasi.

### Hasil Tahap 3 pada rute v0.2

- [x] Buka jalur utara setelah altar dan tutup rute lama dengan sulur.
- [x] Tampilkan jejak cakar, dua tepi jembatan dan pijakan tujuan. Hanya lompatan roh dapat melewati celah 6 m.
- [x] Kembalikan pemain ke sisi aman saat jatuh dan perluas zona setelah dua kegagalan.
- [x] Buka gerbang setelah mendarat dan simpan titik aman saat memasuki arena.
- [x] U04 lulus dalam simulasi Chromium offline melalui `node story/check-forest.cjs`. Cakupan meliputi sprint dengan lompat manusia, roll, jatuh dua kali, E berulang, E di udara, stamina kosong, jeda saat melompat dan muat ulang kedua titik aman. Performa GPU dan uji pemain belum diukur.

## 02. Rencana produksi solo

Tanggal berikut adalah usulan dengan waktu terbatas. Pertahankan target internal alur lengkap 29 Desember, kandidat rilis 2 Januari dan peninjauan 3 Januari. Cakupan baru berisiko melampaui jadwal. Ukur progres dari hasil yang bisa dimainkan.

| Tahap | Target | Bab dan panel | Pekerjaan dan syarat lanjut |
| --- | --- | --- | --- |
| 3.6 · Fondasi cerita | 21 Des | 01–08 · 01–24 | Simpan pembanding v0.2. Buat status bab, tujuan, waktu per bab, petunjuk, lewati adegan dan migrasi simpanan. Hubungkan delapan area dengan geometri sederhana. U15 dari ketiga ID lama. |
| 4A · Desa dan padang | 22–23 Des | 01–02 · 01–06 · 6 menit | Kincir, benih, dua jalur, Bibit Duri, dua inti dan pintasan. U11 di kedua urutan. Ukur dari kendali pertama hingga reruntuhan. |
| 4B · Reruntuhan dan hutan | 24 Des | 03–04 · 07–12 · 7 menit | Sambungkan relief ke tiga batu putar, tutup jalur barat sampai air mengalir, tambahkan pelacakan. Pertahankan serigala dan altar. U01–U03 dan bagian batu U12. |
| 4C · Lintasan roh | 25 Des | 05 · 13–15 · 3 menit | Gunakan kembali Jembatan Akar. Tambah teras, F pada sulur, sapuan dan celah kedua. Pindahkan kondisi buka gerbang ke pendaratan kedua. U04 dan U13. |
| 4D · Kuil | 26–27 Des | 06 · 16–18 · 4 menit | Bangun dua cermin, Penjaga Ambang satu lengan dan Q saat HP penuh. U12–U14. Kemenangan membuka arena. Ukur sesi dari desa sampai arena, acuan 20 menit. |
| 4E · Guardian | 28 Des | 07 · 19–21 · 4 menit | Gunakan ulang lengan miniboss. Dua tangan, fase sapuan, kristal, tunas dan F. U05–U07 pada kedua urutan tangan. |
| 4F · Kembali ke desa | 29 Des | 08 · 22–24 · 1 menit | Kembali ke sumur, tanam benih, pulihkan panorama dan kredit. U06 dan U16. Main dari awal sampai tamat tanpa alat uji. Bekukan penambahan fitur. |
| 5 · Integrasi | 30–31 Des | Semua bab | Selaraskan HUD, dialog, kamera, aksesibilitas, musik, sumber aset dan kredit. U07–U09 serta U15. Ulangi rute tanpa audio dan tanpa penyimpanan. |
| 6 · Uji pemain | 1–2 Jan | Semua bab | U10 dengan lima pemain baru tanpa arahan. Perbaiki hambatan terbesar, uji ulang U01–U16 sesuai dampak, verifikasi Chrome dan Edge. Catat bagian yang belum lulus. |
| 7 · Peninjauan | 3–4 Jan | Paket lokal | Tinjau bersama pemilik. Jika diizinkan, uji draf dan sematan itch.io, unggah dan kirim. Batas dalam jadwal proyek 4 Januari 2027 pukul 11.00 WIB. |

### Langkah berikutnya · Tahap 3.6

- [ ] Catat status Git dan arsipkan sumber terpilih beserta build pembanding. Hindari tmp, node_modules dan keluaran proyek lain.
- [ ] Ukur rute lama dari Main sampai pintu arena. Simpan catatan input, versi dan durasi terpisah dari data tamat v0.3.
- [ ] Buat tabel bab dengan urutan `village → plains → ruins → forest → altar → sanctuary → arena → rebirth → complete`. Hubungkan tujuan, pemicu, titik masuk dan kemajuan lokal ke satu status sesi.
- [ ] Simpan versi 2 dan uji lanjut dari gate, altar dan arena versi 1. Periksa konfirmasi mulai ulang, data rusak dan penyimpanan diblokir.
- [ ] Sketsa dua cabang padang, jalan pintas, teras kedua dan kuil pada peta baru. [Koordinat lama](environment/jam-v02.md) menjadi acuan medan yang sudah ada. Jangan mengandalkan jarak untuk memperpanjang waktu.
- [ ] Bangun jalur uji awal sampai kredit dengan penanda sementara. Periksa pintu yang belum berhak dibuka, urutan tujuan dan pemulihan setelah jatuh. Pisahkan akses lompat bab untuk pengujian dari build rilis.
- [ ] Tambahkan pencatatan lokal untuk masuk/keluar bab, jeda, percobaan gagal, interaksi opsional dan cutscene. Simpan data penguji tanpa identitas pribadi.

### Aset dan ketergantungan

| Diperlukan | Gunakan ulang | Alternatif sementara |
| --- | --- | --- |
| Desa, kincir, mata air | Pilar, kayu, batu berlumut dan bunga | Roda bersumbu, saluran dangkal dan rumah sederhana |
| Bibit Duri dan teka-teki | Akar, kristal, garis ancaman, F dan lambang daun | Geometri lokal dengan tanda arah yang jelas |
| Teras dan kuil | Jembatan, gerbang dan pilar | Modul kedua yang diputar, berkas cahaya dan dua cakram |
| Miniboss dan Guardian | Satu mekanisme bahu, lengan, kristal dan Q | Lengan batu bersendi lokal sampai model Guardian siap |
| Epilog | Desa pembuka, serigala dan efek pemulihan | Komposisi kamera pembuka dengan warna dan aliran yang berubah |

## 03. Pengendalian durasi dan risiko

| Pemeriksaan | Keputusan bila meleset |
| --- | --- |
| 24 Des · desa hingga altar, acuan 13 menit | Telusuri pemicu yang bisa dilompati. Jika permainan terlalu lurus, ubah sudut bidik dan pilihan cabang. Bila macet, perjelas arah air. |
| 27 Des · desa hingga arena, acuan 20 menit | Bila kuil tertinggal, utamakan dua cermin dan satu lengan fungsional. Hentikan kenangan opsional dan variasi musik. |
| 29 Des · alur lengkap, acuan 25 menit | Pertahankan dua fase dan penanaman benih. Potong sinematik tambahan dan detail dekorasi. Jika alur utama belum tersambung, tandai risiko jadwal dan ajukan keputusan cakupan kepada pemilik. |
| 31 Des · kinerja | Ukur 720p rendah dan 1080p tinggi. Bila melebihi anggaran, kurangi objek jauh dan partikel terlebih dahulu. Pertahankan petunjuk dan tanda bahaya. |
| 2 Jan · U10 | Median di bawah 20 menit memerlukan evaluasi bagian yang terlewat. Di atas 30 menit, telusuri pengulangan dan kebingungan. Hindari menambah HP, waktu tunggu atau dialog wajib. Laporkan target yang belum tercapai. |

**Lembar uji.** Satu baris per pemain dan bab. Gunakan definisi durasi utama pada [PRD bagian 11](PRD-v0.3.md). Waktu sesi utuh dicatat terpisah. Catat penyebab bila pemain berhenti. Hitung median dari total waktu utama tiap pemain yang tamat, bukan jumlah median tiap bab.

| Kode pemain | Bab | Masuk / keluar | Menit utama | Jeda, muat, adegan, opsional, gagal | Petunjuk / percobaan | Hambatan |
| --- | --- | --- | ---: | --- | --- | --- |
| — | — | — | — | — | — | — |

## 04. Bukti produksi dan rilis

**Versi pembanding.** Saat diperiksa pada 19 Desember, HTML latihan berukuran 4.839.350 byte dengan SHA-256 `DF79BEB91696A6BFA37CCA6273285D073C593AF1D6BE6BC3F266C2267E179469`. Commit d0992f0 belum mencakup semua berkas lokal. Nilai tersebut mencatat file yang ditinjau, tanpa membuktikan waktu pembuatan.

**Yang sudah ada sebelum jam menurut riwayat kerja.** Wildkeeper, delapan klip, arena latihan, kamera, dua sihir, tiga sasaran diam, suara dasar, ilustrasi v1. Catat terpisah aset atau desain lama yang diadaptasi.

Catat tanggal, fitur, perubahan manusia, alat AI, bukti sebelum dan sesudah, sumber, izin serta hasil pengujian. Verifikasi [aturan acara](https://itch.io/jam/ai-jam-6) dan [panduan HTML5](https://itch.io/docs/creators/html5) sebelum rilis. Tanpa persetujuan pemilik, berhenti pada paket lokal.

| Bukti | Status saat revisi |
| --- | --- |
| Desain v0.3 | PRD, storyboard tertulis dan tahapan. Gambar dan PDF v0.2 tetap arsip. |
| U01–U04 | Ada hasil pada rute v0.2. Penambahan desa, reruntuhan dan celah kedua memerlukan pengujian ulang. |
| U05–U16 | Belum divalidasi sebagai satu perjalanan v0.3. Tes visual lama tidak mengukur FPS GPU. |
| Rilis | Tahan jika layar kosong, progres buntu, izin aset belum jelas atau persyaratan acara belum terpenuhi. |

**Format satu hasil uji.** Tanggal WIB · ID · versi build · perangkat dan browser · langkah · hasil aktual · lulus/gagal/belum diuji · bukti · tindak lanjut.
