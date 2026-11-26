import type { EventRecord, Guest, Order } from '@/lib/types';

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
      hosts: ['Rina', 'Tojo'],
      headline: 'Nous nous marions',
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
        text: 'Tenue de soirée. Mesdames en robe longue, messieurs en costume clair. Nos couleurs : ivoire, champagne, or et vert sauge.',
        colors: ['#F6F1E7', '#E6D6BB', '#C9A45C', '#9CAF88'],
        photos: ['/demo/tenue-robe.svg', '/demo/tenue-costume.svg'],
      },
      gallery: ['/demo/photo-1.svg', '/demo/photo-2.svg', '/demo/photo-3.svg', '/demo/photo-4.svg', '/demo/photo-5.svg'],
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
      hosts: ['Hasina', 'Mamy'],
      headline: 'Se disent oui',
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
      dressCode: { text: 'Tons clairs et vert sauge. Évitez le blanc, réservé à la mariée.', colors: ['#F7F4EC', '#C9CDB4', '#8B9470', '#66704A'] },
      gallery: ['/demo/photo-1.svg', '/demo/photo-2.svg', '/demo/photo-3.svg'],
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
      hosts: ['Lova', 'Tsiry'],
      headline: 'Nous nous marions',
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
      dressCode: { text: 'Très élégant & très chic', colors: ['#F4EDE3', '#D9B48A', '#B85C38', '#8E3B24'] },
      gallery: ['/demo/photo-1.svg', '/demo/photo-2.svg', '/demo/photo-3.svg'],
      gifts: { text: 'Votre présence est le plus beau des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent.' },
      rsvpDeadline: '2027-04-20T23:59:00+03:00',
      contacts: [{ name: 'Lova', phone: '261340000004' }],
      closing: 'Avec tout notre amour',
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

  return { events: [wedding, birthday, baptism, graduation, garden, boho], guests, orders: [sampleOrder] };
}
