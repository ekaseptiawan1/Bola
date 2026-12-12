# BOLA LIVE ID

Portal streaming sepak bola dengan pemutar HLS di website dan dashboard admin untuk mengelola saluran dari sumber yang memiliki izin distribusi.

## Fitur

- Pemutar HLS di halaman utama (HLS.js dan dukungan HLS native browser).
- Daftar saluran dari API backend.
- Dashboard admin untuk tambah, edit, dan hapus saluran.
- Proteksi API admin menggunakan token rahasia.
- Penyimpanan data saluran persisten melalui Docker volume.
- Docker Compose untuk instalasi di VPS/cloud.
- URL playback harus HTTPS.

## Penting: hak siar dan sumber video

Aplikasi ini **tidak menyediakan siaran pertandingan secara otomatis** dan tidak mengambil siaran dari platform lain. Pengelola harus memperoleh URL playback/HLS serta izin distribusi yang secara eksplisit mencakup penayangan pada website ini dari pemegang hak siar atau penyedia berlisensi. Jangan gunakan URL hasil ekstraksi, bypass DRM, atau siaran tanpa izin.

URL HLS yang dimasukkan ke dashboard akan dikirim ke browser pengunjung agar pemutar dapat mengambil video langsung dari penyedia. Pastikan kontrak penyedia mengizinkan pemutaran di domain kamu, dan penyedia mengatur CORS, token playback, geoblocking, serta batas penonton sesuai kebutuhan.

## Struktur proyek

- `server.js` — backend API dan server web.
- `public/index.html` — halaman penonton.
- `public/app.js` — daftar saluran dan pemutar HLS.
- `public/admin.html` — dashboard admin.
- `public/admin.js` — pengelolaan saluran.
- `public/styles.css` — tampilan responsif.
- `Dockerfile`, `docker-compose.yml` — deployment container.
- `.env.example` — contoh konfigurasi rahasia.
- `data/` — penyimpanan JSON di volume Docker.

## Menjalankan di komputer untuk uji coba

Butuh Node.js 20 atau lebih baru.

```bash
npm install
ADMIN_TOKEN='ganti-dengan-token-acak-panjang' npm start
```

Buka:
- Website: http://localhost:8080
- Admin: http://localhost:8080/admin.html

Masukkan token yang sama dengan nilai `ADMIN_TOKEN` untuk mengelola saluran. Untuk pengujian lokal, gunakan token acak minimal 32 karakter.

## Deploy di VPS menggunakan Docker

1. Siapkan VPS Linux dengan Docker Engine dan Docker Compose plugin.
2. Clone repository:

```bash
git clone https://github.com/ekaseptiawan1/Bola.git
cd Bola
```

3. Buat token rahasia dan file environment:

```bash
cp .env.example .env
openssl rand -hex 32
```

Salin hasil perintah `openssl` sebagai nilai `ADMIN_TOKEN` di file `.env`. Jangan unggah file `.env` ke GitHub dan jangan bagikan token admin.

4. Jalankan:

```bash
docker compose up -d --build
docker compose logs -f
```

Aplikasi mendengarkan di `127.0.0.1:8080` pada host. Letakkan reverse proxy HTTPS (misalnya Caddy atau Nginx) di depan aplikasi untuk domain kamu. Jangan mengekspos dashboard admin atau token melalui HTTP publik. Atur firewall agar port aplikasi hanya dapat diakses oleh reverse proxy lokal. Pastikan HTTPS aktif sebelum memberikan akses kepada pengguna.

5. Buka domain HTTPS kamu, lalu masuk ke `/admin.html`.

## Menambahkan saluran

Di dashboard admin:
1. Masukkan token admin.
2. Isi nama saluran dan kategori.
3. Masukkan URL HLS HTTPS yang diberikan penyedia berizin.
4. Pilih status LIVE atau OFFLINE.
5. Simpan. Saluran akan muncul pada halaman utama.

## Catatan operasional

- Server aplikasi ini mengelola metadata saluran; video dikirim langsung dari infrastruktur penyedia streaming, bukan melalui VPS ini.
- Kapasitas penonton, bandwidth video, autentikasi playback, dan biaya CDN ditentukan oleh penyedia sumber video.
- URL HLS yang bersifat publik dapat terlihat oleh pengguna website. Jika penyedia mensyaratkan URL bertanda tangan atau token singkat, gunakan mekanisme resmi yang disediakan penyedia sebelum integrasi.
- Data saluran disimpan di Docker volume `bola_data`. Backup volume secara berkala.
- GitHub Pages saja tidak cukup untuk menjalankan backend Node.js. Gunakan VPS atau platform hosting yang mendukung container/Node.js.
- Belum ada integrasi otomatis jadwal pertandingan, skor langsung, pembayaran, atau akun penonton.

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
