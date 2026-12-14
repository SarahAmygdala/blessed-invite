'use client';
import { useEffect, useState } from 'react';
import FallingPetals from './FallingPetals';
import { useInviteText } from './InviteLang';

interface Props {
  /** "Famille Rakoto" pour un lien personnel, sinon rien */
  recipient?: string;
  /** Gardé pour compatibilité : le cachet est désormais celui de l'image */
  monogram?: string;
  /** Gardé pour compatibilité : la consigne vient du dictionnaire (langue choisie) */
  label?: string;
  onOpen: () => void;
  /** Décor autour de l'enveloppe (grand écran), propre à chaque modèle. Par défaut : roses et pétales (« Pétales ») */
  decoration?: React.ReactNode;
  /** Consigne propre au modèle (ex. « Touchez la pastille… »). Par défaut : celle de l'enveloppe */
  hint?: string;
  /** Durée de l'ouverture (ms) avant que l'invitation prenne la place de l'enveloppe. Par défaut 2100 */
  duration?: number;
}

/**
 * Écran d'accueil : une enveloppe scellée d'un cachet de cire. Au toucher, le cachet se soulève et se détache,
 * puis les quatre rabats s'ouvrent en 3D l'un après l'autre et l'invitation apparaît derrière.
 * Ce clic sert aussi à lancer la musique (les navigateurs bloquent le son avant un geste de l'utilisateur).
 */
export default function Envelope({ recipient, onOpen, decoration, hint, duration = 2100 }: Props) {
  const { t } = useInviteText();
  const [phase, setPhase] = useState<'closed' | 'opening' | 'gone'>('closed');

  // Aperçu « vitrine » (?ouverte=1, ex. la page Mes événements) : l'invitation s'affiche déjà ouverte
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('ouverte') === '1') setPhase('gone');
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === 'gone' ? '' : 'hidden';
    // Signal pour les animations d'arrivée de l'accueil : donné quand l'enveloppe a fini de s'ouvrir
    // (avant, les animations se jouaient cachées derrière l'enveloppe et étaient finies à son départ)
    if (phase === 'gone') document.documentElement.dataset.inviteOpen = '1';
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  function open() {
    if (phase !== 'closed') return;
    setPhase('opening');
    onOpen();
    setTimeout(() => setPhase('gone'), duration);
  }

  if (phase === 'gone') return null;

  return (
    <div className={`envelope-screen ${phase === 'opening' ? 'is-opening' : ''}`}>
      {/* Décor autour de l'enveloppe (affiché sur grand écran seulement, selon le modèle) */}
      <span className="envelope-deco" aria-hidden="true">
        {decoration ?? (
          <>
            {/* Pétales du fond, qui tombent derrière l'enveloppe */}
            <FallingPetals count={18} seed={3} className="envelope-petals" />
            {/* eslint-disable @next/next/no-img-element */}
            <img className="envelope-deco-stem" src="/templates/roses/rose-stem.webp" alt="" loading="lazy" />
            <img className="envelope-deco-rose r1" src="/templates/roses/rose.webp" alt="" loading="lazy" />
            <img className="envelope-deco-rose r2" src="/templates/roses/rose.webp" alt="" loading="lazy" />
            <img className="envelope-deco-rose r3" src="/templates/roses/rose.webp" alt="" loading="lazy" />
            {/* eslint-enable @next/next/no-img-element */}
          </>
        )}
      </span>
      <button type="button" className="envelope" onClick={open} aria-label={t.envelopeOpen}>
        {/* L'image découpée en 4 rabats qui se rejoignent sous le cachet */}
        <span className="envelope-art" aria-hidden="true">
          <span className="envelope-flap flap-top" />
          <span className="envelope-flap flap-right" />
          <span className="envelope-flap flap-bottom" />
          <span className="envelope-flap flap-left" />
          <span className="envelope-seal" />
        </span>
        <span className="envelope-text">
          {recipient ? (
            <>
              <span className="envelope-kicker">{t.invitationFor}</span>
              <span className="envelope-recipient">{recipient}</span>
            </>
          ) : (
            <span className="envelope-kicker">{t.youreInvited}</span>
          )}
        </span>
        <span className="envelope-hint">{hint ?? t.envelopeHint}</span>
      </button>
    </div>
  );
}
