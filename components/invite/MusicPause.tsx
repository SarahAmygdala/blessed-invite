'use client';
import { useEffect } from 'react';

/**
 * Met la musique en pause quand l'invité quitte la page (WhatsApp, écran verrouillé, autre onglet)
 * et la reprend à son retour. Ne touche pas à une musique que l'invité a coupée lui-même.
 */
export default function MusicPause() {
  useEffect(() => {
    let paused: HTMLAudioElement[] = [];
    const onChange = () => {
      if (document.hidden) {
        paused = [...document.querySelectorAll('audio')].filter((a) => !a.paused);
        paused.forEach((a) => a.pause());
      } else {
        paused.forEach((a) => void a.play().catch(() => undefined));
        paused = [];
      }
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return null;
}
