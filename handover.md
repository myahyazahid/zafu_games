# ZAFU · Wild Odyssey / handover.md V5

**Fokus Claude · 5F.4 / The Prisoner.** Desain v0.9, belum terpasang di game. Campaign V09 adalah build privat lama. V09-Pxx adalah ID naskah baru. Cek status dan diff sebelum bekerja. Perubahan paralel ada di story/bench-crossings.cjs dan story/prison-rescue.js, termasuk optimasi shadow pada cuff. Pertahankan keduanya. Jangan commit.

[16 panels](docs/storyboard/gerhana/the-prisoner-v01/index.html) · [Vertical map](docs/storyboard/gerhana/the-prisoner-v01/map.svg) · [PDF](docs/storyboard/gerhana/the-prisoner-v01/the-prisoner-v01.pdf) · [P25–29](docs/storyboard/gerhana/index.html#g04) · [Tahapan](docs/TAHAPAN.md) · [Dialog](docs/storyboard/gerhana/voice-v09.csv)

## Milestone aktif · Temple Stairway sampai masuk Mirror Hall

Pertahankan progres integrasi terbaru. Jika G03 belum siap, mulai dari fixture akhir G03 dengan kain biru bersulam emas, E aktif, tanpa pengikut dan liontin tetap di Lyra. Laporkan asumsi dan uji batas sebenarnya setelah integrasi. HP masuk dipertahankan, maksimum 250. UI, subtitle dan voice berbahasa Inggris.

| Panel | Lokal | Arahan |
| --- | --- | --- |
| P25 · L01–03 | 00:00–00:30 | Lihat Lyra dan sistem beban dari pagar. Putar V09-P25-1 selepas subtitle penjaga G03. Uji saat mute dan sprint. |
| P25 · L04–07 | 00:30–01:30 | Barak atau balkon menuju blok bawah. Putus pengejaran sebelum kursi, botol, catatan dan lingkaran terbelah. Tidak perlu tombol atau riwayat arsip. |
| P26 · L08–12 | 01:30–02:40 | Pengenalan lima detik dalam gameplay. Iron Sweep, Guillotine, Axe Recovery, Chain Pull, Prison Charge dan Execution Combo. Lyra menarik tali sekali per percobaan. Beban jatuh di samping musuh dan memberi celah counter. Menang cepat membuka rute lewat aksi Lyra yang sama. |
| P27 · L13 | 02:40–02:55 | F sekali ketika aman. V09-P27-1. Dekati sel, tahan rantai, ungkit kait lantai, lalu duduk sejajar. Jangan mengunci input selama seluruh alokasi 15 detik. |
| P28 · L14–15 | 02:55–03:40 | CS02. Detik 0–7 cocokkan kain, 7–15 pengenalan, 15–22 tangan Zafu, 22–31 obat dan perban, 31–39 darah dan simpul, 39–45 janji dan aliran merah. Pakai 12 waktu lokal di kolom direction. |
| P29 · L16 | 03:40–04:00 | Lyra mengikuti tanpa menghalangi. Dua tikungan dan pantulan perwira. Tunda identifikasi bros dan penjelasan wadah sampai G05. |

### Perubahan implementasi dan pengujian

1. Di story/prison-route.mjs periksa waves, queue.done, foes.every, ally, s.wolf dan pemilik pendant. Pisahkan duel dari patroli tersisa dan kemampuan E dari aktor serigala. Batasi tarikan menurut pilar, jeruji dan lantai. Pertolongan tidak mencederai Zafu atau memaksa kemenangan. Uji counter gagal dan retry.
2. Di the-prisoner.js telusuri signal, whistle, clearCell, teks awal dan hasil akhir. Hapus siulan dan pengembalian liontin dari pemicu aktual, bot dan subtitle. Periksa jalur campaign serta standalone.
3. Di prison-rescue.js dan sister.js pertahankan model Lyra dan perubahan shadow. Hilangkan liontin Zafu dan perpindahan lama pada 12,6 detik. Ganti penanda lama 17,2 detik dengan kontinuitas perban, kain dan segel. Validasi kontak tangan, pedang, sepatu dan rantai dari dua sudut. Jangan gunakan gambar review sebagai film.
4. Ganti durasi 25 menjadi 45 detik pada pemutar, penyelesaian, skip dan tes CS02 yang relevan. Periksa campaign-save.mjs dan threshold-route.mjs. Cell Block, Axe Hall, Lyra dan Ancient Corridor harus aman. Sebelum kait terbuka pulihkan pose terikat. Sesudahnya simpan bebas dengan film tertunda. Skip dan selesai memulihkan kondisi yang sama, termasuk ringkasan informasi jika dilewati.
5. Perbarui test-prison-route.mjs, check-films.cjs dan bot terkait. Uji dua jalur, tanpa E, tanpa audio, F ganda, reload sebelum/sesudah kait, skip detik 1/22/44, pintu sempit dan transisi G05. Lampirkan hasil dan kegagalan. Bandingkan median serta p95 waktu frame pada laptop dan setelan yang sama sebelum menambah detail. Batasi AI antar lantai, gunakan ulang aset dan jangan sertakan lembar review dalam HTML.
6. Target G04 15:30–19:30. Usulan penghematan G05 untuk diuji terpisah adalah 15 detik di awal dan 15 di akhir. Durasi duel dan CS03 tetap. Jangan potong konten G05 otomatis. Target 30 menit perlu playtest. Lindungi build V09 dan gunakan nama ekspor baru sesuai rules.md.

## Acuan dependensi sebelumnya · 5F.3

Mulai dari keluaran G02 terbaru. Jika 5F.2 belum terpasang, gunakan entri uji G03 dengan Spectral Fang terbuka, tanpa pengikut. Catat asumsi ini dan uji ulang transisi sebenarnya saat tersedia. Pertahankan HP masuk dengan maksimum 250. Target 04:00 sepenuhnya playable. Jangan memaksa pemain menunggu. Seluruh teks dan suara game berbahasa Inggris.

| Panel | Jam lokal | Implementasi |
| --- | --- | --- |
| P21 · R01–04 | 00:00–00:55 | Mistfall memperlihatkan Broken Span jauh di depan. Di Hall of Wardens, bekas seretan dari alas kosong mengarah keluar. Putar V09-P21-1 saat relief terbaca, termasuk ketika sprint. Liontin fisik tetap di Lyra. |
| P22 · R05–07 | 00:55–01:48 | Pakai ulang Sentinel sebagai Warden of Ash. Beri ruang memancing sapuan dan lolos tanpa membunuh. Tunjukkan kertas hangus dan akar dari satu titik. |
| P22 · R08 atau R09 | 01:48–02:10 | Kiri ke meja Lost Archive, satu kali V09-P22-1, keluar di bawah. Kanan ke Overgrown Path, intip dari atas tanpa dialog. Jangan menjumlahkan dua cabang. |
| P22 · R10–12 | 02:10–02:55 | Panah pertama menghantam batu. Lindungi rute bawah dengan pilar dan rute tinggi dengan pagar. Dua tangga, satu pemanah dan satu penjaga perisai. E opsional, cek lantai dan garis pandang. |
| P23 · R13–15 | 02:55–03:35 | Space untuk lompat. Setelah mendarat sah, penjaga menopang bahu atau menahan batu jika Zafu sudah aman. Ia langsung pergi. Kedua jalur melewati mural keluarga. V09-P23-1 saat busur terlihat. Samarkan wajah anak dan jangan ungkap fungsi segel. |
| P24 · R16 | 03:35–04:00 | V09-P24-1 dengan nama Guard sebelum belokan. Ikuti obat biru menuju G04. Jaga subtitle tetap terbaca jika pemain sprint. |

### Urutan perubahan dan bukti

1. Periksa story/ruin-route.mjs dan ruin-precinct.js. Ganti batas gerak dan antrean yang memaksa arena bersih dengan jalur A–G. Uji dua elevasi, tabrakan, batas pengejaran serta kamera di tangga. Batasi AI di belakang pemain.
2. Di forbidden-ruins.js dan ruin-effects.js, periksa crescentSocket, dialog bekas luka, petunjuk perisai dan instruksi E lama. Hapus yang bertentangan. Model game tetap acuan. Pastikan ukiran memperlihatkan dua anak dan busur bercabang dengan jelas meski detail konsep kurang tegas.
3. Pisahkan lompatan dari s.wolf, E dan timer. Saat masih di udara jangan putuskan gagal. Jatuh di bawah batas aman mengulang dari tepi awal. Pendaratan sah menyimpan sisi jauh dan status pertolongan bersama. Model terlambat tidak membatalkan progres. Tanpa teleport ke seberang.
4. Periksa threshold-route.mjs, campaign-save.mjs dan bot. Uji Sun Court, Gallery pada lantai aman sesuai cabang, Broken Span sebelum lompat dan Ancient Mural sesudahnya. Reload sesudahnya tidak mengulang bantuan. Jaga slot V09 tetap utuh.
5. Di test-ruin-route.mjs ganti asumsi liontin dan pengikut dekat dengan uji pemilik liontin, dua jalur, E terhalang, jatuh, bantuan tunggal dan transisi solo. Rekam G02→G03→G04, sprint tanpa E, mute, reload dan kedua cabang. Waktu bot bukan durasi pemain baru.
6. Periksa tujuan ekspor build-campaign.cjs sebelum build. Pakai nomor baru sesuai rules.md. Jangan bundel ilustrasi review. Bandingkan waktu frame median dan p95 di laptop yang sama dengan baseline sebelum menambah detail. Sertakan ukuran HTML, bukti visual, hasil tes dan batasan. Jangan klaim lolos bila belum diukur.

## Acuan dependensi sebelumnya · 5F.2

**Buka dulu** [16 panel G02](docs/storyboard/gerhana/whispering-forest-v01/index.html) · [PDF](docs/storyboard/gerhana/whispering-forest-v01/whispering-forest-v01.pdf) · [map](docs/storyboard/gerhana/whispering-forest-v01/map.svg) · [aturan serigala](docs/karakter/spirit-wolf.md) · [roadmap](docs/TAHAPAN.md). Perhatikan kerja paralel Claude dan Codex. Saat handover dibuat terdapat perubahan eksternal pada story/bench-crossings.cjs dan story/prison-rescue.js. Baca diff terbaru dan jangan menimpanya.

### Hutan tanpa pengikut

- **Ukur dulu.** Catat build terintegrasi terbaru. Di baseline, test-forest-route.mjs memberi sekitar 64 detik pada jalur otomatis, termasuk duel sangat singkat. Ini bukan waktu pemain baru. Ukur ulang. Target editorial G02 05:00 tanpa film tambahan, jam campaign 06:30–11:30. Jangan menahan pemain dengan timer, HP berlebih atau gerbang kill-all.
- **P17 / F01–04 · 00:00.** Masuk sendiri dari Mountain Pass. Dua belokan dan dua jalur di Split Cedar. Siluet sesaat. Simpan sebelum fork. Serigala belum target atau rekan.
- **P18 / F05–08 · 00:45.** Kedua jalur mencapai meja obat. Tanda pada tenda sebelum penyergapan dari pohon. Pemanah kamp berbeda dari penembak jembatan. Hentikan pengejaran di tikungan. Hindari kawanan yang membuat penjaga sulit dikenali.
- **P19 / F09–12 · 01:45.** Penjaga mematahkan bidikan ke Zafu. Pemain menyaksikan niat melindungi sebelum kutukan. Uji lari penuh, putar balik, mute dan pemain yang menyerang dulu. Ia mundur melewati Forgotten Shrine.
- **P19 / F13–14 · 02:30.** Moon Basin. Predator, Frenzy dan Desperation dengan patokan 70% dan 35%. Uji transisi saat burst, parry, menghindar, retry, nol damage setelah kutukan putus. Sasaran 95 detik duel termasuk pembacaan ancaman dan recovery, bukan minimum paksa.
- **P20 / F15 · 04:05.** Kain, luka, dahi lalu menghilang. Jika pemain menjauh, gunakan fallback tatapan. Simpan Shrine Echo setelah keberangkatan dan unlock E sekali. Tidak ada perpindahan liontin. Jangan ungkap pembagian segel sebelum G05.
- **P20 / F16 · 04:28.** Penerapan E opsional pada penjaga terakhir. Pemain saja bergerak. Satu resolusi damage per target dan siluet energi 0,6–0,9 detik mengikuti pedang. Tanpa aktor pengikut. Bawa HP tersisa dan E ke G03 tanpa summon.

### Risiko kode yang harus diperiksa

1. forest-route.mjs memakai stage, stop, cross dan leading. Ganti syarat keluar yang bergantung pada wolf. blade-hunt.mjs menggerakkan pengikut setelah bond. Pisahkan izin E dari kehadiran aktor. blade-wolf.js, whispering-forest.js dan HUD harus melepas mesh, socket, shadow, damage, audio serta target di luar beat. Jangan sekadar membuat badan transparan.
2. Di ruin-route.mjs periksa rush, follower dan respawn setelah jatuh. Periksa juga masing-masing route, renderer, HUD, boss assist, ending, bot dan preload. Lindungi wolf musuh, rig flashback dan Pursuing Shadows yang berbagi aset. Jangan biarkan hilangnya companion memblokir chapter lain.
3. campaign-save.mjs, campaign-bots.js, threshold-route.mjs dan tes lintas batas perlu memahami Shrine Echo, jalur alternatif, unlock E dan keluar solo. Jangan menimpa schema milik pekerjaan G01 yang sudah dimulai. Jika save baru tersedia, perluas secara kompatibel atau versi ulang dengan isolasi.
4. Sesuaikan test-forest-route.mjs dan test-hunt.mjs yang masih menguji transfer liontin, rush dan leading. Tes negatif wajib membuktikan tidak ada AI sekutu saat perjalanan, tidak ada dua serigala saat E, dan tidak ada duplikasi setelah reload. Nilai juga kamera, jumlah aktor, draw calls dan FPS/p95 pada perangkat nyata.
5. Serahkan build privat bernomor baru, tangkapan fork, intersep, duel, kontak dan E, hasil kedua jalur, tes reload dari Shrine Echo serta masuk G03. Lanjutkan perubahan adegan G03–07 sesuai tugas pemilik. Jangan menetapkan ending penyatuan atau pengorbanan.

## Baca sebelum menyentuh kode

1. [AGENTS](AGENTS.md), [panduan agen](agent/rules.md), [aturan struktur](rules.md). Jalankan `git status -sb`, `git diff --cached --stat` dan `git log -3 --oneline`. Baseline saat ditulis adalah main pada `10d7307`. Perubahan lokal yang tidak kamu buat dapat berasal dari agen lain. Periksa ulang sebelum menulis, pertahankan perubahan mereka. Jangan commit, stage, clean, reset, stash, hapus file kerja, atau publikasikan tanpa instruksi pemilik.
2. [PRD v0.9](docs/PRD.md) mengatur produk dan tes. [Tahapan 5F–7](docs/TAHAPAN.md) mengatur urutan. [Storyboard](docs/storyboard/gerhana/index.html), [naskah rinci](docs/storyboard/gerhana/alur.md), [ringkasan](docs/storyboard/gerhana/alur-id.md) dan [CSV V09](docs/storyboard/gerhana/voice-v09.csv) mengatur adegan. [G01 visual](docs/storyboard/gerhana/duskhollow-v01/index.html) dan [peta A–G](docs/storyboard/gerhana/duskhollow-v01/map.svg) menjadi acuan layout. Bahan gerhana lama, v04, V05, CS01 lama dan galeri standalone adalah referensi historis. Nomor P berubah.
3. Buka [Campaign V09](output/builds/campaign-v09.html) dan baca [catatan V09](docs/environment/campaign-v09.md). File privat 50.319.360 byte saat diperiksa. Ini ukuran satu HTML. ZIP, hasil ekstrak, transfer awal dan FPS terintegrasi harus diukur sendiri. Placeholder laporan belum membuktikan performa.
4. Gunakan bahasa Indonesia santai untuk pemilik. Seluruh teks game, dialog, suara dan kredit berbahasa Inggris. Pakai Redscale Graphic V2.2 untuk pekerjaan visual sesuai panduan repo. Ukur performa sebelum dan sesudah revisi yang sebanding. Hentikan kenaikan detail jika mengganggu kelancaran. Utamakan model dan motion yang sudah tersedia. Jika perlu karakter penting baru, koordinasikan aset Tripo empat sudut dengan pemilik.

## Perubahan inti

Di Eldermere, pemburu Zafu pulang membawa dua pai dan menemukan adiknya diculik. Kilas balik memperlihatkan Captain kepada penonton. Zafu hanya punya catatan Lyra dan bros seragam yang patah. Ia menyeberangi jembatan tua menuju Duskhollow. Saksi memastikan Lyra dibawa melewati hutan ke sanctuary. Tujuh belas tahun lalu orang tua Zafu melarikan kedua anak dari sana setelah ritual gagal menahan The Hollow dengan sempurna. Zafu adalah wadah. Darah Lyra membuka segel. Penculikan juga umpan agar Zafu kembali. Ungkap kedua fakta lengkap hanya di Mirror Hall.

- Hilangkan seluruh motif siulan dari campaign baru, termasuk judul, audio, dialog, teks bantuan, subtitle, gestur, tes dan aset yang ikut dibundel. Jangan mengganti dengan sandi bunyi lain. Lonceng pasar hanya peringatan warga.
- Liontin bulan sabit **selalu pada Lyra**. Kain sulaman dari gerobak dibawa Zafu, dikenali serigala dan diikat Lyra ke pergelangan Zafu saat reuni. Bedakan dari luka telapak, bekas pengambilan darah Lyra dan bros Captain. Wolf adalah penjaga keluarga, bukan penculik. Jangan mengulang pengakuan lama soal penghancuran desa oleh Zafu dewasa.
- Zafu maksimum 250 HP. Jaga sisa HP saat menyeberang. Pertahankan Spirit Blade, kontak senjata dan tangan, parry, dodge yang sudah dinormalisasi, bebas mundur, HP musuh, serangan bertahap, asap hitam dan pingsan warga, bunyi benturan yang dipilih dan tanpa suara langkah. Tidak ada lingkaran merah serigala atau kunci target permanen.
- Tetap lima film. Target 30:00 dengan 25:40 gameplay dan 04:20 film. Hanya dua interaksi F wajib, yaitu melepaskan Lyra dan menariknya di jembatan. Jangan tambah puzzle, tombol inspeksi atau kill-all untuk mengejar durasi.

## Tugas implementasi dalam urutan kerja

Semua jalur sumber di bawah relatif terhadap `story/`. Setiap tugas perlu build review, bukti dari kamera pemain, regresi checkpoint dan catatan performa. Jangan menandai lolos sebelum diuji.

| Tahap / panel | File yang perlu diperiksa | Tugas dan bukti selesai |
| --- | --- | --- |
| 5F.0 | campaign.js, campaign.html, campaign-save.mjs, threshold-route.mjs, campaign-bots.js, build-campaign.cjs | Ukur baseline, ganti subjudul lama, pertahankan satu renderer, enam lintasan dan full screen. Siapkan slot baru, save validator, titik mulai dan tes. Ubah tujuan output builder ke versi kosong berikutnya, misalnya campaign-v10.html jika masih tersedia. |
| 5F.1 / P01–16 | opening.js, opening-set.js, silent-village.js, silent-district.js, silent-village.html | Ganti CS01 dari 60 s ke 110 s dan sesuaikan clock, pencahayaan, skip, dialog serta preload. Selesaikan desa A–G di bawah. Target 06:30. |
| 5F.2 / P17–20 | forest-route.mjs, whispering-forest.js, blade-hunt.mjs, blade-wolf.js | Pertahanan dari pemanah, duel nonletal, pengenalan luka dan sulaman. Hapus perpindahan liontin. Buka Spectral Fang sekali setelah penjaga pergi. E dapat dipakai lagi sesuai cooldown. Target 05:00. |
| 5F.3 / P21–24 | ruin-route.mjs, ruin-precinct.js, forbidden-ruins.js | Ikuti milestone aktif di atas. Dua rute, satu pertolongan setelah mendarat, mural dan perintah penjaga. |
| 5F.4 / P25–29 | prison-route.mjs, the-prisoner.js, prison-rescue.js, sister.js | Dua rute, bantuan Lyra, satu F dan CS02 45 detik. Lihat milestone aktif. |
| 5F.5 / P30–33 | mirror-route.mjs, mirror-hall.js, mirror-memory.js, mirror-cast.js | CS03 45 s. Topeng, bros, ingatan masa kecil dan pembagian segel oleh ayah, dua rahasia, duel. Ganti arti flag destroyed/transferred dengan fakta baru. Uji kontak dan kemenangan tanpa Q. Target 04:00. |
| 5F.6 / P34–37 | sanctuary-route.mjs, sanctuary-ritual.js, hollow-guardian.js | CS04 20 s. Penjaga menahan bayangan sekali pada krisis awal. Ubah event pada fase listen menjadi dua denyut cincin yang terlihat plus hitungan. Lepas attack, tetap bisa bergerak. Miss mengulang jendela saja. Coba mute, body-only dan masing-masing wrist. Target 04:00. |
| 5F.7 / P38–41 | escape-route.mjs, escape-ending.js, escape-span.js, the-escape.js | Tanpa pengikut. Pertahankan kejaran, tiga jurang, dua jalur patah, tujuh titik mulai, F dan Together. CS05 40 s menutup kisah pai dan kain. Save tamat sekali sebelum film. Target 03:00. |
| 5F.8 | people.js, film-cues.js, film-lines.json, film-sounds.js, build-film-voices.cjs, build-film-art.cjs | Sinkronkan gerak, dialog, teks dan audio. Hapus ketergantungan pada cue lama secara menyeluruh. Uji semua film dan kedua rute sampai kredit. |

### Referensi integrasi G01 · G01 sampai masuk G02

- A mulai dari gerobak di tebing. Jika skip, beri ringkasan penculikan, petunjuk peta dan kain. Ikuti jejak sepatu, jangan arahkan pemain mengejar roda gerobak yang sudah patah.
- B penebang mengenali tangan. C warga terkutuk. Pertahankan jalur kabur dan akibat nonletal. D pasar mengizinkan jalur sumur atau halaman roti. Hanya satu penyergapan aktif. Jangan menaruh semua musuh sejak spawn.
- E kedua rute bertemu sebelum saksi. Untuk sprint prioritaskan V09-P15-2, lalu P15-3 hingga P15-5 selama bergerak. Jangan memutar V09-P14-1 pada jalur halaman roti. Tunda teriakan berikutnya jika dialog penting belum selesai.
- F gerbang bisa dilewati dengan bertarung atau memancing lawan. G dua belokan batu harus menghilangkan desa dari pandangan sebelum forest terlihat. Hapus trigger lama yang menandai exit segera setelah pasar. Revisi lintasan bot dan semua pemeriksaan yang menganggap Bell Gate dan Bakery Yard sebagai dua exit terakhir.
- Usulan save A/C/D/F lalu pindah G. Cabang pasar tidak menentukan cerita sesudah E. Uji buka penuh dan skip masing-masing di dua jalur, sprint, 360°, mati dan retry, reload, mute serta kehilangan fokus. Serahkan build, capture, FPS/p95 dan isu untuk direview di ambang G02.

## Migrasi data dan tes

`campaign-save.mjs` saat ini memakai `zafu.campaign.v5.1` dan memvalidasi field version, chapter, checkpoint, completed. Usulan baru `zafu.campaign.v6.1` dengan versi schema tersendiri. Jangan membaca flag lama sebagai cerita baru. Pertahankan settings dan slot lama. Turunkan fakta dari checkpoint bila deterministik. Jika HP persisten perlu field baru, ubah parser, penulis dan fixture bersama. Tes storage rusak, ditolak atau session-only, restart batal, skip dan pemuatan ulang. Periksa key yang ditulis langsung di check-campaign.cjs dan play-campaign.cjs.

CSV V09 menggantikan V08. Nomor chapter dan P tetap. F01–16 adalah panel lokal G02. R01–16 adalah panel lokal G03. L01–16 adalah panel lokal G04. Baca kolom direction untuk pemicu, jangan gunakan waktu global untuk memainkan dialog. CSV baru berisi 63 **draf**, belum rekaman. Waktunya adalah awal panel. Petakan ulang peristiwa permainan dan detik lokal film. Sesuaikan durasi caption dan klip setelah timing review. Pastikan daftar suara tiap chapter, file suara yang benar-benar tersedia serta bundler sesuai. Jangan membuat build bergantung pada file yang belum ada. Teks tetap berjalan ketika audio tidak tersedia. Verifikasi hak sebelum distribusi, khususnya AMVs.

Perbarui test-hunt.mjs, test-forest-route.mjs, test-ruin-route.mjs, test-prison-route.mjs, test-mirror-route.mjs, test-sanctuary.mjs, test-escape-route.mjs, check-films.cjs dan skrip play terkait. Contoh jebakan saat ini adalah assertion dua event lama di ending, perubahan pemilik liontin pada detik 12,6, hitungan waktu CS01 dan dua flag lama di Mirror Hall. Ganti dengan pemeriksaan perilaku baru, jangan sekadar menghapus assertion.

## Perintah kerja dari root

Node dan dependensi di prototype/node_modules, Chrome, Python untuk alat pendukung. Cek input builder termasuk aset yang diabaikan Git. Jangan membersihkan tmp. Perintah di bawah adalah panduan untuk sesi implementasi, belum dijalankan untuk desain baru.

```powershell
git status --short
git diff --cached --stat
$inputs = @('prototype/player.glb','prototype/node_modules/esbuild','prototype/node_modules/playwright-core','tmp/5b1/poses.bin','tmp/5d/village-beds.json','tmp/5d/village-voices.json','tmp/5d/memory-wolf-v05.glb','output/packages/amvs-sfx-v01.zip')
$inputs | Where-Object { -not (Test-Path -LiteralPath $_) }
rg -ni 'whist|two short|two calls|signal\(|pendant|crescentSocket|V05-|transferred|destroyed' story -g '*.js' -g '*.html' -g '*.mjs' -g '*.cjs' -g '*.json' -g '!release/**' -g '!**/node_modules/**' -M 150
node story/test-hunt.mjs
node story/test-forest-route.mjs
node story/test-ruin-route.mjs
node story/test-campaign-save.mjs
node story/check-campaign.cjs
node story/check-films.cjs
node story/play-campaign.cjs dusk-main
node story/play-campaign.cjs dusk-yard yard
node story/bench-campaign.cjs
node story/bench-films.cjs
```

Jalankan serial karena ada file tes bersama. Tinjau setiap hasil pencarian berdasarkan impor aktif. Jangan mengubah arsip v0.4 untuk membuat grep kosong. Jalankan `node story/build-campaign.cjs` hanya setelah memastikan nama output baru. Jangan menimpa V09. Buat laporan di docs/environment/ dan tautkan hasil baru di indeks.

Target laptop Intel UHD 720p ≥30 FPS, p95 ≤42 ms dan RTX 3050 Laptop 1080p ≥60 FPS, p95 ≤23 ms. Uji pemain baru, durasi median 20–30 menit, empat dari lima tamat mandiri. ZIP dan hasil ekstraksi masing-masing ≤60 MB, muatan awal ≤15 MB dan skip awal sampai kontrol ≤10 detik pada 20 Mbps. Batas rilis lengkap ada di PRD.

## Prompt untuk Claude

> Baca handover.md V5, aturan repo, PRD v0.9, tahap 5F.4 dan storyboard The Prisoner. Implementasikan G04 dari Temple Stairway sampai masuk Mirror Hall pada integrasi terbaru. Pertahankan pekerjaan paralel, maksimum 250 HP dan anggaran 60 MB. Uji dua rute, bantuan Lyra, pertarungan, pelepasan rantai, CS02 45 detik, skip dan reload. Sertakan build review baru, ukuran, bukti visual, performa laptop dan batasan. Jangan commit.
