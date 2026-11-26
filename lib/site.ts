/**
 * Informations de l'entreprise affichées sur le site commercial.
 * ⚠️ À REMPLIR avec vos vraies coordonnées avant la mise en ligne.
 */
export const SITE = {
  name: 'Blessed Invite',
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
  /** Délai de création annoncé (jours ouvrés) — à ajuster */
  deliveryDays: 3,
};

export function whatsappLink(message?: string, phone = SITE.whatsapp) {
  return `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}
