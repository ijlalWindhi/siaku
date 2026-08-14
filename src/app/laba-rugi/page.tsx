import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { rupiah } from '@/lib/db';
import { saldoAkun } from '@/lib/jurnal';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const akun = saldoAkun();
  const pendapatan = akun.filter((a) => a.tipe_akun === 'Pendapatan');
  const beban = akun.filter((a) => a.tipe_akun === 'Beban');
  const tp = pendapatan.reduce((s, a) => s + a.saldo, 0);
  const tb = beban.reduce((s, a) => s + a.saldo, 0);
  const laba = tp - tb;

  const bulan = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  return (
    <Shell sesi={sesi} judul="Laporan Laba Rugi" aktif="/laba-rugi">
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18 }}>LAPORAN LABA RUGI</h2>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>Periode {bulan}</div>
        </div>

        <table>
          <tbody>
            <tr><th colSpan={3}>PENDAPATAN</th></tr>
            {pendapatan.map((a) => (
              <tr key={a.kode_akun}>
                <td style={{ width: 110 }}>{a.kode_akun}</td>
                <td>{a.nama_akun}</td>
                <td className="num" style={{ width: 180 }}>{rupiah(a.saldo)}</td>
              </tr>
            ))}
            <tr className="total"><td colSpan={2}>Total Pendapatan</td><td className="num">{rupiah(tp)}</td></tr>

            <tr><th colSpan={3} style={{ paddingTop: 18 }}>BEBAN</th></tr>
            {beban.map((a) => (
              <tr key={a.kode_akun}>
                <td>{a.kode_akun}</td>
                <td>{a.nama_akun}</td>
                <td className="num">{rupiah(a.saldo)}</td>
              </tr>
            ))}
            <tr className="total"><td colSpan={2}>Total Beban</td><td className="num">{rupiah(tb)}</td></tr>

            <tr className="total" style={{ fontSize: 15 }}>
              <td colSpan={2}>{laba >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH'}</td>
              <td className="num" style={{ color: laba >= 0 ? 'var(--ok)' : 'var(--danger)' }}>
                {rupiah(Math.abs(laba))}
              </td>
            </tr>
          </tbody>
        </table>

        <p className="hint" style={{ marginTop: 16, marginBottom: 0 }}>
          Laporan disusun langsung dari saldo akun bertipe Pendapatan dan Beban pada neraca saldo,
          sehingga dapat dihasilkan kapan saja tanpa proses penyusunan manual.
        </p>
      </div>
    </Shell>
  );
}
