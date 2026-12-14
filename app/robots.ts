import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

/** Les moteurs de recherche indexent le site commercial, jamais les invitations, billets ni espaces privés */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/e/', '/billet', '/recu', '/espace', '/compte', '/connexion', '/admin', '/api/', '/apercu/', '/commander/merci'] },
    sitemap: `${SITE.url.replace(/\/$/, '')}/sitemap.xml`,
  };
}
