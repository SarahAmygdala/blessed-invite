'use client';
import { useEffect } from 'react';

/** Erreur inattendue dans l'espace client : message rassurant + réessayer. */
export default function EspaceError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <section className="cs-card" style={{ textAlign: 'center', padding: '2rem 1.2rem' }}>
      <h2 style={{ marginBottom: '0.5rem' }}>Oups, la page n’a pas pu se charger</h2>
      <p className="cs-hint">Vérifiez votre connexion internet puis réessayez. Vos invités et leurs réponses ne sont pas perdus.</p>
      <button className="cs-btn cs-btn-gold" onClick={reset} style={{ marginTop: '1rem' }}>
        Réessayer
      </button>
    </section>
  );
}
