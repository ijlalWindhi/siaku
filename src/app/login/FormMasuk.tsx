'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { aksiMasuk } from '@/lib/actions';

function Tombol() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} style={{ width: '100%' }}>
      {pending ? 'Memeriksa…' : 'Masuk'}
    </button>
  );
}

export default function FormMasuk() {
  const [state, formAction] = useActionState(aksiMasuk, null as { pesan: string } | null);
  return (
    <form action={formAction}>
      {state?.pesan && <div className="alert err">{state.pesan}</div>}
      <div className="field">
        <label htmlFor="surel">Surel</label>
        <input id="surel" name="surel" type="email" defaultValue="pemilik@siaku.id" required />
      </div>
      <div className="field">
        <label htmlFor="kata_sandi">Kata Sandi</label>
        <input id="kata_sandi" name="kata_sandi" type="password" defaultValue="pemilik123" required />
      </div>
      <Tombol />
    </form>
  );
}
