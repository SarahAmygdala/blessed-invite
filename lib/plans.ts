/**
 * Les 3 offres Blessed Invite. Toute l'application lit ces règles :
 * ce qui s'affiche sur l'invitation, ce que l'admin peut faire, la limite d'invités.
 */
export type PlanId = 'essentiel' | 'rsvp' | 'premium';

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  tagline: string;
  /** Un lien personnel par invité (sinon un seul lien partagé) */
  perGuestLinks: boolean;
  rsvp: boolean;
  qrTicket: boolean;
  tables: boolean;
  /** Nombre d'invitations (liens) incluses. 0 = pas de liste d'invités. */
  includedGuests: number;
  features: string[];
}

export const PLANS: Record<PlanId, Plan> = {
  essentiel: {
    id: 'essentiel',
    name: 'Essentiel',
    price: 60000,
    tagline: 'Une belle invitation, un seul lien à partager',
    perGuestLinks: false,
    rsvp: false,
    qrTicket: false,
    tables: false,
    includedGuests: 0,
    features: ['Invitation digitale animée', 'Un lien unique à partager', 'Programme, lieu et carte', 'Musique'],
  },
  rsvp: {
    id: 'rsvp',
    name: 'RSVP',
    price: 110000,
    tagline: 'Un lien personnel par invité, avec confirmation',
    perGuestLinks: true,
    rsvp: true,
    qrTicket: false,
    tables: false,
    includedGuests: 200,
    features: [
      'Tout l’Essentiel',
      'Lien personnel pour chaque invité',
      'Confirmation de présence (RSVP)',
      'Suivi : qui a ouvert, qui a répondu',
      'Jusqu’à 200 invitations',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 170000,
    tagline: 'RSVP + billet QR code pour l’entrée le jour J',
    perGuestLinks: true,
    rsvp: true,
    qrTicket: true,
    tables: true,
    includedGuests: 200,
    features: [
      'Toute l’offre RSVP',
      'Billet QR code par invité',
      'Contrôle des entrées le jour J',
      'Gestion des tables offerte',
      'Jusqu’à 200 invitations',
    ],
  },
};

/** Packs d'invitations en plus (offres RSVP et Premium) */
export const EXTRA_PACKS = [
  { guests: 100, price: 55000 },
  { guests: 200, price: 110000 },
] as const;

export function getPlan(id: PlanId): Plan {
  return PLANS[id] ?? PLANS.essentiel;
}

export function guestLimit(event: { plan: PlanId; extraGuests: number }): number {
  const plan = getPlan(event.plan);
  if (!plan.perGuestLinks) return 0;
  return plan.includedGuests + (event.extraGuests || 0);
}

/** Prix total d'une commande : offre + packs supplémentaires */
export function quote(planId: PlanId, packs100 = 0, packs200 = 0): number {
  const plan = getPlan(planId);
  if (!plan.perGuestLinks) return plan.price;
  return plan.price + packs100 * EXTRA_PACKS[0].price + packs200 * EXTRA_PACKS[1].price;
}

/** Packs nécessaires pour un nombre d'invitations donné (offres RSVP / Premium) */
export function packsFor(invitations: number): { packs100: number; packs200: number } {
  // Même prix par invitation pour les deux packs : on propose le moins de packs possible
  // (un reste de plus de 100 prend un pack de 200 plutôt que deux de 100).
  const extra = Math.max(0, invitations - 200);
  let packs200 = Math.floor(extra / 200);
  const rest = extra - packs200 * 200;
  let packs100 = 0;
  if (rest > 100) packs200 += 1;
  else if (rest > 0) packs100 = 1;
  return { packs100, packs200 };
}

export function extraGuestsOf(packs100: number, packs200: number): number {
  return packs100 * EXTRA_PACKS[0].guests + packs200 * EXTRA_PACKS[1].guests;
}

export function formatAr(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ar';
}
