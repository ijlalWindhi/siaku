'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { aksiCatatTransaksi } from '@/lib/actions';

function Tombol() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? 'Memproses…' : 'Simpan & Jurnalkan'}</button>;
}

export default function FormTransaksi({
  jenis, relasi,
}: {
  jenis: { jenis_transaksi: string; akun_debet: string; akun_kredit: string }[];
  relasi: { id_relasi: number; nama: string; jenis: string }[];
}) {
  const [state, formAction] = useActionState(
    aksiCatatTransaksi,
    null as { ok: boolean; pesan: string } | null
  );
  const hariIni = new Date().toISOString().slice(0, 10);

  return (
    <div className="card">
      <h2>Formulir Transaksi</h2>
      <p className="hint">Isi empat kolom berikut, sistem yang menyusun ayat jurnalnya.</p>

      {state && <div className={`alert ${state.ok ? 'ok' : 'err'}`}>{state.pesan}</div>}

      <form action={formAction}>
        <div className="field">
          <label htmlFor="jenis_transaksi">Jenis Transaksi</label>
          <select id="jenis_transaksi" name="jenis_transaksi" required defaultValue="Penjualan tunai">
            {jenis.map((j) => (
              <option key={j.jenis_transaksi} value={j.jenis_transaksi}>{j.jenis_transaksi}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="tanggal">Tanggal</label>
          <input id="tanggal" name="tanggal" type="date" defaultValue={hariIni} required />
        </div>
        <div className="field">
          <label htmlFor="total">Nominal (Rp)</label>
          <input id="total" name="total" type="number" min="1" step="1" placeholder="500000" required />
        </div>
        <div className="field">
          <label htmlFor="id_relasi">Pelanggan / Pemasok (opsional)</label>
          <select id="id_relasi" name="id_relasi" defaultValue="">
            <option value="">— tidak dipilih —</option>
            {relasi.map((r) => (
              <option key={r.id_relasi} value={r.id_relasi}>{r.nama} ({r.jenis})</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="keterangan">Keterangan (opsional)</label>
          <input id="keterangan" name="keterangan" type="text" placeholder="Penjualan beras 5 karung" />
        </div>
        <Tombol />
      </form>
    </div>
  );
}
