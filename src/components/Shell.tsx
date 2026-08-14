import Link from 'next/link';
import { aksiKeluar } from '@/lib/actions';
import type { Sesi } from '@/lib/auth';

const menuTransaksi = [
  { href: '/', label: 'Dasbor' },
  { href: '/transaksi', label: 'Pencatatan Transaksi' },
];
const menuLaporan = [
  { href: '/jurnal', label: 'Jurnal Umum' },
  { href: '/buku-besar', label: 'Buku Besar' },
  { href: '/neraca-saldo', label: 'Neraca Saldo' },
  { href: '/laba-rugi', label: 'Laporan Laba Rugi' },
];
const menuMaster = [
  { href: '/master/akun', label: 'Bagan Akun' },
  { href: '/master/produk', label: 'Data Produk' },
  { href: '/master/relasi', label: 'Data Relasi' },
  { href: '/pengguna', label: 'Pengguna' },
];

export default function Shell({
  sesi, judul, aktif, children,
}: { sesi: Sesi; judul: string; aktif: string; children: React.ReactNode }) {
  const item = (m: { href: string; label: string }) => (
    <Link key={m.href} href={m.href} className={`navlink${aktif === m.href ? ' active' : ''}`}>
      {m.label}
    </Link>
  );

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          SIAKU
          <small>Sistem Informasi Akuntansi Usaha Kecil</small>
        </div>
        <div className="navgroup">Transaksi</div>
        {menuTransaksi.map(item)}
        <div className="navgroup">Laporan Keuangan</div>
        {menuLaporan.map(item)}
        {sesi.peran === 'pemilik' && (
          <>
            <div className="navgroup">Data Induk</div>
            {menuMaster.map(item)}
          </>
        )}
      </aside>
      <div className="main">
        <header className="topbar">
          <h1>{judul}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="who">
              <b>{sesi.nama}</b>
              {sesi.peran === 'pemilik' ? 'Pemilik Usaha' : 'Staf Kasir / Admin'}
            </div>
            <form action={aksiKeluar}>
              <button className="ghost" type="submit">Keluar</button>
            </form>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
