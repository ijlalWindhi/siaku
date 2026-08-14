import { db } from './db';

/**
 * MesinJurnal — implementasi Gambar 3.6 (Diagram Aktivitas Penjurnalan Otomatis).
 *
 * Alur: validasi -> simpan transaksi -> baca aturan pemetaan -> bentuk ayat jurnal
 *       -> periksa keseimbangan debet & kredit -> simpan / batalkan + catat log galat.
 *
 * Seluruh langkah dibungkus satu transaksi basis data sehingga apabila
 * pemeriksaan keseimbangan gagal, tidak ada data cacat yang tersimpan.
 */

export type HasilJurnal =
  | { ok: true; idTransaksi: number; idJurnal: number; debet: string; kredit: string; nilai: number }
  | { ok: false; pesan: string };

export interface MasukanTransaksi {
  tanggal: string;
  jenisTransaksi: string;
  total: number;
  keterangan?: string;
  idPengguna: number;
  idRelasi?: number | null;
  rincian?: { idProduk: number; kuantitas: number; hargaSatuan: number }[];
}

export function catatTransaksi(m: MasukanTransaksi): HasilJurnal {
  const d = db();

  // --- Tahap 1: validasi kelengkapan dan format data ---
  if (!m.tanggal || !/^\d{4}-\d{2}-\d{2}$/.test(m.tanggal)) {
    return { ok: false, pesan: 'Tanggal transaksi belum diisi atau formatnya tidak sesuai.' };
  }
  if (!m.jenisTransaksi) {
    return { ok: false, pesan: 'Jenis transaksi belum dipilih.' };
  }
  if (!Number.isFinite(m.total) || m.total <= 0) {
    return { ok: false, pesan: 'Nominal transaksi harus berupa angka lebih besar dari nol.' };
  }

  const aturan = d
    .prepare('SELECT akun_debet, akun_kredit FROM aturan_jurnal WHERE jenis_transaksi = ?')
    .get(m.jenisTransaksi) as { akun_debet: string; akun_kredit: string } | undefined;

  if (!aturan) {
    return { ok: false, pesan: `Belum ada aturan pemetaan akun untuk jenis transaksi "${m.jenisTransaksi}".` };
  }

  try {
    const jalankan = d.transaction(() => {
      // --- Tahap 2: menyimpan data transaksi ---
      const t = d
        .prepare(
          `INSERT INTO transaksi (tanggal, jenis_transaksi, total, keterangan, id_pengguna, id_relasi)
           VALUES (?,?,?,?,?,?)`
        )
        .run(m.tanggal, m.jenisTransaksi, Math.round(m.total), m.keterangan ?? '', m.idPengguna, m.idRelasi ?? null);
      const idTransaksi = Number(t.lastInsertRowid);

      if (m.rincian?.length) {
        const insD = d.prepare(
          'INSERT INTO detail_transaksi (id_transaksi, id_produk, kuantitas, harga_satuan) VALUES (?,?,?,?)'
        );
        m.rincian.forEach((r) => insD.run(idTransaksi, r.idProduk, r.kuantitas, r.hargaSatuan));
      }

      // --- Tahap 3: membentuk ayat jurnal dari aturan pemetaan ---
      const nilai = Math.round(m.total);
      const ayat = [
        { kode: aturan.akun_debet, debet: nilai, kredit: 0 },
        { kode: aturan.akun_kredit, debet: 0, kredit: nilai },
      ];

      // --- Tahap 4: pemeriksaan keseimbangan debet = kredit ---
      const totalDebet = ayat.reduce((s, a) => s + a.debet, 0);
      const totalKredit = ayat.reduce((s, a) => s + a.kredit, 0);
      if (totalDebet !== totalKredit || totalDebet === 0) {
        throw new Error(
          `Ayat jurnal tidak seimbang (debet ${totalDebet}, kredit ${totalKredit}) untuk transaksi ${m.jenisTransaksi}.`
        );
      }

      // --- Tahap 5: menyimpan jurnal dan detail jurnal ---
      const j = d
        .prepare('INSERT INTO jurnal (id_transaksi, tanggal, keterangan) VALUES (?,?,?)')
        .run(idTransaksi, m.tanggal, m.keterangan?.trim() || m.jenisTransaksi);
      const idJurnal = Number(j.lastInsertRowid);

      const insDJ = d.prepare(
        'INSERT INTO detail_jurnal (id_jurnal, kode_akun, debet, kredit) VALUES (?,?,?,?)'
      );
      ayat.forEach((a) => insDJ.run(idJurnal, a.kode, a.debet, a.kredit));

      return { idTransaksi, idJurnal, nilai };
    });

    const hasil = jalankan();
    return {
      ok: true,
      idTransaksi: hasil.idTransaksi,
      idJurnal: hasil.idJurnal,
      debet: aturan.akun_debet,
      kredit: aturan.akun_kredit,
      nilai: hasil.nilai,
    };
  } catch (e) {
    const pesan = e instanceof Error ? e.message : 'Kesalahan tidak dikenal saat penjurnalan.';
    db().prepare('INSERT INTO log_galat (waktu, pesan) VALUES (?,?)').run(new Date().toISOString(), pesan);
    return { ok: false, pesan };
  }
}

/** Saldo buku besar per akun, dihitung dari akumulasi detail jurnal. */
export interface BarisAkun {
  kode_akun: string;
  nama_akun: string;
  tipe_akun: string;
  saldo_normal: string;
  debet: number;
  kredit: number;
  saldo: number;
}

export function saldoAkun(): BarisAkun[] {
  const rows = db()
    .prepare(
      `SELECT a.kode_akun, a.nama_akun, a.tipe_akun, a.saldo_normal,
              COALESCE(SUM(dj.debet),0)  AS debet,
              COALESCE(SUM(dj.kredit),0) AS kredit
         FROM akun a
    LEFT JOIN detail_jurnal dj ON dj.kode_akun = a.kode_akun
     GROUP BY a.kode_akun
     ORDER BY a.kode_akun`
    )
    .all() as Omit<BarisAkun, 'saldo'>[];

  return rows.map((r) => ({
    ...r,
    saldo: r.saldo_normal === 'Debet' ? r.debet - r.kredit : r.kredit - r.debet,
  }));
}

export function ringkasan() {
  const akun = saldoAkun();
  const cari = (k: string) => akun.find((a) => a.kode_akun === k)?.saldo ?? 0;
  const pendapatan = akun.filter((a) => a.tipe_akun === 'Pendapatan').reduce((s, a) => s + a.saldo, 0);
  const beban = akun.filter((a) => a.tipe_akun === 'Beban').reduce((s, a) => s + a.saldo, 0);
  const jml = db().prepare('SELECT COUNT(*) AS n FROM transaksi').get() as { n: number };
  return {
    kas: cari('1-101'),
    piutang: cari('1-102'),
    utang: cari('2-201'),
    pendapatan,
    beban,
    laba: pendapatan - beban,
    jumlahTransaksi: jml.n,
  };
}
