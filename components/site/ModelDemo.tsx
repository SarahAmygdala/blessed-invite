'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import PhonePreview from '@/components/site/PhonePreview';

/**
 * Fiche modèle : la démo dans un téléphone, et un petit champ « Essayez avec vos prénoms ».
 * Les prénoms s'affichent dans la démo (via la page /apercu, qui reçoit la saisie par postMessage),
 * puis passent au formulaire de commande (?p1=…&p2=…).
 */
export default function ModelDemo({
  slug,
  template,
  type,
  couple,
  name,
  fullscreenHref,
  head,
  children,
}: {
  slug: string;
  template: string;
  type: string;
  couple: boolean;
  name: string;
  fullscreenHref: string;
  head: React.ReactNode;
  children: React.ReactNode;
}) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  // Au premier prénom tapé, la démo se recharge déjà ouverte pour montrer les noms tout de suite
  const [opened, setOpened] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const data = useRef({ host1: '', host2: '', eventType: type });
  data.current = { host1: p1, host2: couple ? p2 : '', eventType: type };

  const push = useCallback(() => {
    const frame = stageRef.current?.querySelector('iframe');
    frame?.contentWindow?.postMessage({ type: 'bi-live', data: data.current }, window.location.origin);
  }, []);
  useEffect(() => {
    const id = setTimeout(push, 120);
    return () => clearTimeout(id);
  }, [p1, p2, push]);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'bi-live-ready') push();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [push]);

  function change(set: (s: string) => void, value: string) {
    set(value.slice(0, 40));
    if (!opened && value.trim()) setOpened(true);
  }

  const qs = new URLSearchParams({ modele: template, type });
  if (p1.trim()) qs.set('p1', p1.trim());
  if (couple && p2.trim()) qs.set('p2', p2.trim());
  const orderHref = `/commander?${qs.toString()}`;
  const src = `/apercu/${slug}${opened ? '?ouverte=1' : ''}`;
  const typed = Boolean(p1.trim() || p2.trim());

  return (
    <div className="s-model-grid">
      <div className="s-model-stage" ref={stageRef}>
        <PhonePreview key={src} src={src} title={`Démo du modèle ${name}`} width={320} live />
        <p className="s-model-hint">{opened ? 'Faites défiler pour découvrir toute l’invitation.' : 'Touchez l’enveloppe puis faites défiler, comme vos invités.'}</p>
      </div>

      <div className="s-model-info">
        {head}

        <div className="s-try">
          <p className="s-try-title">Essayez avec {couple ? 'vos prénoms' : 'votre prénom'}</p>
          <div className={`s-try-fields ${couple ? 'is-two' : ''}`}>
            <input
              className="s-input"
              value={p1}
              onChange={(e) => change(setP1, e.target.value)}
              placeholder={couple ? 'Prénom 1' : 'Votre prénom'}
              aria-label={couple ? 'Premier prénom' : 'Prénom'}
              autoComplete="off"
            />
            {couple && (
              <>
                <span className="s-try-amp" aria-hidden="true">
                  &amp;
                </span>
                <input
                  className="s-input"
                  value={p2}
                  onChange={(e) => change(setP2, e.target.value)}
                  placeholder="Prénom 2"
                  aria-label="Second prénom"
                  autoComplete="off"
                />
              </>
            )}
          </div>
          <small>{typed ? 'Regardez : la démo est déjà à votre nom.' : 'La démo se met à votre nom, instantanément.'}</small>
        </div>

        <div className="s-model-actions">
          <Link href={orderHref} className="s-btn s-btn-gold">
            {typed ? 'Continuer ma commande' : 'Choisir ce modèle'}
          </Link>
          <a href={fullscreenHref} target="_blank" rel="noreferrer" className="s-btn s-btn-outline">
            Plein écran
          </a>
        </div>
        {children}
      </div>
    </div>
  );
}
