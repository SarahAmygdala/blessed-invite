'use client';
import { useEffect, useRef, useState } from 'react';
import { useInviteText } from './InviteLang';

/**
 * Contenu replié au-delà d'une hauteur (ex. une longue « Notre histoire ») :
 * un fondu en bas et un bouton « Voir la suite » / « Réduire ». Rien n'est replié si le texte est court.
 */
export default function SeeMore({ children, maxHeight = 520, className = '' }: { children: React.ReactNode; maxHeight?: number; className?: string }) {
  const { t } = useInviteText();
  const inner = useRef<HTMLDivElement>(null);
  const [tooLong, setTooLong] = useState(false);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(0);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => {
      setFull(el.scrollHeight);
      // Marge de 120 px : on ne replie pas pour quelques lignes seulement
      setTooLong(el.scrollHeight > maxHeight + 120);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxHeight]);

  const collapsed = tooLong && !open;
  return (
    <div className={`see-more ${collapsed ? 'is-collapsed' : ''} ${className}`}>
      <div className="see-more-body" style={tooLong ? { maxHeight: open ? full + 40 : maxHeight } : undefined}>
        <div ref={inner}>{children}</div>
      </div>
      {tooLong && (
        <button
          type="button"
          className="see-more-btn"
          aria-expanded={open}
          onClick={() => {
            if (open) inner.current?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setOpen((o) => !o);
          }}
        >
          {open ? t.seeLess : t.seeMore}
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d={open ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
          </svg>
        </button>
      )}
    </div>
  );
}
