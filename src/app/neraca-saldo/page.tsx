import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { rupiah } from '@/lib/db';
import { saldoAkun } from '@/lib/jurnal';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const akun = saldoAkun();

  const baris = akun.map((a) => ({
    ...a,
    kolomDebet: a.saldo_normal === 'Debet' ? Math.max(a.saldo, 0) : Math.max(-a.saldo, 0),
    kolomKredit: a.saldo_normal === 'Kredit' ? Math.max(a.saldo, 0) : Math.max(-a.saldo, 0),
  }));
  const tD = baris.reduce((s, b) => s + b.kolomDebet, 0);
  const tK = baris.reduce((s, b) => s + b.kolomKredit, 0);

  return (
    <Shell sesi={sesi} judul="Neraca Saldo" aktif="/neraca-saldo">
      <div className="card">
        <h2>Neraca Saldo</h2>
        <p className="hint">Saldo akhir seluruh akun per tanggal hari ini.</p>
        <table>
          <thead>
            <tr>
              <th>Kode</th><th>Nama Akun</th><th>Tipe</th>
              <th className="num">Debet</th><th className="num">Kredit</th>
            </tr>
          </thead>
          <tbody>
            {baris.map((b) => (
              <tr key={b.kode_akun}>
                <td>{b.kode_akun}</td>
                <td>{b.nama_akun}</td>
                <td>{b.tipe_akun}</td>
                <td className="num">{b.kolomDebet ? rupiah(b.kolomDebet) : '—'}</td>
                <td className="num">{b.kolomKredit ? rupiah(b.kolomKredit) : '—'}</td>
              </tr>
            ))}
            <tr className="total">
              <td colSpan={3}>Total</td>
              <td className="num">{rupiah(tD)}</td>
              <td className="num">{rupiah(tK)}</td>
            </tr>
          </tbody>
        </table>
        <div className={`alert ${tD === tK ? 'ok' : 'err'}`} style={{ marginTop: 16, marginBottom: 0 }}>
          {tD === tK
            ? 'Total kolom debet sama dengan total kolom kredit. Pemindahbukuan berjalan tanpa selisih.'
            : `Terdapat selisih sebesar ${rupiah(Math.abs(tD - tK))} antara kolom debet dan kredit.`}
        </div>
      </div>
    </Shell>
  );
}
