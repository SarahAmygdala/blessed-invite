import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

/** Le site s'installe comme une appli sur le téléphone (« Ajouter à l'écran d'accueil ») */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.tagline,
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F6F1E7',
    theme_color: '#0E0C0B',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Mon espace', url: '/compte' },
      { name: 'Commander', url: '/commander' },
      { name: 'Modèles', url: '/modeles' },
    ],
  };
}
