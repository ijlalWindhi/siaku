import { wajibPemilik } from '@/lib/auth';
import Shell from '@/components/Shell';
import FormTambah from '@/components/FormTambah';
import { aksiTambahRelasi } from '@/lib/actions';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibPemilik();
  const relasi = db().prepare('SELECT * FROM relasi ORDER BY jenis, nama').all() as {
    id_relasi: number; nama: string; jenis: string;
  }[];

  return (
    <Shell sesi={sesi} judul="Data Relasi" aktif="/master/relasi">
      <div className="grid k2">
        <div className="card">
          <h2>Daftar Relasi</h2>
          <p className="hint">Pelanggan dan pemasok yang terhubung dengan transaksi.</p>
          <table>
            <thead><tr><th>No</th><th>Nama</th><th>Jenis</th></tr></thead>
            <tbody>
              {relasi.map((r) => (
                <tr key={r.id_relasi}>
                  <td>{r.id_relasi}</td><td>{r.nama}</td>
                  <td><span className="badge">{r.jenis}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Tambah Relasi</h2>
          <p className="hint">Relasi bersifat opsional pada pencatatan transaksi.</p>
          <FormTambah aksi={aksiTambahRelasi} label="Simpan Relasi">
            <div className="field">
              <label htmlFor="nama">Nama</label>
              <input id="nama" name="nama" placeholder="Toko Sejahtera" required />
            </div>
            <div className="field">
              <label htmlFor="jenis">Jenis</label>
              <select id="jenis" name="jenis" defaultValue="Pelanggan">
                <option>Pelanggan</option><option>Pemasok</option>
              </select>
            </div>
          </FormTambah>
        </div>
      </div>
    </Shell>
  );
}
