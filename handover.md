# ZAFU · Wild Odyssey — Handover untuk Claude

**Mulai di sini.** Buka workspace Windows yang sama di `C:\repository\redproject\zafu`. Branch saat serah terima `main`, HEAD `7118a98` (combat and maps). Banyak perubahan lokal dan file untracked merupakan bagian dari game aktif. HEAD saja tidak mencerminkan kondisi terakhir. Jangan commit, stage, reset, clean, stash atau menimpa pekerjaan sesi lain. Cek ulang kondisi sebelum mengedit.

**Status** — Tujuh chapter Spirit Blade v0.5 sudah dapat dimainkan terpisah. Terakhir dikerjakan G07 The Final Escape V01. Belum ada bukti satu campaign v0.5 dapat dimainkan dari awal sampai tamat. [Paket lama v0.4](story/release/index.html) tetap acuan pembanding. Pertahankan paket ini selama integrasi.

**Langkah berikut yang disarankan** — Integrasi campaign, mulai dari G01 → G02. Sebutan “5D.8” berasal dari usulan percakapan. Roadmap resmi menyebut 5D lalu 5E. Pemilik baru meminta handover. Tunggu arahan tugas berikutnya sebelum mengubah game.

## 1. Panduan kerja

1. Baca [AGENTS.md](AGENTS.md), [aturan agen](agent/rules.md) dan [struktur repo](rules.md). Jalankan `git status --short` dan `git diff --cached --stat`. Jangan bersihkan folder kerja.
2. Baca [PRD v0.5](docs/PRD.md), [roadmap](docs/TAHAPAN.md), [status](docs/STATUS.md), [panduan build](story/README.md), [alur cerita](docs/storyboard/gerhana/alur.md) dan [storyboard](docs/storyboard/gerhana/index.html). Pisahkan bukti historis 4A–4G dari hasil 5D.
3. Komunikasi dengan pemilik dalam bahasa Indonesia santai. Teks game, UI, subtitle, dan suara berbahasa Inggris. Pemilik suka melihat build langsung, screenshot kamera pemain, hasil FPS dan kekurangan yang masih ada.
4. Untuk visual gunakan Redscale Graphic V2.2. Sumber lokal di `$HOME\.codex\skills\redscale-graphic\SKILL.md`. Baca beserta referensi yang diperlukan. Jangan ubah skill untuk pekerjaan game. Vespers adalah referensi mutu pencahayaan, material dan detail. Pertahankan identitas Zafu.
5. Edit sumber di `story/`, aset di `assets/`, bukti di `docs/environment/`, build review di `output/builds/`, galeri di `output/previews/`, hasil sementara di `tmp/`. Hindari edit HTML hasil bundling. Beberapa builder menimpa versi review saat dijalankan.

## 2. Versi acuan yang benar-benar ada

Tabel mengikuti target output dari tujuh builder saat serah terima. Beberapa indeks dokumen masih menunjuk versi lama. Nama dasar pada kolom kedua juga menentukan file `story/<nama>.js`, `story/<nama>.html` dan `story/build-<nama>.cjs`.

| ID dan build yang bisa dibuka | Nama dasar | Logika di story/ | Perilaku yang harus dipertahankan |
|---|---|---|---|
| [G01 The Silent Village V11](output/builds/silent-village-v11.html) | silent-village | silent-village.js, journey-map.mjs | Dua jalan keluar, musuh muncul bertahap, kutukan keluar sebagai asap hitam dan warga pingsan. |
| [G02 Whispering Forest V01](output/builds/whispering-forest-v01.html) | whispering-forest | forest-route.mjs | Duel dan pengenalan serigala, lalu pergantian menjadi pendamping. |
| [G03 The Forbidden Ruins V01](output/builds/forbidden-ruins-v01.html) | forbidden-ruins | ruin-route.mjs | Serangan jarak jauh dan Wolf Dash, tanpa rangkaian puzzle lama. |
| [G04 The Prisoner V01](output/builds/the-prisoner-v01.html) | the-prisoner | prison-route.mjs | Bebaskan Lyra dengan satu aksi beranimasi. Jaga kontinuitas liontin. |
| [G05 Mirror Hall V07](output/builds/mirror-hall-v07.html) | mirror-hall | mirror-route.mjs | Pengungkapan, Captain dan serigala terkurung. Periksa gerakan Lyra, kandang dan kontak tangan dengan topeng. |
| [G06 The Hollow Guardian V01](output/builds/hollow-guardian-v01.html) | hollow-guardian | sanctuary-route.mjs | Guardian V2, tubuh dan kedua pergelangan bisa diserang, dua fase dan finisher yang bisa diulang jika gagal. |
| [G07 The Final Escape V01](output/builds/the-escape-v01.html) | the-escape | escape-route.mjs, escape-span.js, escape-ending.js | Kejaran, jurang, tarik Lyra sekali, simpan tamat sebelum CS05, kredit dan restart dengan konfirmasi. |

**Acuan sistem** — [Combat](story/blade-combat.mjs), [animasi pemain](story/blade-art.js), [prototipe perjalanan dan save 5C](story/journey-map.mjs), [audio](story/village-samples.js), [ambience](story/village-beds.js). 5C menyimulasikan hasil combat. Jangan mengganti pertarungan riil 5D dengan simulasi tersebut.

## 3. Preferensi yang sudah diputuskan

- Zafu punya **250 HP maksimum**. Verifikasi semua chapter lama saat disatukan. Pertahankan damage selama bermain. Kebijakan pemulihan antar-chapter perlu dicocokkan dengan PRD dan checkpoint.
- Spirit Blade agresif, seluruh tubuh bergerak, tangan mengikuti senjata. Pertahankan motion Quaternius/Mixamo dan wolf Quaternius/Soresa. Pemain bebas lari menjauh. Hindari auto-lock permanen, dodge terlalu cepat dan marka merah serigala.
- Gunakan model yang sudah disetujui untuk Zafu, Guardian, Lyra, musuh dan serigala. Bila karakter penting kurang, ajukan kandidat ke pemilik atau minta model Tripo dengan empat referensi terpisah. Hindari pengganti kasar.
- Satu tujuan utama per arena. Pertahankan kejutan musuh, transisi yang menyembunyikan arena berikutnya, dan aksi penting yang benar-benar beranimasi. Hindari tugas pengisi dan cutscene berlebihan.
- Pertahankan bunyi benturan pedang metalik yang dipilih pemilik. Langkah kaki dinonaktifkan. Audio AMVs hanya untuk review privat. Jangan publikasikan sebelum izin jelas atau diganti.
- Ukur laptop sebelum menambah detail. Bandingkan kamera yang sama, termasuk combat ramai. Jangan menaikkan beban bila sudah tersendat. Sasaran praktis 60 FPS, ambang internal G07 30 FPS dengan p95 maksimal 42 ms pada Intel UHD 720p.

## 4. Rencana integrasi yang disarankan

1. Petakan inisialisasi, render loop, input, pointer lock, audio, save dan kondisi keluar G01/G02. Catat baseline FPS, ukuran dan perilaku kedua jalur keluar desa sebelum refactor.
2. Buat build review baru terpisah. Bagikan renderer, aset, input dan audio seperlunya. Beri setiap chapter cara masuk dan keluar yang melepaskan listener, timer, objek serta resource GPU khusus chapter. Hindari memuat tujuh HTML beserta duplikasi model ke memori.
3. Definisikan save campaign berversi. Build review memakai kunci terpisah `zafu.chapter.v5.<id>.1` dengan id village, forest, ruins, prison, mirror, guardian, escape. Lindungi save lama. Simpan chapter, checkpoint, kondisi Zafu, kemampuan, status wolf/Lyra, liontin dan peristiwa sekali jalan.
4. Buktikan lebih dulu kedua exit G01 masuk G02 tanpa menu perantara. Cek kontrol, kamera, kematian, retry, reload, pause, mute dan tidak ada audio ganda. Ulangi transisi untuk mendeteksi kebocoran memori.
5. Sambungkan G03–G07 berurutan. Pastikan pelepasan Lyra, pengungkapan, finisher dan penyelamatan tidak terulang setelah reload. Uji satu run penuh dengan save bersih dan satu run dari checkpoint. Dokumentasikan bukti dan ukuran aktual.
6. Jangan nyatakan integrasi selesai hanya karena tes standalone lolos. Pertahankan build lama sampai pemilik mereview hasilnya.

## 5. Reproduksi dan verifikasi

Gunakan PowerShell dari root. Node.js, dependensi lokal di `prototype/node_modules` termasuk esbuild dan playwright-core, Chrome, serta Python + Pillow untuk galeri. Daftar berikut memeriksa sebagian input penting. Periksa juga semua pembacaan file pada builder yang dipakai.

```powershell
git status --short
git diff --cached --stat
$inputs = @(
  'prototype/player.glb','prototype/sounds.bank','prototype/node_modules/esbuild',
  'prototype/node_modules/playwright-core','tmp/5b1/poses.bin',
  'tmp/5d/village-beds.json','tmp/5d/village-voices.json',
  'tmp/5d/memory-wolf-v05.glb','output/packages/amvs-sfx-v01.zip'
)
$inputs | Where-Object { -not (Test-Path -LiteralPath $_) }
```

Fungsi pemeriksaan di atas hanya menampilkan jalur yang hilang. Sebagian input bersifat lokal atau diabaikan Git. Jika pindah mesin, amankan sumber dan input tersebut secara privat. Jangan hapus `tmp/` atau menganggap clone baru sudah cukup. Cek [aset karakter](assets/characters/README.md) dan [aset lingkungan](assets/environment/README.md).

Tes logika dari root, jalankan satu per satu dan hentikan bila ada kegagalan.

```powershell
node story/test-journey.mjs
node story/test-forest-route.mjs
node story/test-ruin-route.mjs
node story/test-prison-route.mjs
node story/test-mirror-route.mjs
node story/test-sanctuary.mjs
node story/test-escape-route.mjs
```

Contoh uji browser dan performa. Periksa argumen serta lokasi output sebelum menjalankan. Gunakan nomor baru agar bukti audit G07 di folder 0–4 tetap tersedia. Jangan jalankan tes browser bersamaan karena beberapa memakai HTML tes yang sama dan pengukuran GPU akan terganggu.

```powershell
node story/check-silent-village.cjs
node story/check-whispering-forest.cjs
node story/check-the-escape.cjs 10
node story/bench-the-escape.cjs 10
node story/play-the-escape.cjs 10
```

Untuk membangun ulang G07 gunakan `node story/build-the-escape.cjs` jika memang ingin mengganti hasil V01. [Catatan build dan audit](docs/environment/the-escape-v01.md) · [Galeri dengan spoiler](output/previews/the-escape-v01.html). Galeri lama membaca bukti pass 0 dan 4.

## 6. Bukti terakhir dan batasannya

- G07 standalone 9.984.302 byte. Tujuh titik mulai, tiga jurang, dua jalur terputus, 12 pemicu penyergapan, hingga dua pengejar aktif. Bisa lolos tanpa membunuh semua musuh. F menarik Lyra, Enter melewati ending.
- Dua pengukuran terakhir Chrome Intel UHD 720p sekitar 66 FPS combat dan 95–99 FPS penyelamatan. Satu pengukuran versi sebelumnya turun ke 11,8 FPS saat rescue. Penyebab belum pasti. Uji sesi panjang dan pergantian map. Guardian sebelumnya sekitar 79 FPS saat duel.
- Audit visual internal Redscale G07 92,5/100 dan Guardian 88,75/100. Skor editorial, belum validasi pemain. Run otomatis G07 sekitar 139 detik termasuk ending 40 detik, lebih singkat dari target 180 detik. Belum ada bukti median campaign 20–30 menit.
- CS05 sudah realtime dengan subtitle. Rekaman dialog baru belum final. Gunakan [daftar dialog](docs/storyboard/gerhana/voice-v05.csv) dan periksa hak semua suara, musik, model dan animasi sebelum rilis.

## 7. Sisa roadmap resmi

| Tahap | Kriteria yang masih perlu dipenuhi |
|---|---|
| 5D | Integrasi dan validasi tujuh chapter, transisi, save, pacing serta konsistensi combat dan HP. |
| 5E | Finalisasi 24 beat dan 23 usulan dialog Inggris. CS01 Opening 60 dtk, CS02 Reunion 25, CS03 Betrayal 45, CS04 Awakening 20, CS05 Ending 40. Total 190 detik. Cek skip, pause, kehilangan fokus, reload, subtitle, audio dan pengembalian kontrol. |
| 6 | Ulangi C01–C03, M01, I01 dan G01–G10 pada campaign. G11–G12 mengukur ZIP dan hasil ekstraksi masing-masing maksimal 60 MB, muatan awal maksimal 15 MB, cold start dengan skip maksimal 10 detik pada 20 Mbps, biaya transisi dan performa dua profil laptop. |
| 6 / G13 | Lima pemain baru tanpa panduan. Minimal empat tamat mandiri. Median durasi yang tamat 20–30 menit. Catat retry, skip, prompt membingungkan dan keseimbangan musuh. |
| 7 / G14 | Verifikasi ulang aturan hackathon, embed, fokus, audio, lisensi, kredit dan deklarasi AI. Uji paket final yang sama dengan yang akan dikirim. Perlu persetujuan pemilik sebelum publikasi. |

### Prompt siap pakai untuk sesi Claude berikutnya

> Baca handover.md, AGENTS.md, agent/rules.md dan rules.md. Cek kondisi workspace serta input lokal. Mulai integrasi 5D.8 dari Silent Village V11 ke Whispering Forest V01 di build review baru. Pertahankan visual dan combat, HP maksimum 250, save lama, dan performa laptop. Uji kedua jalur keluar, retry, reload serta FPS sebelum dan sesudah. Tunjukkan build dan bukti tes untuk saya review sebelum melanjutkan integrasi chapter berikutnya. Jangan commit.

