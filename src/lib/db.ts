import Database from 'better-sqlite3';
import path from 'path';

/**
 * Lapisan akses data SIAKU.
 * Struktur tabel mengikuti Gambar 3.7 (Diagram Relasi Antarentitas) pada laporan.
 */

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  _db = new Database(path.join(process.cwd(), 'siaku.db'));
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  init(_db);
  return _db;
}

function init(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS pengguna (
      id_pengguna INTEGER PRIMARY KEY AUTOINCREMENT,
      nama        TEXT NOT NULL,
      surel       TEXT NOT NULL UNIQUE,
      kata_sandi  TEXT NOT NULL,
      peran       TEXT NOT NULL CHECK (peran IN ('pemilik','staf'))
    );

    CREATE TABLE IF NOT EXISTS akun (
      kode_akun    TEXT PRIMARY KEY,
      nama_akun    TEXT NOT NULL,
      tipe_akun    TEXT NOT NULL CHECK (tipe_akun IN ('Aset','Liabilitas','Ekuitas','Pendapatan','Beban')),
      saldo_normal TEXT NOT NULL CHECK (saldo_normal IN ('Debet','Kredit'))
    );

    CREATE TABLE IF NOT EXISTS produk (
      id_produk  INTEGER PRIMARY KEY AUTOINCREMENT,
      nama       TEXT NOT NULL,
      harga_jual INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS relasi (
      id_relasi INTEGER PRIMARY KEY AUTOINCREMENT,
      nama      TEXT NOT NULL,
      jenis     TEXT NOT NULL CHECK (jenis IN ('Pelanggan','Pemasok'))
    );

    CREATE TABLE IF NOT EXISTS aturan_jurnal (
      id_aturan       INTEGER PRIMARY KEY AUTOINCREMENT,
      jenis_transaksi TEXT NOT NULL UNIQUE,
      akun_debet      TEXT NOT NULL REFERENCES akun(kode_akun),
      akun_kredit     TEXT NOT NULL REFERENCES akun(kode_akun)
    );

    CREATE TABLE IF NOT EXISTS transaksi (
      id_transaksi    INTEGER PRIMARY KEY AUTOINCREMENT,
      tanggal         TEXT NOT NULL,
      jenis_transaksi TEXT NOT NULL REFERENCES aturan_jurnal(jenis_transaksi),
      total           INTEGER NOT NULL,
      keterangan      TEXT,
      id_pengguna     INTEGER NOT NULL REFERENCES pengguna(id_pengguna),
      id_relasi       INTEGER REFERENCES relasi(id_relasi)
    );

    CREATE TABLE IF NOT EXISTS detail_transaksi (
      id_detail    INTEGER PRIMARY KEY AUTOINCREMENT,
      id_transaksi INTEGER NOT NULL REFERENCES transaksi(id_transaksi) ON DELETE CASCADE,
      id_produk    INTEGER NOT NULL REFERENCES produk(id_produk),
      kuantitas    INTEGER NOT NULL,
      harga_satuan INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS jurnal (
      id_jurnal    INTEGER PRIMARY KEY AUTOINCREMENT,
      id_transaksi INTEGER NOT NULL UNIQUE REFERENCES transaksi(id_transaksi) ON DELETE CASCADE,
      tanggal      TEXT NOT NULL,
      keterangan   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS detail_jurnal (
      id_detail_jurnal INTEGER PRIMARY KEY AUTOINCREMENT,
      id_jurnal        INTEGER NOT NULL REFERENCES jurnal(id_jurnal) ON DELETE CASCADE,
      kode_akun        TEXT NOT NULL REFERENCES akun(kode_akun),
      debet            INTEGER NOT NULL DEFAULT 0,
      kredit           INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS log_galat (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      waktu  TEXT NOT NULL,
      pesan  TEXT NOT NULL
    );
  `);

  const kosong = d.prepare('SELECT COUNT(*) AS n FROM akun').get() as { n: number };
  if (kosong.n === 0) seed(d);
}

function seed(d: Database.Database) {
  // Tabel 3.1 Bagan Akun
  const akun: [string, string, string, string][] = [
    ['1-101', 'Kas', 'Aset', 'Debet'],
    ['1-102', 'Piutang Usaha', 'Aset', 'Debet'],
    ['1-103', 'Persediaan Barang', 'Aset', 'Debet'],
    ['2-201', 'Utang Usaha', 'Liabilitas', 'Kredit'],
    ['3-301', 'Modal Pemilik', 'Ekuitas', 'Kredit'],
    ['4-401', 'Pendapatan Penjualan', 'Pendapatan', 'Kredit'],
    ['5-501', 'Harga Pokok Penjualan', 'Beban', 'Debet'],
    ['5-502', 'Beban Operasional', 'Beban', 'Debet'],
  ];
  const insAkun = d.prepare('INSERT INTO akun VALUES (?,?,?,?)');
  akun.forEach((a) => insAkun.run(...a));

  // Tabel 3.2 Aturan Pemetaan Penjurnalan Otomatis
  const aturan: [string, string, string][] = [
    ['Penjualan tunai', '1-101', '4-401'],
    ['Penjualan kredit', '1-102', '4-401'],
    ['Penerimaan kas dari piutang', '1-101', '1-102'],
    ['Pembelian tunai', '1-103', '1-101'],
    ['Pembelian kredit', '1-103', '2-201'],
    ['Pembayaran utang', '2-201', '1-101'],
    ['Beban operasional tunai', '5-502', '1-101'],
    ['Setoran modal', '1-101', '3-301'],
  ];
  const insAturan = d.prepare('INSERT INTO aturan_jurnal (jenis_transaksi, akun_debet, akun_kredit) VALUES (?,?,?)');
  aturan.forEach((a) => insAturan.run(...a));

  const insUser = d.prepare('INSERT INTO pengguna (nama, surel, kata_sandi, peran) VALUES (?,?,?,?)');
  insUser.run('Ijlal Windhi Saputra', 'pemilik@siaku.id', 'pemilik123', 'pemilik');
  insUser.run('Staf Kasir', 'staf@siaku.id', 'staf123', 'staf');

  const insProduk = d.prepare('INSERT INTO produk (nama, harga_jual) VALUES (?,?)');
  [['Beras 5 kg', 75000], ['Minyak Goreng 2 L', 38000], ['Gula Pasir 1 kg', 17000], ['Telur 1 kg', 30000]].forEach(
    (p) => insProduk.run(p[0] as string, p[1] as number)
  );

  const insRelasi = d.prepare('INSERT INTO relasi (nama, jenis) VALUES (?,?)');
  [['Toko Berkah', 'Pelanggan'], ['Warung Bu Sri', 'Pelanggan'], ['CV Sumber Pangan', 'Pemasok'], ['UD Makmur Jaya', 'Pemasok']].forEach(
    (r) => insRelasi.run(r[0], r[1])
  );
}

export function rupiah(n: number): string {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(n || 0));
}

export function tanggalIndo(iso: string): string {
  const [y, m, dd] = iso.split('-');
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${dd} ${bulan[Number(m) - 1]} ${y}`;
}
