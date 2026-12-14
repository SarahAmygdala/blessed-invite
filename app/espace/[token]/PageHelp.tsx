'use client';
import { useEffect, useState } from 'react';

/**
 * « Comment ça marche ? » en haut d'une page de l'espace : 3 étapes simples.
 * Le client peut le replier (« J'ai compris ») : on s'en souvient sur cet appareil,
 * et un petit bouton permet de le rouvrir.
 */
export default function PageHelp({ id, title, steps }: { id: string; title: string; steps: React.ReactNode[] }) {
  const key = `bi-aide-${id}`;
  // null tant qu'on ne sait pas (évite un clignotement au chargement)
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setOpen(localStorage.getItem(key) !== 'vu');
    } catch {
      setOpen(true);
    }
  }, [key]);

  function toggle(next: boolean) {
    setOpen(next);
    try {
      if (next) localStorage.removeItem(key);
      else localStorage.setItem(key, 'vu');
    } catch {}
  }

  if (open === null) return null;
  if (!open) {
    return (
      <button type="button" className="cs-help-reopen" onClick={() => toggle(true)}>
        <span aria-hidden="true">?</span> Comment ça marche ?
      </button>
    );
  }
  return (
    <section className="cs-help" aria-label={title}>
      <div className="cs-help-head">
        <strong>{title}</strong>
        <button type="button" onClick={() => toggle(false)}>
          J’ai compris
        </button>
      </div>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            <b>{i + 1}</b>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
