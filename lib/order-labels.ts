import type { OrderStatus } from './types';

/** Limites du formulaire de commande (partagées navigateur / serveur) */
export const MAX_PHOTOS = 5;
export const MAX_DRESS_PHOTOS = 2;
export const MAX_DRESS_COLORS = 6;
export const MAX_FAMILY = 10;

/** Rôles proposés dans le formulaire selon le type d'événement */
export const FAMILY_SUGGESTIONS: Record<string, string[]> = {
  mariage: ['Parents de la mariée', 'Parents du marié', 'Témoins', 'Garçons d’honneur', 'Demoiselles d’honneur'],
  fiancailles: ['Parents de la fiancée', 'Parents du fiancé'],
  bapteme: ['Parents', 'Parrain', 'Marraine', 'Grands-parents'],
  anniversaire: ['Parents', 'Conjoint(e)', 'Enfants'],
  reussite: ['Parents', 'Frères et sœurs'],
  autre: ['Parents', 'Famille'],
};

/** Libellés des statuts de commande (utilisables côté navigateur). */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Nouvelle',
  confirmed: 'Confirmée',
  paid: 'Payée',
  in_progress: 'En création',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

/** Statuts où le client a payé (« Payée » et toutes les étapes qui suivent). */
export const PAID_STATUSES: OrderStatus[] = ['paid', 'in_progress', 'delivered'];
export const isPaid = (s: OrderStatus) => PAID_STATUSES.includes(s);

/** Couleur du badge de statut (classes .ost-*) */
export const ORDER_STATUS_TONE: Record<OrderStatus, string> = {
  new: 'ost-new',
  confirmed: 'ost-confirmed',
  paid: 'ost-paid',
  in_progress: 'ost-progress',
  delivered: 'ost-delivered',
  cancelled: 'ost-cancelled',
};
