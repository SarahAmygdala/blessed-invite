import type { EventContent, EventType, InviteLang } from '@/lib/types';

/**
 * Traduction des invitations : français, malgache, anglais.
 * - Les textes fixes des modèles (titres, boutons, formulaire, dates) sont dans DICT.
 * - Les textes écrits par le client (intro, histoire, programme…) sont traduits par le client
 *   dans son espace ; un champ non traduit garde le texte de la langue principale.
 * À faire relire par un locuteur natif avant de modifier les phrases malgaches.
 */
export type Lang = InviteLang;
export const LANGS: Lang[] = ['fr', 'mg', 'en'];
export const LANG_SHORT: Record<Lang, string> = { fr: 'FR', mg: 'MG', en: 'EN' };
export const LANG_NAME: Record<Lang, string> = { fr: 'Français', mg: 'Malagasy', en: 'English' };
export const isLang = (v: unknown): v is Lang => v === 'fr' || v === 'mg' || v === 'en';

const fr = {
  envelopeHint: 'Touchez l’enveloppe pour l’ouvrir',
  peelHint: 'Touchez la pastille pour la décoller',
  curtainHint: 'Touchez le rideau pour l’ouvrir',
  onceUpon: 'Il était une fois',
  chapter: 'Chapitre',
  beforeMidnight: 'Avant que sonnent les douze coups',
  raiseGlass: 'Levons nos verres',
  untilParty: 'Avant la fête',
  envelopeVelvet: 'Touchez l’enveloppe pour l’ouvrir',
  lanternWish: 'Faites un vœu',
  untilLanterns: 'Avant l’envol des lanternes',
  envelopeOpen: 'Ouvrir l’invitation',
  invitationFor: 'Une invitation pour',
  youreInvited: 'Vous êtes invité(e)',
  musicOn: 'Lancer la musique',
  musicOff: 'Couper la musique',
  discover: 'Découvrir l’invitation',
  and: 'et',
  // Juste le nom de l'invité (« Famille Rasoa »), sans formule
  dear: (name: string) => name,
  at: 'à',
  from: 'à partir de',
  dateKicker: 'Rendez-vous le',
  countdownIn: 'Rendez-vous dans',
  countdownLeft: 'Plus que',
  bigDayNear: 'Le grand jour approche',
  countdown: { jours: 'jours', heures: 'heures', minutes: 'minutes', secondes: 'secondes' },
  countdownAria: 'Compte à rebours',
  today: 'C’est aujourd’hui !',
  addToCalendar: 'Ajouter à mon agenda',
  program: 'Programme',
  theProgram: 'Le programme',
  programSub: (plural: boolean): string => (plural ? 'Nous vous invitons à partager ces moments' : 'Je vous invite à partager ces moments'),
  families: (plural: boolean): string => (plural ? 'Nos familles' : 'La famille'),
  moments: (_plural: boolean): string => 'Photos',
  venue: 'Le lieu',
  map: 'Carte',
  directions: 'Itinéraire',
  seeMap: 'Voir le plan',
  dressWanted: 'Tenue souhaitée',
  dressCode: 'Dress code',
  palette: 'Notre palette',
  outfit: 'Inspiration tenue',
  gifts: 'Cadeaux',
  rsvpShort: 'Confirmation',
  rsvpLong: 'Confirmez votre présence',
  question: 'Une question ?',
  before: 'avant le',
  previewNote: 'Aperçu du formulaire : chaque invité le remplit depuis son lien personnel.',
  exampleGuest: 'Famille Exemple',
  rsvpViaLink: 'La confirmation se fait depuis le lien personnel que vous avez reçu.',
  thanks: 'Merci',
  closing: 'Avec toute notre affection',
  replay: 'Revoir l’invitation',
  madeWith: 'Invitation créée avec amour par',
  seeMore: 'Voir la suite',
  seeLess: 'Réduire',
  enlarge: (n: number) => `Agrandir la photo ${n}`,
  prevPhoto: 'Photo précédente',
  nextPhoto: 'Photo suivante',
  close: 'Fermer',
  language: 'Langue',
  rsvp: {
    chooseError: 'Merci d’indiquer si vous serez présent(e).',
    error: 'Une erreur est survenue, réessayez.',
    doneYes: 'Merci, c’est noté !',
    seatsConfirmed: (n: number, name: string) => `${n > 1 ? `${n} places confirmées` : '1 place confirmée'} pour ${name}.`,
    doneNo: 'Merci de nous avoir prévenus',
    missYou: 'Vous nous manquerez. Nous penserons à vous ce jour-là.',
    edit: 'Modifier ma réponse',
    closed: 'Les confirmations sont closes. Contactez directement les organisateurs.',
    invitationFor: 'Invitation pour',
    seats: (n: number) => `${n} places`,
    yes: 'Avec joie, je serai là',
    no: 'Je ne pourrai pas venir',
    howMany: 'Nombre de personnes présentes',
    note: 'Un petit mot (facultatif)',
    sending: 'Envoi…',
    send: 'Envoyer ma réponse',
    replyBefore: 'Merci de répondre avant le',
  },
  ticket: {
    kicker: 'Votre billet d’entrée',
    qrAlt: (name: string) => `QR code d’entrée pour ${name}`,
    example: 'EXEMPLE',
    admits: (n: number): readonly [string, string] => ['Admet', n > 1 ? 'personnes' : 'personne'],
    note: 'Présentez ce QR code à l’entrée. Faites une capture d’écran pour l’avoir même sans internet.',
    exampleNote: 'Billet d’exemple : chaque invité reçoit le sien après avoir répondu « oui ».',
    open: 'Ouvrir / imprimer le billet',
    table: 'Votre table',
  },
  /** Pass VIP (modèle « Prestige ») */
  pass: {
    access: 'Accès VIP',
    flip: 'Touchez le pass pour le retourner',
    confirmFirst: 'Confirmez votre présence pour activer votre accès.',
    back: 'Retourner',
  },
  /** Modèle « Amalfi » */
  dearGuests: 'Chers invités !',
  blessing: 'Avec la bénédiction de',
};

export type InviteDict = typeof fr;

const mg: InviteDict = {
  envelopeHint: 'Tsindrio ny valopy hanokafana azy',
  peelHint: 'Tsindrio ny takelaka hanesorana azy',
  curtainHint: 'Tsindrio ny ridao hanokafana azy',
  onceUpon: 'Indray mandeha tany ho any',
  chapter: 'Toko',
  beforeMidnight: 'Mialoha ny hanenon’ny famantaranandro',
  raiseGlass: 'Andao hanandratra ny vera',
  untilParty: 'Mialoha ny fety',
  envelopeVelvet: 'Tsindrio ny valopy hanokafana azy',
  lanternWish: 'Manaova faniriana',
  untilLanterns: 'Mialoha ny hanidinan’ny jiro',
  envelopeOpen: 'Hanokatra ny fanasana',
  invitationFor: 'Fanasana ho an’i',
  youreInvited: 'Asaina ianao',
  musicOn: 'Alefaso ny mozika',
  musicOff: 'Ajanony ny mozika',
  discover: 'Hijery ny fanasana',
  and: 'sy',
  dear: (name: string) => name,
  at: 'amin’ny',
  from: 'manomboka amin’ny',
  dateKicker: 'Hihaona isika amin’ny',
  countdownIn: 'Hihaona isika afaka',
  countdownLeft: 'Sisa',
  bigDayNear: 'Efa akaiky ny andro lehibe',
  countdown: { jours: 'andro', heures: 'ora', minutes: 'minitra', secondes: 'segondra' },
  countdownAria: 'Fanisana andro',
  today: 'Androany izao!',
  addToCalendar: 'Ampidiro ao amin’ny tetiandroko',
  program: 'Fandaharam-potoana',
  theProgram: 'Fandaharam-potoana',
  programSub: (plural: boolean): string => (plural ? 'Manasa anao hiara-hizara hafaliana aminay' : 'Manasa anao hiara-hizara hafaliana amiko'),
  families: (plural: boolean) => (plural ? 'Ny fianakavianay' : 'Ny fianakaviana'),
  moments: () => 'Sary',
  venue: 'Ny toerana',
  map: 'Sarintany',
  directions: 'Lalana mankany',
  seeMap: 'Hijery ny sarintany',
  dressWanted: 'Fitafiana irina',
  dressCode: 'Fitafiana',
  palette: 'Ireo loko nofidinay',
  outfit: 'Ohatra fitafiana',
  gifts: 'Fanomezana',
  rsvpShort: 'Fanamafisana',
  rsvpLong: 'Hamafiso ny fahatongavanao',
  question: 'Misy fanontaniana ve?',
  before: 'alohan’ny',
  previewNote: 'Topimaso ny taratasy: samy mameno izany amin’ny rohy manokana azony ny vahiny tsirairay.',
  exampleGuest: 'Fianakaviana Ohatra',
  rsvpViaLink: 'Ny rohy manokana nalefa taminao no hanamafisanao ny fahatongavanao.',
  thanks: 'Misaotra',
  closing: 'Miaraka amin’ny fitiavanay rehetra',
  replay: 'Hijery indray ny fanasana',
  // Signature laissée en français (marque)
  madeWith: 'Invitation créée avec amour par',
  seeMore: 'Hijery ny tohiny',
  seeLess: 'Hanafina',
  enlarge: (n: number) => `Hanalehibe ny sary ${n}`,
  prevPhoto: 'Sary teo aloha',
  nextPhoto: 'Sary manaraka',
  close: 'Hidiana',
  language: 'Fiteny',
  rsvp: {
    chooseError: 'Azafady, lazao raha ho tonga ianao.',
    error: 'Nisy olana, andramo indray.',
    doneYes: 'Voaray tompoko fa misaotra',
    seatsConfirmed: (n: number, name: string) => `Toerana ${n} voamarina ho an’i ${name}.`,
    doneNo: 'Misaotra nampahafantatra anay',
    missYou: 'Halahelo anao izahay. Hieritreritra anao izahay amin’io andro io.',
    edit: 'Hanova ny valiny',
    closed: 'Efa nikatona ny fanamafisana. Mifandraisa mivantana amin’ny mpikarakara.',
    invitationFor: 'Fanasana ho an’i',
    seats: (n: number) => `toerana ${n}`,
    yes: 'Eny, ho avy tompoko',
    no: 'Tsia, tsy ho afaka tompoko',
    howMany: 'Isan’ny olona ho tonga',
    note: 'Teny fohy (raha tianao)',
    sending: 'Alefa…',
    send: 'Alefaso ny valiny',
    replyBefore: 'Azafady, valio alohan’ny',
  },
  ticket: {
    kicker: 'Ny tapakila fidiranao',
    qrAlt: (name: string) => `QR code fidirana ho an’i ${name}`,
    example: 'OHATRA',
    admits: () => ['Olona', 'no afaka miditra'] as const,
    note: 'Asehoy amin’ny fidirana ity QR code ity. Makà sary (capture d’écran) mba hananana azy na tsy misy internet aza.',
    exampleNote: 'Tapakila ohatra: samy mahazo ny azy ny vahiny tsirairay rehefa namaly « eny ».',
    open: 'Hanokatra / hanonta ny tapakila',
    table: 'Latabatra',
  },
  pass: {
    access: 'Fidirana VIP',
    flip: 'Tsindrio ny karatra hamadihana azy',
    confirmFirst: 'Hamafiso ny fahatongavanao mba hampandehanana ny fidiranao.',
    back: 'Hamadika',
  },
  dearGuests: 'Ry vahiny malala !',
  blessing: 'Miaraka amin’ny tso-drano avy amin’i',
};

const en: InviteDict = {
  envelopeHint: 'Tap the envelope to open it',
  peelHint: 'Tap the sticker to peel it off',
  curtainHint: 'Tap the curtain to open it',
  onceUpon: 'Once upon a time',
  chapter: 'Chapter',
  beforeMidnight: 'Before the clock strikes twelve',
  raiseGlass: 'Let’s raise a glass',
  untilParty: 'Until the party',
  envelopeVelvet: 'Tap the envelope to open it',
  lanternWish: 'Make a wish',
  untilLanterns: 'Until the lanterns rise',
  envelopeOpen: 'Open the invitation',
  invitationFor: 'An invitation for',
  youreInvited: 'You are invited',
  musicOn: 'Play music',
  musicOff: 'Stop music',
  discover: 'Discover the invitation',
  and: 'and',
  dear: (name: string) => name,
  at: 'at',
  from: 'from',
  dateKicker: 'Join us on',
  countdownIn: 'See you in',
  countdownLeft: 'Only',
  bigDayNear: 'The big day is coming',
  countdown: { jours: 'days', heures: 'hours', minutes: 'minutes', secondes: 'seconds' },
  countdownAria: 'Countdown',
  today: 'It’s today!',
  addToCalendar: 'Add to my calendar',
  program: 'Programme',
  theProgram: 'The programme',
  programSub: (plural: boolean): string => (plural ? 'Join us for these moments' : 'Join me for these moments'),
  families: (plural: boolean) => (plural ? 'Our families' : 'The family'),
  moments: () => 'Photos',
  venue: 'The venue',
  map: 'Map',
  directions: 'Directions',
  seeMap: 'View map',
  dressWanted: 'Requested attire',
  dressCode: 'Dress code',
  palette: 'Our colours',
  outfit: 'Outfit inspiration',
  gifts: 'Gifts',
  rsvpShort: 'RSVP',
  rsvpLong: 'Please confirm your attendance',
  question: 'A question?',
  before: 'before',
  previewNote: 'Form preview: each guest fills it in from their personal link.',
  exampleGuest: 'Example Family',
  rsvpViaLink: 'Please reply from the personal link you received.',
  thanks: 'Thank you',
  closing: 'With all our love',
  replay: 'See the invitation again',
  madeWith: 'Invitation made with love by',
  seeMore: 'Read more',
  seeLess: 'Show less',
  enlarge: (n: number) => `Enlarge photo ${n}`,
  prevPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  close: 'Close',
  language: 'Language',
  rsvp: {
    chooseError: 'Please let us know if you will attend.',
    error: 'Something went wrong, please try again.',
    doneYes: 'Thank you, it’s noted!',
    seatsConfirmed: (n: number, name: string) => `${n} ${n > 1 ? 'seats' : 'seat'} confirmed for ${name}.`,
    doneNo: 'Thank you for letting us know',
    missYou: 'We will miss you. We will be thinking of you that day.',
    edit: 'Change my reply',
    closed: 'Replies are closed. Please contact the hosts directly.',
    invitationFor: 'Invitation for',
    seats: (n: number) => `${n} seats`,
    yes: 'Joyfully, I’ll be there',
    no: 'I won’t be able to come',
    howMany: 'Number of people attending',
    note: 'A short note (optional)',
    sending: 'Sending…',
    send: 'Send my reply',
    replyBefore: 'Please reply before',
  },
  ticket: {
    kicker: 'Your entry ticket',
    qrAlt: (name: string) => `Entry QR code for ${name}`,
    example: 'EXAMPLE',
    admits: (n: number) => ['Admits', n > 1 ? 'people' : 'person'] as const,
    note: 'Show this QR code at the entrance. Take a screenshot to have it even offline.',
    exampleNote: 'Example ticket: each guest receives their own after replying “yes”.',
    open: 'Open / print the ticket',
    table: 'Your table',
  },
  pass: {
    access: 'VIP access',
    flip: 'Tap the pass to flip it',
    confirmFirst: 'Confirm your attendance to activate your access.',
    back: 'Flip back',
  },
  dearGuests: 'Dear guests!',
  blessing: 'With the blessing of',
};

const DICT: Record<Lang, InviteDict> = { fr, mg, en };
export const inviteDict = (lang: Lang) => DICT[lang] ?? fr;

/* ---------- Dates (fuseau de Madagascar) ---------- */
const TZ = 'Indian/Antananarivo';
const MG_DAYS = ['Alahady', 'Alatsinainy', 'Talata', 'Alarobia', 'Alakamisy', 'Zoma', 'Asabotsy'];
const MG_MONTHS = ['Janoary', 'Febroary', 'Martsa', 'Aprily', 'Mey', 'Jona', 'Jolay', 'Aogositra', 'Septambra', 'Oktobra', 'Novambra', 'Desambra'];
const LOCALE: Record<Lang, string> = { fr: 'fr-FR', mg: 'fr-FR', en: 'en-GB' };

/** Jour, mois, année et jour de la semaine à Madagascar (le navigateur peut être ailleurs) */
function parts(iso: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { day: Number(p.day), month: Number(p.month) - 1, year: Number(p.year), weekday: wd };
}

export function dateFormatter(lang: Lang) {
  const loc = LOCALE[lang];
  return {
    /** « samedi » · « Asabotsy » · « Saturday » */
    dayName: (iso: string) => (lang === 'mg' ? MG_DAYS[parts(iso).weekday] : new Date(iso).toLocaleDateString(loc, { weekday: 'long', timeZone: TZ })),
    /** « 22 mai 2027 » · « 22 Mey 2027 » · « 22 May 2027 » */
    dayMonthYear: (iso: string) => {
      if (lang !== 'mg') return new Date(iso).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
      const d = parts(iso);
      return `${d.day} ${MG_MONTHS[d.month]} ${d.year}`;
    },
    /** « samedi 22 mai 2027 » · « Asabotsy 22 Mey 2027 » · « Saturday 22 May 2027 » */
    long: (iso: string) => {
      if (lang !== 'mg') return new Date(iso).toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
      const d = parts(iso);
      return `${MG_DAYS[d.weekday]} ${d.day} ${MG_MONTHS[d.month]} ${d.year}`;
    },
    /** « 22.05.2027 » (format court des modèles) */
    dots: (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ }).replace(/\//g, '.'),
    /** Le mois de l'événement pour un calendrier : jour, mois (0-11), année, nom du mois */
    calendar: (iso: string) => {
      const d = parts(iso);
      const monthName = lang === 'mg' ? MG_MONTHS[d.month] : new Date(iso).toLocaleDateString(loc, { month: 'long', timeZone: TZ });
      return { ...d, monthName };
    },
    /** « 14:00 » partout (24 h) */
    time: (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: TZ }),
  };
}

/* ---------- Titre de la section histoire, selon l'événement ---------- */
export function storyTitle(type: EventType, hosts: string[], lang: Lang): string {
  const names = hosts.map((h) => h.trim()).filter(Boolean);
  const plural = names.length > 1;
  const joined = names.join(' & ');
  const T: Record<Lang, Record<string, string>> = {
    fr: { couple: 'Notre histoire', bapteme: joined ? `L’histoire de ${joined}` : 'Son histoire', journey: plural ? 'Notre parcours' : 'Mon parcours', other: plural ? 'Notre histoire' : 'Mon histoire' },
    mg: { couple: 'Ny tantaranay', bapteme: joined ? `Ny tantaran’i ${joined}` : 'Ny tantarany', journey: plural ? 'Ny dianay' : 'Ny diako', other: plural ? 'Ny tantaranay' : 'Ny tantarako' },
    en: { couple: 'Our story', bapteme: joined ? `${joined}’s story` : 'Their story', journey: plural ? 'Our journey' : 'My journey', other: plural ? 'Our story' : 'My story' },
  };
  const key = type === 'mariage' || type === 'fiancailles' ? 'couple' : type === 'bapteme' ? 'bapteme' : type === 'anniversaire' || type === 'reussite' ? 'journey' : 'other';
  return T[lang][key];
}

/* ---------- Textes du client traduits ---------- */

/** Accroches par défaut déjà traduites (utilisées tant que le client n'a pas mis sa propre traduction) */
const DEFAULT_HEADLINES: Record<string, Partial<Record<Lang, string>>> = {
  'notre mariage': { mg: 'Mariazinay', en: 'Our Wedding' },
  'nous nous marions': { mg: 'Mariazinay', en: 'Our Wedding' },
  mariage: { mg: 'Mariazy', en: 'Wedding' },
};

/** Langue principale et langues proposées aux invités (par défaut : français, et les trois proposées). */
export function eventLanguages(c: EventContent): { main: Lang; offered: Lang[] } {
  const main = isLang(c.languages?.main) ? c.languages!.main : 'fr';
  const offered = (c.languages?.offered ?? LANGS).filter(isLang);
  return { main, offered: offered.includes(main) ? LANGS.filter((l) => offered.includes(l)) : [main, ...offered] };
}

const pick = (v: string | undefined, base: string) => (v && v.trim() ? v : base);

/**
 * Contenu de l'invitation dans la langue demandée : chaque texte traduit par le client remplace l'original,
 * les autres restent dans la langue principale (jamais de section vide).
 */
export function localizeContent(c: EventContent, lang: Lang): EventContent {
  const { main } = eventLanguages(c);
  if (lang === main) return c;
  const tr = c.translations?.[lang] ?? {};
  const defaultHeadline = DEFAULT_HEADLINES[c.headline.trim().toLowerCase()]?.[lang] ?? c.headline;
  return {
    ...c,
    headline: pick(tr.headline, defaultHeadline),
    intro: pick(tr.intro, c.intro),
    closing: c.closing || tr.closing ? pick(tr.closing, c.closing ?? '') || undefined : undefined,
    quote: c.quote ? { text: pick(tr.quote, c.quote.text), author: pick(tr.quoteAuthor, c.quote.author ?? '') || undefined } : undefined,
    story: c.story?.map((s, i) => ({ title: pick(tr.story?.[i]?.title, s.title), text: pick(tr.story?.[i]?.text, s.text) })),
    program: c.program.map((p, i) => ({
      ...p,
      title: pick(tr.program?.[i]?.title, p.title),
      place: p.place ? pick(tr.program?.[i]?.place, p.place) : p.place,
      description: p.description ? pick(tr.program?.[i]?.description, p.description) : p.description,
    })),
    family: c.family?.map((m, i) => ({ ...m, role: pick(tr.family?.[i]?.role, m.role) })),
    dressCode: c.dressCode ? { ...c.dressCode, text: pick(tr.dressCode, c.dressCode.text) } : undefined,
    gifts: c.gifts ? { text: pick(tr.gifts, c.gifts.text), details: c.gifts.details ? pick(tr.giftsDetails, c.gifts.details) : undefined } : undefined,
  };
}
