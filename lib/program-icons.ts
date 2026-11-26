/**
 * Icônes proposées pour les étapes du programme (dessin au trait, 24 × 24).
 * Chaque forme : un chemin SVG « d », ou un cercle noté « c:cx,cy,r ».
 */
export const PROGRAM_ICONS: Record<string, { label: string; shapes: string[]; keywords: string[] }> = {
  rings: {
    label: 'Alliances',
    shapes: ['c:9,14,5', 'c:15,14,5', 'M10.5 5.5 12 3l1.5 2.5'],
    keywords: ['alliance', 'bague', 'echange', 'oui', 'vœux', 'voeux', 'fiancaille'],
  },
  church: {
    label: 'Église',
    shapes: ['M12 2v4M10 4h4', 'M6 21V11l6-5 6 5v10', 'M3 21h18', 'M10 21v-4a2 2 0 0 1 4 0v4'],
    keywords: ['eglise', 'religieu', 'messe', 'bapteme', 'temple', 'culte', 'benediction', 'fiangonana'],
  },
  townhall: {
    label: 'Mairie',
    shapes: ['M3 21h18', 'M4 10h16', 'M12 3 3 8h18z', 'M6 10v8M10 10v8M14 10v8M18 10v8', 'M4 18h16'],
    keywords: ['mairie', 'civil', 'hotel de ville', 'fokontany', 'officiel'],
  },
  welcome: {
    label: 'Accueil',
    shapes: ['M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17', 'M3 21h18', 'c:15,12,0.9'],
    keywords: ['accueil', 'arrivee', 'bienvenue', 'ouverture des portes', 'entree'],
  },
  cocktail: {
    label: 'Cocktail',
    shapes: ['M5 4h14l-7 8z', 'M12 12v8', 'M8 20h8', 'M15 4l2-2'],
    keywords: ['cocktail', 'aperitif', 'vin d honneur', 'apero', 'rafraichissement'],
  },
  champagne: {
    label: 'Toast',
    shapes: ['M8 3h4l-.5 6a2 2 0 0 1-3 0z', 'M10 11v8M7.5 19h5', 'M14.5 6.5l3.8-1.4 1 5.6a2 2 0 0 1-2.8 1z', 'M17 12l1.5 7M16 19.4l4-1'],
    keywords: ['toast', 'champagne', 'trinquer', 'discours et toast'],
  },
  dinner: {
    label: 'Repas',
    shapes: ['M7 3v8a2 2 0 0 0 2 2v8', 'M5 3v6M9 3v6', 'M17 21V3c-2 1-3 4-3 7h3'],
    keywords: ['diner', 'dejeuner', 'repas', 'buffet', 'menu', 'reception', 'sakafo'],
  },
  cake: {
    label: 'Gâteau',
    shapes: ['M4 21h16', 'M5 21v-6h14v6', 'M7 15v-4h10v4', 'M12 11V8', 'M12 5.5c.8-.8.8-1.7 0-2.5-.8.8-.8 1.7 0 2.5z'],
    keywords: ['gateau', 'piece montee', 'dessert', 'anniversaire', 'bougie'],
  },
  music: {
    label: 'Musique',
    shapes: ['M9 18V5l11-2v13', 'c:6.5,18,2.5', 'c:17.5,16,2.5'],
    keywords: ['musique', 'concert', 'chant', 'chorale', 'orchestre', 'groupe', 'hira'],
  },
  dance: {
    label: 'Soirée dansante',
    shapes: ['c:12,10,6', 'M12 4v12M6 10h12', 'M8 6.5l8 7M16 6.5l-8 7', 'M12 16v5'],
    keywords: ['danse', 'dansante', 'soiree', 'bal', 'dj', 'fete', 'disco', 'ouverture du bal'],
  },
  camera: {
    label: 'Photos',
    shapes: ['M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z', 'c:12,13.5,3.5'],
    keywords: ['photo', 'shooting', 'seance photo', 'souvenir'],
  },
  car: {
    label: 'Cortège',
    shapes: ['M5 16h14', 'M4 16v-3l2-5h12l2 5v3', 'c:7.5,17,1.8', 'c:16.5,17,1.8', 'M6.5 12h11'],
    keywords: ['cortege', 'voiture', 'depart', 'transport', 'navette', 'trajet'],
  },
  speech: {
    label: 'Discours',
    shapes: ['M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M6 11a6 6 0 0 0 12 0', 'M12 17v4M9 21h6'],
    keywords: ['discours', 'kabary', 'allocution', 'temoignage', 'parole'],
  },
  gift: {
    label: 'Cadeaux',
    shapes: ['M4 10h16v11H4z', 'M3 7h18v3H3z', 'M12 7v14', 'M12 7c-1.5-3-5-3-5-1s3 1 5 1zM12 7c1.5-3 5-3 5-1s-3 1-5 1z'],
    keywords: ['cadeau', 'present', 'remise', 'tombola'],
  },
  heart: {
    label: 'Cœur',
    shapes: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
    keywords: ['amour', 'coeur', 'couple', 'premiere danse'],
  },
  sun: {
    label: 'Journée',
    shapes: ['c:12,12,4', 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
    keywords: ['matin', 'journee', 'brunch', 'piscine', 'plage'],
  },
  moon: {
    label: 'Fin de soirée',
    shapes: ['M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'],
    keywords: ['fin', 'cloture', 'nuit', 'au revoir', 'depart des maries'],
  },
  star: {
    label: 'Moment fort',
    shapes: ['M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z'],
    keywords: ['surprise', 'animation', 'spectacle', 'feu d artifice', 'moment'],
  },
  graduation: {
    label: 'Diplôme',
    shapes: ['M2 9l10-5 10 5-10 5z', 'M6 11v5c3 2 9 2 12 0v-5', 'M22 9v6'],
    keywords: ['diplome', 'remise des diplomes', 'reussite', 'promotion', 'soutenance'],
  },
  clock: {
    label: 'Horaire',
    shapes: ['c:12,12,9', 'M12 7v5l3 2'],
    keywords: ['debut', 'rendez-vous', 'heure'],
  },
};

export const PROGRAM_ICON_IDS = Object.keys(PROGRAM_ICONS);
export const isProgramIcon = (v: unknown): v is string => typeof v === 'string' && v in PROGRAM_ICONS;

/** Icône proposée d'après le titre de l'étape (« Cérémonie religieuse » → église), sinon null */
export function suggestProgramIcon(title: string): string | null {
  const t = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’']/g, ' ');
  if (!t.trim()) return null;
  for (const [id, icon] of Object.entries(PROGRAM_ICONS)) {
    if (icon.keywords.some((k) => t.includes(k))) return id;
  }
  return null;
}
