import type { EventType } from '@/lib/types';

/**
 * Libellés de la section « histoire » selon l'événement :
 * « Notre histoire » n'a de sens que pour un couple (mariage, fiançailles).
 */
export function storyCopy(type: EventType, hosts: string[]) {
  const names = hosts.map((h) => h.trim()).filter(Boolean);
  const plural = names.length > 1;
  switch (type) {
    case 'mariage':
    case 'fiancailles':
      return {
        title: 'Notre histoire',
        hint: 'Racontez votre histoire en un ou plusieurs chapitres : la rencontre, la demande, le grand jour…',
        example: 'La rencontre',
      };
    case 'bapteme':
      return {
        title: names.length ? `L’histoire de ${names.join(' & ')}` : 'Son histoire',
        hint: `Racontez ${plural ? 'leur' : 'son'} histoire en quelques chapitres : l’attente, la naissance, les premiers mois…`,
        example: 'La naissance',
      };
    case 'anniversaire':
      return {
        title: plural ? 'Notre parcours' : 'Mon parcours',
        hint: 'Retracez quelques moments marquants : souvenirs, rencontres, grandes étapes…',
        example: 'Les premières années',
      };
    case 'reussite':
      return {
        title: plural ? 'Notre parcours' : 'Mon parcours',
        hint: 'Racontez le chemin parcouru : les études, les défis, la réussite…',
        example: 'Les années d’études',
      };
    default:
      return {
        title: plural ? 'Notre histoire' : 'Mon histoire',
        hint: 'Racontez cette histoire en un ou plusieurs chapitres…',
        example: 'Le début',
      };
  }
}
