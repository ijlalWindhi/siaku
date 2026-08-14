import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIAKU — Sistem Informasi Akuntansi Usaha Kecil',
  description: 'Sistem informasi akuntansi berbasis cloud untuk UMKM dengan penjurnalan otomatis',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
