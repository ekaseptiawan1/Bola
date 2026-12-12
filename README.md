# BOLA LIVE ID

Portal informasi sepak bola Indonesia dengan tampilan responsif untuk ponsel dan desktop.

## Fitur
- Halaman utama bertema sepak bola Indonesia.
- Bagian kompetisi dan pusat jadwal.
- Pencarian kartu kompetisi.
- Tautan ke halaman penyedia tayangan resmi.
- Tidak menghosting, mengambil, atau menayangkan ulang siaran pertandingan.

## Menjalankan secara lokal
Cukup buka `index.html` menggunakan browser modern.

Opsional, jalankan server lokal dari folder proyek:
```bash
python3 -m http.server 8080
``
Lalu buka http://localhost:8080

## Deploy GitHub Pages
1. Buka **Settings → Pages** di repository.
2. Pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`.
4. Simpan. GitHub Pages akan menyiapkan alamat situs setelah proses deploy selesai.

## Catatan data
Jadwal dan ketersediaan tayangan dapat berubah. Gunakan tautan penyedia resmi untuk informasi terbaru. Website ini saat ini berupa frontend statis dan belum terhubung ke API skor langsung atau backend.

## Struktur
- `index.html` — website utama.
- `README.md` — dokumentasi proyek.
- `.gitignore` — daftar file lokal yang diabaikan Git.
- `LICENSE` — lisensi proyek.
