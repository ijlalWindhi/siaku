'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from './db';
import { catatTransaksi } from './jurnal';
import { buatSesi, hapusSesi, wajibMasuk, wajibPemilik } from './auth';

export async function aksiMasuk(_prev: unknown, form: FormData) {
  const surel = String(form.get('surel') ?? '').trim();
  const sandi = String(form.get('kata_sandi') ?? '');
  if (!surel || !sandi) return { pesan: 'Surel dan kata sandi wajib diisi.' };

  const u = db()
    .prepare('SELECT id_pengguna FROM pengguna WHERE surel = ? AND kata_sandi = ?')
    .get(surel, sandi) as { id_pengguna: number } | undefined;

  if (!u) return { pesan: 'Surel atau kata sandi tidak sesuai.' };
  await buatSesi(u.id_pengguna);
  redirect('/');
}

export async function aksiKeluar() {
  await hapusSesi();
  redirect('/login');
}

export async function aksiCatatTransaksi(_prev: unknown, form: FormData) {
  const s = await wajibMasuk();
  const idRelasi = String(form.get('id_relasi') ?? '');

  const hasil = catatTransaksi({
    tanggal: String(form.get('tanggal') ?? ''),
    jenisTransaksi: String(form.get('jenis_transaksi') ?? ''),
    total: Number(String(form.get('total') ?? '').replace(/[^\d]/g, '')),
    keterangan: String(form.get('keterangan') ?? ''),
    idPengguna: s.id_pengguna,
    idRelasi: idRelasi ? Number(idRelasi) : null,
  });

  if (!hasil.ok) return { ok: false as const, pesan: hasil.pesan };

  revalidatePath('/');
  revalidatePath('/transaksi');
  revalidatePath('/jurnal');
  revalidatePath('/buku-besar');
  revalidatePath('/neraca-saldo');
  revalidatePath('/laba-rugi');

  return {
    ok: true as const,
    pesan: `Transaksi tersimpan. Jurnal otomatis terbentuk: debet ${hasil.debet}, kredit ${hasil.kredit}.`,
  };
}

export async function aksiTambahAkun(_prev: unknown, form: FormData) {
  await wajibPemilik();
  const kode = String(form.get('kode_akun') ?? '').trim();
  const nama = String(form.get('nama_akun') ?? '').trim();
  const tipe = String(form.get('tipe_akun') ?? '');
  const saldo = String(form.get('saldo_normal') ?? '');
  if (!kode || !nama) return { pesan: 'Kode dan nama akun wajib diisi.' };
  try {
    db().prepare('INSERT INTO akun VALUES (?,?,?,?)').run(kode, nama, tipe, saldo);
  } catch {
    return { pesan: 'Kode akun sudah digunakan.' };
  }
  revalidatePath('/master/akun');
  return { pesan: `Akun ${kode} berhasil ditambahkan.` };
}

export async function aksiTambahProduk(_prev: unknown, form: FormData) {
  await wajibPemilik();
  const nama = String(form.get('nama') ?? '').trim();
  const harga = Number(String(form.get('harga_jual') ?? '').replace(/[^\d]/g, ''));
  if (!nama) return { pesan: 'Nama produk wajib diisi.' };
  db().prepare('INSERT INTO produk (nama, harga_jual) VALUES (?,?)').run(nama, harga || 0);
  revalidatePath('/master/produk');
  return { pesan: `Produk ${nama} berhasil ditambahkan.` };
}

export async function aksiTambahRelasi(_prev: unknown, form: FormData) {
  await wajibPemilik();
  const nama = String(form.get('nama') ?? '').trim();
  const jenis = String(form.get('jenis') ?? 'Pelanggan');
  if (!nama) return { pesan: 'Nama relasi wajib diisi.' };
  db().prepare('INSERT INTO relasi (nama, jenis) VALUES (?,?)').run(nama, jenis);
  revalidatePath('/master/relasi');
  return { pesan: `Relasi ${nama} berhasil ditambahkan.` };
}

export async function aksiTambahPengguna(_prev: unknown, form: FormData) {
  await wajibPemilik();
  const nama = String(form.get('nama') ?? '').trim();
  const surel = String(form.get('surel') ?? '').trim();
  const sandi = String(form.get('kata_sandi') ?? '');
  const peran = String(form.get('peran') ?? 'staf');
  if (!nama || !surel || !sandi) return { pesan: 'Seluruh kolom wajib diisi.' };
  try {
    db()
      .prepare('INSERT INTO pengguna (nama, surel, kata_sandi, peran) VALUES (?,?,?,?)')
      .run(nama, surel, sandi, peran);
  } catch {
    return { pesan: 'Surel sudah terdaftar.' };
  }
  revalidatePath('/pengguna');
  return { pesan: `Pengguna ${nama} berhasil ditambahkan.` };
}
