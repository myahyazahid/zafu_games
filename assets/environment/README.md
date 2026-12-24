# Zafu environment assets

**Mirror Hall V03** - [Play](../../output/builds/mirror-hall-v03.html) / [Compare](../../output/previews/mirror-hall-v03.html) / [Sources and build](../../docs/environment/mirror-hall-v03.md). Armored King, Vermilune, animated memory wolf, cage, timber door, side mirrors and Lyra UAL motion. Private review.

[G04](../../docs/environment/the-prisoner-v01.md) reuses G03 wall and tile textures. [Prison](../../story/prison-block.js) adds cells, banners, light shafts and one planar mirror.

[The Forbidden Ruins G03](../../docs/environment/forbidden-ruins-v01.md) uses existing village block diffuse and grassy cobblestone diffuse and normal textures on procedural arches, columns and paving. Cage, seals, fire, foliage and stairs are generated in [ruin-precinct.js](../../story/ruin-precinct.js).

[Whispering Forest · G02](../../docs/environment/whispering-forest-v01.md) reuses the village grassy cobblestone diffuse and normal maps and medieval wood diffuse on procedural terrain, rock and tree meshes. Water, mist and shafts are generated in the chapter.

[Spirit Blade · weapon credits and GLBs](spirit-blade/README.md)

## The Silent Village · Stage 4A

The village uses eight models and five texture sets under [Poly Haven's CC0 asset license](https://polyhaven.com/license). The local files are optimized derivatives of the 1K downloads. Each source file was checked against its published checksum. The models retain their geometry, UVs and materials in self-contained GLBs with JPEG maps at 512 or 256 pixels. The surfaces use 768 px WebP color and 512 px OpenGL normal maps. The game embeds them for offline use.

| Source | Artist | Use |
| --- | --- | --- |
| [Large Castle Door](https://polyhaven.com/a/large_castle_door) | Tina | Gate frame and swinging doors |
| [Wine Barrel](https://polyhaven.com/a/wine_barrel_01), [Wooden Crate](https://polyhaven.com/a/wooden_crate_01) | James Ray Cock | Cart cargo and street props |
| [Wooden Lantern](https://polyhaven.com/a/wooden_lantern_01), [Wooden Bucket](https://polyhaven.com/a/wooden_bucket_01) | James Ray Cock | Threshold, gate and kitchen |
| [Wooden Table](https://polyhaven.com/a/WoodenTable_01) | Ethan Place | Key table |
| [Ceramic Pot](https://polyhaven.com/a/ceramic_pot) | Aron Łyczek | Shelf and fallen pot |
| [Ceramic Vase](https://polyhaven.com/a/ceramic_vase_04) | James Ray Cock | Kitchen shelves |
| [Medieval Wood](https://polyhaven.com/a/medieval_wood), [Medieval Blocks](https://polyhaven.com/a/medieval_blocks_05) | Rob Tuytel | Timber, shutters, stonework and rubble |
| [Plaster Stone Wall](https://polyhaven.com/a/plaster_stone_wall_02) | Charlotte Baglioni | Cottage walls |
| [Grassy Cobblestone](https://polyhaven.com/a/grassy_cobblestone) | Charlotte Baglioni and Dario Barresi | Village road |
| [Roof Tiles](https://polyhaven.com/a/roof_tiles) | Stephan Seeliger | Roofs and awnings |

## Kenney · Stage 3.5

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
