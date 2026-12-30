'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import './auth.css';

/** Ce que le client retrouve dans son espace (colonne de gauche, sur ordinateur) */
const INSIDE = ['Votre invitation, telle que vos invités la voient', 'Les réponses, dès qu’elles arrivent', 'Vos invités, vos tables et le jour J'];

/**
 * Décor commun des pages de compte (connexion, création, mot de passe oublié) :
 * une carte qui sort de son enveloppe, dans la nuit et la poussière d'or du site.
 */
export default function AuthShell({ children, busy = false, foot }: { children: React.ReactNode; busy?: boolean; foot?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // Curseur dans le premier champ vide, sans faire défiler la page ; pas au doigt (le clavier cacherait la carte)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const inputs = [...(ref.current?.querySelectorAll('input') ?? [])];
    inputs.find((i) => !i.readOnly && !i.value)?.focus({ preventScroll: true });
  }, []);
  return (
    <main ref={ref} className={`au-page ${busy ? 'is-busy' : ''}`}>
      <Link href="/" className="au-logo">
        Blessed Invite
      </Link>
      <div className="au-layout">
        <div className="au-side">
          <p className="au-side-title">
            Tout votre événement, <em>au même endroit</em>
          </p>
          <ul>
            {INSIDE.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="au-main">
          <div className="au-env">
            {/* Le dos de l'enveloppe et son rabat ouvert, derrière la carte */}
            <svg className="au-env-back" viewBox="0 0 480 300" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 130 L222 8 Q240 -2 258 8 L480 130 V300 H0Z" />
            </svg>
            <div className="au-card">{children}</div>
            {/* La poche, devant la carte, et son cachet */}
            <svg className="au-env-front" viewBox="0 0 480 170" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="au-pli-g" x1="0" y1="0" x2="1" y2="0.6">
                  <stop offset="0" stopColor="#7a2338" />
                  <stop offset="1" stopColor="#4d1120" />
                </linearGradient>
                <linearGradient id="au-pli-d" x1="1" y1="0" x2="0" y2="0.6">
                  <stop offset="0" stopColor="#6d1d31" />
                  <stop offset="1" stopColor="#470f1d" />
                </linearGradient>
                <linearGradient id="au-pli-b" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#84283f" />
                  <stop offset="1" stopColor="#5b1628" />
                </linearGradient>
              </defs>
              <path d="M0 0 L250 98 L0 170Z" fill="url(#au-pli-g)" />
              <path d="M480 0 L230 98 L480 170Z" fill="url(#au-pli-d)" />
              <path d="M0 170 L222 82 Q240 75 258 82 L480 170Z" fill="url(#au-pli-b)" />
              <path className="au-env-line" d="M0 0 L226 88 M480 0 L254 88 M0 170 L222 82 Q240 75 258 82 L480 170" />
            </svg>
            <svg className="au-seal" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <radialGradient id="au-cire" cx="0.36" cy="0.28" r="0.85">
                  <stop offset="0" stopColor="#fbebbd" />
                  <stop offset="0.45" stopColor="#d5a855" />
                  <stop offset="1" stopColor="#8d6425" />
                </radialGradient>
              </defs>
              <path d="M50 4c9-3 15 4 23 7s15 4 18 13-1 15 1 24 5 16-1 24-14 8-20 14-11 12-21 10-14-6-23-7-17-1-21-10 2-16 0-25-6-16-1-24 13-9 19-15S41 7 50 4Z" fill="url(#au-cire)" />
              <circle cx="50" cy="50" r="31" fill="none" stroke="#7d5820" strokeOpacity="0.55" strokeWidth="2" />
              <circle cx="50" cy="51.4" r="31" fill="none" stroke="#fff3cf" strokeOpacity="0.6" strokeWidth="1" />
              <text x="50" y="62.6" className="au-seal-hi">B</text>
              <text x="50" y="61.5">B</text>
            </svg>
          </div>
          {foot && <div className="au-foot">{foot}</div>}
        </div>
      </div>
    </main>
  );
}
