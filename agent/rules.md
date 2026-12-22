# Panduan agen Zafu

Baca [rules.md di root](../rules.md) sebelum menulis atau memindahkan file. Periksa `git status --short`, pilih folder dari peta proyek, dan cocokkan nama dengan file sejenis. Aturan ini juga berlaku untuk jalur keluaran yang ditulis script. Gunakan `tmp/` untuk tes sekali pakai.

Jika sesi lain mengubah modul yang sama, baca ulang bagian terkait sebelum mengedit. Batasi perubahan pada bagian tugas sendiri. Jangan memindahkan input aktif, menimpa hasil build bersama, atau melakukan stage massal. Setelah menulis, cek tautan, pemakai jalur, dan perubahan terkait. Ikuti lingkup permintaan. Teks dan suara game menggunakan bahasa Inggris.

## Redscale Graphic

- Gunakan skill terpasang `$redscale-graphic` untuk desain dan audit visual. Jangan mengubah skill hanya karena sedang membuat aset.
- Pengembangan skill sudah dipindahkan ke [repo Redscale Graphics](../../redscale-graphics/README.md). Baca [panduan kontributor](../../redscale-graphics/AGENTS.md). Jika skill belum terpasang, gunakan [paket lengkap](../../redscale-graphics/skills/redscale-graphic/SKILL.md) bila repo tersebut tersedia.
- Sumber aktif Codex tetap `~/.codex/skills/redscale-graphic/`. Bandingkan dengan paket pengembangan menggunakan `python -B tools/project.py compare` dari root Redscale Graphics. Pertahankan edit terpisah dan cocokkan kedua salinan setelah pembaruan. Jangan membuat salinan pengembangan baru di Zafu.
- Pada mesin pemilik, tugas Windows memeriksa instalasi Codex tiap menit saat pengguna masuk. Documents menerima paket lengkap. Vault Whitescale hanya menerima isi SKILL.md di dalam penanda REDSCALE. Jaga catatan manual dan jangan menyimpan rahasia di dalam skill.

## Verifikasi setelah memperbarui skill

Jalankan perintah PowerShell berikut di mesin yang memiliki instalasi ini.

```powershell
python "$HOME/.codex/skills/.system/skill-creator/scripts/quick_validate.py" "$HOME/.codex/skills/redscale-graphic"
python -I "$HOME/.codex/redscale-sync/sync.py" --check
Get-Content "$HOME/.codex/redscale-sync/status.json"
Get-ScheduledTaskInfo -TaskName 'Redscale Graphic - Whitescale Sync'
```

Pastikan hasil Vault adalah `verified` atau `published` dan Documents adalah `verified`. Jika hasilnya `conflict`, bandingkan kedua versi dan pertahankan edit manual. Jangan menghapus penanda, mengganti checksum secara manual atau menimpa seluruh catatan. Jika jaringan terputus, periksa salinan Documents secara terpisah. Tugas akan mencoba ulang sinkronisasi yang gagal.

Kode rujukan ada di arsip privat `../redscale-graphics/.local/integration/sync.py`. Windows menjalankan salinan terpasang di `~/.codex/redscale-sync/sync.py`. Perubahan kode repo tidak otomatis mengganti program terpasang. Jika mesin lain tidak memiliki tugas atau akses MCP, laporkan tujuan yang belum diverifikasi. Jangan mengklaim bahwa kedua tujuan sudah sinkron.
