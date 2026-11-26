'use client';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/components/ui/feedback';

/** Partager le lien de l'invitation : menu de partage du téléphone, sinon copie du lien. */
export default function ShareInvite({ path, title }: { path: string; title: string }) {
  const { toast } = useFeedback();
  const [url, setUrl] = useState(path);
  useEffect(() => setUrl(window.location.origin + path), [path]);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `Vous êtes invité(e) : ${title}`, url });
        return;
      } catch {
        /* partage annulé : on ne fait rien */
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Lien de l’invitation copié');
    } catch {
      toast('Copie impossible sur cet appareil', 'error');
    }
  }

  return (
    <button type="button" className="me-quick" onClick={share}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
      </svg>
      <span>Partager</span>
    </button>
  );
}
