# Aset lingkungan Zafu · Tahap 3.5

17 GLB pilihan dari Kenney. Lisensi CC0 disertakan di setiap folder. Arsip sumber di tmp/cc0 hanya untuk pemeriksaan ulang. Build membaca langsung berkas pilihan di sini. Tiga model pohon Nature Kit tersimpan sebagai alternatif. Pohon utama sekarang dibuat di [landscape.js](../../story/landscape.js).

| Paket dan lisensi | GLB | Pemakaian |
| --- | ---: | --- |
| [Nature Kit](https://kenney.nl/assets/nature-kit) · [Lisensi](nature-kit/License.txt) | 13 | Ek, pohon musim gugur, pinus, empat batu, rumput, dua bunga, jamur, semak, kolom patah |
| [Graveyard Kit](https://kenney.nl/assets/graveyard-kit) · [Lisensi](graveyard-kit/License.txt) | 3 | Dua pinus musim gugur di antara pohon mati lokal dan tembok rusak |
| [Castle Kit](https://kenney.nl/assets/castle-kit) · [Lisensi](castle-kit/License.txt) | 1 | Pilar tembok |

[Build](../../story/build.cjs) menyertakan GLB beserta palet PNG dalam HTML. Jangan mengubah jalur Textures/colormap.png pada paket Castle dan Graveyard. [Penempatan](../../story/scenery.js) mengatur tinggi, warna dan pengulangan model. Bunga ungu diubah menjadi putih untuk jalur pemain. Tajuk tambahan dan bayangan kontak dibuat saat permainan dimuat. Tabrakan utama tetap memakai batas rute lama.

Gerbang, relief, prasasti, World Tree, pulau, altar dan kedua tepi jembatan dibuat secara prosedural di folder story. Kedua serigala memakai [model Tripo](../../story/README.md#serigala). Model Quaternius tidak digunakan.

## SHA-256 arsip unduhan

- nature-kit.zip — FA7974A0D342BFE63C38664BA9F8EC1A4AAB8EA25F099BDC56870E33588C4D9D
- graveyard-kit.zip — 1A93613F2E5675F3310ACF49EC9EF13AE7ADEB756AC3B205BFB6CC9311A81062
- castle-kit.zip — 921F3F73927BB23106CAE34BC21D5AB4B033A9FC120475E96F714A406E3169DF
