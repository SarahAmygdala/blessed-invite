'use client';

/** Événement écouté par NavigationProgress pour démarrer la barre dorée */
export const NAV_START_EVENT = 'bi:navigation-start';

/** Démarre la barre de chargement : à appeler juste avant une redirection faite par le code (router.push, location.href). */
export function startNavigationProgress() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(NAV_START_EVENT));
}
