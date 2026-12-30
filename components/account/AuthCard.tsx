'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Busy } from '@/components/ui/feedback';
import { startNavigationProgress } from '@/components/ui/navigation';
import AuthShell from './AuthShell';

interface Props {
  /** setup : créer son mot de passe (première ouverture) · login : se connecter */
  mode: 'setup' | 'login';
  /** Code du lien de l'espace (absent sur la page de connexion générale) */
  token?: string;
  /** E-mail connu (commande ou compte existant) : prérempli et verrouillé en création */
  email?: string;
  name?: string;
  /** Rappel de l'événement : « Mariage · Rina & Tojo » */
  eventLabel?: string;
  /** Après connexion : recharger la page (espace) ou aller vers une adresse */
  redirectTo?: string;
}

/**
 * Carte de création de mot de passe / connexion au compte client.
 * Le compte est lié à l'adresse e-mail : il regroupe tous les événements de cette adresse.
 */
export default function AuthCard({ mode: initialMode, token, email: initialEmail = '', name: initialName = '', eventLabel, redirectTo }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState(initialName);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const emailLocked = mode === 'setup' && !!initialEmail;
  const checks = [
    { ok: password.length >= 8, label: '8 caractères minimum' },
    { ok: /[a-zA-Z]/.test(password) && /\d/.test(password), label: 'une lettre et un chiffre' },
  ];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim()) return setError({ text: 'Indiquez votre adresse e-mail.', field: 'email' });
    if (!password) return setError({ text: 'Indiquez votre mot de passe.', field: 'password' });
    if (mode === 'setup' && checks.some((c) => !c.ok)) return setError({ text: 'Il faut 8 caractères minimum, avec une lettre et un chiffre.', field: 'password' });
    if (mode === 'setup' && password !== confirm) return setError({ text: 'Les deux mots de passe ne sont pas identiques.', field: 'confirm' });
    setBusy(true);
    const res = await fetch(mode === 'setup' ? '/api/compte/creer' : '/api/compte/connexion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, email, name, password }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
    if (!res?.ok) {
      setBusy(false);
      if (data.login) {
        // Un compte existe déjà avec cette adresse : on passe à la connexion
        setMode('login');
        if (data.email) setEmail(data.email);
        setPassword('');
        passRef.current?.focus();
      }
      return setError({ text: data.error || 'Une erreur est survenue.', field: data.field });
    }
    startNavigationProgress();
    if (redirectTo) router.push(redirectTo);
    router.refresh();
  }

  return (
    <AuthShell
      busy={busy}
      foot={
        mode === 'login' &&
        !token && (
          <>
            Pas encore d’invitation ? <Link href="/commander">Créer la mienne</Link>
          </>
        )
      }
    >
      <form className="au-form" onSubmit={submit} noValidate>
        <h1>{mode === 'setup' ? 'Bienvenue dans votre espace' : 'Ravis de vous revoir'}</h1>
        {eventLabel && <p className="au-event">{eventLabel}</p>}
        <p className="au-lead">
          {mode === 'setup'
            ? 'Pour protéger votre liste d’invités, créez votre mot de passe. Vous vous connecterez ensuite avec votre e-mail : tous vos événements y seront réunis.'
            : 'Connectez-vous pour retrouver tous vos événements.'}
        </p>

        <label className="au-field">
          <span>Adresse e-mail</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={emailLocked}
            className={`${emailLocked ? 'is-locked' : ''} ${error?.field === 'email' ? 'is-invalid' : ''}`}
            autoComplete="email"
            aria-invalid={error?.field === 'email'}
            required
          />
          {emailLocked && <small>L’adresse donnée lors de votre commande.</small>}
        </label>

        {mode === 'setup' && (
          <label className="au-field">
            <span>Votre nom</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} />
          </label>
        )}

        <label className="au-field">
          <span>{mode === 'setup' ? 'Choisissez un mot de passe' : 'Mot de passe'}</span>
          <div className="au-pass">
            <input
              ref={passRef}
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
              className={error?.field === 'password' ? 'is-invalid' : ''}
              aria-invalid={error?.field === 'password'}
              required
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              {show ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          {mode === 'setup' && (
            <ul className="au-checks">
              {checks.map((c) => (
                <li key={c.label} className={c.ok ? 'is-ok' : ''}>
                  {c.label}
                </li>
              ))}
            </ul>
          )}
        </label>

        {mode === 'setup' && (
          <label className="au-field">
            <span>Confirmez le mot de passe</span>
            <input
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className={error?.field === 'confirm' ? 'is-invalid' : ''}
              aria-invalid={error?.field === 'confirm'}
              required
            />
          </label>
        )}

        {error && (
          <p className="au-error" role="alert">
            {error.text}
          </p>
        )}

        <button type="submit" className="au-submit" disabled={busy} aria-busy={busy}>
          <Busy busy={busy} busyText={mode === 'setup' ? 'Création…' : 'Connexion…'}>
            {mode === 'setup' ? 'Créer mon mot de passe' : 'Se connecter'}
          </Busy>
        </button>

        <div className="au-links">
          {mode === 'login' ? (
            <Link href="/compte/oubli">Mot de passe oublié ?</Link>
          ) : (
            <button type="button" onClick={() => (setMode('login'), setError(null))}>
              J’ai déjà un compte
            </button>
          )}
        </div>
      </form>
    </AuthShell>
  );
}
