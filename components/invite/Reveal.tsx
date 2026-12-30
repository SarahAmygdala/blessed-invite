'use client';
import { useEffect, useRef, useState } from 'react';

/** Fait apparaître son contenu en douceur quand il entre à l'écran. */
export default function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => {
      setVisible(true);
      obs.disconnect();
      window.removeEventListener('scroll', check);
    };
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) show();
      },
      { threshold: 0.15 },
    );
    // Filet de sécurité : l'observateur ne voit pas un bloc masqué par un clip-path ou par son parent.
    // Un bloc nettement entré dans l'écran s'affiche donc toujours, d'après sa seule position.
    const check = () => {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.1) show();
    };
    obs.observe(el);
    window.addEventListener('scroll', check, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', check);
    };
  }, []);

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
