'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Busy } from '@/components/ui/feedback';
import { startNavigationProgress } from '@/components/ui/navigation';
import AuthShell from './AuthShell';

/** Étape 1 : demander le lien par e-mail */
export function ForgotForm() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/compte/oubli', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
    setBusy(false);
    if (!res?.ok) return setError(data.error || 'Une erreur est survenue.');
    setSent(true);
  }

  return (
    <AuthShell busy={busy}>
      <form className="au-form" onSubmit={submit}>
        <h1>Mot de passe oublié</h1>
        {sent ? (
          <p className="au-ok">
            Si un compte existe avec <strong>{email}</strong>, vous allez recevoir un e-mail avec un lien pour choisir un nouveau mot de passe (valable 1 heure). Pensez à regarder vos courriers indésirables.
          </p>
        ) : (
          <>
            <p className="au-lead">Indiquez l’adresse e-mail de votre compte : nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
            <label className="au-field">
              <span>Adresse e-mail</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </label>
            {error && (
              <p className="au-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="au-submit" disabled={busy} aria-busy={busy}>
              <Busy busy={busy} busyText="Envoi…">
                Recevoir le lien
              </Busy>
            </button>
          </>
        )}
        <div className="au-links">
          <Link href="/connexion">Retour à la connexion</Link>
        </div>
      </form>
    </AuthShell>
  );
}

/** Étape 2 : choisir le nouveau mot de passe depuis le lien */
export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ok = password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ok) return setError('Il faut 8 caractères minimum, avec une lettre et un chiffre.');
    if (password !== confirm) return setError('Les deux mots de passe ne sont pas identiques.');
    setBusy(true);
    setError('');
    const res = await fetch('/api/compte/reinitialiser', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, password }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
    if (!res?.ok) {
      setBusy(false);
      return setError(data.error || 'Une erreur est survenue.');
    }
    startNavigationProgress();
    router.push('/espace');
    router.refresh();
  }

  return (
    <AuthShell busy={busy}>
      <form className="au-form" onSubmit={submit}>
        <h1>Nouveau mot de passe</h1>
        <label className="au-field">
          <span>Nouveau mot de passe</span>
          <div className="au-pass">
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              {show ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          <small>8 caractères minimum, avec une lettre et un chiffre.</small>
        </label>
        <label className="au-field">
          <span>Confirmez le mot de passe</span>
          <input type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
        </label>
        {error && (
          <p className="au-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="au-submit" disabled={busy} aria-busy={busy}>
          <Busy busy={busy} busyText="Enregistrement…">
            Enregistrer et me connecter
          </Busy>
        </button>
        <div className="au-links">
          <Link href="/compte/oubli">Demander un nouveau lien</Link>
        </div>
      </form>
    </AuthShell>
  );
}
