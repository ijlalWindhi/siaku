import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { db, rupiah, tanggalIndo } from '@/lib/db';
import FormTransaksi from './FormTransaksi';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const jenis = db()
    .prepare('SELECT jenis_transaksi, akun_debet, akun_kredit FROM aturan_jurnal ORDER BY id_aturan')
    .all() as { jenis_transaksi: string; akun_debet: string; akun_kredit: string }[];
  const relasi = db().prepare('SELECT id_relasi, nama, jenis FROM relasi ORDER BY nama').all() as {
    id_relasi: number; nama: string; jenis: string;
  }[];
  const daftar = db()
    .prepare(
      `SELECT t.id_transaksi, t.tanggal, t.jenis_transaksi, t.total, t.keterangan,
              p.nama AS pencatat, r.nama AS relasi
         FROM transaksi t
         JOIN pengguna p ON p.id_pengguna = t.id_pengguna
    LEFT JOIN relasi r   ON r.id_relasi   = t.id_relasi
     ORDER BY t.id_transaksi DESC LIMIT 30`
    )
    .all() as {
      id_transaksi: number; tanggal: string; jenis_transaksi: string; total: number;
      keterangan: string; pencatat: string; relasi: string | null;
    }[];

  return (
    <Shell sesi={sesi} judul="Pencatatan Transaksi" aktif="/transaksi">
      <div className="note">
        Formulir ini tidak meminta Anda memilih akun debet maupun kredit. Penentuan akun sepenuhnya
        dilakukan sistem berdasarkan tabel aturan pemetaan penjurnalan otomatis.
      </div>

      <div className="grid k2">
        <FormTransaksi jenis={jenis} relasi={relasi} />

        <div className="card">
          <h2>Aturan Pemetaan Akun</h2>
          <p className="hint">Acuan yang dibaca mesin penjurnalan saat transaksi disimpan.</p>
          <table>
            <thead>
              <tr><th>Jenis Transaksi</th><th>Debet</th><th>Kredit</th></tr>
            </thead>
            <tbody>
              {jenis.map((j) => (
                <tr key={j.jenis_transaksi}>
                  <td>{j.jenis_transaksi}</td>
                  <td><span className="badge debet">{j.akun_debet}</span></td>
                  <td><span className="badge kredit">{j.akun_kredit}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Daftar Transaksi</h2>
        <p className="hint">Tiga puluh pencatatan terakhir.</p>
        {daftar.length === 0 ? (
          <div className="kosong">Belum ada transaksi yang dicatat.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>No</th><th>Tanggal</th><th>Jenis</th><th>Relasi</th>
                <th>Keterangan</th><th>Dicatat oleh</th><th className="num">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((t) => (
                <tr key={t.id_transaksi}>
                  <td>{t.id_transaksi}</td>
                  <td>{tanggalIndo(t.tanggal)}</td>
                  <td>{t.jenis_transaksi}</td>
                  <td>{t.relasi ?? '—'}</td>
                  <td>{t.keterangan || '—'}</td>
                  <td>{t.pencatat}</td>
                  <td className="num">{rupiah(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Shell>
  );
}
