import Link from 'next/link';
import { wajibMasuk } from '@/lib/auth';
import Shell from '@/components/Shell';

export default async function Halaman() {
  const sesi = await wajibMasuk();
  return (
    <Shell sesi={sesi} judul="Akses Ditolak" aktif="">
      <div className="card">
        <h2>Menu ini tidak tersedia untuk peran Anda</h2>
        <p className="hint">
          Pengelolaan data induk dan pengguna hanya dapat diakses oleh Pemilik Usaha. Pembatasan ini
          merupakan penerapan pemisahan tugas sebagai unsur pengendalian internal.
        </p>
        <Link href="/"><button className="ghost">Kembali ke Dasbor</button></Link>
      </div>
    </Shell>
  );
}
