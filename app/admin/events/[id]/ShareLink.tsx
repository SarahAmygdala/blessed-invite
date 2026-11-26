'use client';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/components/ui/feedback';

export default function ShareLink({ path }: { path: string }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  const { toast } = useFeedback();
  useEffect(() => setUrl(window.location.origin + path), [path]);

  return (
    <div className="share-link">
      <input className="input" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Lien" />
      <button
        className="btn"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            toast('Lien copié');
            setTimeout(() => setCopied(false), 1500);
          } catch {
            toast('Copie impossible sur ce navigateur', 'error');
          }
        }}
      >
        {copied ? 'Copié ✓' : 'Copier'}
      </button>
    </div>
  );
}
