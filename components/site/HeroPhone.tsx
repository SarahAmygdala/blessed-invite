'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

/**
 * Haut de l'accueil : un téléphone où cinq modèles s'ouvrent à tour de rôle.
 * Pétales, Bohème et Hortensia déplient leur enveloppe, Midnight tire son rideau,
 * Ivory plonge dans son cachet de cire,
 * et la lueur derrière le téléphone prend la couleur du modèle.
 * Tout est en CSS ; l'animation s'arrête quand le téléphone sort de l'écran.
 */
const SCENES = [
  { k: 'petales', id: 'elegance-mariage', name: 'Pétales', guest: 'Famille Rakoto', cover: '/site/hero-petales-enveloppe.webp' },
  { k: 'minuit', id: 'minuit-mariage', name: 'Midnight', guest: '', cover: '/site/hero-minuit-rideau.webp' },
  { k: 'boheme', id: 'boheme-mariage', name: 'Bohème', guest: 'Famille Rasoa', cover: '/site/hero-boheme-enveloppe.webp' },
  { k: 'hortensia', id: 'hortensia-mariage', name: 'Hortensia', guest: 'Famille Razafy', cover: '/site/hero-hortensia-enveloppe.webp' },
  { k: 'ivoire', id: 'ivoire-anniversaire', name: 'Ivory', guest: 'Famille Rakoto', cover: '/site/hero-ivoire-enveloppe.webp' },
] as const;
type Scene = (typeof SCENES)[number];
/** L'invitation ouverte de chaque modèle */
const openImage = (k: Scene['k']) => `/site/hero-${k}.webp`;

/** Ce qui cache l'invitation avant son ouverture */
function Cover({ s }: { s: Scene }) {
  if (s.k === 'minuit') {
    return (
      <>
        <span className="s-welcome-curtain is-left" />
        <span className="s-welcome-curtain is-right" />
      </>
    );
  }
  const to = (
    <span className="s-welcome-to">
      <small>Une invitation pour</small>
      {s.guest}
    </span>
  );
  if (s.k === 'ivoire') return <span className="s-welcome-photo">{to}</span>;
  return (
    <span className="s-welcome-env" style={{ ['--env' as string]: `url('${s.cover}')` }}>
      <i className="is-left" />
      <i className="is-right" />
      <i className="is-bottom" />
      <i className="is-top" />
      <img src={`/site/hero-${s.k}-cachet.webp`} alt="" className="s-welcome-seal" />
      {to}
    </span>
  );
}

export default function HeroPhone() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const scene = SCENES[n % SCENES.length];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Les images du modèle suivant sont prêtes avant son tour
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = SCENES[(n + 1) % SCENES.length];
    [openImage(next.k), next.cover].forEach((src) => (new Image().src = src));
  }, [n]);

  return (
    <div ref={ref} className="s-welcome-show" data-scene={scene.k}>
      <div className="s-welcome-crop">
        <Link href={`/modeles/${scene.id}`} className="s-welcome-phone" aria-label={`Découvrir le modèle ${scene.name}`}>
          <span className="s-welcome-screen" aria-hidden="true">
            {/* La scène précédente reste dessous pendant que la suivante apparaît */}
            {(n > 0 ? [n - 1, n] : [n]).map((i) => {
              const s = SCENES[i % SCENES.length];
              return (
                <span key={i} className={`s-welcome-scene is-${s.k} ${i > 0 ? 'is-next' : ''}`}>
                  <img
                    src={openImage(s.k)}
                    alt=""
                    className="s-welcome-invite"
                    onAnimationEnd={() => {
                      if (i === n) setN(n + 1);
                    }}
                  />
                  <Cover s={s} />
                </span>
              );
            })}
            {/* Reflet du verre et caméra */}
            <span className="s-welcome-glass" />
            <span key={`reflet-${n}`} className="s-welcome-shine" />
            <span className="s-welcome-island" />
          </span>
        </Link>
      </div>
      <span className="s-welcome-model" aria-hidden="true">
        <span>
          Modèle <em key={n}>{scene.name}</em>
        </span>
        {/* Où on en est dans la série */}
        <span className="s-welcome-steps">
          {SCENES.map((s, i) => (
            <i key={s.k} className={i === n % SCENES.length ? 'is-active' : ''} />
          ))}
        </span>
      </span>
    </div>
  );
}
