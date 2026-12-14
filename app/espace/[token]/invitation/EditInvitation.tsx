'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import PhonePreview from '@/components/site/PhonePreview';
import { Busy, useFeedback } from '@/components/ui/feedback';
import type { InvitationForm, TranslationForm } from '@/lib/invitation-form';
import FocusPicker from './FocusPicker';
import LanguageFields, { LANG_NAME, translationProgress } from './LanguageFields';
import FocusImg from '@/components/invite/FocusImg';
import '../espace.css';
import '../espace-mobile.css';
import './editor-icons.css';
import './editor-plus.css';

export type { InvitationForm };
import type { EventType, InviteLang } from '@/lib/types';
import { storyCopy } from '@/lib/story';
import { PROGRAM_ICONS, PROGRAM_ICON_IDS, suggestProgramIcon } from '@/lib/program-icons';
import ProgramIcon from '@/components/invite/ProgramIcon';

/** Étapes fréquentes, ajoutées en un toucher avec leur icône */
const QUICK_STEPS = [
  { title: 'Cérémonie civile', icon: 'townhall' },
  { title: 'Cérémonie religieuse', icon: 'church' },
  { title: 'Séance photos', icon: 'camera' },
  { title: 'Cocktail', icon: 'cocktail' },
  { title: 'Dîner', icon: 'dinner' },
  { title: 'Pièce montée', icon: 'cake' },
  { title: 'Soirée dansante', icon: 'dance' },
];

/** Icônes des sections de l'éditeur (trait fin, 24 × 24) */
const SECTION_GLYPHS: Record<string, string[]> = {
  noms: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  date: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4M16 3v4', 'M8 14h2M12 14h2M16 14h0M8 17h2M12 17h2'],
  lieu: ['M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', 'M12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  programme: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  rsvp: ['M4 6h16v12H4z', 'm4 7 8 6 8-6', 'm9 15 2 2 4-4'],
  message: ['M4 5h16v11H8l-4 4z', 'M8 9h8M8 12h5'],
  histoire: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z', 'M4 19V5', 'M9 7h6'],
  familles: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5', 'M17 11a2.5 2.5 0 1 0 0-5', 'M16.5 14.6c2.6.2 4.3 1.9 5 4.9'],
  photos: ['M4 8h3l2-3h6l2 3h3v12H4z', 'M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z'],
  musique: ['M9 18V5l11-2v13', 'M6.5 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', 'M17.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  tenue: ['M12 4a2 2 0 1 1 2 2c-1 0-2 .7-2 1.6V8', 'M12 8 3 15.5c-.6.5-.3 1.5.5 1.5h17c.8 0 1.1-1 .5-1.5z'],
  langues: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3.6 9h16.8M3.6 15h16.8', 'M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z'],
  cadeaux: ['M4 10h16v11H4z', 'M3 7h18v3H3z', 'M12 7v14', 'M12 7c-1.5-3-5-3-5-1s3 1 5 1zM12 7c1.5-3 5-3 5-1s-3 1-5 1z'],
};
function SectionGlyph({ id }: { id: string }) {
  const d = SECTION_GLYPHS[id];
  if (!d) return null;
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}

interface Props {
  /** client : espace client ; admin : tous les champs (prénoms, accroche, modèle, descriptions…) */
  mode?: 'client' | 'admin';
  initial: InvitationForm;
  /** PATCH : reçoit le formulaire (client) ou { form, template } (admin) */
  saveUrl: string;
  /** POST multipart : file (+ kind=audio) → { url } */
  uploadUrl: string;
  invitationPath: string;
  hasRsvp: boolean;
  demo: boolean;
  helpLink?: string;
  templates?: { id: string; name: string }[];
  template?: string;
  /** Type d'événement : adapte les libellés (« Notre histoire » seulement pour un couple) */
  eventType: EventType;
}

const SECTIONS = [
  { id: 'noms', label: 'Noms' },
  { id: 'date', label: 'Date' },
  { id: 'lieu', label: 'Lieu' },
  { id: 'programme', label: 'Programme' },
  { id: 'rsvp', label: 'Réponses', rsvp: true },
  { id: 'message', label: 'Message' },
  { id: 'histoire', label: 'Histoire' },
  { id: 'familles', label: 'Familles' },
  { id: 'photos', label: 'Photos' },
  { id: 'musique', label: 'Musique' },
  { id: 'tenue', label: 'Dress code' },
  { id: 'cadeaux', label: 'Cadeaux' },
  { id: 'langues', label: 'Langues' },
];

/** Sommaire : les rubriques rangées en 4 parties */
const GROUPS = [
  { label: 'L’essentiel', ids: ['noms', 'date', 'lieu', 'message'] },
  { label: 'Le jour J', ids: ['programme', 'rsvp', 'tenue', 'cadeaux'] },
  { label: 'Vos textes', ids: ['histoire', 'familles', 'langues'] },
  { label: 'Photos & ambiance', ids: ['photos', 'musique'] },
];
/** Champs de chaque rubrique (pour savoir lesquelles ont été modifiées) */
const SECTION_KEYS: Record<string, (keyof InvitationForm)[]> = {
  noms: ['hosts', 'hostsFull', 'headline'],
  date: ['date', 'time'],
  lieu: ['venueName', 'city', 'venueAddress'],
  programme: ['program'],
  rsvp: ['rsvpDeadline'],
  message: ['intro', 'quoteText', 'quoteAuthor', 'closing'],
  histoire: ['story'],
  familles: ['family'],
  photos: ['gallery', 'photoFocus'],
  musique: ['musicUrl', 'musicTitle'],
  tenue: ['dressCode', 'dressColors', 'dressPhotos'],
  cadeaux: ['giftsText', 'giftsDetails'],
  langues: ['langMain', 'langOffered', 'tr'],
};
/** Rubriques indispensables : elles comptent double dans la jauge */
const ESSENTIAL = ['noms', 'date', 'lieu', 'programme', 'message', 'photos'];
/** Conseil affiché quand une rubrique est la prochaine à remplir */
const NEXT_TIP: Record<string, string> = {
  noms: 'Complétez vos noms',
  date: 'Indiquez la date et l’heure',
  lieu: 'Indiquez le lieu de la fête',
  programme: 'Ajoutez le programme de la journée',
  message: 'Écrivez votre message d’invitation',
  photos: 'Ajoutez une première photo',
  musique: 'Ajoutez une musique d’ambiance',
  histoire: 'Racontez votre histoire',
  familles: 'Présentez vos familles et proches',
  tenue: 'Précisez le dress code',
  cadeaux: 'Ajoutez un mot sur les cadeaux',
  rsvp: 'Fixez une date limite de réponse',
  langues: 'Proposez une autre langue',
};
type SecState = 'done' | 'todo' | 'opt';

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

// ---- Aperçu qui suit la rubrique : on cherche dans l'invitation le texte correspondant ----
const norm = (t: string) => t.toLowerCase().replace(/\s+/g, ' ').trim();
function findText(doc: Document, needle: string): Element | null {
  const n = norm(needle).slice(0, 40);
  if (n.length < 2) return null;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!norm(node.textContent ?? '').includes(n)) continue;
    const el = node.parentElement;
    if (el && el.getClientRects().length) return el;
  }
  return null;
}
function findInPreview(doc: Document, id: string, s: InvitationForm): Element | null {
  if (id === 'rsvp') return doc.getElementById('rsvp');
  if (id === 'photos' && s.gallery[0]) {
    const name = s.gallery[0].split('/').pop() ?? '';
    const img = Array.from(doc.images).find((i) => decodeURIComponent(i.currentSrc || i.src).includes(name));
    if (img) return img;
  }
  const words = (t?: string, n = 4) => (t ?? '').trim().split(/\s+/).slice(0, n).join(' ');
  const needles: Record<string, (string | undefined)[]> = {
    noms: [s.hosts[0]],
    date: [s.date.slice(0, 4)],
    lieu: [words(s.venueAddress, 3), s.venueName, s.city],
    programme: [s.program[0]?.title],
    message: [words(s.intro), words(s.quoteText)],
    histoire: [s.story[0]?.title, words(s.story[0]?.text)],
    familles: [s.family[0]?.role, words(s.family[0]?.names, 2)],
    tenue: [words(s.dressCode)],
    cadeaux: [words(s.giftsText)],
  };
  for (const n of needles[id] ?? []) {
    const el = n ? findText(doc, n) : null;
    if (el) return el;
  }
  return null;
}
/** Fait défiler l'invitation (dans l'iframe) jusqu'à l'élément, sans bouger la page de l'éditeur */
function scrollPreviewTo(doc: Document, el: Element | null) {
  const win = doc.defaultView;
  if (!win) return;
  let box: Element | null = el?.parentElement ?? null;
  while (box && box !== doc.body && box !== doc.documentElement) {
    if (/(auto|scroll)/.test(win.getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 4) break;
    box = box.parentElement;
  }
  const inner = box && box !== doc.body && box !== doc.documentElement ? box : null;
  const scroller = inner ?? doc.scrollingElement;
  if (!scroller) return;
  if (!el) return scroller.scrollTo({ top: 0, behavior: 'smooth' });
  const top = el.getBoundingClientRect().top - (inner ? inner.getBoundingClientRect().top : 0) + scroller.scrollTop - scroller.clientHeight * 0.22;
  scroller.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  setTimeout(() => {
    (el as HTMLElement).animate?.(
      [
        { outline: '3px solid rgba(214, 69, 109, 0.9)', outlineOffset: '4px', borderRadius: '6px' },
        { outline: '3px solid rgba(214, 69, 109, 0)', outlineOffset: '10px', borderRadius: '6px' },
      ],
      { duration: 1500, easing: 'ease-out' },
    );
  }, 550);
}

const FAMILY_ROLES = ['Parents de la mariée', 'Parents du marié', 'Parents', 'Témoins', 'Parrain et marraine', 'Demoiselles d’honneur', 'Garçons d’honneur', 'Grands-parents'];

/** Section repliable de l'éditeur : titre + résumé d'une ligne quand elle est fermée. */
function Section({
  id,
  title,
  summary,
  open,
  onToggle,
  hasError,
  state,
  changed,
  children,
}: {
  id: string;
  title: React.ReactNode;
  summary: string;
  open: boolean;
  onToggle: () => void;
  hasError: boolean;
  state: SecState;
  changed: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={`cs-card ed-section ${open ? 'is-open' : ''} ${hasError ? 'has-error' : ''}`} id={`ed-${id}`} data-state={state}>
      <button type="button" className="ed-acc-head" onClick={onToggle} aria-expanded={open} aria-controls={`ed-${id}-body`}>
        <span className="ed-acc-icon">
          <SectionGlyph id={id} />
        </span>
        <h3 className="cs-card-title">{title}</h3>
        {!open && summary && <span className="ed-acc-sum">{summary}</span>}
        {changed ? (
          <span className="ed-acc-flag is-mod">Modifié</span>
        ) : state === 'done' ? (
          <span className="ed-acc-flag is-done" title="Rempli">
            <Tick />
          </span>
        ) : state === 'todo' ? (
          <span className="ed-acc-flag is-todo">À compléter</span>
        ) : null}
        <span className="ed-acc-chev" aria-hidden="true">
          ▾
        </span>
      </button>
      <div className="ed-acc-body" id={`ed-${id}-body`}>
        {children}
      </div>
    </section>
  );
}

/** Grille de photos : ajout (téléversement), retrait et réordonnancement. */
function PhotoGrid({
  uploadUrl,
  photos,
  max,
  label,
  disabled,
  onChange,
  onError,
  onBusy,
  onUploaded,
  focus,
  onFocus,
}: {
  uploadUrl: string;
  photos: string[];
  max: number;
  label: string;
  disabled: boolean;
  onChange: (p: string[]) => void;
  onError: (msg: string) => void;
  onBusy: (delta: number) => void;
  /** Appelée après l'ajout de nouvelles photos (enregistrement automatique) */
  onUploaded?: () => void;
  /** Cadrage de chaque photo (adresse → "x% y%") */
  focus: Record<string, string>;
  onFocus: (src: string, value: string) => void;
}) {
  const [busy, setBusy] = useState(0);
  // Photo en cours de cadrage (ouverte automatiquement juste après l'ajout)
  const [framing, setFraming] = useState<string | null>(null);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, max - photos.length);
    setBusy(list.length);
    onBusy(list.length);
    const added: string[] = [];
    for (const file of list) {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch(uploadUrl, { method: 'POST', body }).catch(() => null);
      const data = res ? await res.json().catch(() => ({ error: 'Téléversement impossible.' })) : { error: 'Pas de connexion : photo non envoyée.' };
      if (res?.ok) added.push(data.url);
      else onError(data.error);
      setBusy((n) => n - 1);
      onBusy(-1);
    }
    if (added.length) {
      onChange([...photos, ...added]);
      onUploaded?.();
      toast(added.length > 1 ? `${added.length} photos ajoutées : enregistrées, vous pouvez les cadrer` : 'Photo ajoutée : indiquez la tête de la personne');
      // Cadrage proposé tout de suite pour la (première) photo ajoutée
      setFraming(added[0]);
    }
  }
  const { toast } = useFeedback();
  const move = (i: number, d: number) => {
    const l = [...photos];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    onChange(l);
  };
  return (
    <div className="ed-photos">
      {photos.map((src, i) => (
        <figure key={src} className="ed-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <FocusImg src={src} alt={`${label} ${i + 1}`} focus={focus[src]} />
          <button
            type="button"
            className={`ed-photo-focus ${focus[src] ? 'is-set' : ''}`}
            onClick={() => setFraming(src)}
            disabled={disabled}
            title="Indiquer la tête de la personne pour un bon cadrage"
          >
            {focus[src] ? '✓ Cadrée' : '⌖ Cadrer'}
          </button>
          <figcaption>
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Déplacer à gauche">
              ‹
            </button>
            <span>{i + 1}</span>
            <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="Déplacer à droite">
              ›
            </button>
            <button type="button" className="is-del" onClick={() => onChange(photos.filter((_, j) => j !== i))} aria-label={`Retirer la photo ${i + 1}`}>
              ×
            </button>
          </figcaption>
        </figure>
      ))}
      {Array.from({ length: busy }).map((_, i) => (
        <div key={`b${i}`} className="ed-photo ed-photo-busy">
          Envoi…
        </div>
      ))}
      {photos.length + busy < max && (
        <label className={`ed-photo-add ${disabled ? 'is-disabled' : ''}`}>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={max - photos.length > 1}
            disabled={disabled}
            onChange={(e) => {
              add(e.target.files);
              e.target.value = '';
            }}
          />
          <b>+</b>
          <span>Ajouter</span>
          <small>
            {photos.length}/{max}
          </small>
        </label>
      )}
      <FocusPicker src={framing} value={framing ? focus[framing] : undefined} onSave={(v) => framing && onFocus(framing, v)} onClose={() => setFraming(null)} />
    </div>
  );
}

/** Musique : téléversement d'un MP3/M4A, écoute, remplacement, retrait. */
function MusicField({
  uploadUrl,
  url,
  title,
  disabled,
  onChange,
  onTitle,
  onError,
  onBusy,
}: {
  uploadUrl: string;
  url: string;
  title: string;
  disabled: boolean;
  onChange: (url: string, name?: string) => void;
  onTitle: (t: string) => void;
  onError: (msg: string) => void;
  onBusy: (delta: number) => void;
}) {
  const [busy, setBusy] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) return onError('Fichier trop lourd (15 Mo maximum).');
    setBusy(true);
    onBusy(1);
    const body = new FormData();
    body.append('kind', 'audio');
    body.append('file', file);
    const res = await fetch(uploadUrl, { method: 'POST', body }).catch(() => null);
    const data = res ? await res.json().catch(() => ({ error: 'Envoi impossible (fichier trop lourd ?).' })) : { error: 'Pas de connexion : musique non envoyée.' };
    setBusy(false);
    onBusy(-1);
    if (!res?.ok) return onError(data.error);
    onChange(data.url, file.name.replace(/\.(mp3|m4a)$/i, '').replace(/[_-]+/g, ' ').trim());
    toast('Musique ajoutée : enregistrement…');
  }
  const { toast } = useFeedback();
  const picker = (label: string) => (
    <label className={`cs-btn cs-btn-outline cs-btn-sm ed-file ${disabled || busy ? 'is-disabled' : ''}`}>
      <input type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a" disabled={disabled || busy} onChange={(e) => (upload(e.target.files?.[0]), (e.target.value = ''))} />
      {busy ? 'Envoi en cours…' : label}
    </label>
  );
  if (!url)
    return (
      <div className="ed-music-empty">
        <span className="ed-music-icon" aria-hidden="true">
          ♪
        </span>
        <div>
          <strong>Aucune musique</strong>
          <small>MP3 ou M4A, 15 Mo maximum. Elle démarre quand l’invité ouvre l’enveloppe.</small>
        </div>
        {picker('Choisir un fichier')}
      </div>
    );
  return (
    <div className="ed-music">
      <audio controls preload="metadata" src={url} />
      <label className="cs-field">
        <span>Titre affiché (facultatif)</span>
        <input className="cs-input" maxLength={100} value={title} onChange={(e) => onTitle(e.target.value)} placeholder="Ex. Tsy Misy Toa Anao — Mahaleo" />
      </label>
      <div className="ed-music-actions">
        {picker('Remplacer')}
        <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm" onClick={() => onChange('', '')}>
          Retirer la musique
        </button>
      </div>
    </div>
  );
}

/** Formulaire de modification de l'invitation (espace client et admin). */
export default function EditInvitation({ mode = 'client', initial, saveUrl, uploadUrl, invitationPath, hasRsvp, demo, helpLink, templates, template: initialTemplate, eventType }: Props) {
  const admin = mode === 'admin';
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [f, setF] = useState<InvitationForm>(initial);
  /**
   * Version en cours d'écriture : la langue principale, ou une traduction (malgache, anglais).
   * En mode traduction, les champs de texte affichent et modifient la traduction ; le reste est commun à toutes les langues.
   */
  const [ver, setVer] = useState<InviteLang>(initial.langMain);
  const translating = ver !== f.langMain && f.langOffered.includes(ver);
  // Langue principale changée, ou langue retirée : on revient à la version principale
  useEffect(() => setVer(f.langMain), [f.langMain]);
  useEffect(() => {
    if (!f.langOffered.includes(ver)) setVer(f.langMain);
  }, [f.langOffered, ver, f.langMain]);
  const patchTrForm = (fn: (t: TranslationForm) => TranslationForm) => {
    setF((x) => ({ ...x, tr: { ...x.tr, [ver]: fn(x.tr[ver]) } }));
    setSaved(false);
  };
  const MAIN_KEY = { headline: 'headline', closing: 'closing', intro: 'intro', quote: 'quoteText', quoteAuthor: 'quoteAuthor', dressCode: 'dressCode', gifts: 'giftsText', giftsDetails: 'giftsDetails' } as const;
  type TrKey = keyof typeof MAIN_KEY;
  /** Props à ajouter à un champ traduisible : en mode traduction, il édite la traduction et montre l'original en exemple */
  const tr = (k: TrKey) =>
    translating
      ? {
          value: f.tr[ver][k],
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => patchTrForm((t) => ({ ...t, [k]: e.target.value })),
          placeholder: f[MAIN_KEY[k]] || 'Rien à traduire',
          // Rien à traduire (texte d'origine vide) : champ masqué en mode traduction
          className: f[MAIN_KEY[k]] ? 'cs-input ed-tr' : 'cs-input ed-tr ed-tr-none',
          lang: ver,
        }
      : {};
  /** Même chose pour une ligne de liste (programme, histoire, familles) */
  function trRow(list: 'program' | 'story' | 'family', i: number, k: string, extraClass = '') {
    if (!translating) return {};
    const rows = f.tr[ver][list] as Record<string, string>[];
    const original = (f[list][i] as Record<string, string>)[k];
    return {
      value: rows[i]?.[k] ?? '',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        patchTrForm((t) => {
          const cur = t[list] as Record<string, string>[];
          const next = Array.from({ length: f[list].length }, (_, j) => ({ ...(cur[j] ?? {}) }));
          next[i] = { ...next[i], [k]: e.target.value };
          return { ...t, [list]: next };
        }),
      placeholder: original || 'Rien à traduire',
      className: `cs-input ed-tr ${original ? "" : "ed-tr-none"} ${extraClass}`,
      lang: ver,
    };
  }
  // Libellés de l'histoire selon l'événement (suit les prénoms en direct, ex. « L’histoire de Kanto »)
  const story = storyCopy(eventType, f.hosts);
  const [template, setTemplate] = useState(initialTemplate ?? '');
  const [saving, setSaving] = useState(false);
  // Étape du programme dont on choisit l'icône
  const [iconFor, setIconFor] = useState<number | null>(null);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [saved, setSaved] = useState(false);
  /** Heure du dernier enregistrement (affichée « il y a 2 min ») */
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  /** Change après chaque enregistrement pour recharger l'aperçu */
  const [version, setVersion] = useState(0);
  const dirty = JSON.stringify(f) !== JSON.stringify(initial) || template !== (initialTemplate ?? '');
  const hosts = f.hosts;
  const saveRef = useRef<() => void>(() => {});
  /** Formulaire tel qu'envoyé au dernier enregistrement (null : rien en cours) */
  const sentRef = useRef<string | null>(null);
  /** Nombre de fichiers en cours d'envoi : on n'enregistre pas pendant ce temps */
  const [uploads, setUploads] = useState(0);
  const onBusy = (d: number) => setUploads((n) => Math.max(0, n + d));
  /** Un fichier vient d'arriver (photo, musique) : on enregistre tout seul dès que plus rien n'est en cours d'envoi */
  const [autoSave, setAutoSave] = useState(false);
  const uploaded = () => setAutoSave(true);

  // Ctrl/Cmd + S : enregistrer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Prévenir avant de quitter la page avec des changements non enregistrés
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof InvitationForm>(k: K, v: InvitationForm[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setSaved(false);
    if (error && (!error.field || error.field === k)) setError(null);
  };
  // Cadrage d'une photo (point à garder visible)
  const setFocus = (src: string, value: string) => set('photoFocus', { ...f.photoFocus, [src]: value });
  const setItem = (i: number, patch: Partial<InvitationForm['program'][number]>) =>
    set(
      'program',
      f.program.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    );
  const move = (i: number, d: number) => (setIconFor(null), moveIn('program', i, d));
  type ListKey = 'program' | 'story' | 'family';
  /** Applique la même opération à la liste et à ses traductions (elles restent alignées ligne à ligne) */
  function listOp(k: ListKey, op: <T>(arr: T[]) => T[]) {
    setF((x) => {
      const pad = <T,>(arr: T[]) => Array.from({ length: x[k].length }, (_, j) => arr[j] ?? ({} as T));
      const tr = Object.fromEntries(Object.entries(x.tr).map(([l, t]) => [l, { ...t, [k]: op(pad(t[k] as unknown[])) }])) as InvitationForm['tr'];
      return { ...x, [k]: op(x[k] as unknown[]), tr };
    });
    setSaved(false);
  }
  function moveIn(k: ListKey, i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= f[k].length) return;
    listOp(k, (arr) => {
      const list = [...arr];
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    });
  }
  const removeAt = (k: ListKey, i: number) => listOp(k, (arr) => arr.filter((_, j) => j !== i));
  const patchStory = (i: number, p: Partial<InvitationForm['story'][number]>) => set('story', f.story.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const patchFamily = (i: number, p: Partial<InvitationForm['family'][number]>) => set('family', f.family.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const uploadError = (msg: string) => toast(msg, 'error');

  async function save() {
    if (saving || !dirty || demo) return;
    if (uploads > 0) return setError({ text: 'Patientez : un fichier est encore en cours d’envoi.' });
    setSaving(true);
    setError(null);
    sentRef.current = JSON.stringify(f);
    const body = admin ? { form: f, template: template || undefined } : f;
    const res = await fetch(saveUrl, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({ error: 'Enregistrement impossible.' })) : { error: 'Pas de connexion : réessayez.' };
    setSaving(false);
    if (!res?.ok) {
      sentRef.current = null;
      setError({ text: data.error, field: data.field });
      toast(data.error, 'error');
      if (data.field) {
        const el = document.querySelector<HTMLElement>(`[name="${data.field}"]`);
        const sec = el?.closest('.ed-section')?.id.replace('ed-', '');
        if (sec) openSection(sec, false);
        setTimeout(() => {
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el?.focus({ preventScroll: true });
        }, 60);
      }
      return;
    }
    toast(admin ? 'Contenu enregistré' : 'Votre invitation est à jour');
    setSaved(true);
    setSavedAt(Date.now());
    setVersion((v) => v + 1);
    router.refresh();
  }
  saveRef.current = save;
  // Sans cela, une musique ou une photo ajoutée restait en brouillon si l'on oubliait « Enregistrer »
  useEffect(() => {
    if (!autoSave || uploads > 0 || saving) return;
    setAutoSave(false);
    saveRef.current();
  }, [autoSave, uploads, saving, f]);

  // Après enregistrement, le serveur renvoie le contenu normalisé : on repart de celui-ci,
  // sauf si l'utilisateur a modifié quelque chose pendant l'enregistrement (on garde alors sa saisie)
  const initialKey = JSON.stringify(initial);
  useEffect(() => {
    setF((prev) => (sentRef.current === null || JSON.stringify(prev) === sentRef.current ? JSON.parse(initialKey) : prev));
    sentRef.current = null;
  }, [initialKey]);

  const err = (k: string) => (error?.field === k ? 'is-invalid' : '');

  // ---- Accordéon : tout ouvert sur ordinateur, tout replié sur téléphone (moins de défilement) ----
  const allIds = SECTIONS.filter((s) => !s.rsvp || hasRsvp).map((s) => s.id);
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(allIds));
  useEffect(() => {
    if (window.matchMedia('(max-width: 900px)').matches) setOpenIds(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // ---- Aperçu qui suit la rubrique en cours ----
  const previewRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [activeSec, setActiveSec] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const follow = (id: string | null) => {
    if (!id) return;
    try {
      const doc = previewRef.current?.querySelector('iframe')?.contentDocument;
      if (!doc?.body) return;
      const el = findInPreview(doc, id, initial);
      if (el || id === 'noms' || id === 'langues') scrollPreviewTo(doc, el);
    } catch {
      // aperçu pas encore chargé
    }
  };
  const followRef = useRef(follow);
  followRef.current = follow;
  const setActive = (id: string) => {
    if (id === activeRef.current) return;
    activeRef.current = id;
    setActiveSec(id);
    setTimeout(() => followRef.current(id), 300);
  };
  const setActiveRef = useRef(setActive);
  setActiveRef.current = setActive;
  // Le client touche un champ : l'aperçu va à la partie correspondante de l'invitation
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const on = (e: FocusEvent) => {
      const id = (e.target as Element).closest?.('.ed-section')?.id.replace('ed-', '');
      if (id) setActiveRef.current(id);
    };
    form.addEventListener('focusin', on);
    return () => form.removeEventListener('focusin', on);
  }, []);
  // Aperçu rechargé (après enregistrement, ou ouvert sur téléphone) : on retourne à la rubrique en cours
  useEffect(() => {
    const wrap = previewRef.current;
    if (!wrap) return;
    const on = (e: Event) => {
      if ((e.target as Element).tagName === 'IFRAME') setTimeout(() => followRef.current(activeRef.current), 900);
    };
    wrap.addEventListener('load', on, true);
    return () => wrap.removeEventListener('load', on, true);
  }, []);
  useEffect(() => {
    if (!previewOpen) return;
    setTimeout(() => followRef.current(activeRef.current), 400);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPreviewOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  const openSection = (id: string, scroll = true) => {
    setOpenIds((s) => new Set(s).add(id));
    setActive(id);
    if (scroll) setTimeout(() => document.getElementById(`ed-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  const toggle = (id: string) =>
    setOpenIds((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;
  const summaries: Record<string, string> = {
    noms: f.hosts.filter(Boolean).join(' & '),
    date: [fmtDate(f.date), f.time].filter(Boolean).join(' · '),
    lieu: [f.venueName, f.city].filter(Boolean).join(', '),
    programme: f.program.length ? plural(f.program.length, 'étape') : 'Aucune étape',
    rsvp: f.rsvpDeadline ? `Avant le ${fmtDate(f.rsvpDeadline)}` : 'Pas de date limite',
    message: f.intro.slice(0, 48) + (f.intro.length > 48 ? '…' : ''),
    histoire: f.story.length ? plural(f.story.length, 'chapitre') : 'Vide',
    familles: f.family.length ? plural(f.family.length, 'ligne') : 'Vide',
    photos: `${f.gallery.length} / 5`,
    musique: f.musicUrl ? f.musicTitle || 'Ajoutée' : 'Aucune',
    tenue: [f.dressCode ? 'Consignes' : '', f.dressColors.length ? plural(f.dressColors.length, 'couleur') : '', f.dressPhotos.length ? plural(f.dressPhotos.length, 'photo') : ''].filter(Boolean).join(' · ') || 'Vide',
    cadeaux: f.giftsText ? 'Renseigné' : 'Vide',
    langues: f.langOffered.length > 1
      ? f.langOffered
          .map((l) => {
            if (l === f.langMain) return l.toUpperCase();
            const p = translationProgress(f, l, admin);
            return `${l.toUpperCase()} ${p.done}/${p.total}`;
          })
          .join(' · ')
      : 'Une seule langue',
  };
  // Champ en erreur → section concernée
  const errorSection = error?.field && typeof document !== 'undefined' ? document.querySelector(`[name="${error.field}"]`)?.closest('.ed-section')?.id.replace('ed-', '') : undefined;
  // ---- Complétion : ce qui est rempli, ce qui manque, ce qui a changé ----
  const filled: Record<string, boolean> = {
    noms: f.hosts.every((h) => h.trim()),
    date: !!f.date && !!f.time,
    lieu: !!f.venueName.trim() && !!f.city.trim(),
    programme: f.program.length > 0,
    rsvp: !!f.rsvpDeadline,
    message: !!f.intro.trim(),
    histoire: f.story.length > 0,
    familles: f.family.length > 0,
    photos: f.gallery.length > 0,
    musique: !!f.musicUrl,
    tenue: !!f.dressCode.trim() || f.dressColors.length > 0,
    cadeaux: !!f.giftsText.trim(),
    langues: f.langOffered.length > 1,
  };
  const essIds = allIds.filter((id) => ESSENTIAL.includes(id));
  const optIds = allIds.filter((id) => !ESSENTIAL.includes(id));
  const essDone = essIds.filter((id) => filled[id]).length;
  const optDone = optIds.filter((id) => filled[id]).length;
  const pct = Math.round(((essDone * 2 + optDone) / (essIds.length * 2 + optIds.length)) * 100);
  const nextId = essIds.find((id) => !filled[id]) ?? optIds.find((id) => !filled[id]);
  const stateOf = (id: string): SecState => (filled[id] ? 'done' : ESSENTIAL.includes(id) ? 'todo' : 'opt');
  const changedIds = allIds.filter((id) => SECTION_KEYS[id].some((k) => JSON.stringify(f[k]) !== JSON.stringify(initial[k])));
  const labelOf = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? id;
  const ago = (t: number) => {
    const m = Math.floor((Date.now() - t) / 60000);
    return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : `à ${new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  };
  const acc = (id: string) => ({ open: openIds.has(id), onToggle: () => toggle(id), summary: summaries[id] ?? '', hasError: errorSection === id, state: stateOf(id), changed: changedIds.includes(id) });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={admin ? 'cs cs-embed' : undefined}>
      <section className="cs-pagehead">
        <div>
          <h2>{admin ? 'Contenu de l’invitation' : 'Mon invitation'}</h2>
          <p>
            {admin
              ? 'Tous les champs, y compris les prénoms, l’accroche et le modèle. Le client voit les mêmes informations dans son espace.'
              : 'Modifiez les informations affichées à vos invités. Les changements apparaissent tout de suite sur leur lien.'}
          </p>
        </div>
        <a className="cs-btn cs-btn-outline cs-btn-sm" href={invitationPath} target="_blank" rel="noreferrer">
          Ouvrir ↗
        </a>
      </section>

      {demo && <p className="cs-banner">Espace de démonstration : vous pouvez tout essayer, mais les modifications de l’invitation ne seront pas enregistrées.</p>}

      <div className="ed-shell">
      <div className="ed-toc">
        <div className="ed-toc-top">
          <div className="ed-score">
            <span className="ed-ring" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <circle className="t" cx="32" cy="32" r="27" />
                <circle className="v" cx="32" cy="32" r="27" strokeDasharray={169.6} strokeDashoffset={169.6 * (1 - pct / 100)} />
              </svg>
              <strong>{pct}%</strong>
            </span>
            <div className="ed-score-text">
              <b>{pct === 100 ? 'Invitation complète' : `Invitation prête à ${pct} %`}</b>
              <small>
                Essentiel : {essDone}/{essIds.length} · Bonus : {optDone}/{optIds.length}
              </small>
            </div>
          </div>
          {nextId ? (
            <button type="button" className="ed-next" onClick={() => openSection(nextId)}>
              <small>{essDone < essIds.length ? 'À faire ensuite' : 'Pour aller plus loin'}</small>
              <b>{NEXT_TIP[nextId]} →</b>
            </button>
          ) : (
            <p className="ed-next is-done">
              <small>Bravo</small>
              <b>Tout est rempli : vos invités vont adorer.</b>
            </p>
          )}
        </div>
        <nav className="ed-jump" aria-label="Rubriques">
          {GROUPS.map((g) => {
            const ids = g.ids.filter((id) => allIds.includes(id));
            if (!ids.length) return null;
            return (
              <div className="ed-toc-group" key={g.label}>
                <p>{g.label}</p>
                {ids.map((id) => (
                  <a
                    key={id}
                    href={`#ed-${id}`}
                    className={activeSec === id ? 'is-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      openSection(id);
                    }}
                  >
                    <SectionGlyph id={id} />
                    <span className="ed-toc-label">{labelOf(id)}</span>
                    {changedIds.includes(id) && <span className="ed-toc-mod" title="Modifié, pas encore enregistré" />}
                    <span className="ed-toc-st" data-s={stateOf(id)} title={stateOf(id) === 'done' ? 'Rempli' : stateOf(id) === 'todo' ? 'À compléter' : 'Facultatif'}>
                      {stateOf(id) === 'done' && <Tick />}
                    </span>
                  </a>
                ))}
              </div>
            );
          })}
        </nav>
        <div className="ed-acc-tools">
          <button type="button" onClick={() => setOpenIds(new Set(allIds))}>
            Tout ouvrir
          </button>
          <button type="button" onClick={() => setOpenIds(new Set())}>
            Tout replier
          </button>
        </div>
      </div>
      <div className="ed-main">

      {f.langOffered.length > 1 && (
        <div className={`ed-version ${translating ? 'is-translating' : ''}`}>
          <span className="ed-version-label">Version</span>
          <div className="ed-version-tabs" role="tablist" aria-label="Langue des textes">
            {f.langOffered.map((l) => {
              const p = l === f.langMain ? null : translationProgress(f, l, admin);
              return (
                <button key={l} type="button" role="tab" aria-selected={ver === l} className={ver === l ? 'is-active' : ''} onClick={() => setVer(l)}>
                  {LANG_NAME[l]}
                  {p ? <small className={p.total && p.done === p.total ? 'is-done' : ''}>{p.done}/{p.total}</small> : <small>principale</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="ed-layout">
        <div className={`ed-form ${translating ? 'is-translating' : ''}`} ref={formRef}>
          {/* Noms */}
          <Section id="noms" title={<>{admin ? 'Noms, accroche et modèle' : hosts.length > 1 ? 'Vos noms' : 'Nom'}</>} {...acc('noms')}>
            <p className="cs-hint" style={{ margin: 0 }}>
              Le prénom s’affiche en grand ; le nom complet apparaît en dessous, en petit.
            </p>
            {admin && (
              <div className="ed-row">
                <label className="cs-field ed-grow">
                  <span>Phrase d’accroche (au-dessus des prénoms)</span>
                  <input className={`cs-input ${err('headline')}`} name="headline" maxLength={120} value={f.headline} onChange={(e) => set('headline', e.target.value)} placeholder="Notre Mariage" {...tr('headline')} />
                </label>
                {templates && templates.length > 0 && (
                  <label className="cs-field">
                    <span>Modèle</span>
                    <select className="cs-input" value={template} onChange={(e) => (setTemplate(e.target.value), setSaved(false))}>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
            {hosts.map((h, i) => (
              <div className="ed-row" key={i}>
                <div className="cs-field">
                  <span>Prénom</span>
                  {admin ? (
                    <input
                      className={`cs-input ${err(`hosts.${i}`)}`}
                      name={`hosts.${i}`}
                      maxLength={60}
                      value={h}
                      onChange={(e) =>
                        set(
                          'hosts',
                          f.hosts.map((x, j) => (j === i ? e.target.value : x)),
                        )
                      }
                    />
                  ) : (
                    <input className="cs-input" value={h} readOnly disabled aria-describedby="ed-noms-help" />
                  )}
                </div>
                <label className="cs-field ed-grow">
                  <span>Nom complet</span>
                  <input
                    className="cs-input"
                    maxLength={120}
                    value={f.hostsFull[i] ?? ''}
                    onChange={(e) =>
                      set(
                        'hostsFull',
                        hosts.map((_, j) => (j === i ? e.target.value : (f.hostsFull[j] ?? ''))),
                      )
                    }
                    placeholder={`Ex. ${h || 'Rina'} Rakotomalala`}
                  />
                </label>
                {admin && hosts.length > 1 && (
                  <div className="ed-program-tools ed-host-del">
                    <button
                      type="button"
                      className="is-del"
                      onClick={() => setF((x) => (setSaved(false), { ...x, hosts: x.hosts.filter((_, j) => j !== i), hostsFull: x.hostsFull.filter((_, j) => j !== i) }))}
                      aria-label={`Retirer le prénom ${i + 1}`}
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            ))}
            {admin ? (
              hosts.length < 4 && (
                <button
                  type="button"
                  className="cs-btn cs-btn-ghost cs-btn-sm ed-self-start"
                  onClick={() => setF((x) => (setSaved(false), { ...x, hosts: [...x.hosts, ''], hostsFull: [...x.hostsFull, ''] }))}
                >
                  + Ajouter un prénom
                </button>
              )
            ) : (
              <p className="cs-hint" id="ed-noms-help" style={{ margin: 0 }}>
                Pour changer un prénom, écrivez-nous sur WhatsApp (il sert aussi au monogramme de l’enveloppe).
              </p>
            )}
          </Section>

          {/* Date */}
          <Section id="date" title={<>Date et heure</>} {...acc('date')}>
            <div className="ed-row">
              <label className="cs-field">
                <span>Date</span>
                <input className={`cs-input ${err('date')}`} type="date" name="date" value={f.date} onChange={(e) => set('date', e.target.value)} />
              </label>
              <label className="cs-field">
                <span>Heure de début</span>
                <input className={`cs-input ${err('time')}`} type="time" name="time" value={f.time} onChange={(e) => set('time', e.target.value)} />
              </label>
            </div>
            {f.date && f.date < today && <p className="ed-warn">Attention : cette date est déjà passée.</p>}
          </Section>

          {/* Lieu */}
          <Section id="lieu" title={<>Lieu</>} {...acc('lieu')}>
            <div className="ed-row">
              <label className="cs-field ed-grow">
                <span>Nom du lieu</span>
                <input className={`cs-input ${err('venueName')}`} name="venueName" value={f.venueName} maxLength={120} onChange={(e) => set('venueName', e.target.value)} placeholder="Salle, église, jardin…" />
              </label>
              <label className="cs-field">
                <span>Ville</span>
                <input className={`cs-input ${err('city')}`} name="city" value={f.city} maxLength={80} onChange={(e) => set('city', e.target.value)} />
              </label>
            </div>
            <label className="cs-field">
              <span>Adresse ou repère</span>
              <input className="cs-input" name="venueAddress" value={f.venueAddress} maxLength={200} onChange={(e) => set('venueAddress', e.target.value)} placeholder="Quartier, route, repère connu" />
            </label>
            <p className="cs-hint">La carte et le bouton « Itinéraire » de l’invitation utilisent ces informations.</p>
          </Section>

          {/* Programme */}
          <Section id="programme" title={<>Programme</>} {...acc('programme')}>
            <p className="cs-hint" style={{ margin: 0 }}>
              Choisissez une icône pour chaque étape : elle s’affiche sur votre invitation, à côté de l’heure.
            </p>
            {f.program.length === 0 && <p className="cs-empty">Aucune étape. Ajoutez la première ci-dessous.</p>}
            <ol className="ed-program ed-steps">
              {f.program.map((p, i) => (
                <li key={i} className={iconFor === i ? 'is-picking' : ''}>
                  <button
                    type="button"
                    className={`ed-icon-btn ${p.icon ? 'has-icon' : ''}`}
                    onClick={() => setIconFor(iconFor === i ? null : i)}
                    aria-expanded={iconFor === i}
                    aria-label={p.icon ? `Icône : ${PROGRAM_ICONS[p.icon]?.label}. Changer` : `Choisir une icône pour l’étape ${i + 1}`}
                    title={p.icon ? PROGRAM_ICONS[p.icon]?.label : 'Choisir une icône'}
                  >
                    {p.icon ? (
                      <ProgramIcon name={p.icon} size={22} />
                    ) : suggestProgramIcon(p.title) ? (
                      // Suggestion d'après le titre, en transparence, tant qu'elle n'est pas choisie
                      <span className="ed-icon-ghost">
                        <ProgramIcon name={suggestProgramIcon(p.title)!} size={22} />
                      </span>
                    ) : (
                      <span aria-hidden="true">+</span>
                    )}
                  </button>
                  <input className="cs-input ed-time" type="time" value={p.time} onChange={(e) => setItem(i, { time: e.target.value })} aria-label={`Heure de l’étape ${i + 1}`} />
                  <input
                    className="cs-input"
                    value={p.title}
                    maxLength={80}
                    onChange={(e) => {
                      // Icône suggérée d'après le titre, tant que le client n'en a pas choisi une autre
                      const title = e.target.value;
                      const before = suggestProgramIcon(p.title);
                      const icon = !p.icon || p.icon === before ? (suggestProgramIcon(title) ?? '') : p.icon;
                      setItem(i, { title, icon });
                    }}
                    placeholder="Ex. Cérémonie religieuse"
                    aria-label={`Étape ${i + 1}`}
                    {...trRow('program', i, 'title')}
                  />
                  <input className="cs-input" value={p.place} maxLength={80} onChange={(e) => setItem(i, { place: e.target.value })} placeholder="Lieu (facultatif)" aria-label={`Lieu de l’étape ${i + 1}`} {...trRow('program', i, 'place')} />
                  <div className="ed-program-tools">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter">
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === f.program.length - 1} aria-label="Descendre">
                      ↓
                    </button>
                    <button type="button" className="is-del" onClick={() => removeAt('program', i)} aria-label={`Supprimer l’étape ${i + 1}`}>
                      ×
                    </button>
                  </div>
                  {admin && (
                    <input
                      className="cs-input ed-desc"
                      value={p.description}
                      maxLength={200}
                      onChange={(e) => setItem(i, { description: e.target.value })}
                      placeholder="Précision affichée sous l’étape (facultatif)"
                      aria-label={`Précision de l’étape ${i + 1}`}
                      {...trRow('program', i, 'description', 'ed-desc')}
                    />
                  )}
                  {/* Choix de l'icône */}
                  {iconFor === i && (
                    <div className="ed-icon-grid" role="listbox" aria-label={`Icône de l’étape ${i + 1}`}>
                      {PROGRAM_ICON_IDS.map((id) => (
                        <button
                          key={id}
                          type="button"
                          role="option"
                          aria-selected={p.icon === id}
                          className={`${p.icon === id ? 'is-active' : ''} ${!p.icon && suggestProgramIcon(p.title) === id ? 'is-suggested' : ''}`}
                          onClick={() => (setItem(i, { icon: id }), setIconFor(null))}
                        >
                          {!p.icon && suggestProgramIcon(p.title) === id && <em className="ed-icon-tag">Suggérée</em>}
                          <ProgramIcon name={id} size={22} />
                          <span>{PROGRAM_ICONS[id].label}</span>
                        </button>
                      ))}
                      <button type="button" role="option" aria-selected={!p.icon} className={`is-none ${!p.icon ? 'is-active' : ''}`} onClick={() => (setItem(i, { icon: '' }), setIconFor(null))}>
                        <span className="ed-icon-none" aria-hidden="true">
                          ∅
                        </span>
                        <span>Aucune</span>
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ol>
            {f.program.length < 20 && (
              <div className="ed-steps-add">
                <button
                  type="button"
                  className="cs-btn cs-btn-ghost cs-btn-sm"
                  onClick={() => (set('program', [...f.program, { time: '', title: '', place: '', description: '', icon: '' }]), setIconFor(f.program.length))}
                >
                  + Ajouter une étape
                </button>
                {/* Étapes fréquentes : ajout en un toucher, avec leur icône */}
                <div className="ed-quick-steps" aria-label="Étapes fréquentes">
                  {QUICK_STEPS.filter((q) => !f.program.some((p) => p.title.toLowerCase() === q.title.toLowerCase())).map((q) => (
                    <button key={q.title} type="button" onClick={() => set('program', [...f.program, { time: '', title: q.title, place: '', description: '', icon: q.icon }])}>
                      <ProgramIcon name={q.icon} size={16} />
                      {q.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Section>

          {/* Réponses */}
          {hasRsvp && (
            <Section id="rsvp" title={<>Réponses (RSVP)</>} {...acc('rsvp')}>
              <div className="ed-row">
                <label className="cs-field">
                  <span>Date limite de réponse</span>
                  <input className={`cs-input ${err('rsvpDeadline')}`} type="date" name="rsvpDeadline" value={f.rsvpDeadline} max={f.date || undefined} onChange={(e) => set('rsvpDeadline', e.target.value)} />
                </label>
                <div className="cs-field ed-grow">
                  <span>&nbsp;</span>
                  <p className="cs-hint" style={{ margin: 0 }}>
                    {f.rsvpDeadline
                      ? `Vos invités verront « Merci de répondre avant le ${new Date(f.rsvpDeadline + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} ».`
                      : 'Aucune date limite : vos invités peuvent répondre jusqu’au jour J.'}
                  </p>
                </div>
              </div>
              {f.rsvpDeadline && (
                <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm ed-self-start" onClick={() => set('rsvpDeadline', '')}>
                  Retirer la date limite
                </button>
              )}
            </Section>
          )}

          {/* Message */}
          <Section id="message" title={<>Message et citation</>} {...acc('message')}>
            <label className="cs-field">
              <span>Message d’invitation</span>
              <textarea className={`cs-input ${err('intro')}`} name="intro" rows={4} maxLength={1000} value={f.intro} onChange={(e) => set('intro', e.target.value)} {...tr('intro')} />
              <small className="ed-count">{(translating ? f.tr[ver].intro : f.intro).length} / 1000</small>
            </label>
            <label className="cs-field">
              <span>Citation (facultatif)</span>
              <textarea className="cs-input" rows={2} maxLength={400} value={f.quoteText} onChange={(e) => set('quoteText', e.target.value)} placeholder="Un verset, un poème, un proverbe…" {...tr('quote')} />
            </label>
            {f.quoteText && (
              <label className="cs-field">
                <span>Auteur ou source</span>
                <input className="cs-input" maxLength={100} value={f.quoteAuthor} onChange={(e) => set('quoteAuthor', e.target.value)} placeholder="Ex. 1 Corinthiens 13:4" {...tr('quoteAuthor')} />
              </label>
            )}
            {admin && (
              <label className="cs-field">
                <span>Mot de fin (bas de l’invitation)</span>
                <input className="cs-input" maxLength={200} value={f.closing} onChange={(e) => set('closing', e.target.value)} placeholder="Avec toute notre affection" {...tr('closing')} />
              </label>
            )}
          </Section>

          {/* Histoire */}
          <Section id="histoire" title={<>{story.title} (facultatif)</>} {...acc('histoire')}>
            <p className="cs-hint" style={{ margin: 0 }}>
              {story.hint}
            </p>
            {f.story.length === 0 && <p className="cs-empty">Aucune histoire pour l’instant.</p>}
            <ol className="ed-blocks">
              {f.story.map((s, i) => (
                <li key={i}>
                  <div className="ed-block-head">
                    <input className="cs-input" value={s.title} maxLength={80} onChange={(e) => patchStory(i, { title: e.target.value })} placeholder={`Titre du chapitre, facultatif (ex. ${story.example})`} aria-label={`Titre du chapitre ${i + 1}`} {...trRow('story', i, 'title')} />
                    <div className="ed-program-tools">
                      <button type="button" onClick={() => moveIn('story', i, -1)} disabled={i === 0} aria-label="Monter">
                        ↑
                      </button>
                      <button type="button" onClick={() => moveIn('story', i, 1)} disabled={i === f.story.length - 1} aria-label="Descendre">
                        ↓
                      </button>
                      <button type="button" className="is-del" onClick={() => removeAt('story', i)} aria-label={`Supprimer le chapitre ${i + 1}`}>
                        ×
                      </button>
                    </div>
                  </div>
                  <textarea className="cs-input" rows={3} maxLength={1200} value={s.text} onChange={(e) => patchStory(i, { text: e.target.value })} placeholder="Votre texte…" aria-label={`Texte du chapitre ${i + 1}`} {...trRow('story', i, 'text')} />
                </li>
              ))}
            </ol>
            {f.story.length < 6 && (
              <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm ed-self-start" onClick={() => set('story', [...f.story, { title: '', text: '' }])}>
                + Ajouter un chapitre
              </button>
            )}
          </Section>

          {/* Familles */}
          <Section id="familles" title={<>Familles et proches (facultatif)</>} {...acc('familles')}>
            <p className="cs-hint" style={{ margin: 0 }}>
              Parents, témoins, parrain, marraine… Chaque ligne s’affiche sur l’invitation.
            </p>
            {f.family.length === 0 && <p className="cs-empty">Aucune ligne pour l’instant.</p>}
            <datalist id="ed-roles">
              {FAMILY_ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
            <ol className="ed-program ed-family">
              {f.family.map((m, i) => (
                <li key={i}>
                  <input className="cs-input" list="ed-roles" value={m.role} maxLength={80} onChange={(e) => patchFamily(i, { role: e.target.value })} placeholder="Rôle (ex. Parents du marié)" aria-label={`Rôle ${i + 1}`} {...trRow('family', i, 'role')} />
                  <input className="cs-input" value={m.names} maxLength={160} onChange={(e) => patchFamily(i, { names: e.target.value })} placeholder="Noms (ex. M. et Mme Rakoto)" aria-label={`Noms ${i + 1}`} />
                  <div className="ed-program-tools">
                    <button type="button" onClick={() => moveIn('family', i, -1)} disabled={i === 0} aria-label="Monter">
                      ↑
                    </button>
                    <button type="button" onClick={() => moveIn('family', i, 1)} disabled={i === f.family.length - 1} aria-label="Descendre">
                      ↓
                    </button>
                    <button type="button" className="is-del" onClick={() => removeAt('family', i)} aria-label={`Supprimer la ligne ${i + 1}`}>
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            {f.family.length < 12 && (
              <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm ed-self-start" onClick={() => set('family', [...f.family, { role: '', names: '' }])}>
                + Ajouter une ligne
              </button>
            )}
          </Section>

          {/* Photos */}
          <Section id="photos" title={<>Photos (5 maximum)</>} {...acc('photos')}>
            <p className="cs-hint" style={{ margin: 0 }}>
              JPG, PNG ou WebP, 6 Mo maximum par photo. La première photo est mise en avant. Utilisez ‹ › pour changer l’ordre.
            </p>
            <PhotoGrid uploadUrl={uploadUrl} photos={f.gallery} max={5} label="Photo" disabled={demo} onChange={(p) => set('gallery', p)} onError={uploadError} onBusy={onBusy} onUploaded={uploaded} focus={f.photoFocus} onFocus={setFocus} />
          </Section>

          {/* Musique */}
          <Section id="musique" title={<>Musique (facultatif)</>} {...acc('musique')}>
            <MusicField
              uploadUrl={uploadUrl}
              url={f.musicUrl}
              title={f.musicTitle}
              disabled={demo}
              onChange={(url, name) => (setF((x) => (setSaved(false), { ...x, musicUrl: url, musicTitle: url ? x.musicTitle || name || '' : '' })), url && uploaded())}
              onTitle={(t) => set('musicTitle', t)}
              onError={uploadError}
              onBusy={onBusy}
            />
          </Section>

          {/* Dress code */}
          <Section id="tenue" title={<>Dress code</>} {...acc('tenue')}>
            <label className="cs-field">
              <span>Consignes de tenue</span>
              <input className="cs-input" maxLength={300} value={f.dressCode} onChange={(e) => set('dressCode', e.target.value)} placeholder="Ex. tenue de soirée, robe longue, costume clair" {...tr('dressCode')} />
            </label>
            <div className="cs-field">
              <span>Couleurs (6 maximum) : touchez une pastille pour la changer</span>
              <div className="ed-colors">
                {f.dressColors.map((col, i) => (
                  <div key={i} className="ed-color">
                    <label style={{ background: col }}>
                      <input
                        type="color"
                        value={col}
                        onChange={(e) =>
                          set(
                            'dressColors',
                            f.dressColors.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)),
                          )
                        }
                        aria-label={`Couleur ${i + 1}`}
                      />
                    </label>
                    <button type="button" onClick={() => set('dressColors', f.dressColors.filter((_, j) => j !== i))} aria-label={`Retirer la couleur ${i + 1}`}>
                      ×
                    </button>
                  </div>
                ))}
                {f.dressColors.length < 6 && (
                  <button type="button" className="ed-color-add" onClick={() => set('dressColors', [...f.dressColors, '#C9A46A'])}>
                    + Couleur
                  </button>
                )}
              </div>
            </div>
            <div className="cs-field">
              <span>Photos d’inspiration (2 maximum)</span>
              <PhotoGrid uploadUrl={uploadUrl} photos={f.dressPhotos} max={2} label="Inspiration tenue" disabled={demo} onChange={(p) => set('dressPhotos', p)} onError={uploadError} onBusy={onBusy} onUploaded={uploaded} focus={f.photoFocus} onFocus={setFocus} />
            </div>
          </Section>

          {/* Cadeaux */}
          <Section id="cadeaux" title={<>Cadeaux (facultatif)</>} {...acc('cadeaux')}>
            <label className="cs-field">
              <span>Texte</span>
              <textarea className="cs-input" rows={2} maxLength={500} value={f.giftsText} onChange={(e) => set('giftsText', e.target.value)} placeholder="Ex. Votre présence est notre plus beau cadeau…" {...tr('gifts')} />
            </label>
            <label className="cs-field">
              <span>Précision (numéro MVola, urne…)</span>
              <input className="cs-input" maxLength={200} value={f.giftsDetails} onChange={(e) => set('giftsDetails', e.target.value)} {...tr('giftsDetails')} />
            </label>
          </Section>

          {/* Langues : sélecteur FR · MG · EN sur l'invitation et traductions */}
          <Section id="langues" title={<>Langues de l’invitation</>} {...acc('langues')}>
            <LanguageFields
              f={f}
              admin={admin}
              current={translating ? ver : f.langMain}
              onWrite={(l) => {
                setVer(l);
                // On remonte au début du formulaire : les champs à remplir sont dans les sections au-dessus
                document.querySelector(".ed-version")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              onChange={(patch) => {
                setF((x) => ({ ...x, ...patch }));
                setSaved(false);
              }}
            />
          </Section>
        </div>

        <aside className="ed-aside">
          {/* Aperçu en direct : rechargé après chaque enregistrement */}
          <section ref={previewRef} className={`ed-preview ${previewOpen ? 'is-open' : ''}`} aria-label="Aperçu de l’invitation" role={previewOpen ? 'dialog' : undefined} aria-modal={previewOpen || undefined}>
            <div className="ed-preview-head">
              <strong>Aperçu</strong>
              <span>{dirty ? (demo ? 'Démo : version d’origine' : 'Enregistrez pour voir vos changements') : 'À jour'}</span>
              <button type="button" className="ed-preview-close" onClick={() => setPreviewOpen(false)} aria-label="Fermer l’aperçu">
                ×
              </button>
            </div>
            <PhonePreview key={`${version}-${translating ? ver : ''}`} src={`${invitationPath}${invitationPath.includes('?') ? '&' : '?'}apercu=${version}&ouverte=1${translating ? `&lang=${ver}` : ''}`} title="Aperçu de l’invitation" width={236} live />
            {activeSec && (
              <p className="ed-follow">
                <i aria-hidden="true" />
                L’aperçu suit la rubrique <b>{labelOf(activeSec)}</b>
              </p>
            )}
            <a className="cs-btn cs-btn-outline cs-btn-sm" href={invitationPath} target="_blank" rel="noreferrer">
              Ouvrir en grand ↗
            </a>
          </section>
          {!admin && helpLink && (
            <section className="cs-card">
              <h3 className="cs-card-title">Autres modifications</h3>
              <p className="cs-hint" style={{ marginTop: 0 }}>
                Pour changer un prénom ou le modèle, écrivez-nous : nous nous en occupons.
              </p>
              <a className="cs-btn cs-btn-wa cs-btn-sm" href={helpLink} target="_blank" rel="noreferrer">
                Écrire sur WhatsApp
              </a>
            </section>
          )}
        </aside>
      </div>
      </div>
      </div>

      {/* Barre d'enregistrement : toujours visible dans l'espace client, elle dit où l'on en est */}
      <div className={`ed-savebar ${!admin || dirty || saved || error ? 'is-visible' : ''} ${error ? 'is-error' : dirty ? 'is-dirty' : 'is-clean'}`} role="status" aria-live="polite">
        <button type="button" className="ed-savebar-preview" onClick={() => setPreviewOpen(true)}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Aperçu
        </button>
        <span className={`ed-savebar-state ${error ? 'is-err' : ''}`}>
          <i aria-hidden="true" />
          <span>
            <b>{error ? error.text : saving ? 'Enregistrement…' : dirty ? (demo ? 'Démo : rien ne sera enregistré' : 'Modifications non enregistrées') : 'Tout est enregistré'}</b>
            {!error && (
              <small>
                {dirty
                  ? `${changedIds.length ? `Modifié : ${changedIds.map(labelOf).join(', ')}` : 'Modifié'}${demo ? '' : ' · Ctrl + S'}`
                  : savedAt
                    ? `Enregistré ${ago(savedAt)}`
                    : 'Vos invités voient cette version'}
              </small>
            )}
          </span>
        </span>
        <div>
          {dirty && (
            <button
              type="button"
              className="cs-btn cs-btn-ghost cs-btn-sm"
              onClick={async () => {
                if (!(await confirm({ title: 'Annuler les modifications ?', message: 'Tout ce que vous avez changé depuis le dernier enregistrement sera perdu.', confirmLabel: 'Oui, annuler', cancelLabel: 'Continuer', danger: true }))) return;
                setF(initial);
                setTemplate(initialTemplate ?? '');
                setError(null);
                toast('Modifications annulées', 'info');
              }}
            >
              Annuler
            </button>
          )}
          <button type="button" className="cs-btn cs-btn-gold cs-btn-sm" onClick={save} disabled={saving || !dirty || demo || uploads > 0} aria-busy={saving || uploads > 0}>
            <Busy busy={saving || uploads > 0} busyText={saving ? 'Enregistrement…' : 'Envoi du fichier…'}>
              Enregistrer
            </Busy>
          </button>
        </div>
      </div>
    </div>
  );
}
