import type { EventContent, ProgramItem } from './types';
import { isProgramIcon } from './program-icons';

/**
 * Formulaire « Mon invitation », partagé par l'espace client et l'admin.
 * Le client modifie tout sauf les champs marqués « admin » (prénoms, phrase d'accroche,
 * mot de fin, descriptions du programme) ; l'admin modifie tout.
 */
export interface InvitationForm {
  // admin
  hosts: string[];
  headline: string;
  closing: string;
  // client + admin
  hostsFull: string[];
  musicUrl: string;
  musicTitle: string;
  date: string;
  time: string;
  city: string;
  venueName: string;
  venueAddress: string;
  program: { time: string; title: string; place: string; description: string; icon: string }[];
  intro: string;
  quoteText: string;
  quoteAuthor: string;
  dressCode: string;
  dressColors: string[];
  dressPhotos: string[];
  gallery: string[];
  /** Cadrage de chaque photo : adresse → "x% y%" */
  photoFocus: Record<string, string>;
  story: { title: string; text: string }[];
  family: { role: string; names: string }[];
  giftsText: string;
  giftsDetails: string;
  rsvpDeadline: string;
}

/** Date et heure locales (Madagascar) d'une date ISO : ["2027-06-12", "14:00"] */
export function localParts(iso?: string): [string, string] {
  if (!iso) return ['', ''];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return ['', ''];
  const s = d.toLocaleString('sv-SE', { timeZone: 'Indian/Antananarivo' });
  return [s.slice(0, 10), s.slice(11, 16)];
}

export function contentToForm(c: EventContent): InvitationForm {
  const [date, time] = localParts(c.date);
  return {
    hosts: [...c.hosts],
    headline: c.headline ?? '',
    closing: c.closing ?? '',
    hostsFull: c.hosts.map((_, i) => c.hostsFull?.[i] ?? ''),
    musicUrl: c.musicUrl ?? '',
    musicTitle: c.musicTitle ?? '',
    date,
    time,
    city: c.city,
    venueName: c.venue.name,
    venueAddress: c.venue.address === c.city ? '' : c.venue.address,
    program: c.program.map((p) => ({ time: p.time, title: p.title, place: p.place ?? '', description: p.description ?? '', icon: p.icon ?? '' })),
    intro: c.intro,
    quoteText: c.quote?.text ?? '',
    quoteAuthor: c.quote?.author ?? '',
    dressCode: c.dressCode?.text ?? '',
    dressColors: c.dressCode?.colors ?? [],
    dressPhotos: c.dressCode?.photos ?? [],
    gallery: c.gallery ?? [],
    photoFocus: { ...(c.photoFocus ?? {}) },
    story: (c.story ?? []).map((s) => ({ title: s.title, text: s.text })),
    family: (c.family ?? []).map((m) => ({ role: m.role, names: m.names })),
    giftsText: c.gifts?.text ?? '',
    giftsDetails: c.gifts?.details ?? '',
    rsvpDeadline: localParts(c.rsvpDeadline)[0],
  };
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const AUDIO = /\.(mp3|m4a)(\?.*)?$/i;

export type ApplyResult = { content: EventContent } | { error: string; field?: string };

/** Valide le formulaire et renvoie le nouveau contenu, sans jamais faire confiance au navigateur. */
export function applyInvitationForm(c: EventContent, raw: unknown, opts: { admin: boolean }): ApplyResult {
  if (!raw || typeof raw !== 'object') return { error: 'Données invalides.' };
  const b = raw as Record<string, unknown>;
  const fail = (error: string, field?: string) => ({ error, field });

  // Prénoms / accroche / mot de fin : admin uniquement
  let hosts = c.hosts;
  let headline = c.headline;
  let closing = c.closing;
  if (opts.admin) {
    hosts = (Array.isArray(b.hosts) ? b.hosts : []).map((h) => str(h, 60)).filter(Boolean).slice(0, 4);
    if (!hosts.length) return fail('Indiquez au moins un prénom.', 'hosts.0');
    headline = str(b.headline, 120);
    if (!headline) return fail('Indiquez la phrase d’accroche.', 'headline');
    closing = str(b.closing, 200) || undefined;
  }

  const date = str(b.date, 10);
  const time = str(b.time, 5) || '00:00';
  if (!DATE.test(date)) return fail('Indiquez une date valide.', 'date');
  if (!TIME.test(time)) return fail('Heure invalide.', 'time');

  const city = str(b.city, 80);
  const venueName = str(b.venueName, 120);
  const venueAddress = str(b.venueAddress, 200);
  if (!city) return fail('Indiquez la ville.', 'city');
  if (!venueName) return fail('Indiquez le lieu.', 'venueName');

  const intro = str(b.intro, 1000);
  if (!intro) return fail('Le message d’invitation ne peut pas être vide.', 'intro');

  const program: ProgramItem[] = (Array.isArray(b.program) ? b.program : [])
    .slice(0, 20)
    .map((p: Record<string, unknown>) => ({
      time: TIME.test(str(p?.time, 5)) ? str(p?.time, 5) : '',
      title: str(p?.title, 80),
      place: str(p?.place, 80) || undefined,
      description: opts.admin ? str(p?.description, 200) || undefined : undefined,
      // Icône choisie dans la liste proposée (client et admin)
      icon: isProgramIcon(p?.icon) ? (p.icon as string) : undefined,
    }))
    .filter((p: ProgramItem) => p.title)
    .map((p: ProgramItem) => {
      if (opts.admin) return p;
      // Côté client, la description posée par Blessed Invite est conservée tant que l'étape garde son titre
      const description = c.program.find((o) => o.title === p.title)?.description;
      return { time: p.time, title: p.title, place: p.place, icon: p.icon, ...(description ? { description } : {}) };
    });

  const deadline = str(b.rsvpDeadline, 10);
  if (deadline && DATE.test(deadline) && deadline > date) return fail('La date limite de réponse doit être avant la date de l’événement.', 'rsvpDeadline');

  // Médias : ceux déjà présents, ceux de notre stockage ; l'admin peut aussi coller un lien https
  const known = new Set([...(c.gallery ?? []), ...(c.dressCode?.photos ?? []), ...(c.musicUrl ? [c.musicUrl] : [])]);
  const supa = process.env.SUPABASE_URL ? `${process.env.SUPABASE_URL}/storage/v1/object/public/uploads/` : null;
  const okMedia = (u: unknown): u is string =>
    typeof u === 'string' &&
    u.length <= 500 &&
    (known.has(u) || /^\/uploads\/[\w.-]+$/.test(u) || (!!supa && u.startsWith(supa)) || (opts.admin && /^(https:\/\/|\/demo\/)/.test(u)));
  const images = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((u) => okMedia(u) && !AUDIO.test(u)).slice(0, max) : []);
  const gallery = images(b.gallery, 5);
  const dressPhotos = images(b.dressPhotos, 2);
  // Cadrage : seulement pour les photos gardées, au format "x% y%" (0 à 100)
  const photoFocus: Record<string, string> = {};
  const rawFocus = b.photoFocus && typeof b.photoFocus === 'object' ? (b.photoFocus as Record<string, unknown>) : {};
  for (const src of [...gallery, ...dressPhotos]) {
    const m = typeof rawFocus[src] === 'string' ? /^(\d{1,3})% (\d{1,3})%$/.exec(rawFocus[src] as string) : null;
    if (m && +m[1] <= 100 && +m[2] <= 100) photoFocus[src] = `${+m[1]}% ${+m[2]}%`;
  }
  const musicUrl = okMedia(b.musicUrl) && (known.has(b.musicUrl) || AUDIO.test(b.musicUrl) || opts.admin) ? b.musicUrl : undefined;

  const rawFull = Array.isArray(b.hostsFull) ? b.hostsFull : [];
  const hostsFull = hosts.map((_, i) => str(rawFull[i], 120));

  const story = (Array.isArray(b.story) ? b.story : [])
    .slice(0, 6)
    // Titre de chapitre facultatif : la section a déjà son titre (« Notre histoire », « Mon parcours »…)
    .map((s: Record<string, unknown>) => ({ title: str(s?.title, 80), text: str(s?.text, 1200) }))
    .filter((s) => s.text);
  const family = (Array.isArray(b.family) ? b.family : [])
    .slice(0, 12)
    .map((m: Record<string, unknown>) => ({ role: str(m?.role, 80), names: str(m?.names, 160) }))
    .filter((m) => m.names);

  const quoteText = str(b.quoteText, 400);
  const dressText = str(b.dressCode, 300);
  const colors = (Array.isArray(b.dressColors) ? b.dressColors : [])
    .map((x) => str(x, 7).toUpperCase())
    .filter((x) => /^#[0-9A-F]{6}$/.test(x))
    .slice(0, 6);
  const giftsText = str(b.giftsText, 500);

  return {
    content: {
      ...c,
      hosts,
      headline,
      closing,
      date: `${date}T${time}:00+03:00`,
      city,
      venue: { name: venueName, address: venueAddress || city, mapQuery: [venueName, venueAddress, city].filter(Boolean).join(', ') },
      program,
      intro,
      quote: quoteText ? { text: quoteText, author: str(b.quoteAuthor, 100) || undefined } : undefined,
      hostsFull: hostsFull.some(Boolean) ? hostsFull : undefined,
      musicUrl,
      musicTitle: musicUrl ? str(b.musicTitle, 100) || undefined : undefined,
      family: family.length ? family : undefined,
      story: story.length ? story : undefined,
      gallery: gallery.length ? gallery : undefined,
      photoFocus: Object.keys(photoFocus).length ? photoFocus : undefined,
      dressCode: dressText || colors.length || dressPhotos.length ? { text: dressText, colors, photos: dressPhotos.length ? dressPhotos : undefined } : undefined,
      gifts: giftsText ? { text: giftsText, details: str(b.giftsDetails, 200) || undefined } : undefined,
      rsvpDeadline: DATE.test(deadline) ? `${deadline}T23:59:00+03:00` : undefined,
    },
  };
}
