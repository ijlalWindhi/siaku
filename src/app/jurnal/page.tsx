import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';
import { db, rupiah, tanggalIndo } from '@/lib/db';

export const dynamic = 'force-dynamic';

interface Baris {
  id_jurnal: number; tanggal: string; keterangan: string;
  kode_akun: string; nama_akun: string; debet: number; kredit: number;
}

export default async function Halaman() {
  const sesi = await wajibMasuk();
  const baris = db()
    .prepare(
      `SELECT j.id_jurnal, j.tanggal, j.keterangan, dj.kode_akun, a.nama_akun, dj.debet, dj.kredit
         FROM jurnal j
         JOIN detail_jurnal dj ON dj.id_jurnal = j.id_jurnal
         JOIN akun a ON a.kode_akun = dj.kode_akun
     ORDER BY j.id_jurnal DESC, dj.debet DESC`
    )
    .all() as Baris[];

  const totalD = baris.reduce((s, b) => s + b.debet, 0);
  const totalK = baris.reduce((s, b) => s + b.kredit, 0);

  const kelompok: Baris[][] = [];
  baris.forEach((b) => {
    const t = kelompok[kelompok.length - 1];
    if (t && t[0].id_jurnal === b.id_jurnal) t.push(b);
    else kelompok.push([b]);
  });

  return (
    <Shell sesi={sesi} judul="Jurnal Umum" aktif="/jurnal">
      <div className="note">
        Seluruh ayat jurnal di bawah ini terbentuk otomatis. Setiap transaksi menghasilkan tepat satu
        jurnal dengan sisi debet dan kredit yang selalu seimbang.
      </div>

      <div className="card">
        <h2>Daftar Ayat Jurnal</h2>
        <p className="hint">Diurutkan dari pencatatan terbaru.</p>
        {kelompok.length === 0 ? (
          <div className="kosong">Belum ada ayat jurnal. Catat transaksi terlebih dahulu.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Tanggal</th><th>No. Jurnal</th><th>Kode</th><th>Nama Akun</th>
                <th>Keterangan</th><th className="num">Debet</th><th className="num">Kredit</th>
              </tr>
            </thead>
            <tbody>
              {kelompok.map((g) =>
                g.map((b, i) => (
                  <tr key={`${b.id_jurnal}-${b.kode_akun}-${i}`}>
                    <td>{i === 0 ? tanggalIndo(b.tanggal) : ''}</td>
                    <td>{i === 0 ? `JU-${String(b.id_jurnal).padStart(4, '0')}` : ''}</td>
                    <td>{b.kode_akun}</td>
                    <td style={{ paddingLeft: b.kredit > 0 ? 28 : 10 }}>{b.nama_akun}</td>
                    <td>{i === 0 ? b.keterangan : ''}</td>
                    <td className="num">{b.debet > 0 ? rupiah(b.debet) : ''}</td>
                    <td className="num">{b.kredit > 0 ? rupiah(b.kredit) : ''}</td>
                  </tr>
                ))
              )}
              <tr className="total">
                <td colSpan={5}>Total</td>
                <td className="num">{rupiah(totalD)}</td>
                <td className="num">{rupiah(totalK)}</td>
              </tr>
            </tbody>
          </table>
        )}
        {kelompok.length > 0 && (
          <p className="hint" style={{ marginTop: 12, marginBottom: 0 }}>
            {totalD === totalK
              ? '✓ Total debet sama dengan total kredit — jurnal seimbang.'
              : '✗ Terdapat selisih antara total debet dan kredit.'}
          </p>
        )}
      </div>
    </Shell>
  );
}
