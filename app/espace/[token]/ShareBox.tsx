'use client';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/components/ui/feedback';
import SendLocked from './SendLocked';

/** Lien à partager (offre Essentiel) : copier ou envoyer sur WhatsApp. Bloqué tant que l'invitation n'est pas publiée. */
export default function ShareBox({ path, title, draft = false }: { path: string; title: string; draft?: boolean }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  const { toast } = useFeedback();
  useEffect(() => setUrl(window.location.origin + path), [path]);

  if (draft) return <SendLocked text="Votre lien sera partageable dès la publication de l’invitation. En attendant, vous pouvez vérifier son aperçu." />;

  const message = `Vous êtes invités : ${title} ✨\nDécouvrez notre invitation :\n${url}`;

  return (
    <div className="cs-share">
      <input className="cs-input" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Lien de l’invitation" />
      <div className="cs-share-actions">
        <a className="cs-btn cs-btn-wa" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
          Partager sur WhatsApp
        </a>
        <button
          type="button"
          className="cs-btn cs-btn-outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              toast('Lien copié : collez-le dans WhatsApp, Facebook ou un SMS');
              setTimeout(() => setCopied(false), 1800);
            } catch {
              toast('Copie impossible : sélectionnez le lien et copiez-le à la main', 'error');
            }
          }}
        >
          {copied ? 'Lien copié ✓' : 'Copier le lien'}
        </button>
      </div>
    </div>
  );
}
