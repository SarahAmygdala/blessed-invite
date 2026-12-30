import type { PlanId } from './plans';

export type EventType = 'mariage' | 'anniversaire' | 'bapteme' | 'reussite' | 'fiancailles' | 'autre';

export interface ProgramItem {
  time: string;
  title: string;
  place?: string;
  description?: string;
  /** Icône choisie par le client (voir lib/program-icons.ts) */
  icon?: string;
}

/** Une ligne de la section famille : "Parents de la mariée" → "M. et Mme Rakoto" */
export interface FamilyMember {
  role: string;
  names: string;
}

export interface Contact {
  name: string;
  /** Format international sans + ni espaces, ex. 261340000000 */
  phone: string;
}

/** Tout ce qui s'affiche sur l'invitation. Rempli à partir du formulaire client. */
export interface EventContent {
  /** Les personnes à l'honneur : ["Rina", "Tojo"] pour un mariage, ["Mialy"] pour un anniversaire */
  hosts: string[];
  /** Noms complets des personnes à l'honneur, même ordre que hosts : ["Rina Rakotomalala", "Tojo Andriamanana"] */
  hostsFull?: string[];
  /** Petite phrase au-dessus des noms : "Notre Mariage", "fête ses 30 ans"... */
  headline: string;
  /** Date et heure ISO avec fuseau, ex. 2027-06-12T14:00:00+03:00 */
  date: string;
  city: string;
  /** Message d'invitation, écrit par le client : "Nous avons la joie de vous inviter…" */
  intro: string;
  /** Citation (verset, poème, proverbe…) */
  quote?: { text: string; author?: string };
  /** Membres de la famille : parents, témoins, parrain, marraine… */
  family?: FamilyMember[];
  story?: { title: string; text: string }[];
  program: ProgramItem[];
  venue: { name: string; address: string; mapQuery?: string };
  /** Tenue : texte, palette (jusqu'à 6 couleurs) et jusqu'à 2 photos d'inspiration */
  dressCode?: {
    text: string;
    colors: string[];
    photos?: string[];
    /** Tissu associé à une couleur de la palette (code en majuscules → image) */
    fabrics?: Record<string, string>;
  };
  /** Photos du couple / de la personne à l'honneur (5 maximum affichées) */
  gallery?: string[];
  /** Cadrage choisi par le client pour chaque photo (adresse → point à garder visible, ex. "48% 22%" = la tête) */
  photoFocus?: Record<string, string>;
  gifts?: { text: string; details?: string };
  musicUrl?: string;
  /** Titre affiché de la musique (facultatif) : "Perfect — Ed Sheeran" */
  musicTitle?: string;
  rsvpDeadline?: string;
  contacts?: Contact[];
  closing?: string;
  /** Langue principale du contenu et langues proposées aux invités (sélecteur FR · MG · EN) */
  languages?: { main: InviteLang; offered: InviteLang[] };
  /** Textes du client traduits dans les autres langues (champ vide = texte de la langue principale) */
  translations?: Partial<Record<InviteLang, ContentTranslation>>;
}

export type InviteLang = 'fr' | 'mg' | 'en';

/** Traduction des textes libres. Les listes suivent l'ordre du contenu principal (même index). */
export interface ContentTranslation {
  headline?: string;
  intro?: string;
  closing?: string;
  quote?: string;
  quoteAuthor?: string;
  story?: { title?: string; text?: string }[];
  program?: { title?: string; place?: string; description?: string }[];
  family?: { role?: string }[];
  dressCode?: string;
  gifts?: string;
  giftsDetails?: string;
}

export interface EventRecord {
  id: string;
  slug: string;
  type: EventType;
  /** Identifiant du modèle visuel, voir lib/templates.ts */
  template: string;
  plan: PlanId;
  /** Invitations ajoutées en plus des 200 incluses (packs de 100 ou 200) */
  extraGuests: number;
  status: 'draft' | 'live';
  clientName: string;
  clientPhone?: string;
  /** E-mail du client : alertes quand un invité change sa réponse */
  clientEmail?: string;
  /** Alertes e-mail actives (par défaut oui dès qu'une adresse est connue) */
  emailAlerts?: boolean;
  content: EventContent;
  createdAt: string;
  /** Invitation de démonstration (catalogue) : les réponses RSVP ne sont pas enregistrées */
  isDemo?: boolean;
  /** Commande d'origine */
  orderId?: string;
  /** Code secret du lien de l'espace client (/espace/<code>) */
  clientToken?: string;
  /** Tables créées par le client (offre Premium) */
  tables?: TableDef[];
}

/** Une table du plan de salle. Les invités y sont placés par son nom (Guest.table). */
export interface TableDef {
  name: string;
  seats: number;
}

export type OrderStatus = 'new' | 'confirmed' | 'paid' | 'in_progress' | 'delivered' | 'cancelled';

/** Commande passée depuis le site (/commander). Remplace le Google Form. */
export interface Order {
  id: string;
  ref: string;
  status: OrderStatus;
  createdAt: string;
  plan: PlanId;
  packs100: number;
  packs200: number;
  total: number;
  template: string;
  eventType: EventType;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  hosts: string[];
  /** Noms complets, dans le même ordre que hosts */
  hostsFull?: string[];
  /** AAAA-MM-JJ */
  date: string;
  /** HH:MM */
  time: string;
  city: string;
  venueName: string;
  venueAddress?: string;
  programText?: string;
  inviteMessage?: string;
  quoteText?: string;
  quoteAuthor?: string;
  family?: FamilyMember[];
  storyText?: string;
  dressCode?: string;
  dressCodeColors?: string[];
  dressCodePhotos?: string[];
  photos?: string[];
  /** Musique envoyée par le client (MP3/M4A) */
  musicUrl?: string;
  /** Titre de la musique, ou chanson souhaitée si aucun fichier n'est envoyé */
  musicTitle?: string;
  giftsText?: string;
  /** Nombre d'invitations (foyers / liens) prévues par le client, offres RSVP et Premium */
  guestEstimate?: number;
  notes?: string;
  eventId?: string;
  /** Versements reçus (avance, solde…), du plus ancien au plus récent */
  payments?: Payment[];
  /** Date (AAAA-MM-JJ) à laquelle la commande a été entièrement payée */
  paidAt?: string;
  /** Date de livraison : publication de l'invitation (ISO) */
  deliveredAt?: string;
}

/** Un versement du client : une avance, un solde, ou le paiement complet. */
export interface Payment {
  id: string;
  amount: number;
  /** Date du versement, AAAA-MM-JJ */
  at: string;
  /** MVola, Orange Money, Espèces… */
  method?: string;
  note?: string;
  createdAt: string;
}

export type RsvpStatus = 'pending' | 'yes' | 'no';

/** Une "invitation" = un lien personnel. Elle peut couvrir plusieurs places (un couple, une famille). */
export interface Guest {
  id: string;
  eventId: string;
  token: string;
  name: string;
  maxSeats: number;
  status: RsvpStatus;
  seatsConfirmed: number;
  message?: string;
  table?: string;
  openedAt?: string;
  respondedAt?: string;
  checkedInAt?: string;
  createdAt: string;
  /** Réponses modifiées après une première réponse (la plus récente en dernier) */
  changes?: RsvpChange[];
  /** Le client a vu le dernier changement de réponse */
  changeSeen?: boolean;
}

/** Un invité qui change d'avis : Oui → Non, Non → Oui, ou un autre nombre de places. */
export interface RsvpChange {
  at: string;
  from: RsvpStatus;
  to: RsvpStatus;
  seatsFrom: number;
  seatsTo: number;
  /** Table quittée automatiquement : l'invité ne vient plus, ou sa table n'a plus la place */
  freedTable?: string;
  /** absent : ne vient plus · full : vient avec plus de monde et la table est pleine (à replacer) */
  reason?: 'absent' | 'full';
}

/**
 * Compte client : un e-mail + un mot de passe. Il regroupe tous les événements
 * dont l'e-mail client (EventRecord.clientEmail) est cette adresse.
 */
export interface Account {
  id: string;
  /** En minuscules */
  email: string;
  name: string;
  /** scrypt : sel:empreinte (hex) */
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
  /** Lien « mot de passe oublié » : empreinte du jeton et date d'expiration */
  resetTokenHash?: string;
  resetExpiresAt?: string;
  /** Augmente à chaque changement de mot de passe : les sessions des autres appareils deviennent invalides */
  sessionVersion?: number;
  passwordChangedAt?: string;
}

export interface NewGuest {
  name: string;
  maxSeats: number;
  table?: string;
}
