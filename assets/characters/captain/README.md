# The Captain

**Mirror Hall V03** - [Play](../../../output/builds/mirror-hall-v03.html) / [Compare](../../../output/previews/mirror-hall-v03.html) / [Sources and build](../../../docs/environment/mirror-hall-v03.md). Armored King, Vermilune, animated memory wolf, cage, timber door, side mirrors and Lyra UAL motion. Private review.

[G05](../../../docs/environment/mirror-hall-v01.md) uses a temporary Eclipse soldier with retargeted attacks, shoulder crest and removable mask. See [cast](../../../story/mirror-cast.js). The separate Captain rig is still awaiting its master mesh.

[Indeks karakter](../README.md) · [Naskah pembuka](../../../docs/storyboard/gerhana/opening-film.md)

Referensi Captain tanpa topeng ritual dan pedang. Belum ada master GLB dalam folder ini.

Referensi Tripo V1 · [Depan](../tripo-v1/captain/captain-front.png) · [Menghadap kiri](../tripo-v1/captain/captain-left.png) · [Menghadap kanan](../tripo-v1/captain/captain-right.png) · [Belakang](../tripo-v1/captain/captain-back.png)

## Captain · 4E

[Desain dan pengujian](../../../docs/karakter/captain.md) · [Model prosedural](../../../story/mirror.js) · [Galeri](../../../output/previews/mirror-v04.html)

Versi ritual dibuat untuk game dari bentuk Three.js mengikuti referensi proyek dan panel 13–16. Pelat bahu, lambang matahari desa, topeng bertanduk, jubah dan pedang digabung per bagian yang bergerak. Animasi memakai pivot lengan, bilah dan badan. Bayangan memakai geometri yang sama. Tidak memerlukan master GLB, tekstur karakter tambahan atau klip eksternal. Model ini khusus Chapter 5.

## 5B.2 · Persiapan rig Captain

[Kerangka Blender](rig/captain-motion-v01.blend) memakai armature Quaternius UAL 2 dengan sembilan aksi UAL 1 dan 2. Ada 65 tulang, termasuk `hand_r` untuk pedang. Pilih aksi di Action Editor untuk memeriksa kombo, tangkisan, serbuan, reaksi dan jatuh. [Sumber CC0 dan penempatan UAL](../../../story/README.md#animation-sources). Untuk membuat ulang, jalankan `blender -b --factory-startup --python-exit-code 1 --python story/prepare-captain.py` dari root.

Gunakan empat gambar di atas sebagai satu multiview Tripo. Depan dan belakang tegak, kiri dan kanan mengikuti arah wajah pada gambar. Pertahankan pose lengan renggang, kedua tangan kosong, sepatu terlihat utuh dan mantel terpisah dari siku. Ekspor GLB bertekstur tanpa pedang atau topeng ke `assets/characters/captain/hasil/captain-v01.glb`.

Kerangka ini belum dipasangkan ke tubuh. Sesudah master diterima, sesuaikan posisi sendi, bobot kulit dan mantel, pasang pedang, periksa kontak serta ukuran ekspor sebelum mengganti versi ritual. Build V7 belum memuat Captain.
