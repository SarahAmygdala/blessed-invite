/**
 * Témoignages affichés dans « Ce que nous faisons ».
 * N'ajouter que de VRAIS avis de clients, recopiés mot pour mot et avec leur accord.
 * Tant que la liste est vide, le bloc n'apparaît pas sur le site.
 */
export interface Testimonial {
  /** Les mots du client */
  quote: string;
  /** Son prénom ou « Prénom & Prénom » */
  name: string;
  /** L'événement : « Mariage, août 2026 »… */
  event: string;
}

export const TESTIMONIALS: Testimonial[] = [];
