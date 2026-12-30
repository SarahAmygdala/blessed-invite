import type { EventRecord, Guest, Order } from '@/lib/types';

/** Photos des couples des démos de mariage (public/couples) */
const couplePhotos = (...names: string[]) => names.map((n) => `/couples/${n}.webp`);
/** Où sont les visages sur chaque photo, pour qu'aucun recadrage ne les coupe */
const COUPLE_FOCUS: Record<string, string> = {
  '/couples/rose-1.webp': '48% 28%',
  '/couples/rose-2.webp': '66% 29%',
  '/couples/rose-3.webp': '57% 29%',
  '/couples/rubis-1.webp': '60% 38%',
  '/couples/rubis-2.webp': '50% 27%',
  '/couples/rubis-3.webp': '62% 35%',
  '/couples/rubis-4.webp': '48% 32%',
  '/couples/cacao-1.webp': '50% 27%',
  '/couples/cacao-2.webp': '52% 23%',
  '/couples/cacao-3.webp': '48% 26%',
  '/couples/cacao-4.webp': '52% 23%',
  '/couples/ivoire-1.webp': '66% 22%',
  '/couples/ivoire-2.webp': '51% 33%',
  '/couples/ivoire-3.webp': '59% 24%',
  '/couples/ivoire-4.webp': '52% 17%',
  '/couples/ivoire-5.webp': '52% 23%',
  '/couples/blush-1.webp': '53% 21%',
  '/couples/blush-2.webp': '69% 20%',
  '/couples/blush-3.webp': '57% 32%',
  '/couples/blush-4.webp': '54% 33%',
};

/** Photos des démos d'anniversaire (public/anniversaires), avec la place du visage */
const birthdayPhotos = (...numbers: number[]) => ({
  gallery: numbers.map((n) => `/anniversaires/homme-${n}.webp`),
  photoFocus: {
    '/anniversaires/homme-1.webp': '55% 20%',
    '/anniversaires/homme-2.webp': '58% 28%',
    '/anniversaires/homme-3.webp': '52% 22%',
    '/anniversaires/homme-4.webp': '32% 12%',
  },
});

/**
 * Données de démonstration. Les événements isDemo servent d'exemples dans le catalogue du site :
 * les visiteurs peuvent tester le RSVP sans que rien ne soit enregistré.
 */
export function demoSeed(): { events: EventRecord[]; guests: Guest[]; orders: Order[] } {
  const now = new Date().toISOString();

  const wedding: EventRecord = {
    id: 'evt-demo-mariage',
    slug: 'rina-et-tojo',
    type: 'mariage',
    template: 'elegance',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Rina & Tojo',
    // Espace client de démonstration : /espace/ESPACEDEMO27
    clientToken: 'ESPACEDEMO27',
    tables: [
      { name: 'Table 1 — Famille', seats: 8 },
      { name: 'Table 2 — Collègues', seats: 8 },
      { name: 'Table 3 — Amis', seats: 8 },
    ],
    createdAt: now,
    content: {
      musicUrl: '/musiques/petales.m4a',
      musicTitle: 'Pétales de rose',
      hosts: ['Rina', 'Tojo'],
      headline: 'Notre Mariage',
      date: '2027-06-12T14:00:00+03:00',
      city: 'Antananarivo',
      intro:
        'Avec la bénédiction de nos familles, nous avons la joie de vous convier à notre mariage. Votre présence rendra ce jour encore plus beau.',
      quote: { text: 'L’amour est patient, l’amour est plein de bonté. Il excuse tout, il croit tout, il espère tout.', author: '1 Corinthiens 13' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Rakotomalala' },
        { role: 'Parents du marié', names: 'M. et Mme Andriamanana' },
        { role: 'Témoins', names: 'Hanta & Mamy' },
        { role: 'Demoiselles d’honneur', names: 'Fara, Lalao & Voary' },
      ],
      story: [
        { title: 'La rencontre', text: 'Un dimanche après le culte, une conversation qui ne devait durer que cinq minutes…' },
        { title: 'La demande', text: 'Au coucher du soleil, face au lac, une question et une réponse : oui.' },
        { title: 'Le grand jour', text: 'Et maintenant, nous voulons partager ce moment avec vous.' },
      ],
      program: [
        { time: '14:00', title: 'Cérémonie religieuse', place: 'Église FJKM Ambohitantely' },
        { time: '16:30', title: 'Séance photo & cocktail', place: 'Jardin de la réception' },
        { time: '18:30', title: 'Dîner & soirée', place: 'Salle de réception', description: 'Entrée sur présentation du billet QR' },
      ],
      venue: {
        name: 'Domaine des Jacarandas',
        address: 'Route d’Ambohidratrimo, Antananarivo',
        mapQuery: 'Ambohidratrimo, Antananarivo, Madagascar',
      },
      dressCode: {
        text: 'Tenue de soirée. Mesdames en robe longue, messieurs en costume noir. Nos couleurs : rouge, bordeaux et ivoire.',
        colors: ['#A30F2C', '#6E1838', '#EFE4CF', '#17181C'],
        photos: ['/tenues/cortege-bordeaux.webp'],
        fabrics: { '#A30F2C': '/tenues/satin-rouge.webp', '#6E1838': '/tenues/satin-bordeaux.webp', '#EFE4CF': '/tenues/satin-ivoire.webp' },
      },
      gallery: couplePhotos('rubis-2', 'rubis-1', 'rubis-3', 'rubis-4'),
      photoFocus: COUPLE_FOCUS,
      gifts: {
        text: 'Votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent, une urne sera à disposition.',
        details: 'Mvola : 034 00 000 00 (Rina)',
      },
      rsvpDeadline: '2027-05-15T23:59:00+03:00',
      contacts: [
        { name: 'Rina', phone: '261340000000' },
        { name: 'Tojo', phone: '261330000000' },
      ],
      closing: 'Nous avons hâte de célébrer avec vous.',
    },
  };

  const birthday: EventRecord = {
    id: 'evt-demo-anniv',
    slug: 'mialy-30-ans',
    type: 'anniversaire',
    template: 'elegance',
    plan: 'essentiel',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Mialy',
    createdAt: now,
    content: {
      musicUrl: '/musiques/ivoire.m4a',
      musicTitle: 'Valse d’ivoire',
      hosts: ['Mialy'],
      headline: 'fête ses 30 ans',
      date: '2027-03-20T19:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Venez célébrer avec moi une nouvelle décennie, entre amis, musique et bonne humeur !',
      program: [
        { time: '19:00', title: 'Accueil & apéritif' },
        { time: '20:30', title: 'Dîner' },
        { time: '22:00', title: 'Soirée dansante' },
      ],
      venue: { name: 'Rooftop Ivandry', address: 'Ivandry, Antananarivo', mapQuery: 'Ivandry, Antananarivo' },
      dressCode: { text: 'Chic, touche dorée bienvenue.', colors: ['#111111', '#C9A45C'] },
      contacts: [{ name: 'Mialy', phone: '261340000001' }],
      closing: 'Merci de me confirmer votre venue par WhatsApp.',
    },
  };

  const baptism: EventRecord = {
    id: 'evt-demo-bapteme',
    slug: 'bapteme-kanto',
    type: 'bapteme',
    template: 'elegance',
    plan: 'rsvp',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Famille Rabe',
    createdAt: now,
    content: {
      musicUrl: '/musiques/berceuse.m4a',
      musicTitle: 'Berceuse (Brahms)',
      hosts: ['Kanto'],
      headline: 'Baptême de',
      date: '2027-04-04T10:00:00+03:00',
      city: 'Antsirabe',
      intro: 'Nous avons la joie de vous inviter au baptême de notre fille Kanto, suivi d’un déjeuner en famille.',
      quote: { text: 'Laissez venir à moi les petits enfants.', author: 'Marc 10:14' },
      family: [
        { role: 'Parents', names: 'Hasina & Lova Rabe' },
        { role: 'Parrain', names: 'Tsiry Rabe' },
        { role: 'Marraine', names: 'Nirina Rasoa' },
      ],
      program: [
        { time: '10:00', title: 'Célébration du baptême', place: 'Église Saint-Joseph' },
        { time: '12:30', title: 'Déjeuner', place: 'Maison familiale' },
      ],
      venue: { name: 'Église Saint-Joseph', address: 'Antsirabe', mapQuery: 'Antsirabe, Madagascar' },
      dressCode: { text: 'Tenue claire, tons pastel.', colors: ['#FFFFFF', '#E8D9C5', '#C9D6C3'] },
      rsvpDeadline: '2027-03-20T23:59:00+03:00',
      closing: 'Avec l’amour de ses parents, Hasina & Lova',
    },
  };

  const graduation: EventRecord = {
    id: 'evt-demo-reussite',
    slug: 'fanilo-diplome',
    type: 'reussite',
    template: 'elegance',
    plan: 'essentiel',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Fanilo',
    createdAt: now,
    content: {
      musicUrl: '/musiques/joie.m4a',
      musicTitle: 'Hymne à la joie (Beethoven)',
      hosts: ['Fanilo'],
      headline: 'célèbre son diplôme de médecine',
      date: '2027-08-28T17:00:00+03:00',
      city: 'Mahajanga',
      intro: 'Sept années d’études, beaucoup de nuits blanches et votre soutien sans faille. Venez fêter cette réussite avec moi !',
      program: [
        { time: '17:00', title: 'Accueil' },
        { time: '18:00', title: 'Discours & remerciements' },
        { time: '19:00', title: 'Cocktail dînatoire' },
      ],
      venue: { name: 'Hôtel du Front de mer', address: 'Bord de mer, Mahajanga', mapQuery: 'Mahajanga, Madagascar' },
      contacts: [{ name: 'Fanilo', phone: '261340000002' }],
      closing: 'Merci d’avoir cru en moi.',
    },
  };

  // Démo du modèle « Hortensia » (vert sauge, fleurs blanches)
  const garden: EventRecord = {
    id: 'evt-demo-jardin',
    slug: 'hasina-et-mamy',
    type: 'mariage',
    template: 'hortensia',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Hasina & Mamy',
    clientToken: 'ESPACEJARDIN',
    createdAt: now,
    content: {
      musicUrl: '/musiques/hortensia.m4a',
      musicTitle: 'Jardin d’hortensias',
      hosts: ['Hasina', 'Mamy'],
      headline: 'Mariage',
      date: '2027-09-09T14:00:00+03:00',
      city: 'Antsirabe',
      intro: 'Nous sommes impatients de partager ce moment rempli d’amour avec vous, entourés de nos familles et de nos amis.',
      quote: { text: 'Là où tu iras, j’irai ; ton peuple sera mon peuple.', author: 'Ruth 1:16' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Razafindrakoto' },
        { role: 'Parents du marié', names: 'M. et Mme Rabearivelo' },
      ],
      story: [
        { title: 'La rencontre', text: 'Un mariage d’amis, une table partagée, et une discussion qui a duré toute la nuit.' },
        { title: 'Les fiançailles', text: 'Sous les jacarandas en fleurs, une bague et un oui sans hésitation.' },
      ],
      program: [
        { time: '14:00', title: 'Cérémonie civile', place: 'Mairie d’Antsirabe', icon: 'townhall' },
        { time: '15:30', title: 'Bénédiction', place: 'Église luthérienne', icon: 'church' },
        { time: '18:00', title: 'Vin d’honneur', place: 'Jardin de l’hôtel', icon: 'champagne' },
        { time: '20:00', title: 'Dîner & soirée', place: 'Salle des Thermes', icon: 'dinner' },
      ],
      venue: { name: 'Hôtel des Thermes', address: 'Avenue de l’Indépendance, Antsirabe', mapQuery: 'Hôtel des Thermes, Antsirabe, Madagascar' },
      dressCode: {
        text: 'Tons clairs et vert sauge. Évitez le blanc, réservé à la mariée.',
        colors: ['#F7F4EC', '#C9CDB4', '#8B9470', '#66704A'],
        photos: ['/tenues/couple-sauge.webp'],
      },
      gallery: couplePhotos('cacao-4', 'cacao-1', 'cacao-3', 'cacao-2'),
      photoFocus: COUPLE_FOCUS,
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition le jour J.' },
      rsvpDeadline: '2027-08-15T23:59:00+03:00',
      contacts: [{ name: 'Hasina', phone: '261340000003' }],
      closing: 'Avec toute notre affection',
    },
  };

  // Démo du modèle « Bohème » (terracotta, fleurs séchées)
  const boho: EventRecord = {
    id: 'evt-demo-boheme',
    slug: 'lova-et-tsiry',
    type: 'mariage',
    template: 'boheme',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Lova & Tsiry',
    clientToken: 'ESPACEBOHEME',
    createdAt: now,
    content: {
      musicUrl: '/musiques/boheme.m4a',
      musicTitle: 'Sous les pampas',
      hosts: ['Lova', 'Tsiry'],
      headline: 'Notre Mariage',
      date: '2027-05-22T15:00:00+03:00',
      city: 'Toamasina',
      intro: 'Nous serons honorés de vous compter parmi nos convives à la réception que nous organisons à l’occasion de notre mariage.',
      quote: { text: 'L’amour est patient, il est plein de bonté. Il excuse tout, il croit tout, il espère tout, il supporte tout.', author: '1 Corinthiens 13' },
      story: [
        { title: 'Nos regards', text: 'Nous ne nous étions pas cherchés. Mais un jour, nos regards se sont croisés au bord de l’océan…' },
        { title: 'Notre chemin', text: 'Un chemin parcouru ensemble, fait de sourires, de soutien et d’aventures, toujours guidé par un amour profond.' },
      ],
      program: [
        { time: '14:30', title: 'Accueil des invités', icon: 'welcome' },
        { time: '15:00', title: 'Cérémonie religieuse', place: 'Cathédrale de Toamasina', icon: 'church' },
        { time: '17:00', title: 'Vin d’honneur', place: 'Jardin de la villa', icon: 'champagne' },
        { time: '19:00', title: 'Dîner & soirée dansante', place: 'Villa Océane', icon: 'dance' },
      ],
      venue: { name: 'Villa Océane', address: 'Boulevard Joffre, Toamasina', mapQuery: 'Boulevard Joffre, Toamasina, Madagascar' },
      dressCode: {
        text: 'Très élégant & très chic',
        colors: [],
        photos: ['/tenues/couple-taupe.webp', '/tenues/nuancier-feuilles.webp'],
      },
      gallery: couplePhotos('blush-4', 'blush-3', 'blush-2', 'blush-1'),
      photoFocus: COUPLE_FOCUS,
      gifts: { text: 'Votre présence est le plus beau des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent.' },
      rsvpDeadline: '2027-04-20T23:59:00+03:00',
      contacts: [{ name: 'Lova', phone: '261340000004' }],
      closing: 'Avec tout notre amour',
    },
  };

  // Démo du modèle « Printemps » (fleurs des champs, hirondelles)
  const spring: EventRecord = {
    id: 'evt-demo-printemps',
    slug: 'tiana-et-rado',
    type: 'mariage',
    template: 'printemps',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Tiana & Rado',
    clientToken: 'ESPACEPRINTEMPS',
    createdAt: now,
    content: {
      musicUrl: '/musiques/printemps.m4a',
      musicTitle: 'Matin de printemps',
      hosts: ['Tiana', 'Rado'],
      headline: 'Notre Mariage',
      date: '2027-10-16T14:00:00+03:00',
      city: 'Fianarantsoa',
      intro: 'C’est avec une immense joie que nous vous invitons à célébrer notre union, entourés de ceux que nous aimons.',
      quote: { text: 'Je t’ai aimée d’un amour éternel ; c’est pourquoi je te conserve ma bonté.', author: 'Jérémie 31:3' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Ravelomanana' },
        { role: 'Parents du marié', names: 'M. et Mme Andriamihaja' },
      ],
      story: [
        { title: 'La rencontre', text: 'Un dimanche de printemps, à la sortie de la chorale, un sourire a suffi pour que tout commence.' },
        { title: 'La demande', text: 'Sous les jacarandas en fleurs, Rado a posé un genou à terre. La réponse tenait en un mot : oui.' },
      ],
      program: [
        { time: '13:30', title: 'Accueil des invités', icon: 'welcome' },
        { time: '14:00', title: 'Cérémonie religieuse', place: 'Cathédrale d’Ambozontany', icon: 'church' },
        { time: '16:30', title: 'Vin d’honneur', place: 'Jardin de l’hôtel', icon: 'champagne' },
        { time: '19:00', title: 'Dîner & soirée dansante', place: 'Hôtel Zomatel', icon: 'dance' },
      ],
      venue: { name: 'Hôtel Zomatel', address: 'Tsianolondroa, Fianarantsoa', mapQuery: 'Zomatel, Fianarantsoa, Madagascar' },
      dressCode: {
        text: 'Tenue de cocktail, couleurs pastel bienvenues',
        colors: ['#F4D9DF', '#D8D2EC', '#CFDDF0', '#E7EEDB'],
        photos: ['/tenues/cortege-rose.webp'],
      },
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('rose-1', 'rose-3', 'rose-2'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-09-15T23:59:00+03:00',
      contacts: [{ name: 'Tiana', phone: '261340000005' }],
      closing: 'Avec tout notre amour',
    },
  };

  // Démo du modèle « Royal » (bleu roi et or)
  const royal: EventRecord = {
    id: 'evt-demo-royal',
    slug: 'miora-et-andry',
    type: 'mariage',
    template: 'royal',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Miora & Andry',
    clientToken: 'ESPACEROYAL',
    createdAt: now,
    content: {
      musicUrl: '/musiques/royal.m4a',
      musicTitle: 'Canon en ré (Pachelbel)',
      hosts: ['Miora', 'Andry'],
      headline: 'Se disent oui',
      date: '2027-12-11T15:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Nous avons l’immense joie de vous convier à notre mariage, une soirée placée sous le signe de l’élégance et de l’amour.',
      quote: { text: 'Deux valent mieux qu’un… et la corde à trois brins ne se rompt pas facilement.', author: 'Ecclésiaste 4:9-12' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Rakotoarisoa' },
        { role: 'Parents du marié', names: 'M. et Mme Randrianasolo' },
      ],
      story: [
        { title: 'La rencontre', text: 'Un gala de charité, une valse, et deux regards qui ne se sont plus quittés.' },
        { title: 'La promesse', text: 'Sous les lumières de la ville, Andry a demandé la main de Miora. La suite, nous voulons l’écrire avec vous.' },
      ],
      program: [
        { time: '14:00', title: 'Mairie', place: 'Hôtel de ville d’Analakely', icon: 'townhall' },
        { time: '15:30', title: 'Bénédiction nuptiale', place: 'Cathédrale d’Andohalo', icon: 'church' },
        { time: '18:00', title: 'Vin d’honneur', icon: 'champagne' },
        { time: '19:00', title: 'Séance photo', icon: 'camera' },
        { time: '20:00', title: 'Réception', place: 'Carlton Anosy', icon: 'dinner' },
        { time: '22:00', title: 'Gâteau & piste de danse', icon: 'cake' },
      ],
      venue: { name: 'Carlton Anosy', address: 'Rue Pierre Stibbe, Anosy, Antananarivo', mapQuery: 'Carlton Anosy, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Tenue de soirée : bleu saphir, noir ou champagne',
        colors: ['#0D2C80', '#0A1B3F', '#D2A98A', '#E3C27A'],
        photos: ['/tenues/couple-marine.webp'],
        fabrics: { '#0A1B3F': '/tenues/satin-saphir.webp', '#D2A98A': '/tenues/satin-beige.webp' },
      },
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('rubis-3', 'rubis-2', 'rubis-4', 'rubis-1'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-11-10T23:59:00+03:00',
      contacts: [{ name: 'Miora', phone: '261340000006' }],
      closing: 'Avec tout notre amour',
    },
  };

  // Démo du modèle « Chocolat » (brun chocolat et or)
  const choco: EventRecord = {
    id: 'evt-demo-chocolat',
    slug: 'nomena-et-fitia',
    type: 'mariage',
    template: 'chocolat',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Nomena & Fitia',
    clientToken: 'ESPACECHOCO',
    createdAt: now,
    content: {
      musicUrl: '/musiques/chocolat.m4a',
      musicTitle: 'Bossa cacao',
      hosts: ['Nomena', 'Fitia'],
      headline: 'Se disent oui',
      date: '2027-08-21T15:00:00+03:00',
      city: 'Mahajanga',
      intro: 'Avec une immense joie, nous vous invitons à partager le plus beau jour de notre vie, dans une ambiance chaleureuse et élégante.',
      quote: { text: 'L’amour ne périt jamais.', author: '1 Corinthiens 13:8' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Andrianjafy' },
        { role: 'Parents du marié', names: 'M. et Mme Rabemanantsoa' },
      ],
      story: [
        { title: 'Le début', text: 'Une rencontre au bord de la mer, un café partagé, et des heures à parler sans voir le temps passer.' },
        { title: 'Pour toujours', text: 'Dix ans plus tard, nous voulons dire oui devant ceux que nous aimons le plus.' },
      ],
      program: [
        { time: '14:00', title: 'Mairie', icon: 'townhall' },
        { time: '15:00', title: 'Vin d’honneur', icon: 'champagne' },
        { time: '16:30', title: 'Photos', icon: 'camera' },
        { time: '20:30', title: 'Réception', place: 'Hôtel Le Paradisa', icon: 'dinner' },
        { time: '21:30', title: 'Piste de danse', icon: 'dance' },
        { time: '23:30', title: 'Pièce montée', icon: 'cake' },
      ],
      venue: { name: 'Hôtel Le Paradisa', address: 'Boulevard Marcoz, Mahajanga', mapQuery: 'Mahajanga, Madagascar' },
      dressCode: {
        text: 'Tenue de soirée : chocolat, caramel ou crème',
        colors: [],
        photos: ['/tenues/robe-chocolat.webp', '/tenues/nuancier-roses.webp'],
      },
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('cacao-2', 'cacao-1', 'cacao-3', 'cacao-4'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-07-20T23:59:00+03:00',
      contacts: [{ name: 'Nomena', phone: '261340000007' }],
      closing: 'Avec tout notre amour',
    },
  };

  // Démo du modèle « Onyx » (noir et gris anthracite)
  const onyx: EventRecord = {
    id: 'evt-demo-onyx',
    slug: 'haja-et-lalaina',
    type: 'mariage',
    template: 'onyx',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Haja & Lalaina',
    clientToken: 'ESPACEONYX',
    createdAt: now,
    content: {
      musicUrl: '/musiques/onyx.m4a',
      musicTitle: 'Nocturne d’onyx',
      hosts: ['Haja', 'Lalaina'],
      headline: 'Se disent oui',
      date: '2027-11-06T16:00:00+03:00',
      city: 'Antsirabe',
      intro: 'Nous serions honorés de votre présence pour célébrer notre union, lors d’une soirée chic et intime.',
      quote: { text: 'Mets-moi comme un sceau sur ton cœur.', author: 'Cantique des cantiques 8:6' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Razanamparany' },
        { role: 'Parents du marié', names: 'M. et Mme Rakotondrabe' },
      ],
      story: [
        { title: 'Le premier regard', text: 'Un concert de jazz, une table partagée, et une conversation qui ne s’est jamais vraiment arrêtée.' },
        { title: 'Le grand jour', text: 'Après des années de complicité, nous voulons écrire la suite avec vous à nos côtés.' },
      ],
      program: [
        { time: '15:00', title: 'Mairie', icon: 'townhall' },
        { time: '16:00', title: 'Bénédiction', place: 'Église luthérienne', icon: 'church' },
        { time: '18:00', title: 'Cocktail', icon: 'cocktail' },
        { time: '19:30', title: 'Dîner', place: 'Hôtel des Thermes', icon: 'dinner' },
        { time: '22:00', title: 'Soirée dansante', icon: 'dance' },
      ],
      venue: { name: 'Hôtel des Thermes', address: 'Avenue de l’Indépendance, Antsirabe', mapQuery: 'Hôtel des Thermes, Antsirabe, Madagascar' },
      dressCode: {
        text: 'Black tie : noir, gris ou argent',
        colors: ['#0B0B0C', '#3B3C40', '#9A9CA3', '#E3C27A'],
        photos: ['/tenues/couple-argent.webp'],
      },
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('ivoire-5', 'ivoire-3', 'ivoire-1', 'ivoire-2', 'ivoire-4'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-10-06T23:59:00+03:00',
      contacts: [{ name: 'Haja', phone: '261340000008' }],
      closing: 'Avec tout notre amour',
    },
  };

  // Démo du modèle « Prestige » (anniversaire bleu nuit et or)
  const prestige: EventRecord = {
    id: 'evt-demo-prestige',
    slug: 'tahina-30-ans',
    type: 'anniversaire',
    template: 'prestige',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Tahina',
    clientToken: 'ESPACEPRESTIGE',
    createdAt: now,
    content: {
      musicUrl: '/musiques/prestige.m4a',
      musicTitle: 'Salon privé',
      hosts: ['Tahina'],
      headline: 'fête ses 30 ans',
      date: '2027-06-12T19:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Trente ans, ça se fête ! Je serais heureux de vous compter parmi mes invités pour une soirée élégante et festive.',
      quote: { text: 'Ce ne sont pas les années de votre vie qui comptent, mais la vie dans vos années.', author: 'Abraham Lincoln' },
      story: [
        { title: 'Trente ans', text: 'Trente années de rires, d’amitiés et de belles rencontres. Il est temps de les célébrer ensemble.' },
      ],
      program: [
        { time: '19:00', title: 'Accueil des invités', icon: 'welcome' },
        { time: '19:30', title: 'Cocktail', icon: 'cocktail' },
        { time: '20:30', title: 'Dîner', icon: 'dinner' },
        { time: '22:00', title: 'Gâteau & bougies', icon: 'cake' },
        { time: '22:30', title: 'Soirée dansante', icon: 'dance' },
      ],
      venue: { name: 'Le Louvre Hotel & Spa', address: 'Antaninarenina, Antananarivo', mapQuery: 'Le Louvre Hotel Antananarivo' },
      dressCode: {
        text: 'Chic : bleu nuit, noir ou doré',
        colors: ['#0A1E5E', '#111111', '#E3C27A', '#F4ECDA'],
        photos: ['/tenues/couple-marine.webp'],
        fabrics: { '#0A1E5E': '/tenues/satin-saphir.webp', '#E3C27A': '/tenues/satin-champagne.webp' },
      },
      gifts: { text: 'Votre présence est mon plus beau cadeau.' },
      ...birthdayPhotos(1, 2, 3, 4),
      rsvpDeadline: '2027-05-30T23:59:00+03:00',
      contacts: [{ name: 'Tahina', phone: '261340000009' }],
      closing: 'Merci de faire partie de ma vie',
    },
  };

  // Démo du modèle « Amalfi » (anniversaire citrons, jaune et bleu)
  const amalfi: EventRecord = {
    id: 'evt-demo-amalfi',
    slug: 'fanilo-anniversaire',
    type: 'anniversaire',
    template: 'amalfi',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Fanilo',
    clientToken: 'ESPACEAMALFI',
    createdAt: now,
    content: {
      musicUrl: '/musiques/amalfi.m4a',
      musicTitle: 'Terrasse aux citrons',
      hosts: ['Fanilo'],
      headline: 'fête son anniversaire',
      date: '2027-10-11T16:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Je serais ravie de partager avec vous un après-midi ensoleillé, entre amis et en famille, autour d’un verre et de beaucoup de rires.',
      quote: { text: 'La vie est faite de petits bonheurs.', author: 'Anonyme' },
      program: [
        { time: '16:00', title: 'Accueil des invités', icon: 'welcome', description: 'Un verre de citronnade fraîche pour commencer' },
        { time: '17:00', title: 'Cocktail & jeux', icon: 'cocktail' },
        { time: '19:00', title: 'Dîner', icon: 'dinner' },
        { time: '21:00', title: 'Gâteau & bougies', icon: 'cake' },
      ],
      venue: { name: 'Le Jardin des Citronniers', address: 'Ivandry, Antananarivo', mapQuery: 'Ivandry Antananarivo' },
      dressCode: {
        text: 'Tenue d’été, haute en couleurs : jaune citron, orange, bleu ou vert',
        colors: ['#F2D35A', '#F08A24', '#2F57B5', '#2E8B63', '#D8433A'],
        photos: ['/tenues/robes-couleurs.webp'],
      },
      gifts: { text: 'Votre présence est le plus beau des cadeaux. Si vous souhaitez me faire plaisir, une participation à mon voyage en Italie me comblerait.' },
      gallery: ['/anniversaires/amalfi-1.webp', '/anniversaires/amalfi-2.webp', '/anniversaires/amalfi-3.webp', '/anniversaires/amalfi-4.webp'],
      photoFocus: {
        '/anniversaires/amalfi-1.webp': '53% 19%',
        '/anniversaires/amalfi-2.webp': '58% 25%',
        '/anniversaires/amalfi-3.webp': '56% 18%',
        '/anniversaires/amalfi-4.webp': '68% 32%',
      },
      rsvpDeadline: '2027-09-30T23:59:00+03:00',
      contacts: [{ name: 'Fanilo', phone: '261340000010' }],
      closing: 'Merci de faire partie de ma vie',
    },
  };

  // Démo du modèle « Éclat » (anniversaire argent et holographique)
  const eclat: EventRecord = {
    id: 'evt-demo-eclat',
    slug: 'nathan-anniversaire',
    type: 'anniversaire',
    template: 'eclat',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Nathan',
    clientToken: 'ESPACEECLAT',
    createdAt: now,
    content: {
      musicUrl: '/musiques/eclat.m4a',
      musicTitle: 'Joyeux anniversaire',
      hosts: ['Nathan'],
      headline: 'fête son anniversaire',
      date: '2027-11-20T19:30:00+03:00',
      city: 'Antananarivo',
      intro: 'Une soirée qui brille, de la musique, et toutes les personnes que j’aime réunies. Je serais heureux de vous y voir.',
      quote: { text: 'Brillez, et laissez les autres briller.', author: 'Anonyme' },
      program: [
        { time: '19:30', title: 'Accueil & cocktail', icon: 'cocktail' },
        { time: '20:30', title: 'Dîner', icon: 'dinner' },
        { time: '22:00', title: 'Gâteau & bougies', icon: 'cake' },
        { time: '22:30', title: 'Piste de danse', icon: 'dance' },
      ],
      venue: { name: 'Le Rooftop', address: 'Ankorondrano, Antananarivo', mapQuery: 'Ankorondrano Antananarivo' },
      dressCode: {
        text: 'Argent, blanc ou noir, une touche de paillettes bienvenue',
        colors: ['#C4C8D0', '#FFFFFF', '#17181C', '#DCCDFF'],
        photos: ['/tenues/couple-paillettes.webp'],
      },
      gifts: { text: 'Votre présence est le plus beau des cadeaux.' },
      ...birthdayPhotos(3, 1, 2, 4),
      rsvpDeadline: '2027-11-05T23:59:00+03:00',
      contacts: [{ name: 'Nathan', phone: '261340000011' }],
      closing: 'Merci de faire partie de ma vie',
    },
  };

  // Démo du modèle « Minuit » (mariage conte de fées, bleu nuit et cristal)
  const minuit: EventRecord = {
    id: 'evt-demo-minuit',
    slug: 'fanja-et-tojo',
    type: 'mariage',
    template: 'minuit',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Fanja & Tojo',
    clientToken: 'ESPACEMINUIT',
    createdAt: now,
    content: {
      musicUrl: '/musiques/minuit.m4a',
      musicTitle: 'Valse de minuit',
      hosts: ['Fanja', 'Tojo'],
      headline: 'Se disent oui',
      date: '2027-10-16T16:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Notre histoire a commencé comme un conte. Nous serions heureux que vous soyez à nos côtés pour en écrire le plus beau chapitre.',
      quote: { text: 'L’amour est patient, il est plein de bonté.', author: '1 Corinthiens 13:4' },
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Rakotomalala' },
        { role: 'Parents du marié', names: 'M. et Mme Andriamanana' },
      ],
      story: [
        { title: 'La rencontre', text: 'Un bal de fin d’année, une chaussure perdue dans l’escalier, et Tojo qui a passé la soirée à chercher à qui elle appartenait.' },
        { title: 'La demande', text: 'Sous un ciel étoilé, à minuit pile, il a posé un genou à terre. Elle a dit oui avant la fin de sa phrase.' },
      ],
      program: [
        { time: '14:00', title: 'Mairie', place: 'Hôtel de ville d’Analakely', icon: 'townhall' },
        { time: '16:00', title: 'Bénédiction nuptiale', place: 'Cathédrale d’Andohalo', icon: 'church' },
        { time: '18:30', title: 'Vin d’honneur', icon: 'champagne' },
        { time: '20:00', title: 'Dîner de gala', icon: 'dinner' },
        { time: '22:00', title: 'Ouverture du bal', icon: 'dance' },
        { time: '00:00', title: 'Le gâteau des douze coups', icon: 'cake' },
      ],
      venue: { name: 'Domaine d’Ambohidratrimo', address: 'Route d’Ambohidratrimo, Antananarivo', mapQuery: 'Ambohidratrimo, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Tenue de bal : bleu nuit, bleu glacier, argent ou blanc',
        colors: ['#0B1C44', '#9DB8E8', '#C9CED8', '#F4F6FB'],
        photos: ['/tenues/robes-bleu-glacier.webp'],
        fabrics: { '#0B1C44': '/tenues/satin-saphir.webp' },
      },
      gifts: { text: 'Votre présence est le plus merveilleux des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('ivoire-4', 'ivoire-5', 'ivoire-1', 'ivoire-3', 'ivoire-2'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-09-15T23:59:00+03:00',
      contacts: [{ name: 'Fanja', phone: '261340000012' }],
      closing: 'Et ils vécurent heureux, entourés de ceux qu’ils aiment',
    },
  };

  const g = (id: string, token: string, name: string, maxSeats: number, extra: Partial<Guest> = {}): Guest => ({
    id,
    eventId: wedding.id,
    token,
    name,
    maxSeats,
    status: 'pending',
    seatsConfirmed: 0,
    createdAt: now,
    ...extra,
  });

  const guests: Guest[] = [
    g('gst-1', 'RAKOTO2027', 'Famille Rakoto', 4, { table: 'Table 1 — Famille' }),
    g('gst-2', 'ANDRY2027', 'Andry & Fara', 2, {
      status: 'yes',
      seatsConfirmed: 2,
      table: 'Table 3 — Amis',
      openedAt: now,
      respondedAt: now,
      message: 'Félicitations, on sera là !',
    }),
    g('gst-3', 'HERY2027', 'Hery Randria', 1, { status: 'no', openedAt: now, respondedAt: now }),
    g('gst-4', 'NAMBININA27', 'Nambinina', 1),
    g('gst-5', 'SOAFARA27', 'Soa & famille', 3, { openedAt: now }),
  ];

  // Invité de démo pour tester le RSVP sur le baptême
  guests.push({ ...g('gst-6', 'DEMO2027', 'Famille Andrianina', 3), eventId: baptism.id });
  // Invité de démo du modèle « Hortensia »
  guests.push({ ...g('gst-7', 'HASINA2027', 'Famille Razafy', 3), eventId: garden.id });
  // Invité de démo du modèle « Bohème »
  guests.push({ ...g('gst-8', 'LOVA2027', 'Famille Rasoa', 2), eventId: boho.id });
  // Invité de démo du modèle « Printemps »
  guests.push({ ...g('gst-9', 'TIANA2027', 'Famille Rabe', 3), eventId: spring.id });
  // Invité de démo du modèle « Royal »
  guests.push({ ...g('gst-10', 'ROYAL2027', 'Famille Rakotoarisoa', 4), eventId: royal.id });
  // Invité de démo du modèle « Chocolat »
  guests.push({ ...g('gst-11', 'CHOCO2027', 'Famille Rasolofo', 3), eventId: choco.id });
  // Invité de démo du modèle « Onyx »
  guests.push({ ...g('gst-12', 'ONYX2027', 'Famille Randria', 2), eventId: onyx.id });
  // Invité de démo du modèle « Prestige »
  guests.push({ ...g('gst-13', 'PRESTIGE30', 'Famille Rakoto', 2), eventId: prestige.id });
  // Invité de démo du modèle « Amalfi »
  guests.push({ ...g('gst-14', 'AMALFI2027', 'Famille Rabe', 2), eventId: amalfi.id });
  // Invité de démo du modèle « Éclat »
  guests.push({ ...g('gst-15', 'ECLAT2027', 'Famille Andria', 2), eventId: eclat.id });
  // Démo du modèle « Velours » (anniversaire bordeaux : enveloppe à dentelle, papier déchiré, velours et champagne)
  const velours: EventRecord = {
    id: 'evt-demo-velours',
    slug: 'tsiky-anniversaire',
    type: 'anniversaire',
    template: 'velours',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Tsiky',
    clientToken: 'ESPACEVELOURS',
    createdAt: now,
    content: {
      musicUrl: '/musiques/velours.m4a',
      musicTitle: 'Velours et champagne',
      hosts: ['Tsiky'],
      headline: 'fête son anniversaire',
      date: '2027-06-12T19:30:00+03:00',
      city: 'Antananarivo',
      intro: 'Une soirée de velours, quelques bulles et les personnes que j’aime : il ne manque plus que vous pour que la fête soit parfaite.',
      quote: { text: 'Le bonheur est la seule chose qui se double si on le partage.', author: 'Albert Schweitzer' },
      program: [
        { time: '19:30', title: 'Accueil au champagne', icon: 'champagne' },
        { time: '20:30', title: 'Dîner aux chandelles', icon: 'dinner' },
        { time: '22:00', title: 'Gâteau et toast', icon: 'cake' },
        { time: '22:30', title: 'Piste de danse', icon: 'dance' },
      ],
      venue: { name: 'Villa Pétale', address: 'Ivandry, Antananarivo', mapQuery: 'Ivandry, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Tenue de soirée : bordeaux, crème ou une touche d’or',
        colors: ['#6E1838', '#EAD9BE', '#C9A15B', '#1C0A0E'],
        photos: ['/tenues/cortege-bordeaux.webp'],
        fabrics: { '#6E1838': '/tenues/satin-bordeaux.webp', '#EAD9BE': '/tenues/satin-creme.webp' },
      },
      gifts: { text: 'Votre présence est mon plus beau cadeau. Pour ceux qui le souhaitent, une urne sera à disposition.' },
      gallery: ['/anniversaires/velvet-1.webp', '/anniversaires/velvet-2.webp', '/anniversaires/velvet-3.webp'],
      photoFocus: {
        '/anniversaires/velvet-1.webp': '49% 21%',
        '/anniversaires/velvet-2.webp': '51% 12%',
        '/anniversaires/velvet-3.webp': '51% 20%',
      },
      rsvpDeadline: '2027-05-31T23:59:00+03:00',
      contacts: [{ name: 'Tsiky', phone: '261340000014' }],
      closing: 'Merci d’être là pour lever votre verre avec moi',
    },
  };

  // Démo du modèle « Lanterne » (affiché « Lanterns ») : anniversaire lilas, violet et or, lanternes qui s'envolent
  const lanterne: EventRecord = {
    id: 'evt-demo-lanterne',
    slug: 'mialy-anniversaire',
    type: 'anniversaire',
    template: 'lanterne',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Mialy',
    clientToken: 'ESPACELANTERNE',
    createdAt: now,
    content: {
      musicUrl: '/musiques/lanterne.m4a',
      musicTitle: 'Le vol des lanternes',
      hosts: ['Mialy'],
      headline: 'fête son anniversaire',
      date: '2027-08-21T17:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Au coucher du soleil, nous lâcherons des lanternes dans le ciel, chacune portant un vœu. J’aimerais que la vôtre s’envole avec les miennes.',
      quote: { text: 'Tout ce qui brille dans le ciel a commencé par un souhait.', author: 'Proverbe' },
      program: [
        { time: '17:00', title: 'Accueil au jardin', icon: 'champagne' },
        { time: '18:15', title: 'Lâcher de lanternes', place: 'Sur la pelouse, au coucher du soleil', icon: 'star' },
        { time: '19:30', title: 'Dîner', icon: 'dinner' },
        { time: '21:00', title: 'Gâteau et vœux', icon: 'cake' },
        { time: '21:30', title: 'Soirée dansante', icon: 'dance' },
      ],
      venue: { name: 'Jardin des Lys', address: 'Ambohidahy, Antananarivo', mapQuery: 'Ambohidahy, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Lilas, violet, crème ou une touche d’or',
        colors: ['#3A2160', '#B9A0D8', '#F4EEFA', '#D9A94E'],
        photos: ['/tenues/robes-lilas.webp'],
      },
      gifts: { text: 'Votre présence est le plus beau des cadeaux. Une boîte à vœux vous attendra à l’entrée pour ceux qui le souhaitent.' },
      ...birthdayPhotos(1, 2, 3, 4),
      rsvpDeadline: '2027-08-07T23:59:00+03:00',
      contacts: [{ name: 'Mialy', phone: '261340000015' }],
      closing: 'Viens faire un vœu avec moi sous les lanternes !',
    },
  };

  // Démo du modèle « Ivoire » (affiché « Ivory ») : anniversaire ivoire, or et vert-or, médaillon et fleurs dorées
  const ivoire: EventRecord = {
    id: 'evt-demo-ivoire',
    slug: 'hasina-anniversaire',
    type: 'anniversaire',
    template: 'ivoire',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Hasina',
    clientToken: 'ESPACEIVOIRE',
    createdAt: now,
    content: {
      musicUrl: '/musiques/ivoire.m4a',
      musicTitle: 'Valse d’ivoire',
      hosts: ['Hasina'],
      headline: 'fête son anniversaire',
      date: '2027-09-18T16:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Une nouvelle année commence, et je voudrais la fêter entourée de celles et ceux qui comptent. Ce serait un bonheur de vous compter parmi nous.',
      quote: { text: 'Les années ne se comptent pas, elles se célèbrent.', author: 'Proverbe' },
      family: [
        { role: 'Ses parents', names: 'M. et Mme Randrianarisoa' },
        { role: 'Sa marraine', names: 'Mme Rasoanirina' },
      ],
      program: [
        { time: '16:00', title: 'Messe d’action de grâce', place: 'Église Saint-Joseph, Mahamasina', icon: 'church' },
        { time: '18:00', title: 'Cocktail et photos', place: 'Les Jardins d’Ivandry', icon: 'champagne' },
        { time: '19:30', title: 'Dîner', place: 'Les Jardins d’Ivandry', icon: 'dinner' },
        { time: '21:30', title: 'Gâteau et première danse', icon: 'cake' },
      ],
      venue: { name: 'Les Jardins d’Ivandry', address: 'Ivandry, Antananarivo', mapQuery: 'Ivandry, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Tenue de soirée : ivoire, beige doré, vert olive ou une touche d’or',
        colors: ['#FBF7EE', '#E6D29E', '#B8913F', '#8E834B'],
        photos: ['/tenues/couple-olive.webp'],
        fabrics: { '#FBF7EE': '/tenues/satin-ivoire.webp', '#E6D29E': '/tenues/satin-champagne.webp' },
      },
      gifts: { text: 'Votre présence est mon plus beau cadeau. Pour ceux qui le souhaitent, une urne vous attendra à l’entrée.' },
      gallery: ['/anniversaires/ivory-1.webp', '/anniversaires/ivory-2.webp', '/anniversaires/ivory-3.webp'],
      photoFocus: {
        '/anniversaires/ivory-1.webp': '46% 21%',
        '/anniversaires/ivory-2.webp': '46% 21%',
        '/anniversaires/ivory-3.webp': '51% 18%',
      },
      rsvpDeadline: '2027-09-01T23:59:00+03:00',
      contacts: [{ name: 'Hasina', phone: '261340000016' }],
      closing: 'Merci de faire partie de ma plus belle soirée',
    },
  };

  // Démo du modèle « Sylve » (affiché « Evergreen ») : mariage vert forêt et ivoire
  const sylve: EventRecord = {
    id: 'evt-demo-sylve',
    slug: 'mirana-et-fy',
    type: 'mariage',
    template: 'sylve',
    plan: 'premium',
    extraGuests: 0,
    status: 'live',
    isDemo: true,
    clientName: 'Mirana & Fy',
    clientToken: 'ESPACESYLVE',
    createdAt: now,
    content: {
      musicUrl: '/musiques/sylve.m4a',
      musicTitle: 'Prélude en do (Bach)',
      hosts: ['Mirana', 'Fy'],
      headline: 'Save the date',
      date: '2027-08-14T16:00:00+03:00',
      city: 'Antananarivo',
      intro: 'Nous allons nous marier ! Venez célébrer avec nous le premier jour de notre vie à deux.',
      family: [
        { role: 'Parents de la mariée', names: 'M. et Mme Rakotondrabe' },
        { role: 'Parents du marié', names: 'M. et Mme Andrianaivo' },
      ],
      program: [
        { time: '16:00', title: 'Cérémonie', place: 'Dans le jardin', icon: 'church' },
        { time: '17:30', title: 'Cocktail', icon: 'champagne' },
        { time: '19:30', title: 'Dîner', icon: 'dinner' },
        { time: '22:00', title: 'Première danse', icon: 'dance' },
      ],
      venue: { name: 'Villa des Jacarandas', address: 'Route d’Ivato, Antananarivo', mapQuery: 'Ivato, Antananarivo, Madagascar' },
      dressCode: {
        text: 'Nous aimerions vous voir dans les couleurs de notre journée : vert sauge, vert émeraude, champagne ou crème.',
        colors: ['#8A9A7F', '#0F4A36', '#E4CDA6', '#EFE9DC', '#2B2B2B'],
        photos: ['/tenues/cortege-olive.webp'],
        fabrics: { '#0F4A36': '/tenues/satin-emeraude.webp', '#E4CDA6': '/tenues/satin-champagne.webp' },
      },
      gifts: { text: 'Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent.' },
      gallery: couplePhotos('blush-1', 'blush-3', 'blush-2', 'blush-4'),
      photoFocus: COUPLE_FOCUS,
      rsvpDeadline: '2027-07-14T23:59:00+03:00',
      contacts: [
        { name: 'Mirana', phone: '261340000017' },
        { name: 'Fy', phone: '261340000018' },
      ],
      closing: 'Nous avons hâte de célébrer avec vous !',
    },
  };

  // Invité de démo du modèle « Minuit »
  guests.push({ ...g('gst-16', 'MINUIT2027', 'Famille Rakotomalala', 2), eventId: minuit.id });
  // Invité de démo du modèle « Velours »
  guests.push({ ...g('gst-17', 'VELOURS27', 'Famille Andrianjaka', 2), eventId: velours.id });
  // Invité de démo du modèle « Lanterne »
  guests.push({ ...g('gst-18', 'LANTERNE27', 'Famille Ravelo', 2), eventId: lanterne.id });
  // Invité de démo du modèle « Ivoire »
  guests.push({ ...g('gst-19', 'IVOIRE27', 'Famille Rakoto', 2), eventId: ivoire.id });
  // Invité de démo du modèle « Sylve »
  guests.push({ ...g('gst-20', 'SYLVE2027', 'Famille Rasolofo', 2), eventId: sylve.id });

  const sampleOrder: Order = {
    id: 'ord-demo-1',
    ref: 'BI-DEMO01',
    status: 'new',
    createdAt: now,
    plan: 'premium',
    packs100: 1,
    packs200: 0,
    total: 225000,
    template: 'elegance',
    eventType: 'mariage',
    clientName: 'Voahangy R.',
    clientPhone: '0340000000',
    hosts: ['Voahangy', 'Nirina'],
    date: '2027-09-18',
    time: '15:00',
    city: 'Antananarivo',
    venueName: 'Palais des Fêtes',
    venueAddress: 'Andohalo, Antananarivo',
    programText: '15:00 Cérémonie civile\n16:30 Cérémonie religieuse\n19:00 Dîner et soirée',
    dressCode: 'Bleu nuit et doré',
    guestEstimate: 260,
    notes: 'Nous voudrions notre photo de fiançailles dans l’invitation.',
  };

  return { events: [wedding, birthday, baptism, graduation, garden, boho, spring, royal, choco, onyx, prestige, amalfi, eclat, minuit, velours, lanterne, ivoire, sylve], guests, orders: [sampleOrder] };
}
