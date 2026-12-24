# The Hollow Guardian · Master V1

[Desain dan combat Chapter 6](../../../docs/karakter/guardian.md) · [GLB asli Tripo](hasil/guardian-v01.glb)

**Status 4F** — [Model game](runtime/guardian-v01.glb) berukuran 1.594.344 byte. [Skrip persiapan](../../../story/prepare-guardian.py) mempertahankan geometri dan mengecilkan peta warna, ORM, dan normal menjadi JPEG 2048, 512, dan 1024 piksel. Jalankan dengan Python dan Pillow. Master tetap statis dan utuh.

[Modul duel](../../../story/guardian.js) menggerakkan lengan dengan bobot posisi vertex dan menekuk jari secara berkelompok. File master tidak dimuat saat bermain. Geometri cincin, sasaran, bayangan benturan dan akar memakai objek terpisah. Rig jari individual masih menjadi opsi pengembangan.

| Sudut | Referensi Tripo | Render dari GLB |
| --- | --- | --- |
| Depan | [PNG](../tripo-v1/guardian/guardian-front.png) | [PNG](hasil/guardian-v01-front.png) |
| Menghadap kiri | [PNG](../tripo-v1/guardian/guardian-left.png) | [PNG](hasil/guardian-v01-left.png) |
| Menghadap kanan | [PNG](../tripo-v1/guardian/guardian-right.png) | [PNG](hasil/guardian-v01-right.png) |
| Belakang | [PNG](../tripo-v1/guardian/guardian-back.png) | [PNG](hasil/guardian-v01-back.png) |

Konsep yang dipilih adalah [A · Ancient God](concepts-v1/guardian-A-front.png). Alternatif [B](concepts-v1/guardian-B-front.png), [C](concepts-v1/guardian-C-front.png) dan [D](concepts-v1/guardian-D-front.png) disimpan untuk arsip.

## Pemeriksaan master

| Atribut | Nilai |
| --- | --- |
| Nama ekspor | `7uTRoi1tVcSZEXNaY3P5.glb` |
| Format | glTF 2.0 biner, KHR_mesh_quantization |
| Ukuran | 15.149.468 byte |
| Geometri | 12.685 vertex, 19.262 segitiga |
| Struktur | 1 node, 1 mesh, 1 material, tanpa skin atau klip animasi |
| Tekstur tertanam | Base color JPEG, metallic-roughness JPEG, normal PNG, masing-masing 4096 × 4096 |
| Orientasi | Atas +Y, wajah ke +X. Render depan memakai rotasi Y −90° agar menghadap +Z. |
| SHA-256 | `aabd54cf437a12980da4921506f4d37b9c5b917e5f383da0d1fdff14951d78f4` |

Setelah posisi vertex yang berimpit disatukan dengan pembulatan enam desimal, seluruh segitiga membentuk satu komponen terhubung. Memisahkan berdasarkan material atau bagian lepas saja tidak cukup untuk menggerakkan kedua lengan.

## Opsi penyempurnaan rig

1. Buat turunan dari master. Tetapkan pusat rotasi torso, bahu, siku, pergelangan dan jari. Cek pose mengepal, menghantam dan tertahan akar dari kamera pemain.
2. Pisahkan atau bangun ulang dua kristal, Hollow Core dan Eclipse Ring agar status serta efeknya dapat diatur sendiri. Cek siluet lingkaran dari samping dan pertemuannya dengan rambut.
3. Uji kompresi tekstur terlebih dahulu. Normal map sendiri memakai 9.967.468 byte. Bandingkan detail wajah, tepi emas dan kristal terhadap render master pada jarak kamera duel.
4. Ukur ukuran ekspor dan waktu muat. Sasaran 2–4 MB untuk GLB runtime masih berupa estimasi. Jangan sertakan master atau gambar referensi dalam paket game.

## Guardian v02 · Referensi Tripo

Konsep tubuh penuh dibuat dengan OpenAI ImageGen dari referensi depan v01. Nama sisi mengikuti arah wajah di gambar. Gunakan [depan](concepts-v2/guardian-v02-front.png), [kanan](concepts-v2/guardian-v02-right.png), [belakang](concepts-v2/guardian-v02-back.png) dan [kiri](concepts-v2/guardian-v02-left.png) untuk satu model tanpa senjata. GLB v01 tetap aktif. Rig v02 tersedia untuk arena 5A.

**5D / G06 · The Hollow Guardian V01** — [Play](../../../output/builds/hollow-guardian-v01.html) / [Frames](../../../output/previews/hollow-guardian-v01.html) / [Tests and build](../../../docs/environment/hollow-guardian-v01.md). Guardian V2, optional wrist stagger, two calls and the ring finisher. Zafu has 250 HP. Private standalone review. First-run pacing remains open. The older waist-only model and mandatory wrist sequence below describe 4F. [Active rig](runtime/guardian-rig-v02.glb) / [Motion](animations/guardian-combat-v04.bin).

### Master v02

[GLB asli pengguna](hasil/guardian-v02.glb) dari Tripo, ekspor Wpwy3KloNXIuZSJGNu2a.glb. Ukuran 20.547.920 byte. glTF 2.0, KHR_mesh_quantization, 13.307 vertex, 19.846 segitiga, satu material dan tiga gambar tertanam. Belum ada skin atau animasi. Master sudah diterima. Build 4G tetap memakai V1. [Rig V2](runtime/guardian-rig-v02.glb) dipakai di arena 5A v02. [Script rig](../../../story/rig-guardian.py) memasang 20 tulang dan bobot kulit serta mengecilkan tekstur. [Gerakan](../../../story/blade-fighter.js) dihasilkan saat bermain. GLB tidak menyertakan klip animasi. [Pilihan senjata](../../../docs/karakter/guardian.md#senjata-guardian-v2).

[Spirit Blade V4 poses](animations/guardian-combat-v04.bin) · [Sources and rebuild](../../../story/README.md#animation-sources). Used only in the standalone trial.
