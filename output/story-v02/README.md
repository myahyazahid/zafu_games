# Zafu · Wild Odyssey — Emerald Plains sampai Arena Guardian

Buka [index.html](index.html) langsung di Chrome atau Edge desktop dengan WebGL 2 aktif. Seluruh aset permainan tertanam di HTML.

## Cara bermain

1. Pilih **Main → Masuk → Ikuti benih** atau **Lewati**. Ikuti bunga putih ke Ancient Gate dan tekan **F** di depan relief.
2. Saat kamera berbalik, ikuti daun emas sampai simpang dan belok ke barat menuju Whispering Forest. Jika sudah menyimpan progres di gerbang, pilih **Lanjut → Masuk** di browser dan lokasi berkas yang sama.
3. Cari tiga simpul ungu di antara akar. Dekati hingga jarak 14 m dan cari sudut terbuka. Klik kanan untuk mengunci atau melepas sasaran, lalu gunakan Tab saat terkunci untuk mengganti sasaran. Klik kiri atau tekan J beruntun untuk kombo Spirit Bloom. Tahan 1,2 detik lalu lepas untuk Solar Lance.
4. Hindari garis merah dengan Shift. Serigala tidak bisa dilukai. Jika HP habis, **Ulangi** mengembalikan Wildkeeper ke tepi hutan dengan tiga simpul utuh.
5. Setelah ketiga simpul pecah, ikuti serigala ke altar dan tahan **F** selama satu detik. Melepas tombol, menjauh, atau menjeda membatalkan interaksi. Pemulihan mengaktifkan titik aman, segel daun dan jejak cakar.
6. Ikuti jejak cakar ke utara lalu belok ke timur. Tekan **E** untuk berganti wujud di tanah. Dalam wujud roh, Shift untuk melesat. Dalam wujud manusia, Q memulihkan hingga 25 HP dengan jeda 12 detik.
7. Di lingkaran emas Jembatan Akar, tekan **Spasi** sebagai Spirit Wolf. Lompatan menuju bunga putih tidak membutuhkan stamina. Jatuh mengembalikan pemain ke tepi terakhir. Setelah dua kali jatuh, lingkaran melebar.
8. Ikuti daun emas memutari tembok menuju gerbang yang terbuka. Masuk ke arena untuk menyimpan progres. Duel Guardian merupakan bagian Tahap 4.

Gunakan WASD untuk bergerak, C untuk sprint, X untuk berjalan, Spasi untuk lompat, dan Shift untuk berguling. Jika kursor bebas, pakai tombol panah atau seret tombol tengah mouse untuk kamera. H membuka panduan dan Esc menjeda.

**Lanjut** mengembalikan sesi yang dijeda. Setelah muat ulang, simpanan versi 1 di zafu.story.v1 membawa pemain ke gerbang (gate), pangkal jembatan (altar) atau pintu arena (arena). Pemain kembali sebagai manusia dengan sumber daya penuh. **Mulai Lagi** meminta konfirmasi dan menghapus progres saat pemain memasuki permainan baru. Preferensi memakai zafu.preferences.v1. Jika penyimpanan diblokir, progres hanya bertahan selama sesi.

## Pengembangan

Dari direktori utama proyek, jalankan `npm ci --prefix prototype` bila dependensi belum ada. Build memakai model, ambience, dan sampel dari prototype serta ilustrasi output/imagegen/Zafu-1.png. Build tidak mengubah prototype/index.html.

- `node story/build.cjs` membangun HTML offline.
- `node story/check.cjs` menguji menu, gerbang dan muat ulang.
- `node story/check-forest.cjs` membuat HTML khusus pengujian di tmp, menjalankan simulasi pada 60 langkah per detik dan menyimpan tangkapan layar. Tes berjalan dari gerbang ke hutan dengan input keyboard, lalu menempatkan pemain di beberapa posisi untuk memeriksa tembakan terhalang, serangan serigala, kalah, ulang, kombo, altar, E, Q dan muat ulang. Fungsi pengujian tidak disertakan di HTML permainan.

Tes hutan juga menjalankan U04 dari altar ke Jembatan Akar, memeriksa dua kegagalan sebagai manusia, lompatan roh tanpa stamina, jeda di udara, akses arena serta muat ulang di kedua titik aman. Tangkapan layar disimpan di tmp/forest-*.jpg.

Tes memakai Chromium headless atau Chrome dengan SwiftShader. Gunakan variabel lingkungan BROWSER_EXE untuk memilih browser. Hasil tes ini tidak mengukur performa GPU.

Medan di world.js mengikuti [koordinat rute](../docs/environment/jam-v02.md). game.js menghubungkan gerakan, kamera dan input ke forest.js, wolf.js dan magic.js. Musik dan geraman sementara disintesis melalui Web Audio. Lihat [storyboard](../docs/storyboard/README.md), [PRD](../docs/PRD.md) dan [catatan audio](../prototype/foley/README.md).

## Pencahayaan dan vegetasi

Jalankan `node story/check-landscape.cjs` untuk memeriksa pergantian resolusi bayangan dan menghasilkan tiga gambar di tmp/landscape-*.jpg. Tes membandingkan jumlah segitiga pada posisi yang sama di hutan. Pengukuran FPS perlu dilakukan terpisah pada perangkat pemain.

landscape.js membentuk tajuk, detail daun, batu dan lapisan lumut. world.js mengatur cahaya, kabut dan area bayangan yang mengikuti pemain. Kualitas tinggi memakai peta bayangan 1536 × 1536. Kualitas rendah memakai 768 × 768 dan menghilangkan lapisan daun terluar. grass.js membaca bayangan matahari agar rumput di bawah pohon lebih gelap.

## Serigala

Kedua wujud memakai [satu GLB](../assets/characters/wolf/wolf-rig.glb) dengan 17 tulang dan 19.842 segitiga. Untuk membuat ulang dari [model Tripo asli](../docs/tripo/corrupted-wolf/DmupGggfW09UP8LjPbiG.glb), jalankan `node story/prepare-wolf.cjs` dari akar proyek dengan FFmpeg terpasang. Proses ini memakai tekstur warna 1536 piksel tanpa peta normal dan ORM. Posisi sendi disetel untuk mesh tersebut.

Animasi, penyesuaian kaki dan warna kedua wujud dijalankan di wolf.js. GLB berisi rig tanpa klip animasi. Spirit Wolf memakai bulu gading dan mata ambar tanpa syal.
