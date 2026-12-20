# Wildkeeper · Animasi dasar P0

**Versi terbaru** — [Wildkeeper v2](v2.md) memuat enam gerakan yang diperbarui serta Spirit Bloom dan Solar Lance. Halaman ini menyimpan catatan versi pertama.

[Video dua sudut](../../../../output/wildkeeper-p0/wildkeeper-p0.mp4) · [Blender](wildkeeper-p0-v1.blend) · [GLB](wildkeeper-p0-v1.glb) · [Rig sumber](../rig/README.md)

![Enam gerakan Wildkeeper](../../../../output/wildkeeper-p0/wildkeeper-p0.png)

## Meninjau gerak

File Blender 5.2 dibuka pada klip **Run**. Tekan Spasi untuk memutar. Untuk berganti klip, pilih **Wildkeeper Rig**, lalu pilih nama klip di **Dope Sheet → Action Editor**. Atur Start ke 1 dan End sesuai tabel. Tekan Shift+Alt+Z untuk menampilkan kontrol dan masuk ke Pose Mode untuk menyunting gerak.

| Action / klip GLB | Mulai di video | Durasi pada 30 FPS | Frame pemutaran Blender | Mode |
| --- | --- | --- | --- | --- |
| Idle | 0,00 dtk | 3,60 dtk | 1–108 | Ulang |
| Walk | 3,60 dtk | 1,07 dtk | 1–32 | Ulang |
| Run | 6,80 dtk | 0,73 dtk | 1–22 | Ulang |
| Sprint | 9,73 dtk | 0,60 dtk | 1–18 | Ulang |
| JumpLand | 12,73 dtk | 1,20 dtk | 1–37 | Sekali |
| DodgeRoll | 17,30 dtk | 0,80 dtk | 1–25 | Sekali |

Empat siklus menyimpan satu keyframe penutup yang sama dengan pose awal. Rentang di tabel melewati duplikat itu. Video memperlihatkan dua aksi terakhir pada kecepatan normal lalu 0,5×. Tampilan kedua, alas dan bayangan hanya ada di video.

## Integrasi game

- GLB memuat satu karakter dengan 57 sendi. Gerak hasil IK sudah direkam di sendi. Gunakan file Blender dengan 61 tulang untuk menyunting kontrol kaki dan pengarah lutut.
- Walk, Run, Sprint dan DodgeRoll dimainkan di tempat. Pengendali karakter menentukan arah dan jarak horizontal. Mulai uji kecepatan jalan, lari dan sprint sekitar 1,15, 2,85 dan 4,8 m/detik. Sesuaikan dengan kontak sepatu di tanah. Kaki kiri mulai menapak pada frame 1 dan kanan pada frame 17, 12 atau 10 sesuai urutan tiga siklus.
- JumpLand menggabungkan tolakan, fase udara dan pendaratan. Root naik sekitar 0,67 m. Tolakan ada di frame 8 dan kontak tanah di frame 29. Saat pengendali game mengatur tinggi, abaikan kanal translasi Root pada klip ini agar ketinggian tidak terhitung dua kali. Sinkronkan pendaratan dengan benturan tanah.
- DodgeRoll kembali ke pose awal. Saat diputar, arahkan karakter ke arah menghindar. Sesuai [PRD](../../../../docs/PRD.md), waktu kebal usulan hanya 0,25 detik sejak Shift ditekan. Logika stamina dan kebal ditangani game.

## Pemeriksaan v1

Kedua berkas dibuka ulang di Blender. Perbandingan 9.910 titik mesh di 246 sampel termasuk frame penutup menunjukkan selisih maksimum di bawah 0,04 mm setelah impor GLB. Keempat siklus kembali ke pose awal. Berkas sumber rig v1 tetap utuh.

Uji perpotongan segitiga masih menemukan bagian mesh yang saling menembus pada beberapa pose bergerak, terutama di lipatan lutut dan tunik saat menekuk dalam. Periksa dari kamera permainan sebelum finalisasi. File GLB masih menyertakan tekstur 4K sumber. Performa browser, transisi antarklip dan kecocokan langkah dengan kecepatan game belum diuji.
