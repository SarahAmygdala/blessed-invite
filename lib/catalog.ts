import type { EventType } from './types';
import type { PlanId } from './plans';

/**
 * Catalogue affiché sur /modeles. Chaque fiche = un modèle visuel appliqué à un type d'événement,
 * avec une invitation de démonstration en direct.
 * Pour ajouter une fiche : créer l'événement de démo (isDemo: true) puis l'ajouter ici.
 * Tous les modèles sont disponibles avec toutes les offres : la page Modèles n'affiche aucune offre.
 * (suggestedPlan ne sert qu'à l'offre de l'invitation de démo.)
 */
export interface CatalogItem {
  id: string;
  template: string;
  type: EventType;
  name: string;
  description: string;
  /** Famille de style affichée sur la carte (Floral, Prestige…) */
  style: string;
  /** Une ligne courte sous le nom, sur la carte du catalogue */
  tagline: string;
  /** Badge « Nouveau » */
  isNew?: boolean;
  palette: string[];
  /** Lien de l'invitation de démo. Vide = "bientôt disponible" */
  demoPath?: string;
  suggestedPlan: PlanId;
}

export const CATALOG: CatalogItem[] = [
  {
    id: 'elegance-mariage',
    style: 'Romantique',
    tagline: 'Roses rouges et papier déchiré',
    template: 'elegance',
    type: 'mariage',
    name: 'Pétales',
    description: 'Rouge profond, roses et papier déchiré. Enveloppe au cachet de cire, pétales qui tombent, histoire du couple, photos et billet QR.',
    palette: ['#8E0D1D', '#F8F5F0', '#C8102E'],
    demoPath: '/e/rina-et-tojo?g=RAKOTO2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'hortensia-mariage',
    style: 'Floral',
    tagline: 'Sauge, filets dorés et fleurs blanches',
    template: 'hortensia',
    type: 'mariage',
    name: 'Hortensia',
    description: 'Vert sauge, filets dorés et fleurs blanches à l’aquarelle. Enveloppe au cachet crème, monogramme et photo du couple.',
    palette: ['#F7F4EC', '#66704A', '#B8975A'],
    demoPath: '/e/hasina-et-mamy?g=HASINA2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'boheme-mariage',
    style: 'Bohème',
    tagline: 'Terracotta, pampa et fleurs séchées',
    template: 'boheme',
    type: 'mariage',
    name: 'Bohème',
    description: 'Terracotta et or, fleurs séchées et pampa. Faire-part qui s’ouvre en deux volets, feuilles dorées qui tombent, photo en arche.',
    palette: ['#F4EDE3', '#B85C38', '#C79A52'],
    demoPath: '/e/lova-et-tsiry?g=LOVA2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'printemps-mariage',
    style: 'Floral',
    tagline: 'Fleurs des champs et lavande',
    template: 'printemps',
    type: 'mariage',
    name: 'Printemps',
    description: 'Fleurs des champs à l’aquarelle, rose poudré et lavande. Enveloppe au cachet doré, arche aux hirondelles, blason fleuri.',
    palette: ['#FCF9F6', '#C0708A', '#8B84BB'],
    demoPath: '/e/tiana-et-rado?g=TIANA2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'royal-mariage',
    style: 'Prestige',
    tagline: 'Bleu roi et sceau en diamant',
    template: 'royal',
    type: 'mariage',
    name: 'Royal',
    description: 'Bleu roi et feuille d’or. Enveloppe scellée d’un diamant, monogramme doré, programme sur un fil d’or.',
    palette: ['#0D2C80', '#E3C27A', '#061643'],
    demoPath: '/e/miora-et-andry?g=ROYAL2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'chocolat-mariage',
    style: 'Prestige',
    tagline: 'Chocolat et feuille d’or',
    template: 'chocolat',
    type: 'mariage',
    name: 'Chocolat',
    description: 'Brun chocolat et feuille d’or. Enveloppe scellée d’un diamant, monogramme doré, programme sur un fil d’or.',
    palette: ['#4A2413', '#E3C27A', '#1F0E07'],
    demoPath: '/e/nomena-et-fitia?g=CHOCO2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'onyx-mariage',
    style: 'Prestige',
    tagline: 'Noir anthracite et or',
    template: 'onyx',
    type: 'mariage',
    name: 'Onyx',
    description: 'Noir et gris anthracite, feuille d’or. Enveloppe scellée d’un diamant, monogramme doré, programme sur un fil d’or.',
    palette: ['#2A2B2E', '#E3C27A', '#0B0B0C'],
    demoPath: '/e/haja-et-lalaina?g=ONYX2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'minuit-mariage',
    style: 'Féerique',
    tagline: 'Conte de fées bleu nuit',
    isNew: true,
    template: 'minuit',
    type: 'mariage',
    name: 'Midnight',
    description: 'Conte de fées en bleu nuit et cristal. Rideau de scène qui s’ouvre, horloge de minuit, poussière d’étoiles, programme en chapitres.',
    palette: ['#0B1C44', '#9DB8E8', '#F1D9A8'],
    demoPath: '/e/fanja-et-tojo?g=MINUIT2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'velours-anniversaire',
    style: 'Glamour',
    tagline: 'Bordeaux, dentelle et champagne',
    isNew: true,
    template: 'velours',
    type: 'anniversaire',
    name: 'Velvet',
    description: 'Bordeaux, crème et champagne. Enveloppe à dentelle, papier déchiré qui se dévoile, velours, coupes de champagne et cadre fleuri.',
    palette: ['#5E1220', '#F1E6D3', '#C9A15B'],
    demoPath: '/e/tsiky-anniversaire?g=VELOURS27',
    suggestedPlan: 'premium',
  },
  {
    id: 'lanterne-anniversaire',
    style: 'Féerique',
    tagline: 'Lanternes, lilas et soleil doré',
    isNew: true,
    template: 'lanterne',
    type: 'anniversaire',
    name: 'Lanterns',
    description: 'Lilas, violet et or. Enveloppe au cachet de soleil, lanternes de papier qui s’envolent dans le ciel du soir, lys dorés.',
    palette: ['#3A2160', '#E9DDF4', '#D9A94E'],
    demoPath: '/e/mialy-anniversaire?g=LANTERNE27',
    suggestedPlan: 'premium',
  },
  {
    id: 'ivoire-anniversaire',
    style: 'Romantique',
    tagline: 'Ivoire, or et photos en plein écran',
    isNew: true,
    template: 'ivoire',
    type: 'anniversaire',
    name: 'Ivory',
    description: 'Ivoire, or et vert-or. Papier damassé, photos en plein écran qui défilent, carte qui sort du cachet de cire, cartes à coins rentrants cerclées d’or.',
    palette: ['#FBF7EE', '#B8913F', '#8E834B'],
    demoPath: '/e/hasina-anniversaire?g=IVOIRE27',
    suggestedPlan: 'premium',
  },
  {
    id: 'prestige-anniversaire',
    style: 'Prestige',
    tagline: 'Bleu nuit et portrait couronné',
    template: 'prestige',
    type: 'anniversaire',
    name: 'Prestige',
    description: 'Bleu nuit et or. Enveloppe ornementée au cachet de cire, portrait couronné, ballons et gâteau doré.',
    palette: ['#0A1E5E', '#E3C27A', '#050D2E'],
    demoPath: '/e/tahina-30-ans?g=PRESTIGE30',
    suggestedPlan: 'premium',
  },
  {
    id: 'eclat-anniversaire',
    style: 'Moderne',
    tagline: 'Argent, paillettes et chrome',
    template: 'eclat',
    type: 'anniversaire',
    name: 'Éclat',
    description: 'Argent et holographique. Pastille argentée qu’on décolle, mur de paillettes, verre dépoli, ballons chromés.',
    palette: ['#23252B', '#C4C8D0', '#DCCDFF'],
    demoPath: '/e/nathan-anniversaire?g=ECLAT2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'amalfi-anniversaire',
    style: 'Méditerranée',
    tagline: 'Citrons et rayures d’été',
    template: 'amalfi',
    type: 'anniversaire',
    name: 'Amalfi',
    description: 'Citrons à l’aquarelle, rayures jaunes et bleues. Faire-part au cadre ondulé, calendrier du mois, photos en arches.',
    palette: ['#3C4DB3', '#F2D35A', '#FFFBEA'],
    demoPath: '/e/fanilo-anniversaire?g=AMALFI2027',
    suggestedPlan: 'premium',
  },
  {
    id: 'festif-anniversaire',
    style: 'Festif',
    tagline: 'Confettis et couleurs vives',
    template: 'festif',
    type: 'anniversaire',
    name: 'Festif',
    description: 'Couleurs vives, confettis et ambiance fête.',
    palette: ['#FF6B6B', '#FFD93D', '#6BCB77'],
    suggestedPlan: 'rsvp',
  },
  {
    id: 'pastel-bapteme',
    style: 'Tendre',
    tagline: 'Nuages et tons doux',
    template: 'pastel',
    type: 'bapteme',
    name: 'Pastel',
    description: 'Tons doux, nuages et illustrations tendres.',
    palette: ['#DCEBFA', '#F9DDE5', '#FFF7E6'],
    suggestedPlan: 'rsvp',
  },
];
