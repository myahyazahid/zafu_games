# ZAFU · Wild Odyssey

Petualangan fantasi 3D untuk browser desktop. Zafu mengikuti jejak serigala untuk mencari Lyra dan mengungkap kejadian malam sebelumnya.

**Mulai di [status proyek](docs/STATUS.md)** untuk melihat versi yang bisa dimainkan, fitur yang masih diuji, dan pekerjaan berikutnya.

| Mau melakukan apa? | Buka |
| --- | --- |
| Main di browser WebGL 2 | [Game lokal](story/release/index.html) setelah build atau ekstrak [ZIP game](output/Zafu-v04.zip) |
| Baca cerita dan spesifikasi | [Indeks dokumen](docs/README.md) · [Storyboard](docs/storyboard/gerhana/index.html) |
| Cari model dan hasil ekspor | [Karakter](assets/characters/README.md) · [Environment](assets/environment/README.md) · [Katalog output](output/README.md) |
| Menambah atau mengubah file | [Aturan struktur](rules.md) · [Panduan agen](agent/rules.md) |
| Menjalankan tes | [Build dan pengujian](story/README.md) |

## Menyiapkan game dari salinan baru

Jalankan dari root dengan Node.js, npm, Python 3, Pillow dan FFmpeg dengan dukungan WebP. Pastikan sumber di `cinematic-v2/`, [model Wildkeeper V4](assets/characters/wildkeeper/animations/wildkeeper-v4.glb) dan aset desa tersedia. Perintah build menulis ulang paket lokal. Koordinasikan dulu jika ada sesi lain yang sedang menguji build di folder yang sama.

```powershell
npm ci --prefix prototype
python prototype/prepare.py
node story/build.cjs
```

Langkah kedua membuat `prototype/player.glb` yang diabaikan Git. Pertahankan folder `chapters/` dan `shared/` di samping `story/release/index.html`. Jika hanya ingin bermain, gunakan paket yang sudah tersedia.
