import type { EventRecord, Guest } from '@/lib/types';
import type { Plan } from '@/lib/plans';

/** Ce que reçoit chaque modèle d'invitation. Un modèle = un composant + sa feuille de style. */
export interface TemplateProps {
  event: EventRecord;
  plan: Plan;
  /** Présent seulement quand l'invité ouvre son lien personnel (?g=CODE) */
  guest: Guest | null;
  /** Aperçu (démo du catalogue, ou client/admin qui regarde son brouillon) : formulaire RSVP d'exemple, rien n'est enregistré */
  preview?: boolean;
}
