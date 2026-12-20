# Suara gerak dan alam Wildkeeper

Semua rekaman sumber berikut tersedia dengan lisensi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Berkas sumber | Rekaman | Penggunaan |
| --- | --- | --- |
| fission9-521587.mp3 | [Hiking Boot Footsteps on Grass · Fission9](https://freesound.org/people/Fission9/sounds/521587/) | Tekanan sepatu di tanah |
| sardin-1253.mp3 | [Steps in the Grass, Slow · Joseph Sardin](https://bigsoundbank.com/steps-in-the-grass-slow-s1253.html) | Gesekan rumput |
| nox-495390.mp3 | [Foley_Whoosh_Clothes · Nox_Sound](https://freesound.org/people/Nox_Sound/sounds/495390/) | Gerak kain saat melompat dan mendarat |
| teadrinker-403051.mp3 | [wind_forest_08_strong_l_01 · teadrinker](https://freesound.org/people/teadrinker/sounds/403051/) | Angin di pepohonan, cuplikan awal |
| anya-523389.mp3 | [Forest, close up of trees rustling in the wind · Anya_Media](https://freesound.org/people/Anya_Media/sounds/523389/) | Daun dekat pohon, cuplikan detik 25–55 |
| bansemer-180528.mp3 | [Birds in Cressent Beach Florida · Bansemer](https://freesound.org/people/Bansemer/sounds/180528/) | Tujuh cuplikan kicau burung |

## Suara alam

Jalankan `python ambience.py` dari folder prototype untuk mengolah rekaman alam dengan NumPy, SciPy dan FFmpeg. Setelah itu, jalankan `node build.cjs`. Hanya hasil olahan Ogg Opus yang masuk ke HTML.

Angin berulang setiap 27,4 detik dan daun setiap 21,2 detik. Keduanya mulai dari posisi acak dengan sambungan halus selama tiga detik. Volume dan arah gemerisik daun mengikuti pohon terdekat dalam radius sembilan meter. Kicau pertama muncul setelah sekitar 3–5,5 detik. Kicau berikutnya berjarak 11–21 detik dan bisa tertunda sampai animasi sihir selesai.

[Pratinjau Emerald Plains](../../output/wildkeeper-v4/audio/emerald-plains.mp3) direkam dari keluaran audio game di Chromium pada pengaturan Pelan.

## Suara gerak

Jalankan `python footsteps.py` dari folder prototype untuk memotong dan mencampur rekaman menjadi 18 variasi langkah dan tiga pasang suara tolakan dan pendaratan. Jalankan `node build.cjs` untuk menyematkan hasilnya ke HTML. Rekaman sumber tidak dimuat saat bermain.

Penanda L dan R dari GLB memicu suara ketika waktu animasi melewati pijakan, termasuk saat klip berulang. Pijakan pertama dari posisi diam lebih pelan. Dua frame sebelum lepas landas, suara sepatu mulai bercampur dengan desis kain. Pendaratan dimulai pada penanda Contact dan pijakan kedua menyusul dua frame kemudian saat lutut menekuk.

[Video uji](../../output/wildkeeper-v4/audio/gerak-rumput.mp4) memakai kanvas browser pada simulasi 30 FPS. Suara disusun dari sampel, waktu mulai, kecepatan, volume dan posisi stereo yang dicatat dari Web Audio. [Contoh suara terpisah](../../output/wildkeeper-v4/audio/langkah-lompat.wav) memakai urutan sampel tetap untuk membandingkan ketiga tempo.
