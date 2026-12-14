import type { MetadataRoute } from 'next';
import { CATALOG } from '@/lib/catalog';
import { SITE } from '@/lib/site';

/** Plan du site pour Google : les pages publiques et la fiche de chaque modèle */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, '');
  const pages = [
    { path: '/', priority: 1 },
    { path: '/modeles', priority: 0.9 },
    { path: '/offres', priority: 0.8 },
    { path: '/commander', priority: 0.7 },
  ];
  return [
    ...pages.map((p) => ({ url: base + p.path, changeFrequency: 'weekly' as const, priority: p.priority })),
    ...CATALOG.filter((c) => c.demoPath).map((c) => ({ url: `${base}/modeles/${c.id}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
  ];
}
