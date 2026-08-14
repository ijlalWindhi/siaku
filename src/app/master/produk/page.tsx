import { wajibPemilik } from '@/lib/auth';
import Shell from '@/components/Shell';
import FormTambah from '@/components/FormTambah';
import { aksiTambahProduk } from '@/lib/actions';
import { db, rupiah } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Halaman() {
  const sesi = await wajibPemilik();
  const produk = db().prepare('SELECT * FROM produk ORDER BY nama').all() as {
    id_produk: number; nama: string; harga_jual: number;
  }[];

  return (
    <Shell sesi={sesi} judul="Data Produk" aktif="/master/produk">
      <div className="grid k2">
        <div className="card">
          <h2>Daftar Produk</h2>
          <p className="hint">Data induk barang dagangan.</p>
          <table>
            <thead><tr><th>No</th><th>Nama Produk</th><th className="num">Harga Jual</th></tr></thead>
            <tbody>
              {produk.map((p) => (
                <tr key={p.id_produk}>
                  <td>{p.id_produk}</td><td>{p.nama}</td>
                  <td className="num">{rupiah(p.harga_jual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Tambah Produk</h2>
          <p className="hint">Produk baru langsung tersedia pada pencatatan transaksi.</p>
          <FormTambah aksi={aksiTambahProduk} label="Simpan Produk">
            <div className="field">
              <label htmlFor="nama">Nama Produk</label>
              <input id="nama" name="nama" placeholder="Tepung Terigu 1 kg" required />
            </div>
            <div className="field">
              <label htmlFor="harga_jual">Harga Jual (Rp)</label>
              <input id="harga_jual" name="harga_jual" type="number" min="0" placeholder="12000" />
            </div>
          </FormTambah>
        </div>
      </div>
    </Shell>
  );
}
