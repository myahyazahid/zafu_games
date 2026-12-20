# Aetheria · Acuan terrain v1

**Arsip dunia lengkap.** Untuk SHAPE UP gunakan [peta 200 × 150 m dan jalur jembatan](jam-v02.md). Garis emas pada SVG lama menunjukkan versi v0.1.

[Master map](aetheria-master-map-v1.png) · [Ilustrasi top-down](aetheria-terrain-v1.png) · [Denah SVG berskala](aetheria-plan-v1.svg) · [Prototipe UI](../ui/index.html)

![Denah Aetheria dengan jalur dan titik acuan](aetheria-plan-v1.svg)

## Cara membaca

Gunakan PNG sebagai referensi bentuk wilayah dan vegetasi. Denah SVG menggambarkan tapak dari tepat atas. Kontur ilustrasi dan cincin puncak bersifat indikatif. Untuk membuat heightmap, bentuk permukaan dan uji kemiringan jalur secara terpisah. Hindari memakai kecerahan PNG sebagai tinggi karena tulisan, pohon, dan reruntuhan ikut terbaca.

Bidang kiri denah mewakili **600 × 400 m** dengan kotak 25 m. Panel koordinat di kanan berada di luar bidang. Skala dan elevasi adalah usulan untuk menguji waktu tempuh. Dunia penuh memakai skala ini. 

## Titik acuan Three.js

Gunakan satu unit per meter. Titik nol horizontal ada di simpang Emerald Plains. Utara ke −Z, timur ke +X, tinggi ke +Y. Dari gambar 1536 × 1024, ukur piksel (u, v) dari kiri atas. Gunakan `x = (u - 736) / 2.56` dan `z = (v - 600) / 2.56`. Y di bawah adalah usulan tinggi permukaan pijak pada tiap titik. Angka desimal X dan Z memudahkan penempatan ulang penanda.

| ID | Tempat | u | v | X (m) | Y (m) | Z (m) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 01 | Spawn Cliff | 738 | 916 | 0.8 | 6 | 123.4 |
| 02 | Emerald Plains | 736 | 600 | 0 | 12 | 0 |
| 03 | Ancient Gate | 734 | 388 | -0.8 | 22 | -82.8 |
| 04 | Whispering Forest | 395 | 511 | -133.2 | 14 | -34.8 |
| 05 | Arena Guardian | 734 | 288 | -0.8 | 25 | -121.9 |
| 06 | World Tree | 733 | 120 | -1.2 | 38 | -187.5 |
| 07 | Azure Lake | 1072 | 650 | 131.3 | 5 | 19.5 |
| 08 | Skyfall Peaks | 1425 | 262 | 269.1 | 58 | -132 |
| 09 | Reruntuhan barat | 100 | 318 | -248.4 | 18 | -110.2 |

## Uji jalur

- **Game Jam v0.1 · Arsip** · Dari 01, arahkan kamera ke 02 dan 03. Di 03 pemain membaca relief lalu kembali ke simpang menuju 04. Jalur utara dari hutan harus berakhir di depan gerbang. Tutup akses samping arena agar pemain perlu memulihkan altar. Di 05 ratakan lantai dan sisakan ruang untuk kamera saat menghindari pukulan.
- **Dunia lengkap** · Jalur putus-putus menunjukkan arah akses. Di 07, cekungan masih kering saat pemain datang. Uji jalan keluar ke tepi setelah air naik. Di 08, atur jarak pijakan dan arus angin supaya pemain bisa sampai tanpa sayap. Di 09 ada jembatan dari hutan.
- **Medan terpisah** · Beri tiap pulau satelit, jembatan dan pijakan mesh serta collider sendiri. Sisakan ruang kosong antarpulau. Uji titik jatuh di tepi Spawn Cliff sebelum memasang vegetasi.

## Prompt ilustrasi

Dibuat memakai imagegen bawaan dengan [master map v1](aetheria-master-map-v1.png) sebagai referensi.

Redraw the supplied Aetheria world map as a production terrain planning sheet for a level designer, full bleed landscape 3:2. This is a projection change. MANDATORY strictly 90-degree TOP DOWN ORTHOGRAPHIC PLAN VIEW, camera in the zenith looking vertically downward like a satellite or a civil survey drawing. Flatten the reference completely into a two-dimensional cartographic plan. All circles are perfect circles. NO visible vertical faces, no side views, no trunks, no sky, no isometric tilt, no perspective, no horizon, no pictorial mountains. Represent elevation only with beautifully drawn nested contour lines and hypsometric tints. Think an elegant professionally printed national park topographic atlas on dark petrol-blue drafting paper.

Retain the original geography. Main island is one huge contiguous irregular shape filling most of the sheet, broad in the middle and tapering to a grassy south peninsula. All edges including north and south fit with a small margin. Air gaps outside island are a perfectly flat dark navy with a subtle regular fine square drafting grid. Trace the entire coast with a crisp ivory line. North up. Crisp nested fine contour lines over muted sage and moss green lowlands to warm sand to light cream high peaks, tightly spaced at steep edges, broad flat meadows. Teal stippled canopy circles seen from directly overhead for woods. Bright turquoise water for the lake. Fine ivory paths that follow playable slopes, including paths leading CLEARLY from the center to the forest altar, mountain stepping stones, gate, spawn, and around the lake. Make the map feel hand-drafted and meticulous with clean, controlled linework.

Translate the landmarks into precise plan symbols, no upright buildings. North center at ~48% x 13% y: a huge round golden-green radial tree crown seen from its top, branching root tracery. Immediately south of it a perfectly circular paved boss arena fully visible, a concentric ring, with the wall opening and gold threshold of the Ancient Gate at its south edge. The main crossroads in open Emerald Plains in the center. WEST is Whispering Forest, dense green canopy dots ringing a small round leaf shrine clearing, a looping path leads back up to the gate. Stone bridge to small western satellite with ruined stone circle. Two additional isolated small satellite islands to southwest. EAST high Skyfall Peaks modeled as tightly nested closed topographic contour loops of warm limestone, a curving row of tiny detached stepping islands to a larger eastern satellite with wing shrine floor plan. SOUTHEAST Azure Lake is a single irregular beautiful clear turquoise basin with a small round temple on a tiny island and two narrow outlets draining off the southern and eastern edges. Keep a dry playable road on its west bank. Due SOUTH on a projecting rounded promontory Spawn Cliff with one tiny red triangular marker, linked to center via gently curved path.

Typeset exactly these seven readable location labels once each near their respective features, using crisp small ivory type with tight navy halos or dark navy on light backgrounds, never obscure the route: "World Tree", "Ancient Gate", "Emerald Plains", "Whispering Forest", "Skyfall Peaks", "Azure Lake", "Spawn Cliff". In negative space at top left the refined ivory title "AETHERIA" above the small widely spaced subtitle "TERRAIN PLAN". A minimal north arrow with "N" at top right. No additional text, no numbers, no legend, no labels in the grid, no scale bar, no giant title, no panels. Technical map as if an art director and cartographer collaborated. High spatial clarity for tracing in a terrain editor.
