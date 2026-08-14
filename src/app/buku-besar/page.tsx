import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { db, rupiah, tanggalIndo } from '@/lib/db';
import { saldoAkun } from '@/lib/jurnal';

export const dynamic = 'force-dynamic';

interface Mutasi {
  kode_akun: string; id_jurnal: number; tanggal: string;
  keterangan: string; debet: number; kredit: number;
}

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const akun = saldoAkun();
  const mutasi = db()
    .prepare(
      `SELECT dj.kode_akun, j.id_jurnal, j.tanggal, j.keterangan, dj.debet, dj.kredit
         FROM detail_jurnal dj
         JOIN jurnal j ON j.id_jurnal = dj.id_jurnal
     ORDER BY dj.kode_akun, j.id_jurnal`
    )
    .all() as Mutasi[];

  return (
    <Shell sesi={sesi} judul="Buku Besar" aktif="/buku-besar">
      <div className="note">
        Saldo setiap akun terbentuk dari akumulasi ayat jurnal yang telah dipindahbukukan secara
        otomatis, bukan dari perhitungan manual.
      </div>

      {akun.map((a) => {
        const m = mutasi.filter((x) => x.kode_akun === a.kode_akun);
        let berjalan = 0;
        return (
          <div className="card" key={a.kode_akun}>
            <h2>
              {a.kode_akun} — {a.nama_akun}{' '}
              <span className={`badge ${a.saldo_normal === 'Debet' ? 'debet' : 'kredit'}`}>
                {a.tipe_akun} · saldo normal {a.saldo_normal}
              </span>
            </h2>
            <p className="hint">Saldo akhir: <b>{rupiah(a.saldo)}</b></p>
            {m.length === 0 ? (
              <div className="kosong">Belum ada mutasi pada akun ini.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Tanggal</th><th>No. Jurnal</th><th>Keterangan</th>
                    <th className="num">Debet</th><th className="num">Kredit</th><th className="num">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {m.map((x, i) => {
                    berjalan += a.saldo_normal === 'Debet' ? x.debet - x.kredit : x.kredit - x.debet;
                    return (
                      <tr key={i}>
                        <td>{tanggalIndo(x.tanggal)}</td>
                        <td>JU-{String(x.id_jurnal).padStart(4, '0')}</td>
                        <td>{x.keterangan}</td>
                        <td className="num">{x.debet > 0 ? rupiah(x.debet) : ''}</td>
                        <td className="num">{x.kredit > 0 ? rupiah(x.kredit) : ''}</td>
                        <td className="num">{rupiah(berjalan)}</td>
                      </tr>
                    );
                  })}
                  <tr className="total">
                    <td colSpan={3}>Jumlah</td>
                    <td className="num">{rupiah(a.debet)}</td>
                    <td className="num">{rupiah(a.kredit)}</td>
                    <td className="num">{rupiah(a.saldo)}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </Shell>
  );
}
