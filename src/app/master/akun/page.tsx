import { wajibPemilik } from '@/lib/auth';
import Shell from '@/components/Shell';
import FormTambah from '@/components/FormTambah';
import { aksiTambahAkun } from '@/lib/actions';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibPemilik();
  const akun = db().prepare('SELECT * FROM akun ORDER BY kode_akun').all() as {
    kode_akun: string; nama_akun: string; tipe_akun: string; saldo_normal: string;
  }[];

  return (
    <Shell sesi={sesi} judul="Bagan Akun" aktif="/master/akun">
      <div className="grid k2">
        <div className="card">
          <h2>Daftar Akun</h2>
          <p className="hint">Bagan akun (chart of accounts) yang digunakan sistem.</p>
          <table>
            <thead>
              <tr><th>Kode</th><th>Nama Akun</th><th>Tipe</th><th>Saldo Normal</th></tr>
            </thead>
            <tbody>
              {akun.map((a) => (
                <tr key={a.kode_akun}>
                  <td>{a.kode_akun}</td>
                  <td>{a.nama_akun}</td>
                  <td>{a.tipe_akun}</td>
                  <td><span className={`badge ${a.saldo_normal === 'Debet' ? 'debet' : 'kredit'}`}>{a.saldo_normal}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2>Tambah Akun</h2>
          <p className="hint">Penambahan akun tidak memerlukan perubahan kode program.</p>
          <FormTambah aksi={aksiTambahAkun} label="Simpan Akun">
            <div className="field">
              <label htmlFor="kode_akun">Kode Akun</label>
              <input id="kode_akun" name="kode_akun" placeholder="5-503" required />
            </div>
            <div className="field">
              <label htmlFor="nama_akun">Nama Akun</label>
              <input id="nama_akun" name="nama_akun" placeholder="Beban Listrik" required />
            </div>
            <div className="field">
              <label htmlFor="tipe_akun">Tipe Akun</label>
              <select id="tipe_akun" name="tipe_akun" defaultValue="Beban">
                <option>Aset</option><option>Liabilitas</option><option>Ekuitas</option>
                <option>Pendapatan</option><option>Beban</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="saldo_normal">Saldo Normal</label>
              <select id="saldo_normal" name="saldo_normal" defaultValue="Debet">
                <option>Debet</option><option>Kredit</option>
              </select>
            </div>
          </FormTambah>
        </div>
      </div>
    </Shell>
  );
}
