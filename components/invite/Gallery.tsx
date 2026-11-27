'use client';
import { useEffect, useState } from 'react';
import Reveal from './Reveal';
import FocusImg from './FocusImg';
import { useInviteText } from './InviteLang';

export const MAX_GALLERY = 5;

/**
 * Galerie de 1 à 5 photos en mosaïque. Un toucher ouvre la photo en plein écran
 * (glisser ou flèches pour passer à la suivante). Partagée par tous les modèles.
 */
export default function Gallery({ photos, focus = {} }: { photos: string[]; focus?: Record<string, string> }) {
  const { t } = useInviteText();
  const list = photos.slice(0, MAX_GALLERY);
  const [open, setOpen] = useState<number | null>(null);
  const [touchX, setTouchX] = useState<number | null>(null);

  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <div className={`gallery gallery-${list.length}`}>
        {list.map((src, i) => (
          <Reveal key={src + i} delay={i * 90} className={`gallery-cell gallery-cell-${i + 1}`}>
            <button className="gallery-btn" onClick={() => setOpen(i)} aria-label={t.enlarge(i + 1)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {/* Cadrage choisi par le client : la tête reste visible malgré le recadrage */}
              <FocusImg src={src} focus={focus[src]} fallback="50% 50%" loading="lazy" />
            </button>
          </Reveal>
        ))}
      </div>

      {open !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            setTouchX(null);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={list[open]} alt="" onClick={(e) => e.stopPropagation()} />
          {list.length > 1 && (
            <>
              <button className="lightbox-nav lightbox-prev" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label={t.prevPhoto}>
                ‹
              </button>
              <button className="lightbox-nav lightbox-next" onClick={(e) => (e.stopPropagation(), go(1))} aria-label={t.nextPhoto}>
                ›
              </button>
            </>
          )}
          <button className="lightbox-close" onClick={() => setOpen(null)} aria-label={t.close}>
            ×
          </button>
          <span className="lightbox-count">
            {open + 1} / {list.length}
          </span>
        </div>
      )}
    </>
  );
}
