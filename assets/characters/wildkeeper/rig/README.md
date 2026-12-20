# Wildkeeper · Rig tubuh v1

[Blender 5.2](wildkeeper-rig-v1.blend) · [GLB untuk integrasi](wildkeeper-rig-v1.glb) · [Video uji](../../../../output/wildkeeper-rig/wildkeeper-rig-demo.mp4) · [Model sumber](../hasil/wildkeeper-v01-hair-fix.glb)

![Kerangka dan tiga pose Wildkeeper](../../../../output/wildkeeper-rig/wildkeeper-rig-preview.png)

## Meninjau di Blender

Buka file Blender, lalu geser garis waktu ke penanda di bawah. File disimpan pada frame 32. Gunakan Alt+Z hanya jika ingin mengubah tampilan tembus pandang. Untuk melihat karakter tanpa kerangka, nonaktifkan Overlays dengan Shift+Alt+Z. Tampilan Material Preview memperlihatkan bahan dan tekstur.

| Frame | Penanda | Yang diperiksa |
| --- | --- | --- |
| 1 | A-Pose | Bentuk asli, sendi dan simetri |
| 32 | Ready | Kedua kaki menapak, kepala bergerak terpisah dari dada |
| 64 | Cast | Bahu, siku, jari dan tangan terulur |
| 96 | Stride | Satu lutut terangkat, telapak belakang berputar dan bagian depan tunik terangkat |

Action **Wildkeeper | Pose checks** berisi empat pose dalam 96 frame pada 24 FPS. Transisi memperagakan deformasi. Untuk membuat animasi baru, pertahankan action uji dengan Fake User, lepaskan action dari armature lalu mulai dari pose netral. Gerak pada video belum berupa siklus jalan atau lari.

## Menggerakkan rig

Pilih **Wildkeeper Rig** dan gunakan Pose Mode. Akhiran .L dan .R mengikuti sisi tubuh karakter. G untuk memindahkan kontrol dan R untuk memutar. Saat menguji pose baru, buat keyframe agar perubahan tersimpan saat berpindah frame.

| Kontrol | Fungsi |
| --- | --- |
| Root | Memindahkan seluruh karakter beserta target kaki. |
| Hips | Memindahkan panggul relatif terhadap telapak. Turunkan untuk menekuk lutut. |
| FootIK.L / .R | Gerakkan dan putar target untuk mengatur telapak. Kaki mengikuti melalui IK dua ruas. |
| KneePole.L / .R | Mengarahkan lutut. Jaga di depan lutut untuk menghindari perubahan arah mendadak. |
| Toe.L / .R | Putar bagian depan sepatu saat bertumpu. |
| Spine, Spine.001, Chest, Neck, Head | Mengatur lengkungan dan putaran badan serta arah kepala. |
| Clavicle, UpperArm, Forearm, Hand | Putar dari bahu menuju tangan dengan FK. |
| Thumb, Index, Middle, Ring, Little | Tiga ruas per jari. Uji tekukan kecil karena detail jari pada mesh terbatas. |
| FrontHem.L / .R dan Tunic.L / .R | Sesuaikan panel depan dan belakang secara manual saat paha diangkat. Periksa kembali saat jongkok atau menendang. |

## Ekspor dan batas penggunaan

- File Blender berisi 61 tulang, termasuk dua target telapak dan dua pengarah lutut. GLB memuat 57 sendi termasuk Root, dengan 56 sendi berbobot. Kontrol IK hanya ada di Blender. Saat mengekspor animasi kelak, rekam hasil gerak IK ke tulang deformasi.
- GLB berisi pose dasar tanpa klip animasi. Tinggi model disetel menjadi 1,72 m, telapak di lantai dan pusat di antara kaki. Karakter menghadap -Y di Blender dan +Z di glTF. Perhitungkan orientasi ini ketika menambahkan kamera permainan.
- Topologi sumber dipertahankan. Ada 19.836 segitiga dan maksimal empat pengaruh tulang per vertex. Tiga tekstur 4K tertanam dalam kedua file. Belum ada optimasi tekstur untuk browser.
- Rig ini mencakup gerak tubuh, jari dan panel tunik. Wajah, rambut, sayap dan ujung syal tidak memiliki kontrol animasi tersendiri.
- Blender berhasil membuka ulang kedua berkas. Uji putaran lengan pada GLB menggerakkan mesh. Pemeriksaan perpotongan segitiga tanpa titik bersama pada 96 frame uji tidak menemukan perpotongan. Pose ekstrem dan pemutaran di browser masih perlu diuji terpisah.
