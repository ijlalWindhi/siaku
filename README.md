# SIAKU — Sistem Informasi Akuntansi Usaha Kecil

Prototipe sistem informasi akuntansi berbasis web untuk UMKM dengan **penjurnalan otomatis**.
Dibangun sebagai implementasi rancangan pada laporan UAS Sistem Informasi Akuntansi.

---

## Cara menjalankan

Prasyarat: **Node.js versi 18.18 atau lebih baru** (cek dengan `node -v`).

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Basis data dan seluruh data awal (bagan akun, aturan jurnal, produk, relasi, pengguna)
dibuat otomatis saat aplikasi pertama kali dijalankan.

### Akun demo

| Peran | Surel | Kata sandi |
|---|---|---|
| Pemilik Usaha | `pemilik@siaku.id` | `pemilik123` |
| Staf Kasir / Admin | `staf@siaku.id` | `staf123` |

### Mengulang dari data kosong

```bash
npm run reset-db
```

---

## Teknologi

| Bagian | Teknologi |
|---|---|
| Kerangka kerja | Next.js 15 (App Router) + React 19 |
| Bahasa | TypeScript |
| Basis data | SQLite melalui better-sqlite3 |
| Pemrosesan | React Server Components + Server Actions |
| Tampilan | CSS murni (tanpa dependensi tambahan) |

SQLite dipilih agar aplikasi dapat langsung dijalankan tanpa pemasangan peladen basis data.
Skema tabelnya identik dengan ERD pada laporan, sehingga dapat dipindahkan ke PostgreSQL
tanpa mengubah rancangan.

---

## Hubungan dengan laporan

| Bagian laporan | Berkas |
|---|---|
| Gambar 3.7 ERD | `src/lib/db.ts` — definisi seluruh tabel |
| Tabel 3.1 Bagan Akun | `src/lib/db.ts` — fungsi `seed()` |
| Tabel 3.2 Aturan Pemetaan | `src/lib/db.ts` — tabel `aturan_jurnal` |
| Gambar 3.6 Diagram Aktivitas | `src/lib/jurnal.ts` — fungsi `catatTransaksi()` |
| Gambar 3.8 Diagram Kelas | `src/lib/jurnal.ts`, `src/lib/actions.ts` |
| Pemisahan tugas (use case) | `src/lib/auth.ts` — `wajibPemilik()` |

---

## Tangkapan layar untuk laporan

| Gambar di laporan | Halaman |
|---|---|
| Gambar 3.9 Dasbor | `/` |
| Gambar 3.10 Formulir Pencatatan Transaksi | `/transaksi` |
| Gambar 3.11 Jurnal Umum | `/jurnal` |
| Gambar 3.12 Buku Besar & Neraca Saldo | `/buku-besar` dan `/neraca-saldo` |
| Gambar 3.13 Laporan Laba Rugi | `/laba-rugi` |

Sebelum menangkap layar, catat beberapa transaksi lebih dulu agar laporan tidak kosong.
Urutan yang enak untuk demo dan video presentasi:

1. Setoran modal — 5.000.000
2. Penjualan tunai — 500.000
3. Penjualan kredit — 300.000
4. Penerimaan kas dari piutang — 200.000
5. Pembelian tunai — 250.000
6. Pembelian kredit — 400.000
7. Pembayaran utang — 150.000
8. Beban operasional tunai — 120.000

---

## Bahan demonstrasi untuk video

Empat hal yang paling layak ditonjolkan:

1. **Formulir tidak punya kolom debet/kredit.** Buka `/transaksi`, tunjukkan formulirnya hanya
   meminta jenis transaksi, tanggal, dan nominal.
2. **Jurnal terbentuk seketika.** Simpan satu transaksi, lalu buka `/jurnal` — ayat jurnalnya
   sudah ada dengan akun yang benar.
3. **Debet selalu sama dengan kredit.** Buka `/neraca-saldo`, tunjukkan baris total.
4. **Pemisahan tugas.** Keluar, masuk sebagai staf kasir, dan tunjukkan menu Data Induk hilang.
   Buka `/pengguna` secara paksa lewat URL — sistem mengalihkan ke halaman akses ditolak.

Untuk menunjukkan validasi: coba simpan transaksi dengan nominal kosong atau nol.

---

## Struktur berkas

```
src/
  app/
    page.tsx              Dasbor
    login/                Halaman masuk
    transaksi/            Pencatatan transaksi + daftar
    jurnal/               Jurnal umum
    buku-besar/           Buku besar per akun
    neraca-saldo/         Neraca saldo
    laba-rugi/            Laporan laba rugi
    master/akun|produk|relasi   Data induk (pemilik saja)
    pengguna/             Pengelolaan pengguna (pemilik saja)
  components/
    Shell.tsx             Kerangka navigasi
    FormTambah.tsx        Formulir data induk
  lib/
    db.ts                 Skema, data awal, format rupiah/tanggal
    jurnal.ts             Mesin penjurnalan otomatis & perhitungan saldo
    auth.ts               Sesi dan pembatasan peran
    actions.ts            Server actions
```
