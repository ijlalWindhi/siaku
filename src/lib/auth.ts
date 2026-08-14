import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';

export interface Sesi {
  id_pengguna: number;
  nama: string;
  surel: string;
  peran: 'pemilik' | 'staf';
}

const NAMA_COOKIE = 'siaku_sesi';

export async function sesiSaatIni(): Promise<Sesi | null> {
  const c = await cookies();
  const id = c.get(NAMA_COOKIE)?.value;
  if (!id) return null;
  const u = db()
    .prepare('SELECT id_pengguna, nama, surel, peran FROM pengguna WHERE id_pengguna = ?')
    .get(Number(id)) as Sesi | undefined;
  return u ?? null;
}

/** Dipakai setiap halaman terlindungi. */
export async function wajibMasuk(): Promise<Sesi> {
  const s = await sesiSaatIni();
  if (!s) redirect('/login');
  return s;
}

/** Pembatasan hak akses berbasis peran (pemisahan tugas). */
export async function wajibPemilik(): Promise<Sesi> {
  const s = await wajibMasuk();
  if (s.peran !== 'pemilik') redirect('/tanpa-akses');
  return s;
}

export async function buatSesi(idPengguna: number) {
  const c = await cookies();
  c.set(NAMA_COOKIE, String(idPengguna), { httpOnly: true, sameSite: 'lax', path: '/' });
}

export async function hapusSesi() {
  const c = await cookies();
  c.delete(NAMA_COOKIE);
}
