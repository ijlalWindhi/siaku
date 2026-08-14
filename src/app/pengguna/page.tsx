import { wajibPemilik } from '@/lib/auth';
import Shell from '@/components/Shell';
import FormTambah from '@/components/FormTambah';
import { aksiTambahPengguna } from '@/lib/actions';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibPemilik();
  const pengguna = db()
    .prepare('SELECT id_pengguna, nama, surel, peran FROM pengguna ORDER BY id_pengguna')
    .all() as { id_pengguna: number; nama: string; surel: string; peran: string }[];

  return (
    <Shell sesi={sesi} judul="Pengelolaan Pengguna" aktif="/pengguna">
      <div className="note">
        Pembagian peran merupakan penerapan pemisahan tugas. Staf kasir hanya dapat mencatat
        transaksi, sedangkan pemilik usaha memiliki akses penuh terhadap data induk dan laporan.
      </div>
      <div className="grid k2">
        <div className="card">
          <h2>Daftar Pengguna</h2>
          <table>
            <thead><tr><th>No</th><th>Nama</th><th>Surel</th><th>Peran</th></tr></thead>
            <tbody>
              {pengguna.map((p) => (
                <tr key={p.id_pengguna}>
                  <td>{p.id_pengguna}</td><td>{p.nama}</td><td>{p.surel}</td>
                  <td><span className={`badge ${p.peran === 'pemilik' ? 'debet' : 'kredit'}`}>{p.peran}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Tambah Pengguna</h2>
          <FormTambah aksi={aksiTambahPengguna} label="Simpan Pengguna">
            <div className="field">
              <label htmlFor="nama">Nama</label>
              <input id="nama" name="nama" required />
            </div>
            <div className="field">
              <label htmlFor="surel">Surel</label>
              <input id="surel" name="surel" type="email" required />
            </div>
            <div className="field">
              <label htmlFor="kata_sandi">Kata Sandi</label>
              <input id="kata_sandi" name="kata_sandi" type="text" required />
            </div>
            <div className="field">
              <label htmlFor="peran">Peran</label>
              <select id="peran" name="peran" defaultValue="staf">
                <option value="staf">Staf Kasir / Admin</option>
                <option value="pemilik">Pemilik Usaha</option>
              </select>
            </div>
          </FormTambah>
        </div>
      </div>
    </Shell>
  );
}
