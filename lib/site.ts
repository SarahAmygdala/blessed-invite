/**
 * Informations de l'entreprise affichées sur le site commercial.
 * ⚠️ À REMPLIR avec vos vraies coordonnées avant la mise en ligne.
 */
export const SITE = {
  name: 'Blessed Invite',
  /** Adresse publique du site (aperçus de partage, plan du site). À définir en production : NEXT_PUBLIC_SITE_URL */
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  tagline: 'Invitations digitales pour vos plus beaux moments',
  /** Numéro WhatsApp Business, format international sans + (ex. 261341234567) */
  whatsapp: '261340000000',
  phoneDisplay: '034 00 000 00',
  email: 'contact@exemple.mg',
  city: 'Antananarivo, Madagascar',
  socials: {
    facebook: 'https://facebook.com/',
    instagram: 'https://instagram.com/',
    tiktok: 'https://tiktok.com/',
  },
  /** Moyens de paiement affichés après la commande */
  paymentMethods: [
    { name: 'MVola', number: '034 00 000 00', holder: 'Nom du titulaire' },
    { name: 'Orange Money', number: '032 00 000 00', holder: 'Nom du titulaire' },
    { name: 'Airtel Money', number: '033 00 000 00', holder: 'Nom du titulaire' },
  ],
  /**
   * Délai de création annoncé (jours ouvrés). Laisser à null tant qu'il n'est pas confirmé :
   * le site dit alors « délai convenu avec vous sur WhatsApp » au lieu d'un chiffre.
   */
  deliveryDays: null as number | null,
};

export function whatsappLink(message?: string, phone = SITE.whatsapp) {
  return `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/**
 * Adresse à mettre dans les liens envoyés par e-mail (mot de passe oublié, alertes).
 * En production, toujours l'adresse officielle : l'adresse de la requête peut être falsifiée (en-tête Host)
 * et ferait partir le lien secret vers un autre site.
 */
export function siteOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'production') console.error('[site] NEXT_PUBLIC_SITE_URL manquant : liens des e-mails construits depuis la requête.');
  return new URL(req.url).origin;
}
