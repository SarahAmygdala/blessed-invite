'use client';
import Link from 'next/link';
import { useEffect } from 'react';

/** Erreur inattendue dans l'admin : message clair + réessayer, sans perdre la navigation. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="wrap">
      <div className="card adm-error">
        <h1>Un problème est survenu</h1>
        <p className="hint">La page n’a pas pu se charger. Vos données ne sont pas perdues.</p>
        {error.digest && <p className="hint">Code : {error.digest}</p>}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="btn btn-gold" onClick={reset}>
            Réessayer
          </button>
          <Link className="btn" href="/admin">
            Tableau de bord
          </Link>
        </div>
      </div>
    </main>
  );
}
