# Zafu · Panduan struktur proyek

Gunakan panduan ini saat mencari file, menambah aset, atau mengubah lokasi file. Aturan penamaan berlaku untuk file baru. Pertahankan jalur lama yang masih dipakai kode, build, atau dokumentasi sampai semua rujukannya diperbarui.

## Cari berdasarkan pekerjaan

Sebelum membuat file, baca tabel ini dan cek [status proyek](docs/STATUS.md). Untuk mencari model atau hasil ekspor, gunakan [indeks karakter](assets/characters/README.md) dan [indeks output](output/README.md). Gunakan jalur relatif dari root di script yang dijalankan dari root, atau hitung jalur dari lokasi script.

| Kebutuhan | Mulai di sini | Tempat menyimpan perubahan |
| --- | --- | --- |
| Aturan agen dan sinkronisasi Redscale Graphic | [Panduan agen](agent/rules.md) | `agent/rules.md`, [repo Redscale Graphics](../redscale-graphics/README.md) |
| Cerita, dialog, dan urutan adegan | [Naskah](docs/storyboard/gerhana/alur.md) dan [storyboard](docs/storyboard/README.md) | `docs/storyboard/gerhana/` untuk naskah dan referensi adegan |
| Mekanik, target, dan progres | [PRD](docs/PRD.md) dan [tahapan produksi](docs/TAHAPAN.md) | `docs/karakter/`, `docs/environment/`, atau `docs/ui/` untuk keputusan per topik |
| Karakter, rig, dan animasi | [Contoh Guardian](assets/characters/guardian/README.md) | `assets/characters/<id>/` |
| Gambar empat sudut untuk Tripo | [Katalog](docs/tripo/index.html) | `assets/characters/tripo-v1/<id>/` untuk batch pertama |
| Bangunan, vegetasi, properti, dan tekstur bersama | [Daftar sumber dan lisensi](assets/environment/README.md) | `assets/environment/<lokasi-atau-kit>/` |
| Game utama | [Panduan build dan uji](story/README.md) | `story/` untuk kode, UI, dan audio dialog di `story/voice/` |
| Sinematik bukit | [Prototype pertama](story/ridge/film.js) dan [Cinematic V2](cinematic-v2/main.js) | Pertahankan masing-masing eksperimen di foldernya. Cek pemakaian oleh game sebelum mengubah V2. |
| Demo awal dan dependensi bersama | [Build game](story/build.cjs) | `prototype/` masih memasok model pemain, suara, dan dependensi build |
| Alat produksi yang bisa dipakai ulang | [Contoh rigging](scripts/wk-rig/build.py) | `scripts/<fungsi-atau-aset>/`. Script build dan tes khusus modul tetap di samping modulnya. |
| File untuk dimainkan atau direviu | [Indeks output](output/README.md) | `story/release/` untuk paket game. Pilih kategori ekspor di bawah. |
| Cache, eksperimen sekali pakai, dan rekaman tes | `tmp/<pekerjaan>/` | Lokal saja. Pastikan file yang dibutuhkan tim tersedia di luar `tmp/`. |

Di root, simpan panduan lintas proyek dan konfigurasi repo. Sebelum membuat folder tingkat atas, cek apakah salah satu lokasi di atas sudah sesuai. Jika modul baru memang perlu berdiri sendiri, tambahkan lokasinya ke tabel ini.

## Satu ID untuk satu karakter

Pakai ID huruf kecil yang stabil di folder, nama file, dan tautan. Contoh ID yang sudah dipakai adalah `wildkeeper` untuk Zafu, `wolf` untuk serigala, dan `guardian` untuk The Hollow Guardian. Gunakan `lyra`, `captain`, dan `horse` untuk karakter pembuka. Nama tampilan boleh berubah tanpa mengganti ID.

Contoh penempatan Lyra saat menerima model. Buat folder hanya ketika isinya tersedia.

```text
assets/characters/
  tripo-v1/lyra/
    lyra-front.png
    lyra-left.png
    lyra-right.png
    lyra-back.png
  lyra/
    README.md
    hasil/
      lyra-v01.glb
      lyra-v01-front.png
    rig/
      lyra-rig-v01.blend
    animations/
      lyra-idle-v01.glb
    runtime/
      lyra-v01.glb
docs/karakter/lyra.md
```

- **Referensi** — satu sudut per PNG. `left` berarti wajah menghadap kiri gambar, `right` menghadap kanan. Simpan alternatif desain di `<id>/concepts-v1/`. Salin ke batch Tripo hanya sudut desain terpilih.
- **Master** — salin ekspor asli ke `hasil/` tanpa mengubah isinya. Catat nama file asal di README karakter. Simpan render yang dipakai untuk menilai versi itu di samping master.
- **Rig dan animasi** — simpan sumber yang bisa diedit di `rig/` dan klip atau proyek animasi di `animations/`. Catat versi master dan rig yang digunakan.
- **Runtime** — simpan turunan yang sudah dioptimalkan untuk game di `runtime/`. Catat file yang benar-benar dimuat oleh build. Aset lama seperti `prototype/player.glb` tetap di jalur aktifnya. Perhatikan bahwa [aturan lokal prototype](prototype/.gitignore) mencantumkan `player.glb` dan `sounds.bank`. Cek ketersediaannya saat menyiapkan build dari clone baru.

## Nama dan versi

1. Gunakan huruf kecil dan tanda hubung untuk nama baru, misalnya `bell-tower` dan `guardian-v01-front.png`. Pertahankan kapitalisasi khusus seperti `README.md`, nama asli paket vendor, ID adegan `CS01`, nama tulang, dan klip animasi yang dirujuk kode.
2. Untuk aset berversi, gunakan `<id>-<varian>-vNN-<sudut>.<ext>`. Hilangkan bagian yang tidak relevan. Revisi master naik dari `v01` ke `v02`. Versi batch referensi, versi model, dan versi rilis game berjalan sendiri.
3. Jika file baru identik dengan master yang ada, rujuk master tersebut. Jika berbeda, simpan revisi baru dan perbarui penunjuk versi aktif di README. Hindari nama seperti `final-fix-baru.glb`.
4. Untuk ekspor baru, gunakan `output/<kategori>/<nama-pekerjaan>-vNN/` atau satu file berversi di bawah kategori. Pilih `builds` untuk distribusi game, `cinematics` untuk film, `characters` untuk demo karakter, `previews` untuk galeri, `packages` untuk paket aset dan `archive` untuk materi historis. Catat jalur di [indeks output](output/README.md).
5. Pertahankan jalur yang masih dipakai build, script, atau dokumen. Tautkan keluaran aktif dari indeks tanpa membuat salinan kedua yang bisa tertinggal. Salinan lokal lama yang telah digantikan tidak dijadikan sumber versi berikutnya.

## Dokumentasi dan integrasi

| File | Informasi yang dipelihara |
| --- | --- |
| `assets/characters/<id>/README.md` | Sumber, kreator atau alat, lisensi bila relevan, versi aktif, tautan master dan render, ukuran, status rig, animasi, dan lokasi pemakaian di game |
| `docs/karakter/<id>.md` | Peran cerita, desain yang disetujui, mekanik, usulan yang belum diuji, dan kriteria uji |
| `assets/environment/README.md` | Asal kit atau model, lisensi, atribusi, modifikasi, dan lokasi penggunaan |
| [Indeks dokumen](docs/README.md) | Tautan ke panduan utama dan dokumen baru yang perlu ditemukan lintas modul |

Gunakan tautan relatif dari file Markdown. Jangan simpan jalur pribadi seperti folder Downloads di kode atau panduan bersama. Tautkan dokumen desain ke README aset dan sebaliknya. Tandai jelas apakah suatu fitur masih dirancang, sudah punya aset, atau sudah bisa dimainkan.

Untuk mengubah Chapter 6, misalnya, mulai dari [desain Guardian](docs/karakter/guardian.md). Periksa [urutan aksi](story/chapters.js), [teks game](story/en.json), [daftar adegan](story/scenes.json), dan [pemutar sinematik](story/cinema.js) sesuai perubahan. Jika naskah dan build berbeda, catat selisihnya di dokumen desain.

## Sebelum commit atau memindahkan file

- [ ] Cari semua pemakai nama dan jalur lama, termasuk import, script, HTML, JSON, dan Markdown. Contoh dari root repo dengan ripgrep `rg -n -F "player.glb" story prototype scripts docs cinematic-v2`.
- [ ] Perbarui referensi dan uji modul yang terdampak. Ikuti [panduan build](story/README.md) jika ada perubahan pada game. Ubah sumbernya lalu hasilkan ulang `story/release/`.
- [ ] Periksa `git status --short` dan `git diff --cached --stat`. Stage hanya file terkait. Tinjau khusus GLB, ZIP, video, dan hasil ekspor besar. Beberapa file `output/` memang sudah dilacak Git.
- [ ] Jangan sertakan `tmp/`, log, cache Python, atau dependensi lokal `node_modules/`. Periksa [aturan Git yang aktif](.gitignore) dengan `git check-ignore -v <jalur>`. File yang sudah dilacak tetap perlu diperiksa di indeks.
- [ ] Pastikan rekan lain bisa menemukan versi aktif dan mereproduksi hasil dari sumber yang tersedia. Jika perlu input lokal atau alat tambahan, dokumentasikan cara menyiapkannya.
