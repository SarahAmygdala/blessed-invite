'use client';
import { useState } from 'react';
import { Busy } from '@/components/ui/feedback';
import { startNavigationProgress } from '@/components/ui/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return setError('Saisissez le mot de passe.');
    setError('');
    setBusy(true);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (!res?.ok) {
      setBusy(false);
      return setError(res ? 'Mot de passe incorrect.' : 'Pas de connexion : réessayez.');
    }
    startNavigationProgress();
    const next = new URLSearchParams(window.location.search).get('next');
    window.location.href = next && next.startsWith('/admin') ? next : '/admin';
  }

  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <h1 style={{ margin: 0 }}>Espace admin</h1>
        <input
          className="input"
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          autoComplete="current-password"
          aria-invalid={!!error}
          aria-label="Mot de passe"
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-gold" disabled={busy} aria-busy={busy}>
          <Busy busy={busy} busyText="Connexion…">
            Se connecter
          </Busy>
        </button>
      </form>
    </div>
  );
}
