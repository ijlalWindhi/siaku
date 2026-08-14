import { redirect } from 'next/navigation';
import { sesiSaatIni } from '@/lib/auth';
import FormMasuk from './FormMasuk';

export default async function Halaman() {
  if (await sesiSaatIni()) redirect('/');
  return (
    <div className="login-wrap">
      <div className="login-box">
        <h1>SIAKU</h1>
        <p className="sub">Sistem Informasi Akuntansi Usaha Kecil</p>
        <FormMasuk />
        <div className="akun-demo">
          <b>Akun demo</b>
          <div style={{ marginTop: 6 }}>
            Pemilik Usaha — <code>pemilik@siaku.id</code> / <code>pemilik123</code>
          </div>
          <div>
            Staf Kasir — <code>staf@siaku.id</code> / <code>staf123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
