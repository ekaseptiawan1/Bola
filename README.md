# BOLA LIVE ID

Website portal sepak bola versi statis yang dapat di-host gratis dengan GitHub Pages. Tidak membutuhkan VPS, server Node.js, atau domain pribadi.

## Alamat website

Setelah GitHub Pages diaktifkan, alamatnya:

https://ekaseptiawan1.github.io/Bola/

## Fitur

- Tampilan responsif untuk HP dan desktop.
- Pemutar HLS menggunakan HLS.js dan dukungan HLS native browser.
- Daftar saluran dibaca dari `channels.json`.
- Hosting file website langsung dari GitHub Pages.
- Tidak membutuhkan backend atau database.

## Mengaktifkan GitHub Pages

1. Buka repository https://github.com/ekaseptiawan1/Bola
2. Pilih **Settings**.
3. Buka menu **Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch **main** dan folder **/ (root)**, lalu tekan **Save**.
6. Tunggu proses publikasi selesai. Buka https://ekaseptiawan1.github.io/Bola/

Jika GitHub menampilkan opsi Actions sebagai sumber deployment, gunakan workflow Pages yang tersedia atau pilih konfigurasi branch sesuai opsi yang ditampilkan GitHub.

## Menambahkan saluran

Edit file `channels.json` di repository, lalu isi array `channels`. Contoh format:

```json
{
  "channels": [
    {
      "name": "Nama Saluran Resmi",
      "description": "Deskripsi pertandingan atau saluran",
      "status": "LIVE",
      "url": "https://provider.example/path/authorized-stream.m3u8"
    }
  ]
}
```

Ganti URL contoh dengan URL HLS HTTPS yang diberikan penyedia dan secara eksplisit diizinkan untuk diputar serta disematkan pada website publik. Setelah perubahan disimpan ke branch `main`, GitHub Pages akan memperbarui website secara otomatis dalam beberapa saat.

## Batasan GitHub Pages

- GitHub Pages hanya menjalankan file statis HTML, CSS, dan JavaScript. Backend Node.js, API admin, dan database dari versi VPS tidak berjalan di GitHub Pages.
- Pengelolaan saluran dilakukan dengan mengedit `channels.json` di GitHub; tidak ada dashboard admin di website.
- URL stream yang ditaruh di file publik dapat dilihat pengunjung. Jangan masukkan URL rahasia, token pribadi, atau kredensial.
- Pemutaran HLS bergantung pada izin embed, CORS, dan dukungan browser dari penyedia. GitHub Pages tidak dapat memperbaiki pembatasan tersebut.
- Website ini tidak mengambil atau menyediakan siaran otomatis. Jangan gunakan tautan hasil ekstraksi, bypass DRM, atau siaran tanpa izin. Hak siar tetap milik pemegang lisensi.

## File proyek

- `index.html` — website dan pemutar HLS.
- `channels.json` — konfigurasi daftar saluran.
- `.nojekyll` — penanda GitHub Pages.

File backend/Docker lama masih tersimpan di repository sebagai versi alternatif untuk deployment server, tetapi tidak digunakan oleh GitHub Pages.

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
