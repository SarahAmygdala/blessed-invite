'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { startNavigationProgress } from '@/components/ui/navigation';

/** Bouton de déconnexion. `icon` : version compacte (icône seule, pour la barre du haut sur téléphone). */
export default function LogoutButton({ className = 'me-btn', icon = false }: { className?: string; icon?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={className}
      disabled={busy}
      aria-label="Se déconnecter"
      title="Se déconnecter"
      onClick={async () => {
        setBusy(true);
        startNavigationProgress();
        await fetch('/api/compte/deconnexion', { method: 'POST' }).catch(() => null);
        router.push('/connexion');
        router.refresh();
      }}
    >
      {icon ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 17l-5-5 5-5M5 12h11" />
        </svg>
      ) : busy ? (
        'Déconnexion…'
      ) : (
        'Se déconnecter'
      )}
    </button>
  );
}
