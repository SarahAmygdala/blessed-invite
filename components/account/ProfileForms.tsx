'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Busy, useFeedback } from '@/components/ui/feedback';

async function send(url: string, method: string, body: object) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
  return { ok: !!res?.ok, data };
}

/** Modifier son nom */
export function NameForm({ name: initial }: { name: string }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="pf-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const { ok, data } = await send('/api/compte/profil', 'PATCH', { name });
        setBusy(false);
        if (!ok) return toast(data.error || 'Enregistrement impossible', 'error');
        toast('Nom enregistré');
        router.refresh();
      }}
    >
      <label className="au-field">
        <span>Votre nom</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" required />
      </label>
      <button type="submit" className="pf-btn" disabled={busy || !name.trim() || name.trim() === initial} aria-busy={busy}>
        <Busy busy={busy} busyText="Enregistrement…">
          Enregistrer
        </Busy>
      </button>
    </form>
  );
}

/** Changer son mot de passe (mot de passe actuel requis) */
export function PasswordForm() {
  const { toast } = useFeedback();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [done, setDone] = useState(false);
  const checks = [
    { ok: next.length >= 8, label: '8 caractères minimum' },
    { ok: /[a-zA-Z]/.test(next) && /\d/.test(next), label: 'une lettre et un chiffre' },
    { ok: !!next && next === confirm, label: 'confirmation identique' },
  ];
  const type = show ? 'text' : 'password';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next !== confirm) return setError({ text: 'Les deux nouveaux mots de passe ne sont pas identiques.', field: 'confirm' });
    setBusy(true);
    const { ok, data } = await send('/api/compte/mot-de-passe', 'POST', { current, next });
    setBusy(false);
    if (!ok) return setError({ text: data.error || 'Changement impossible.', field: data.field });
    setCurrent('');
    setNext('');
    setConfirm('');
    setDone(true);
    toast('Mot de passe modifié');
  }

  return (
    <form className="pf-form" onSubmit={submit}>
      {done && (
        <p className="au-ok" role="status">
          Mot de passe modifié. Vous restez connecté ici ; les autres appareils devront se reconnecter.
        </p>
      )}
      <label className="au-field">
        <span>Mot de passe actuel</span>
        <div className="au-pass">
          <input
            type={type}
            value={current}
            onChange={(e) => (setCurrent(e.target.value), setDone(false))}
            autoComplete="current-password"
            className={error?.field === 'current' ? 'is-invalid' : ''}
            required
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}>
            {show ? 'Masquer' : 'Afficher'}
          </button>
        </div>
        <small>
          Oublié ? <Link href="/compte/oubli">Recevoir un lien par e-mail</Link>
        </small>
      </label>
      <label className="au-field">
        <span>Nouveau mot de passe</span>
        <input type={type} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" className={error?.field === 'next' ? 'is-invalid' : ''} required />
      </label>
      <label className="au-field">
        <span>Confirmez le nouveau mot de passe</span>
        <input type={type} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className={error?.field === 'confirm' ? 'is-invalid' : ''} required />
      </label>
      <ul className="au-checks">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'is-ok' : ''}>
            {c.label}
          </li>
        ))}
      </ul>
      {error && (
        <p className="au-error" role="alert">
          {error.text}
        </p>
      )}
      <button type="submit" className="pf-btn pf-btn-dark" disabled={busy || !current || checks.some((c) => !c.ok)} aria-busy={busy}>
        <Busy busy={busy} busyText="Modification…">
          Changer le mot de passe
        </Busy>
      </button>
    </form>
  );
}
