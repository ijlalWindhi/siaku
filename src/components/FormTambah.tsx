'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

function Tombol({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? 'Menyimpan…' : label}</button>;
}

export default function FormTambah({
  aksi, label, children,
}: {
  aksi: (prev: unknown, form: FormData) => Promise<{ pesan: string }>;
  label: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useActionState(aksi, null as { pesan: string } | null);
  return (
    <form action={formAction}>
      {state?.pesan && (
        <div className={`alert ${state.pesan.includes('berhasil') ? 'ok' : 'err'}`}>{state.pesan}</div>
      )}
      {children}
      <Tombol label={label} />
    </form>
  );
}
