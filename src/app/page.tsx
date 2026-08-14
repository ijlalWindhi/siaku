import Link from 'next/link';
import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { db, rupiah, tanggalIndo } from '@/lib/db';
import { ringkasan } from '@/lib/jurnal';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const r = ringkasan();
  const terakhir = db()
    .prepare(
      `SELECT t.id_transaksi, t.tanggal, t.jenis_transaksi, t.total, t.keterangan
         FROM transaksi t ORDER BY t.id_transaksi DESC LIMIT 8`
    )
    .all() as { id_transaksi: number; tanggal: string; jenis_transaksi: string; total: number; keterangan: string }[];

  return (
    <Shell sesi={sesi} judul="Dasbor" aktif="/">
      <div className="note">
        Setiap transaksi yang dicatat pada sistem ini langsung dibentuk menjadi ayat jurnal oleh
        mesin penjurnalan otomatis, lalu dipindahbukukan ke buku besar tanpa proses manual.
      </div>

      <div className="grid k4" style={{ marginBottom: 20 }}>
        <div className="stat">
          <div className="label">Saldo Kas</div>
          <div className="value">{rupiah(r.kas)}</div>
        </div>
        <div className="stat">
          <div className="label">Total Pendapatan</div>
          <div className="value">{rupiah(r.pendapatan)}</div>
        </div>
        <div className="stat">
          <div className="label">Total Beban</div>
          <div className="value">{rupiah(r.beban)}</div>
        </div>
        <div className="stat">
          <div className="label">Laba Berjalan</div>
          <div className={`value ${r.laba >= 0 ? 'pos' : 'neg'}`}>{rupiah(r.laba)}</div>
        </div>
      </div>

      <div className="grid k3" style={{ marginBottom: 20 }}>
        <div className="stat">
          <div className="label">Piutang Usaha</div>
          <div className="value">{rupiah(r.piutang)}</div>
        </div>
        <div className="stat">
          <div className="label">Utang Usaha</div>
          <div className="value">{rupiah(r.utang)}</div>
        </div>
        <div className="stat">
          <div className="label">Jumlah Transaksi</div>
          <div className="value">{r.jumlahTransaksi}</div>
        </div>
      </div>

      <div className="card">
        <h2>Transaksi Terakhir</h2>
        <p className="hint">Delapan pencatatan terbaru beserta ayat jurnal yang terbentuk otomatis.</p>
        {terakhir.length === 0 ? (
          <div className="kosong">
            Belum ada transaksi. Mulai dari menu <Link href="/transaksi"><b>Pencatatan Transaksi</b></Link>.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jenis Transaksi</th>
                <th>Keterangan</th>
                <th className="num">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {terakhir.map((t) => (
                <tr key={t.id_transaksi}>
                  <td>{tanggalIndo(t.tanggal)}</td>
                  <td>{t.jenis_transaksi}</td>
                  <td>{t.keterangan || '—'}</td>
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
