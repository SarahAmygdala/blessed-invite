'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV_START_EVENT } from './navigation';

/**
 * Fine barre dorée en haut de l'écran pendant le chargement d'une page :
 * démarre au clic sur un lien interne (ou à l'envoi d'un formulaire GET), s'arrête quand la nouvelle page s'affiche.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle');

  // Nouvelle page affichée : on termine la barre
  useEffect(() => {
    setState((s) => (s === 'running' ? 'done' : s));
    const t = setTimeout(() => setState((s) => (s === 'done' ? 'idle' : s)), 400);
    return () => clearTimeout(t);
  }, [pathname, search]);

  useEffect(() => {
    const start = () => setState('running');
    // Écoute en phase de capture : les <Link> de Next.js annulent le clic (preventDefault) pour naviguer
    // eux-mêmes ; en phase normale, le clic arrivait déjà « annulé » et la barre ne démarrait jamais.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
      // Même page (ancre ou lien actif) : pas de chargement
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    };
    const onSubmit = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement;
      if (!e.defaultPrevented && f.method.toLowerCase() === 'get' && f.action.startsWith(location.origin)) start();
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit);
    // Redirections faites par le code (après une action) : voir startNavigationProgress()
    window.addEventListener(NAV_START_EVENT, start);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit);
      window.removeEventListener(NAV_START_EVENT, start);
    };
  }, []);

  useEffect(() => {
    // Sécurité : ne jamais rester bloquée (lien annulé par la page, navigation échouée…)
    if (state !== 'running') return;
    const t = setTimeout(() => setState('idle'), 20000);
    return () => clearTimeout(t);
  }, [state]);

  return <div className={`ui-progress ${state === 'running' ? 'is-running' : state === 'done' ? 'is-done' : ''}`} aria-hidden="true" />;
}
