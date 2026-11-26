# Khulasah Durus — GitHub Pages + PWA

Website presentasi interaktif dengan materi terpisah agar revisi dapat dilakukan per bagian.

## Struktur proyek

- `index.html` — kerangka halaman, beranda, sidebar, dan kontrol presentasi.
- `content/material-1.html` — isi Materi 1.
- `content/material-2.html` — isi Materi 2 (Diklat Mengajar).
- `content/material-3.html` — isi Materi 3 (البيئة اللغوية العربية) — 14 slide ringkas; abstrak dihapus, definisi utama dipertahankan utuh, dan isi lain diringkas dalam diagram/poin.
- `assets/css/base.css` — gaya dasar dan tema/background.
- `assets/css/desktop.css` — tata letak PC dan fullscreen.
- `assets/css/mobile.css` — tata letak HP dan safe-area.
- `assets/css/material-2-chart.css` — diagram batang dan reveal berurutan Materi 2.
- `assets/css/material-3.css` — penyempurnaan tampilan Materi 3.
- `assets/js/app.js` — navigasi, pengaturan tema, audio, dan interaksi.
- `manifest.webmanifest` dan `service-worker.js` — dukungan PWA dan cache offline.

## Upload ke GitHub

1. Buat repository GitHub baru.
2. Upload seluruh isi folder proyek ini (bukan folder ZIP-nya saja).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Buka URL GitHub Pages setelah deployment selesai.

## Menjalankan secara lokal

Karena konten materi dimuat dari file HTML terpisah, jangan membuka `index.html` langsung dengan `file://`.
Jalankan server lokal dari folder proyek:

```bash
python -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## PWA

Setelah dipublikasikan melalui HTTPS (GitHub Pages sudah mendukung HTTPS), buka website dari Chrome/Edge lalu pilih **Install app / Add to Home screen**. Setelah aset inti berhasil dicache, materi dan background utama dapat dibuka offline. Ikon Lucide dari CDN memerlukan koneksi internet; ikon fallback tetap tersedia jika CDN tidak termuat.

## Revisi berikutnya

- Revisi teks Materi 2: edit `content/material-2.html`.
- Revisi diagram batang Materi 2: edit `assets/css/material-2-chart.css` dan bagian diagram di `content/material-2.html`.
- Revisi teks Materi 3: edit `content/material-3.html`.
- Revisi tampilan PC: edit `assets/css/desktop.css`.
- Revisi tampilan HP: edit `assets/css/mobile.css`.
- Revisi warna/background global: edit `assets/css/base.css`.

Catatan isi: persentase diagram pada Materi 2 dipertahankan sesuai slide sumber dan ditampilkan sebagai materi presentasi, bukan klaim hasil penelitian yang diverifikasi.

## Catatan revisi diagram Materi 2

Setiap klik **Berikutnya** menampilkan satu kategori sebagai satu paket: batang, angka persentase, teks Arab, dan terjemahan Indonesia. Klik **Sebelumnya** menyembunyikan kembali kategori terakhir. Pengaturan ini khusus untuk slide diagram Materi 2; pengaturan tampil bertahap pada slide lain tetap mengikuti pilihan di panel pengaturan.

Saat memperbarui file untuk versi baru, ubah nilai `CACHE_NAME` di `service-worker.js` (misalnya `v1.0.2`) agar browser mengambil aset terbaru, bukan memakai cache versi sebelumnya.


## Catatan revisi Materi 3

- Materi 3 diringkas menjadi 14 slide.
- Slide abstrak dihapus.
- Definisi البيئة, البيئة اللغوية, البيئة الرسمية, dan البيئة غير الرسمية dipertahankan lengkap dalam bahasa Arab sesuai sumber.
- Pembahasan lain disajikan dalam poin singkat, diagram, alur, dan visual perbandingan.
- Tata letak Materi 3 dioptimalkan agar memenuhi area presentasi PC maupun HP tanpa halaman presentasi yang melebar keluar layar.


### Pembaruan 27 November 2026
- Materi 2: dalam mode **كشف تدريجي / muncul bertahap**, klik pertama menampilkan kartu dan teks Arab; klik kedua menampilkan terjemahan Indonesia. Pola ini berlaku pada semua kartu bilingual Materi 2, termasuk diagram batang.
- Materi 3 pada HP dirancang untuk orientasi **landscape**. PWA meminta orientasi lanskap pada perangkat yang mendukung; jika dibuka potret, layar menampilkan instruksi memutar perangkat.
- Kartu Materi 3 memakai ukuran font proporsional terhadap lebar kartu.

### Pembaruan 27 November 2026 — v1.0.3
- Materi 2: 71 kelompok bilingual diuji; tiap kelompok tampil dalam dua tahap (Arab, lalu terjemahan Indonesia).
- Materi 3: tampilan PC dan HP lanskap memakai ukuran kartu dan font yang saling proporsional. Layar HP potret menampilkan petunjuk untuk memutar perangkat.
- PWA dikonfigurasi untuk orientasi landscape.
