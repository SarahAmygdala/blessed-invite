import { PLANS, extraGuestsOf, quote, type PlanId } from './plans';
import { TEMPLATE_META as TEMPLATES } from './template-meta';
import { newId, newToken } from './tokens';
import { suggestProgramIcon } from './program-icons';
import type { EventContent, EventRecord, EventType, Order, ProgramItem } from './types';

export { ORDER_STATUS_LABELS } from './order-labels';
export { MAX_PHOTOS, MAX_DRESS_PHOTOS, MAX_DRESS_COLORS } from './order-labels';
import { MAX_DRESS_COLORS, MAX_FAMILY } from './order-labels';

const EVENT_TYPES: EventType[] = ['mariage', 'anniversaire', 'bapteme', 'reussite', 'fiancailles', 'autre'];

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown, min: number, max: number) => Math.min(Math.max(Math.floor(Number(v) || 0), min), max);

/** Valide les données du formulaire public et calcule le prix côté serveur (jamais confiance au prix envoyé). */
export function buildOrder(body: Record<string, unknown>): { order?: Order; error?: string } {
  const plan = str(body.plan) as PlanId;
  if (!(plan in PLANS)) return { error: 'Choisissez une offre.' };

  const eventType = str(body.eventType) as EventType;
  if (!EVENT_TYPES.includes(eventType)) return { error: 'Choisissez le type d’événement.' };

  const template = str(body.template, 40);
  if (template !== 'a-definir' && !(template in TEMPLATES)) return { error: 'Choisissez un modèle.' };

  const clientName = str(body.clientName, 100);
  const clientPhone = str(body.clientPhone, 30);
  if (!clientName) return { error: 'Indiquez votre nom.' };
  if (clientPhone.replace(/\D/g, '').length < 9) return { error: 'Indiquez un numéro de téléphone valide.' };
  // L'e-mail devient l'identifiant du compte client (il regroupe tous ses événements)
  const clientEmail = str(body.clientEmail, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clientEmail)) return { error: 'Indiquez une adresse e-mail valide : elle servira à vous connecter à votre espace.' };

  const hosts = (Array.isArray(body.hosts) ? body.hosts : [])
    .map((h) => str(h, 60))
    .filter(Boolean)
    .slice(0, 4);
  if (hosts.length === 0) return { error: 'Indiquez le ou les prénoms à l’honneur.' };
  // Noms complets : alignés sur les prénoms renseignés (le formulaire envoie host1Full/host2Full dans le même ordre)
  const rawHosts = Array.isArray(body.hosts) ? body.hosts : [];
  const rawFull = Array.isArray(body.hostsFull) ? body.hostsFull : [];
  const hostsFull = rawHosts.map((h, i) => (str(h, 60) ? str(rawFull[i], 120) : null)).filter((x): x is string => x !== null).slice(0, 4);
  if (!hostsFull[0]) return { error: 'Indiquez le nom complet de la personne à l’honneur.' };

  const date = str(body.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Indiquez la date de l’événement.' };
  const time = /^\d{2}:\d{2}$/.test(str(body.time, 5)) ? str(body.time, 5) : '00:00';

  const city = str(body.city, 80);
  const venueName = str(body.venueName, 120);
  if (!city || !venueName) return { error: 'Indiquez la ville et le lieu.' };

  const perGuest = PLANS[plan].perGuestLinks;
  const packs100 = perGuest ? int(body.packs100, 0, 20) : 0;
  const packs200 = perGuest ? int(body.packs200, 0, 20) : 0;

  const order: Order = {
    id: newId(),
    ref: `BI-${newToken(6)}`,
    status: 'new',
    createdAt: new Date().toISOString(),
    plan,
    packs100,
    packs200,
    total: quote(plan, packs100, packs200),
    template,
    eventType,
    clientName,
    clientPhone,
    clientEmail,
    hosts,
    hostsFull,
    date,
    time,
    city,
    venueName,
    venueAddress: str(body.venueAddress, 200) || undefined,
    programText: str(body.programText, 2000) || undefined,
    inviteMessage: str(body.inviteMessage, 1000) || undefined,
    quoteText: str(body.quoteText, 400) || undefined,
    quoteAuthor: str(body.quoteAuthor, 100) || undefined,
    family: (Array.isArray(body.family) ? body.family : [])
      .map((f) => ({ role: str((f as Record<string, unknown>)?.role, 60), names: str((f as Record<string, unknown>)?.names, 160) }))
      .filter((f) => f.role && f.names)
      .slice(0, MAX_FAMILY),
    storyText: str(body.storyText, 2000) || undefined,
    dressCode: str(body.dressCode, 300) || undefined,
    dressCodeColors: (Array.isArray(body.dressCodeColors) ? body.dressCodeColors : [])
      .map((c) => str(c, 7).toUpperCase())
      .filter((c) => /^#[0-9A-F]{6}$/.test(c))
      .slice(0, MAX_DRESS_COLORS),
    giftsText: str(body.giftsText, 500) || undefined,
    musicTitle: str(body.musicTitle, 100) || undefined,
    guestEstimate: int(body.guestEstimate, 0, 5000) || undefined,
    notes: str(body.notes, 2000) || undefined,
  };
  return { order };
}

const HEADLINES: Record<EventType, string> = {
  mariage: 'Nous nous marions',
  anniversaire: 'fête son anniversaire',
  bapteme: 'Baptême de',
  reussite: 'célèbre sa réussite',
  fiancailles: 'Nos fiançailles',
  autre: 'Vous êtes invité(e)',
};

const INTROS: Record<EventType, string> = {
  mariage: 'Avec la bénédiction de nos familles, nous avons la joie de vous convier à notre mariage.',
  anniversaire: 'Venez célébrer ce bel anniversaire avec nous, dans la joie et la bonne humeur.',
  bapteme: 'Nous avons la joie de vous inviter à partager ce moment de foi et de bonheur en famille.',
  reussite: 'Venez partager notre fierté et célébrer cette belle réussite avec nous.',
  fiancailles: 'Nous avons la joie de vous annoncer nos fiançailles et de vous inviter à les célébrer avec nous.',
  autre: 'Nous serions heureux de vous compter parmi nous.',
};

/** "14:00 Cérémonie" / "14h00 - Cérémonie" → éléments du programme */
function parseProgram(text?: string): ProgramItem[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(\d{1,2})\s*[h:]\s*(\d{2})?\s*[-–:]?\s*(.*)$/i);
      if (!m) return { time: '', title: line };
      return { time: `${m[1].padStart(2, '0')}:${m[2] ?? '00'}`, title: m[3] || line };
    });
}

function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Transforme une commande en brouillon d'invitation, à relire et compléter dans l'admin. */
export function eventFromOrder(o: Order): EventRecord {
  const content: EventContent = {
    hosts: o.hosts,
    hostsFull: o.hostsFull?.some(Boolean) ? o.hostsFull : undefined,
    headline: HEADLINES[o.eventType],
    date: `${o.date}T${o.time}:00+03:00`,
    city: o.city,
    // Le message écrit par le client a priorité sur le texte par défaut
    intro: o.inviteMessage || INTROS[o.eventType],
    quote: o.quoteText ? { text: o.quoteText, author: o.quoteAuthor } : undefined,
    family: o.family?.length ? o.family : undefined,
    story: o.storyText ? [{ title: '', text: o.storyText }] : undefined,
    // Chaque étape reçoit l'icône qui correspond à son titre (le client peut la changer ensuite)
    program: parseProgram(o.programText).map((p) => ({ ...p, icon: suggestProgramIcon(p.title) ?? undefined })),
    venue: { name: o.venueName, address: o.venueAddress ?? o.city, mapQuery: [o.venueName, o.venueAddress, o.city].filter(Boolean).join(', ') },
    dressCode:
      o.dressCode || o.dressCodeColors?.length || o.dressCodePhotos?.length
        ? { text: o.dressCode ?? '', colors: o.dressCodeColors ?? [], photos: o.dressCodePhotos?.length ? o.dressCodePhotos : undefined }
        : undefined,
    gallery: o.photos?.length ? o.photos : undefined,
    gifts: o.giftsText ? { text: o.giftsText } : undefined,
    // Sans fichier, le titre est seulement une demande : Blessed Invite trouve la musique
    musicUrl: o.musicUrl,
    musicTitle: o.musicUrl ? o.musicTitle : undefined,
    contacts: [{ name: o.clientName, phone: o.clientPhone.replace(/\D/g, '').replace(/^0/, '261') }],
  };

  return {
    id: newId(),
    slug: `${slugify(o.hosts.join('-et-'))}-${newToken(4).toLowerCase()}`,
    type: o.eventType,
    template: o.template in TEMPLATES ? o.template : 'elegance',
    plan: o.plan,
    extraGuests: extraGuestsOf(o.packs100, o.packs200),
    status: 'draft',
    clientName: o.clientName,
    clientPhone: o.clientPhone,
    clientEmail: o.clientEmail,
    content,
    createdAt: new Date().toISOString(),
    orderId: o.id,
    clientToken: newToken(20),
  };
}
