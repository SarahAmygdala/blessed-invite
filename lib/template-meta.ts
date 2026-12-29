/** Nom et description des modèles (sans le code visuel : utilisable partout, y compris dans l'API). */
/** only : types d'événement autorisés pour ce modèle (absent = tous) */
export const TEMPLATE_META: Record<string, { name: string; description: string; only?: string[] }> = {
  elegance: {
    name: 'Pétales',
    description: 'Rouge profond, papier déchiré et roses. Mariage et fiançailles.',
    only: ['mariage', 'fiancailles'],
  },
  hortensia: {
    name: 'Hortensia',
    description: 'Vert sauge, filets dorés et fleurs blanches à l’aquarelle. Mariage, fiançailles, baptême.',
  },
  boheme: {
    name: 'Bohème',
    description: 'Terracotta et or, fleurs séchées et pampa à l’aquarelle, feuilles dorées. Mariage, fiançailles, anniversaire.',
  },
  printemps: {
    name: 'Printemps',
    description: 'Fleurs des champs à l’aquarelle, roses pâles, hirondelles et rubans roses. Mariage, fiançailles, baptême.',
  },
  royal: {
    name: 'Royal',
    description: 'Bleu roi et feuille d’or, diamants qui scintillent, monogramme doré. Mariage, fiançailles, soirée de gala.',
  },
  chocolat: {
    name: 'Chocolat',
    description: 'Brun chocolat et feuille d’or, diamants qui scintillent, monogramme doré. Mariage, fiançailles, anniversaire chic.',
  },
  onyx: {
    name: 'Onyx',
    description: 'Noir profond et gris anthracite, feuille d’or et diamants. Mariage, fiançailles, soirée de gala.',
  },
  prestige: {
    name: 'Prestige',
    description: 'Bleu nuit et or, ballons, gâteau doré et portrait couronné. Anniversaire, soirée chic.',
  },
  eclat: {
    name: 'Éclat',
    description: 'Argent et holographique : mur de paillettes, pastille argentée, ballons chromés. Anniversaire, soirée.',
  },
  amalfi: {
    name: 'Amalfi',
    description: 'L’été italien : citrons à l’aquarelle, rayures jaunes et bleues, bleu outremer. Anniversaire, garden-party.',
  },
  velours: {
    name: 'Velvet',
    description: 'Bordeaux, crème et champagne : enveloppe à dentelle, papier déchiré, velours, cadre fleuri. Anniversaire, soirée.',
  },
  lanterne: {
    name: 'Lanterns',
    description: 'Lilas, violet et or : enveloppe au cachet de soleil, lanternes qui s’envolent dans le ciel du soir, lys dorés. Anniversaire.',
  },
  ivoire: {
    name: 'Ivory',
    description: 'Ivoire, or et vert-or : papier damassé, photos en plein écran qui défilent, carte qui sort du cachet de cire, cartes à coins rentrants. Anniversaire.',
  },
  sylve: {
    name: 'Evergreen',
    description: 'Vert forêt et ivoire : enveloppe verte gaufrée de feuillages au cachet de cire ivoire, photo pleine page coupée en arc, grandes arches vertes. Mariage.',
  },
  minuit: {
    name: 'Midnight',
    description: 'Conte de fées : bleu nuit et cristal, rideau de scène, horloge de minuit, poussière d’étoiles. Mariage, fiançailles.',
  },
};
