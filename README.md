# satudata

![satudata](docs/screenshot.png)

## Masalah

Puskesmas (pusat kesehatan masyarakat) di Indonesia melaporkan data yang sama ke
banyak sistem pelaporan vertikal (SIHA, SITT, e-Posyandu, laporan program gizi,
KIA, dan lain-lain) ditambah formulir manual untuk dinas kesehatan kabupaten/kota.
Angka pasien dan capaian program yang sama dimasukkan ulang untuk setiap sistem,
seringkali oleh staf yang sama, dengan jumlah komputer yang terbatas. Pengulangan
entri data (rekeying) ini adalah penyebab langsung keterlambatan dan
ketidakkonsistenan pelaporan antar sistem, karena angka yang dimasukkan di satu
tempat tidak selalu sama dengan yang dimasukkan di tempat lain untuk periode yang
sama.

satudata tidak mengganti atau terhubung ke sistem nasional mana pun. satudata
adalah lembar agregasi lokal: staf mencatat jumlah harian per program satu kali,
dan aplikasi memetakan angka tersebut ke bentuk (shape) yang dibutuhkan setiap
laporan, lalu mengekspornya sebagai file XLSX yang siap diunggah atau disalin ke
sistem vertikal masing-masing.

## Pendekatan

1. **Satu entri, banyak bentuk laporan.** Staf mengisi formulir entri harian
   bergaya register kertas per program (`/entri`). Satu baris data per program
   per hari disimpan di SQLite lokal.
2. **Pemetaan laporan (`mapping.ts`).** Setiap format laporan yang dibutuhkan
   (misalnya rekap bulanan dinas, atau format sistem vertikal tertentu)
   didefinisikan sebagai `ReportMapping`: aturan yang menjumlahkan dan menyusun
   ulang kolom-kolom entri mentah ke kolom-kolom yang diminta laporan tersebut.
   Pemetaan ini dikonfigurasi di `/pengaturan`, bukan di-hardcode, karena format
   laporan berbeda antar daerah dan berubah dari waktu ke waktu.
3. **Pratinjau dan ekspor (`/laporan`).** Staf memilih format laporan dan
   periode (rentang tanggal), melihat pratinjau bentuk yang akan dihasilkan,
   lalu mengunduh XLSX yang sudah sesuai struktur sheet dan kolom laporan
   tujuan.
4. **Riwayat dan koreksi (`/riwayat`).** Entri yang salah dapat dikoreksi dan
   ditandai terverifikasi tanpa menghapus jejak perubahan, karena laporan yang
   sudah terlanjur dikirim ke sistem lain tidak bisa ditarik kembali begitu
   saja.

Tidak ada panggilan jaringan keluar ke sistem pemerintah mana pun. Semua data
tersimpan lokal di file SQLite tunggal, yang bisa dicadangkan dengan menyalin
satu file.

## Menjalankan

```bash
npm install
cp .env.example .env
# edit .env: isi SESSION_SECRET dengan string acak yang panjang
npm run dev
```

Buka `http://localhost:5173`. Pada instalasi baru belum ada akun, jadi aplikasi
membuka `/setup` untuk membuat akun admin pertama. Halaman itu hanya bisa dipakai
selama belum ada akun sama sekali; akun staf berikutnya dibuat admin lewat
`/pengaturan`. Semua halaman lain memerlukan login.

Untuk mencoba aplikasi dengan contoh data (empat akun staf dan entri harian beberapa
program), isi `DEMO_DATA=on` di `.env` sebelum database dibuat, lalu masuk sebagai
`admin` / `admin12345`. Jangan pakai ini di puskesmas sungguhan: kata sandi contoh
diketahui umum.

## Build produksi

```bash
npm run build
npm start
```

Server Node (`adapter-node`) akan mendengarkan di `PORT` dari `.env`. Pastikan
`DATABASE_PATH` mengarah ke lokasi yang persisten (bukan direktori sementara)
dan `ORIGIN` sesuai alamat yang diakses staf, karena SvelteKit menolak
pengiriman formulir yang originnya tidak cocok.

## Pengujian

```bash
npm test
```

Pengujian mencakup logika pemetaan laporan (`mapping.test.ts`) terhadap
pemetaan program yang diketahui, dan struktur/isi sheet XLSX yang dihasilkan
(`xlsx.test.ts`).
