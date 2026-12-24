# Lyra

**Mirror Hall V03** - [Play](../../../output/builds/mirror-hall-v03.html) / [Compare](../../../output/previews/mirror-hall-v03.html) / [Sources and build](../../../docs/environment/mirror-hall-v03.md). Armored King, Vermilune, animated memory wolf, cage, timber door, side mirrors and Lyra UAL motion. Private review.

[G04](../../../docs/environment/the-prisoner-v01.md) reuses the 11-bone runtime Lyra for the rescue, wrist mark and corridor walk. See [rescue](../../../story/prison-rescue.js).

[Indeks karakter](../README.md) · [Naskah pembuka](../../../docs/storyboard/gerhana/opening-film.md)

Adik Zafu. Kalung bulan sabit dirancang sebagai properti terpisah.

Referensi Tripo V1 · [Depan](../tripo-v1/lyra/lyra-front.png) · [Menghadap kiri](../tripo-v1/lyra/lyra-left.png) · [Menghadap kanan](../tripo-v1/lyra/lyra-right.png) · [Belakang](../tripo-v1/lyra/lyra-back.png)

**[Master Lyra V1](hasil/lyra-v01.glb)** · Ekspor Tripo yang diberikan pemilik proyek, nama asli `BiBOKXenxXSTR7VfNRO5.glb`. Ukuran 11.703.296 byte, satu mesh, tanpa skin dan klip animasi. Master tetap utuh. Game memuat turunannya.

SHA-256 · `31abe07f5922a8a741efd0881245e9c6257d2cf026d924a4fa8d80b1f973f9ea`

## Runtime 5E

[Lyra V2 untuk game](runtime/lyra-v02.glb) · 1.121.824 byte, 57 sendi termasuk jari, kepang dan rok. Bentuk dan warna sama dengan V1. Dipakai semua bab sejak [Campaign V09](../../../docs/environment/campaign-v09.md). SHA-256 9B92CA72FBA3D517B750303DEF5D5DFD40C0A1038640C535124CD615F493F23D.

Rangka dibuat ulang di Blender. Gerakan ada di [assets/films](../../films/README.md).

## Runtime 4D

[Lyra V1 untuk game](runtime/lyra-v01.glb) · 1.105.936 byte, 19.466 segitiga, 11 tulang. SHA-256 05F954EFA5E24CAB01761CF69CFED2B0152AAD4DCFAA95E31C6C0AC79BCACA71.

Jalankan `python scripts/lyra-rig/build.py` dari root dengan Python, Pillow dan NumPy. [Generator](../../../scripts/lyra-rig/build.py) mengubah arah depan menjadi +Z, memperkecil albedo ke maksimum 1536 piksel, melepas peta normal dan metalik, lalu membuat bobot tulang dari koordinat mesh. [Penjara](../../../story/prison.js) menjalankan gerak prosedural dan memasang liontin serta tanda secara terpisah. Belum ada rig ekspresi wajah. [Catatan desain](../../../docs/karakter/lyra.md).
