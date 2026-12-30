'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EXTRA_PACKS, PLANS, extraGuestsOf, formatAr, packsFor, quote, type PlanId } from '@/lib/plans';
import { SITE } from '@/lib/site';
import { EVENT_TYPE_LABELS } from '@/lib/format';
import { MAX_DRESS_COLORS, MAX_DRESS_PHOTOS, MAX_PHOTOS } from '@/lib/order-labels';
import ImagePicker from '@/components/site/ImagePicker';
import PalettePicker from '@/components/site/PalettePicker';
import FamilyEditor from '@/components/site/FamilyEditor';
import PhonePreview from '@/components/site/PhonePreview';
import { EVENT_ILLUSTRATIONS } from '@/components/site/Illustrations';
import { Showcase } from '@/components/site/CatalogGrid';
import type { FamilyMember } from '@/lib/types';
import { uploadDirect, type UploadKind, type UploadRef } from '@/lib/upload-client';
import { startNavigationProgress } from '@/components/ui/navigation';
import { Spinner, useFeedback } from '@/components/ui/feedback';

interface Props {
  templates: { id: string; name: string; description: string; only?: string[]; poster?: string; catalogId?: string; style?: string; types?: string[]; demo?: string }[];
  /** Démo à montrer dans l'aperçu, par type d'événement */
  demos: Record<string, string>;
  initial: { plan: PlanId; template: string; eventType: string; packs100: number; packs200: number; guestEstimate?: number };
}

const TYPES = ['mariage', 'anniversaire', 'bapteme', 'reussite', 'fiancailles', 'autre'] as const;

/** Exemples de message d'invitation, selon l'événement */
const MESSAGE_EXAMPLES: Record<string, string> = {
  mariage: 'Avec la bénédiction de nos familles, nous avons la joie de vous convier à notre mariage. Votre présence rendra ce jour encore plus beau.',
  fiancailles: 'Nous avons la joie de vous annoncer nos fiançailles et serions heureux de célébrer ce moment avec vous.',
  bapteme: 'Nous avons la joie de vous inviter au baptême de notre fille Kanto, suivi d’un déjeuner en famille.',
  anniversaire: 'Venez célébrer avec moi mes 30 ans, entre amis, musique et bonne humeur !',
  reussite: 'Après des années d’efforts, j’ai la joie de vous inviter à fêter l’obtention de mon diplôme.',
  autre: 'Nous serions heureux de vous compter parmi nous pour cette belle occasion.',
};

/** Phrases d'accueil toutes prêtes, trois tons par événement */
const MESSAGE_IDEAS: Record<string, { label: string; text: string }[]> = {
  mariage: [
    { label: 'Romantique', text: 'Deux cœurs, une promesse. Nous avons la joie de vous inviter à célébrer notre union, entourés de ceux que nous aimons.' },
    { label: 'Chrétien', text: 'Par la grâce de Dieu et avec la bénédiction de nos familles, nous avons la joie de vous convier à notre mariage.' },
    { label: 'Festif', text: 'On se dit oui ! Venez célébrer avec nous ce grand jour, et préparez-vous à danser jusqu’au bout de la nuit.' },
  ],
  fiancailles: [
    { label: 'Romantique', text: 'Il a demandé, elle a dit oui. Nous serions heureux de partager avec vous la joie de nos fiançailles.' },
    { label: 'Chrétien', text: 'Avec la bénédiction de Dieu et de nos familles, nous avons la joie de vous annoncer nos fiançailles.' },
    { label: 'Festif', text: 'C’est officiel : nous sommes fiancés ! Venez trinquer avec nous à cette belle nouvelle.' },
  ],
  bapteme: [
    { label: 'Tendre', text: 'Notre petit trésor va recevoir le baptême. Nous serions heureux de vous compter parmi nous pour ce jour béni.' },
    { label: 'Chrétien', text: '« Laissez venir à moi les petits enfants. » Nous avons la joie de vous inviter au baptême de notre enfant.' },
    { label: 'Convivial', text: 'Une belle journée en famille s’annonce : rejoignez-nous pour le baptême, suivi d’un repas tous ensemble.' },
  ],
  anniversaire: [
    { label: 'Élégant', text: 'Une nouvelle année, de nouveaux souvenirs. J’ai le plaisir de vous inviter à célébrer mon anniversaire.' },
    { label: 'Festif', text: 'Ça se fête ! Musique, rires et gâteau : venez souffler les bougies avec moi.' },
    { label: 'Surprise', text: 'Chut, c’est une surprise ! Aidez-nous à préparer une fête inoubliable. Surtout, n’en parlez pas.' },
  ],
  reussite: [
    { label: 'Fier', text: 'Des années d’efforts récompensées. J’ai la joie de vous inviter à célébrer ma réussite avec moi.' },
    { label: 'Reconnaissant', text: 'Rien n’aurait été possible sans vous. Venez fêter ce diplôme avec ceux qui m’ont soutenu.' },
    { label: 'Festif', text: 'Diplôme en poche ! Place à la fête : je vous attends pour célébrer ça comme il se doit.' },
  ],
  autre: [
    { label: 'Élégant', text: 'Nous avons le plaisir de vous convier à cette belle occasion et serions honorés de votre présence.' },
    { label: 'Chaleureux', text: 'Votre présence rendra ce moment encore plus précieux. Nous vous attendons avec joie.' },
    { label: 'Festif', text: 'Une fête se prépare et elle ne serait pas complète sans vous. Rejoignez-nous !' },
  ],
};

/** Les étapes, dans l'ordre du formulaire. « Personnalisation » est facultative et ne compte pas dans la progression. */
const STEPS = [
  { id: 'evenement', label: 'Événement', optional: false },
  { id: 'details', label: 'Informations', optional: false },
  { id: 'offre', label: 'Offre', optional: false },
  { id: 'perso', label: 'Personnalisation', optional: true },
  { id: 'contact', label: 'Coordonnées', optional: false },
  // Relecture : rien à remplir, elle ne compte pas dans la progression
  { id: 'relecture', label: 'Relecture', optional: true },
] as const;
type StepId = (typeof STEPS)[number]['id'];
const REQUIRED = STEPS.filter((s) => !s.optional);
const LAST = STEPS.length - 1;
/** Champs vérifiés avant de passer à l'étape suivante */
const STEP_FIELDS: Partial<Record<StepId, string[]>> = {
  details: ['host1', 'host1Full', 'host2Full', 'date', 'city', 'venueName'],
  contact: ['clientName', 'clientPhone', 'clientEmail'],
};

/** Ce qui rassure, à côté du bouton d'envoi (uniquement des engagements déjà annoncés sur le site) */
const TRUST = [
  'Aucun paiement maintenant',
  'Vous validez l’aperçu avant l’envoi aux invités',
  SITE.deliveryDays ? `Prête en environ ${SITE.deliveryDays} jours ouvrés` : 'Délai convenu avec vous sur WhatsApp',
  'Modifications possibles, même après l’envoi',
  'Suivi personnel sur WhatsApp',
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Curseur du nombre d'invitations */
const GUESTS_MIN = 50;
const GUESTS_MAX = 1000;

/** Champs texte gardés dans le brouillon (les photos ne peuvent pas l'être) */
const TEXT_FIELDS = [
  'host1', 'host1Full', 'host2', 'host2Full', 'date', 'time', 'city', 'venueName', 'venueAddress', 'programText', 'storyText', 'giftsText',
  'inviteMessage', 'quoteText', 'quoteAuthor', 'dressCode', 'musicTitle', 'clientName', 'clientPhone', 'clientEmail', 'notes',
] as const;
const DRAFT_KEY = 'bi-commande-brouillon';

type Values = Partial<Record<(typeof TEXT_FIELDS)[number], string>>;
type Errors = Partial<Record<string, string>>;

function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function OrderForm({ templates, demos, initial }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [plan, setPlan] = useState<PlanId>(initial.plan);
  const [template, setTemplate] = useState(initial.template);
  const [eventType, setEventType] = useState<string>(initial.eventType);
  const [packs100, setPacks100] = useState(initial.packs100);
  const [packs200, setPacks200] = useState(initial.packs200);
  const [host2, setHost2] = useState(initial.eventType === 'mariage' || initial.eventType === 'fiancailles');
  const [photos, setPhotos] = useState<File[]>([]);
  const [dressPhotos, setDressPhotos] = useState<File[]>([]);
  const [music, setMusic] = useState<File | null>(null);
  // Fichiers déjà déposés en ligne : un nouvel essai après une erreur ne les renvoie pas
  const uploaded = useRef(new Map<File, UploadRef>());
  const [musicError, setMusicError] = useState('');
  const musicSrc = useMemo(() => (music ? URL.createObjectURL(music) : ''), [music]);
  useEffect(() => () => void (musicSrc && URL.revokeObjectURL(musicSrc)), [musicSrc]);
  // Photos du client : adresses locales (blob:) lisibles par l'aperçu en direct, qui est sur le même site
  const photoUrls = useMemo(() => photos.map((p) => URL.createObjectURL(p)), [photos]);
  useEffect(() => () => photoUrls.forEach((u) => URL.revokeObjectURL(u)), [photoUrls]);
  const [dressColors, setDressColors] = useState<string[]>([]);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  /** Nombre d'invitations (foyers) prévues : sert à proposer les packs */
  const [invitations, setInvitations] = useState<string>(initial.guestEstimate ? String(initial.guestEstimate) : '');
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const active: StepId = STEPS[step].id;
  /** On corrige un bloc depuis la relecture : « Continuer » y ramène directement */
  const [fromReview, setFromReview] = useState(false);
  useEffect(() => {
    if (step === LAST) setFromReview(false);
  }, [step]);
  /** Étape la plus loin atteinte : les étapes d'avant peuvent afficher leur coche */
  const [reached, setReached] = useState(0);
  useEffect(() => setReached((r) => Math.max(r, step)), [step]);
  /** Petit mot de félicitation affiché en passant à l'étape suivante */
  const [cheer, setCheer] = useState<{ id: number; text: string } | null>(null);
  /** Envoi réussi : l'enveloppe est scellée, puis on part vers la page Merci */
  const [sent, setSent] = useState(false);
  /** Mobile : aperçu de l'invitation en plein écran */
  const [previewOpen, setPreviewOpen] = useState(false);
  /** Démo d'un modèle ouverte dans une fenêtre, sans quitter le formulaire */
  const [demoOpen, setDemoOpen] = useState<{ id: string; name: string; src: string } | null>(null);
  /** L'aperçu en direct se recharge (changement de modèle) : on le montre */
  const [previewLoading, setPreviewLoading] = useState(true);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [draftSaving, setDraftSaving] = useState(false);
  /** Brouillon retrouvé à l'ouverture de la page : l'étape où la personne s'était arrêtée */
  const [found, setFound] = useState<{ step: number } | null>(null);
  const restored = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const p = PLANS[plan];
  const total = quote(plan, packs100, packs200);
  const capacity = p.includedGuests + extraGuestsOf(packs100, packs200);
  const couple = eventType === 'mariage' || eventType === 'fiancailles';
  // Aperçu : la démo du modèle choisi (même événement si possible), sinon une démo de l'événement
  const demo = demos[`${template}:${eventType}`] ?? demos[template] ?? demos[eventType] ?? Object.values(demos)[0];
  const wanted = Math.max(0, Math.min(5000, parseInt(invitations, 10) || 0));
  // Aperçu en direct : la même démo, qui reçoit la saisie du client (voir app/apercu)
  const demoSlug = demo?.match(/\/e\/([^/?#]+)/)?.[1];
  const liveSrc = demoSlug ? `/apercu/${demoSlug}?ouverte=1` : '';
  const guestsShown = wanted || p.includedGuests;
  const guestsPct = ((Math.min(GUESTS_MAX, Math.max(GUESTS_MIN, guestsShown)) - GUESTS_MIN) / (GUESTS_MAX - GUESTS_MIN)) * 100;

  /** Saisie du nombre d'invitations : les packs nécessaires sont calculés automatiquement */
  function changeInvitations(raw: string) {
    setInvitations(raw.replace(/\D/g, '').slice(0, 4));
    const n = parseInt(raw, 10) || 0;
    const packs = packsFor(n);
    setPacks100(packs.packs100);
    setPacks200(packs.packs200);
  }

  /** Lit les champs texte du formulaire */
  const readValues = useCallback((): Values => {
    const f = formRef.current;
    if (!f) return {};
    const out: Values = {};
    for (const k of TEXT_FIELDS) {
      const el = f.elements.namedItem(k) as HTMLInputElement | null;
      if (el && el.value) out[k] = el.value;
    }
    return out;
  }, []);

  // ---- Brouillon : restauration au chargement ----
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.plan in PLANS && !new URLSearchParams(location.search).get('offre')) setPlan(d.plan);
      const sp = new URLSearchParams(location.search);
      // Un modèle ou un événement choisi dans le lien (fiche modèle) passe avant le brouillon
      if (d.template && !sp.get('modele')) setTemplate(d.template);
      if (d.eventType && !sp.get('type')) setEventType(d.eventType);
      if (typeof d.packs100 === 'number') setPacks100(d.packs100);
      if (typeof d.packs200 === 'number') setPacks200(d.packs200);
      if (Array.isArray(d.dressColors)) setDressColors(d.dressColors);
      if (Array.isArray(d.family)) setFamily(d.family);
      if (typeof d.invitations === 'string' && !new URLSearchParams(location.search).get('invitations')) setInvitations(d.invitations);
      if (d.values?.host2) setHost2(true);
      setFound({ step: Math.max(0, STEPS.findIndex((x) => x.id === d.step)) });
      // Les champs (dont host2) existent au rendu suivant
      setTimeout(() => {
        const f = formRef.current;
        if (!f || !d.values) return;
        for (const [k, v] of Object.entries(d.values as Values)) {
          const el = f.elements.namedItem(k) as HTMLInputElement | null;
          if (el && v) el.value = v;
        }
        setValues(readValues());
      }, 0);
    } catch {
      /* brouillon illisible : ignoré */
    } finally {
      restored.current = true;
    }
  }, [readValues]);

  // ---- Prénoms tapés sur la fiche modèle (?p1=…&p2=…) : repris dans le formulaire ----
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const p1 = sp.get('p1')?.trim().slice(0, 60);
    const p2 = sp.get('p2')?.trim().slice(0, 60);
    if (!p1 && !p2) return;
    if (p2) setHost2(true);
    // Après la restauration du brouillon (et l'apparition du champ host2)
    const id = setTimeout(() => {
      const f = formRef.current;
      if (!f) return;
      if (p1) (f.elements.namedItem('host1') as HTMLInputElement).value = p1;
      const h2 = f.elements.namedItem('host2') as HTMLInputElement | null;
      if (p2 && h2) h2.value = p2;
      setValues(readValues());
    }, 40);
    return () => clearTimeout(id);
  }, [readValues]);

  /** Remplit le message d'invitation avec une phrase d'exemple */
  function pickIdea(text: string) {
    const el = formRef.current?.elements.namedItem('inviteMessage') as HTMLTextAreaElement | null;
    if (!el) return;
    el.value = text;
    setValues(readValues());
    el.focus();
  }

  // ---- Brouillon : sauvegarde (après restauration) ----
  useEffect(() => {
    if (!restored.current) return;
    setDraftSaving(true);
    const id = setTimeout(() => {
      setDraftSaving(false);
      // On ne garde un brouillon que s'il contient quelque chose de saisi
      const hasContent = Object.keys(values).length > 0 || family.length > 0 || dressColors.length > 0 || invitations !== '';
      if (!hasContent) {
        localStorage.removeItem(DRAFT_KEY);
        setDraftSavedAt(null);
        return;
      }
      const savedAt = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ plan, template, eventType, packs100, packs200, dressColors, family, invitations, values, savedAt, step: STEPS[step].id }));
        setDraftSavedAt(savedAt);
      } catch {
        // Mémoire pleine ou navigation privée : on n'annonce pas un enregistrement qui n'a pas eu lieu
        setDraftSavedAt(null);
      }
    }, 500);
    return () => clearTimeout(id);
  }, [plan, template, eventType, packs100, packs200, dressColors, family, invitations, values, step]);

  const { confirm } = useFeedback();
  async function clearDraft() {
    if (!(await confirm({ title: 'Tout recommencer ?', message: 'Toutes les informations saisies seront effacées de cet appareil.', confirmLabel: 'Effacer et recommencer', danger: true }))) return;
    localStorage.removeItem(DRAFT_KEY);
    window.location.reload();
  }

  // ---- Aperçu en direct : on envoie la saisie à l'invitation affichée dans le téléphone ----
  const live = useMemo(
    () => ({ ...values, template, eventType, plan, dressColors, family, gallery: photoUrls }),
    [values, template, eventType, plan, dressColors, family, photoUrls],
  );
  const liveRef = useRef(live);
  liveRef.current = live;
  const pushLive = useCallback(() => {
    const frame = previewRef.current?.querySelector('iframe');
    frame?.contentWindow?.postMessage({ type: 'bi-live', data: liveRef.current }, window.location.origin);
  }, []);
  useEffect(() => {
    const id = setTimeout(pushLive, 120);
    return () => clearTimeout(id);
  }, [live, pushLive]);
  useEffect(() => {
    // L'aperçu (re)chargé, par exemple après un changement de modèle, demande la saisie
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'bi-live-ready') {
        pushLive();
        setPreviewLoading(false);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [pushLive]);

  // Nouveau modèle : l'aperçu se recharge (voile doré jusqu'à ce qu'il soit prêt, 4 s au plus)
  useEffect(() => {
    setPreviewLoading(true);
    const id = setTimeout(() => setPreviewLoading(false), 4000);
    return () => clearTimeout(id);
  }, [liveSrc]);

  useEffect(() => {
    if (!demoOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDemoOpen(null);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [demoOpen]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPreviewOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  useEffect(() => {
    if (!cheer) return;
    const id = setTimeout(() => setCheer(null), 3800);
    return () => clearTimeout(id);
  }, [cheer]);

  useEffect(() => {
    document.querySelector(`.s-steps-nav a[data-step="${active}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  // ---- Étapes complétées ----
  const v = values;
  // Parties facultatives de « Personnalisation » déjà remplies
  const extras = {
    message: Boolean(v.inviteMessage || v.quoteText || v.storyText || v.giftsText),
    famille: family.some((m) => m.role && m.names),
    photos: photos.length > 0 || !!music || Boolean(v.musicTitle),
    tenue: Boolean(v.dressCode || dressColors.length || dressPhotos.length),
  };
  const done: Record<StepId, boolean> = {
    relecture: false,
    evenement: Boolean(eventType && template),
    details: Boolean(v.host1 && v.host1Full && v.date && v.city && v.venueName),
    offre: true,
    perso: Object.values(extras).some(Boolean),
    contact: Boolean(v.clientName && (v.clientPhone ?? '').replace(/\D/g, '').length >= 9 && /\S+@\S+\.\S+/.test(v.clientEmail ?? '')),
  };
  // ---- Relecture : [libellé, valeur, obligatoire ?] ----
  type Row = [string, string | undefined, boolean?];
  const people = family.filter((m) => m.role.trim() && m.names.trim());
  const count = (n: number, one: string, many: string) => (n ? `${n} ${n > 1 ? many : one}` : '');
  const perso: Row[] = (
    [
      ['Message', v.inviteMessage],
      ['Citation', [v.quoteText, v.quoteAuthor].filter(Boolean).join(' — ')],
      ['Histoire', v.storyText],
      ['Cadeaux', v.giftsText],
      ['Famille', people.map((m) => `${m.role} : ${m.names}`).join('\n')],
      ['Photos', count(photos.length, 'photo ajoutée', 'photos ajoutées')],
      ['Musique', music?.name || v.musicTitle],
      ['Tenue', [v.dressCode, count(dressColors.length, 'couleur', 'couleurs'), count(dressPhotos.length, 'photo', 'photos')].filter(Boolean).join(' · ')],
    ] as Row[]
  ).filter((r) => r[1]);
  const review: { title: string; step: number; rows: Row[] }[] = [
    {
      title: 'Événement et modèle',
      step: 0,
      rows: [
        ['Événement', EVENT_TYPE_LABELS[eventType as keyof typeof EVENT_TYPE_LABELS]],
        ['Modèle', templates.find((t) => t.id === template)?.name],
      ],
    },
    {
      title: 'Informations',
      step: 1,
      rows: [
        ['Prénoms', [v.host1, v.host2].filter(Boolean).join(' & '), true],
        ['Noms complets', [v.host1Full, v.host2Full].filter(Boolean).join('\n'), true],
        ['Date', v.date ? new Date(`${v.date}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '', true],
        ['Heure', v.time],
        ['Ville', v.city, true],
        ['Lieu', v.venueName, true],
        ['Adresse', v.venueAddress],
        ['Programme', v.programText],
      ],
    },
    {
      title: 'Offre',
      step: 2,
      rows: [
        ['Offre', p.name],
        ...(p.perGuestLinks ? ([['Invitations', `jusqu’à ${capacity}`]] as Row[]) : []),
        ['Total', formatAr(total)],
      ],
    },
    { title: 'Personnalisation', step: 3, rows: perso.length ? perso : [['Facultatif', 'Rien pour l’instant, nous compléterons ensemble']] },
    {
      title: 'Vos coordonnées',
      step: 4,
      rows: [
        ['Nom', v.clientName, true],
        ['WhatsApp', v.clientPhone, true],
        ['E-mail', v.clientEmail, true],
        ...(v.notes ? ([['Remarques', v.notes]] as Row[]) : []),
      ],
    },
  ];
  const doneCount = REQUIRED.filter((s) => done[s.id]).length;

  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name;
    if (name && errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    setValues(readValues());
  }

  function validate(vals: Values): Errors {
    const er: Errors = {};
    if (!vals.host1?.trim()) er.host1 = 'Indiquez le prénom à l’honneur.';
    if (!vals.host1Full?.trim()) er.host1Full = 'Indiquez le nom complet.';
    if (vals.host2?.trim() && !vals.host2Full?.trim()) er.host2Full = 'Indiquez le nom complet.';
    if (!vals.date) er.date = 'Indiquez la date.';
    else if (vals.date < todayISO()) er.date = 'Cette date est déjà passée.';
    if (!vals.city?.trim()) er.city = 'Indiquez la ville.';
    if (!vals.venueName?.trim()) er.venueName = 'Indiquez le lieu.';
    if (!vals.clientName?.trim()) er.clientName = 'Indiquez votre nom.';
    if ((vals.clientPhone ?? '').replace(/\D/g, '').length < 9) er.clientPhone = 'Numéro WhatsApp incomplet (ex. 034 12 345 67).';
    if (!vals.clientEmail?.trim()) er.clientEmail = 'Indiquez votre e-mail : il servira à vous connecter à votre espace.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vals.clientEmail.trim())) er.clientEmail = 'Adresse e-mail invalide (ex. nom@gmail.com).';
    return er;
  }

  /** Affiche une étape et remonte en haut du formulaire */
  function goTo(i: number) {
    setStep(i);
    requestAnimationFrame(() => {
      const top = (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    });
  }

  /** Montre l'erreur d'un champ : ouvre son étape (et son volet), puis place le curseur dessus */
  function showError(name: string) {
    const i = STEPS.findIndex((s) => STEP_FIELDS[s.id]?.includes(name));
    if (i >= 0) setStep(i);
    setTimeout(() => {
      const el = formRef.current?.elements.namedItem(name) as HTMLElement | null;
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el?.focus({ preventScroll: true }), 400);
    }, 60);
  }

  /** Le mot de félicitation, selon l'étape qu'on vient de terminer */
  function cheerFor(id: StepId): string {
    const vals = readValues();
    if (id === 'evenement') {
      const t = templates.find((x) => x.id === template);
      return template === 'a-definir' || !t ? 'C’est noté : nous vous conseillerons le modèle idéal.' : `Beau choix : ${t.name} !`;
    }
    if (id === 'details') return `Parfait, ${[vals.host1, vals.host2].filter(Boolean).join(' & ')} ! Regardez votre invitation prendre forme.`;
    if (id === 'offre') return `Offre ${p.name} retenue, ${formatAr(total)} au total.`;
    if (id === 'contact') return 'Dernière étape : relisez, puis envoyez.';
    if (id === 'perso') return Object.values(extras).some(Boolean) ? 'Votre invitation vous ressemble déjà.' : 'Pas de souci, nous compléterons le reste ensemble.';
    return '';
  }

  /** « Continuer » : vérifie l'étape en cours avant de passer à la suivante */
  function next() {
    const fields = STEP_FIELDS[active];
    if (fields) {
      const all = validate(readValues());
      const er: Errors = {};
      for (const f of fields) if (all[f]) er[f] = all[f];
      if (Object.keys(er).length) {
        setErrors((prev) => ({ ...prev, ...er }));
        showError(Object.keys(er)[0]);
        return;
      }
    }
    setCheer({ id: Date.now(), text: cheerFor(active) });
    goTo(fromReview ? LAST : Math.min(LAST, step + 1));
  }

  /** Entrée dans un champ : passe à l'étape suivante au lieu d'envoyer la commande */
  function onKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    const el = e.target as HTMLElement;
    if (e.key === 'Enter' && el.tagName === 'INPUT' && (el as HTMLInputElement).type !== 'submit' && step < LAST) {
      e.preventDefault();
      next();
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const vals = readValues();
    const er = validate(vals);
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      showError(first);
      return;
    }
    // On n'envoie jamais sans passer par la relecture
    if (step !== LAST) {
      goTo(LAST);
      return;
    }
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '');
    setSending(true);
    setError('');
    try {
      const payload = new FormData();
      // En ligne, chaque fichier part directement vers le stockage ; en local, il accompagne la commande
      const send = async (field: string, file: File, kind: UploadKind) => {
        const ref = uploaded.current.get(file) ?? (await uploadDirect('/api/orders/fichiers', file, kind));
        if (ref) uploaded.current.set(file, ref);
        else payload.append(field, file);
        return ref;
      };
      const sendAll = async (field: string, files: File[]) => {
        const refs: UploadRef[] = [];
        for (const file of files) {
          const ref = await send(field, file, 'image');
          if (ref) refs.push(ref);
        }
        return refs;
      };
      const files = {
        photos: await sendAll('photos', photos),
        dressPhotos: await sendAll('dressPhotos', dressPhotos),
        music: music ? await send('music', music, 'audio') : null,
      };
      payload.append(
        'data',
        JSON.stringify({
          files,
          plan,
          template,
          eventType,
          packs100,
          packs200,
          dressCodeColors: dressColors,
          family: family.filter((m) => m.role.trim() && m.names.trim()),
          clientName: get('clientName'),
          clientPhone: get('clientPhone'),
          clientEmail: get('clientEmail'),
          hosts: [get('host1'), get('host2')],
          hostsFull: [get('host1Full'), get('host2Full')],
          date: get('date'),
          time: get('time'),
          city: get('city'),
          venueName: get('venueName'),
          venueAddress: get('venueAddress'),
          programText: get('programText'),
          inviteMessage: get('inviteMessage'),
          quoteText: get('quoteText'),
          quoteAuthor: get('quoteAuthor'),
          storyText: get('storyText'),
          dressCode: get('dressCode'),
          giftsText: get('giftsText'),
          musicTitle: get('musicTitle'),
          // Nombre d'invitations (foyers) prévues, seulement pour les offres avec liens personnels
          guestEstimate: p.perGuestLinks ? wanted || '' : '',
          notes: get('notes'),
          website: get('website'),
        }),
      );
      // L'enveloppe se scelle pendant l'envoi : on laisse l'animation aller au bout
      const [res] = await Promise.all([fetch('/api/orders', { method: 'POST', body: payload }), wait(1900)]);
      const data = await res.json().catch(() => ({ error: 'Envoi impossible (connexion ou photos trop lourdes).' }));
      if (!res.ok) throw new Error(data.error || 'Erreur');
      localStorage.removeItem(DRAFT_KEY);
      setSent(true);
      await wait(1100);
      startNavigationProgress();
      router.push(`/commander/merci?ref=${encodeURIComponent(data.ref)}&k=${encodeURIComponent(data.k ?? '')}`);
    } catch (err) {
      // Un fichier refusé ou expiré doit pouvoir être renvoyé
      if (err instanceof Error && /fichier|image|musique/i.test(err.message)) uploaded.current.clear();
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
      setSending(false);
      document.getElementById('erreur-envoi')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  const fieldErr = (name: string) =>
    errors[name] ? (
      <small className="s-field-error" role="alert">
        {errors[name]}
      </small>
    ) : null;
  const cls = (name: string) => `s-input ${errors[name] ? 'is-invalid' : ''}`;

  return (
    <form ref={formRef} className="s-order" data-event={eventType} onSubmit={submit} onInput={onInput} onKeyDown={onKeyDown} noValidate>
      <div className="s-order-main">
        {/* Progression : une étape à la fois, on peut revenir sur n'importe laquelle */}
        <nav className="s-steps-nav" aria-label="Étapes de la commande">
          <div className="s-steps-bar">
            <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <div className="s-steps-list">
            {STEPS.map((s, i) => (
              <a
                key={s.id}
                href={`#etape-${s.id}`}
                data-step={s.id}
                aria-current={active === s.id ? 'step' : undefined}
                className={`${active === s.id ? 'is-active' : ''} ${done[s.id] && i < reached ? 'is-done' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setFromReview(false);
                  goTo(i);
                }}
              >
                <i>
                  {done[s.id] && i < reached ? (
                    <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </i>
                {s.label}
              </a>
            ))}
          </div>
          {draftSavedAt && (
            <p className={`s-draft ${draftSaving ? 'is-saving' : ''}`}>
              <i aria-hidden="true">
                <Check />
              </i>
              <span>{draftSaving ? 'Enregistrement…' : `Brouillon enregistré à ${draftSavedAt}`}</span>
              <button type="button" onClick={clearDraft}>
                Recommencer
              </button>
            </p>
          )}
        </nav>

        {cheer?.text && (
          <p key={cheer.id} className="s-cheer" role="status">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" pathLength={1} />
              <path d="M7.5 12.5l3 3 6-6.5" pathLength={1} />
            </svg>
            {cheer.text}
          </p>
        )}

        {found && (
          <div className="s-draft-found" role="status">
            <div>
              <strong>Nous avons retrouvé votre brouillon</strong>
              <p>Vos textes et vos choix sont là. Les photos et la musique ne sont pas gardées : il faudra les ajouter de nouveau.</p>
            </div>
            <div className="s-draft-found-actions">
              <button
                type="button"
                className="s-btn s-btn-gold s-btn-sm"
                onClick={() => {
                  if (found.step > step) {
                    setReached(found.step);
                    goTo(found.step);
                  }
                  setFound(null);
                }}
              >
                {found.step > 0 ? `Reprendre : ${STEPS[found.step].label}` : 'Continuer'}
              </button>
              <button type="button" className="s-btn s-btn-outline s-btn-sm" onClick={clearDraft}>
                Tout recommencer
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="s-error" id="erreur-envoi" role="alert">
            {error}
          </div>
        )}

        {/* 1. Événement & modèle */}
        <section className="s-form-block" id="etape-evenement" hidden={step !== 0}>
          <h2>
            <span className="s-step-num">1</span> Votre événement <span className="s-step-tag">Obligatoire</span>
          </h2>
          <p>Que célébrez-vous, et avec quel modèle ?</p>
          <div className="s-options s-options-types">
            {TYPES.map((t) => {
              const Illu = EVENT_ILLUSTRATIONS[t];
              return (
                <label key={t} data-type={t} className={`s-option s-option-type ${eventType === t ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="eventType"
                    checked={eventType === t}
                    onChange={() => {
                      setEventType(t);
                      setHost2(t === 'mariage' || t === 'fiancailles');
                      // Modèle réservé à certains événements (ex. Pétales : mariage et fiançailles) : on laisse choisir un autre
                      const cur = templates.find((x) => x.id === template);
                      if (cur?.only && !cur.only.includes(t)) setTemplate('a-definir');
                    }}
                  />
                  <Illu size={44} className="s-option-illu" />
                  <strong>{EVENT_TYPE_LABELS[t]}</strong>
                </label>
              );
            })}
          </div>
          <p className="s-subhead">Le modèle</p>
          <p className="s-hint">Pas encore décidé ? Choisissez « Conseillez-moi », nous vous aiderons.</p>
          {/* Modèles présentés comme dans le catalogue : ceux faits pour l'événement choisi d'abord,
              les autres dans un bloc repliable, « Conseillez-moi » à la fin */}
          {(() => {
            const allowed = templates.filter((t) => !t.only || t.only.includes(eventType));
            const advice = allowed.filter((t) => !t.catalogId && !t.poster);
            const models = allowed.filter((t) => t.catalogId || t.poster);
            const fit = models.filter((t) => t.types?.includes(eventType));
            const first = fit.length ? fit : models;
            const others = fit.length ? models.filter((t) => !fit.includes(t)) : [];
            const pick = (t: (typeof templates)[number]) => (
              <label key={t.id} className={`s-tpl-pick ${template === t.id ? 'is-selected' : ''} ${t.poster ? '' : 'is-advice'}`}>
                <input type="radio" name="template" checked={template === t.id} onChange={() => setTemplate(t.id)} />
                <span className={`s-tpl-pick-img ${t.catalogId ? 'is-showcase' : ''}`}>
                  {t.catalogId ? (
                    <Showcase id={t.catalogId} template={t.id} />
                  ) : t.poster ? (
                    <img src={t.poster} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
                      <path d="M12 3l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.3 7 18.1l1.2-5.5L4 8.8l5.6-.6z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                  )}
                  {t.demo && (
                    <button
                      type="button"
                      className="s-tpl-demo"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDemoOpen({ id: t.id, name: t.name, src: t.demo! });
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                        <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                      </svg>
                      Voir la démo
                    </button>
                  )}
                </span>
                <strong>{t.name}</strong>
                <small>{t.style ?? t.description}</small>
              </label>
            );
            return (
              <>
                {fit.length > 0 && (
                  <p className="s-tpl-group">
                    Pour {EVENT_TYPE_LABELS[eventType as keyof typeof EVENT_TYPE_LABELS]?.toLowerCase() ?? 'votre événement'} <span>{fit.length}</span>
                  </p>
                )}
                <div className="s-tpl-picks">
                  {first.map(pick)}
                  {advice.map(pick)}
                </div>
                {others.length > 0 && (
                  <details className="s-tpl-more" open={others.some((t) => t.id === template) || undefined}>
                    <summary>
                      Voir aussi les autres modèles <span>{others.length}</span>
                    </summary>
                    <p className="s-hint">Pensés pour d’autres événements, ils s’adaptent aussi au vôtre.</p>
                    <div className="s-tpl-picks">{others.map(pick)}</div>
                  </details>
                )}
              </>
            );
          })()}
        </section>

        {/* 2. Informations */}
        <section className="s-form-block" id="etape-details" hidden={step !== 1}>
          <h2>
            <span className="s-step-num">2</span> Les informations <span className="s-step-tag">Obligatoire</span>
          </h2>
          <p>Ce qui apparaîtra sur l’invitation. Seuls les champs avec une étoile <em className="s-star">*</em> sont obligatoires.</p>
          <div className="s-fields">
            <label className="s-field">
              <span>
                {couple ? 'Prénom de la mariée / du 1er' : 'Prénom à l’honneur'} <em>*</em>
              </span>
              <input className={cls('host1')} name="host1" maxLength={60} placeholder={couple ? 'Rina' : 'Mialy'} autoComplete="off" />
              {fieldErr('host1')}
            </label>
            <label className="s-field">
              <span>
                Nom complet <em>*</em>
              </span>
              <input className={cls('host1Full')} name="host1Full" maxLength={120} placeholder={couple ? 'Rina Rakotomalala' : 'Mialy Randrianasolo'} autoComplete="off" />
              {fieldErr('host1Full')}
            </label>
            {host2 ? (
              <>
                <label className="s-field">
                  <span>{couple ? 'Prénom du marié / du 2e' : '2e prénom (facultatif)'}</span>
                  <input className="s-input" name="host2" maxLength={60} placeholder={couple ? 'Tojo' : ''} autoComplete="off" />
                </label>
                <label className="s-field">
                  <span>{v.host2?.trim() ? <>Nom complet <em>*</em></> : 'Nom complet'}</span>
                  <input className={cls('host2Full')} name="host2Full" maxLength={120} placeholder={couple ? 'Tojo Andriamanana' : ''} autoComplete="off" />
                  {fieldErr('host2Full')}
                </label>
              </>
            ) : (
              <div className="s-field" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="s-btn s-btn-outline s-btn-sm" onClick={() => setHost2(true)}>
                  + Ajouter un 2e prénom
                </button>
              </div>
            )}
            <label className="s-field">
              <span>
                Date <em>*</em>
              </span>
              <input className={cls('date')} type="date" name="date" min={todayISO()} />
              {fieldErr('date')}
            </label>
            <label className="s-field">
              <span>Heure de début</span>
              <input className="s-input" type="time" name="time" />
            </label>
            <label className="s-field">
              <span>
                Ville <em>*</em>
              </span>
              <input className={cls('city')} name="city" maxLength={80} placeholder="Antananarivo" />
              {fieldErr('city')}
            </label>
            <label className="s-field">
              <span>
                Lieu de réception <em>*</em>
              </span>
              <input className={cls('venueName')} name="venueName" maxLength={120} placeholder="Nom de la salle, de l’église…" />
              {fieldErr('venueName')}
            </label>
            <label className="s-field full">
              <span>Adresse ou repère (facultatif)</span>
              <input className="s-input" name="venueAddress" maxLength={200} placeholder="Quartier, route, repère connu" />
            </label>
            <label className="s-field full">
              <span>Programme (facultatif)</span>
              <textarea className="s-input" name="programText" rows={4} maxLength={2000} placeholder={'14:00 Cérémonie religieuse\n16:30 Cocktail\n19:00 Dîner et soirée'} />
              <small>Une étape par ligne, avec l’heure au début.</small>
            </label>
          </div>
        </section>

        {/* 3. Offre */}
        <section className="s-form-block" id="etape-offre" hidden={step !== 2}>
          <h2>
            <span className="s-step-num">3</span> Votre offre <span className="s-step-tag">Obligatoire</span>
          </h2>
          <p>Le modèle choisi fonctionne avec les trois offres. Vous pourrez encore changer d’offre avec nous sur WhatsApp.</p>
          <div className="s-plans">
            {Object.values(PLANS).map((pl) => (
              <label key={pl.id} className={`s-plan ${plan === pl.id ? 'is-selected' : ''}`}>
                <input type="radio" name="plan" checked={plan === pl.id} onChange={() => setPlan(pl.id)} />
                {pl.id === 'premium' && <span className="s-plan-tag">Le plus complet</span>}
                <span className="s-plan-head">
                  <strong>{pl.name}</strong>
                  <span className="s-option-price">{formatAr(pl.price)}</span>
                </span>
                <small>{pl.tagline}</small>
                <ul>
                  {pl.features.slice(0, 4).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </label>
            ))}
          </div>
          {p.perGuestLinks && (
            /* Curseur : le prix suit en direct, les packs sont calculés tout seuls */
            <div className="s-guests">
              <label className="s-guests-head" htmlFor="nb-invitations">
                <span>
                  Combien de foyers invitez-vous ?
                  <small>Un couple ou une famille reçoit une seule invitation.</small>
                </span>
                <strong>
                  {guestsShown}
                  {wanted >= GUESTS_MAX && '+'}
                  <small>invitations</small>
                </strong>
              </label>
              <input
                id="nb-invitations"
                className="s-range"
                type="range"
                min={GUESTS_MIN}
                max={GUESTS_MAX}
                step={10}
                value={Math.min(GUESTS_MAX, Math.max(GUESTS_MIN, guestsShown))}
                onChange={(e) => changeInvitations(e.target.value)}
                style={{ ['--pct' as string]: `${guestsPct}%` }}
                aria-valuetext={`${guestsShown} invitations`}
              />
              <div className="s-guests-scale" aria-hidden="true">
                <span>{GUESTS_MIN}</span>
                <span>{p.includedGuests} incluses</span>
                <span>{GUESTS_MAX}+</span>
              </div>
              <p className={`s-guests-price ${capacity > p.includedGuests ? 'is-extra' : ''}`}>
                {capacity > p.includedGuests ? (
                  <>
                    <strong>+ {formatAr(total - p.price)}</strong> pour {capacity - p.includedGuests} invitations en plus (jusqu’à {capacity} au total)
                  </>
                ) : (
                  <>
                    <strong>Inclus dans l’offre {p.name}</strong> : jusqu’à {p.includedGuests} invitations, sans supplément
                  </>
                )}
              </p>
              {wanted >= GUESTS_MAX && <p className="s-hint">Plus de {GUESTS_MAX} foyers ? Indiquez le nombre dans les remarques, à la dernière étape.</p>}
            </div>
          )}
        </section>

        {/* 4. Personnalisation (facultatif) */}
        <section className="s-form-block" id="etape-perso" hidden={step !== 3}>
          <h2>
            <span className="s-step-num">4</span> Personnalisation <span className="s-step-tag is-optional">Facultatif</span>
          </h2>
          <p>Tout est facultatif : remplissez ce que vous avez maintenant, nous complèterons le reste avec vous sur WhatsApp.</p>
          <div className="s-accs">
          <details className="s-acc" id="etape-message">
            <summary>
              <span className="s-acc-title">
                <strong>Message et textes</strong>
                <small>Phrase d’accueil, citation, votre histoire, cadeaux</small>
              </span>
              <span className={`s-acc-state ${extras.message ? 'is-done' : ''}`}>{extras.message ? 'Ajouté' : 'Ajouter'}</span>
            </summary>
            <div className="s-acc-body">
              <p>Écrivez avec vos mots la phrase qui accueillera vos invités. Si vous la laissez vide, nous vous en proposerons une.</p>
            <div className="s-fields">
              <div className="s-field full">
                <span id="msg-label">Message d’invitation</span>
                <small className="s-ideas-hint">Touchez un ton pour partir d’un exemple, puis modifiez-le :</small>
                {/* Phrases toutes prêtes : un toucher, puis on modifie à son goût */}
                <span className="s-ideas" role="group" aria-label="Exemples de message">
                  {(MESSAGE_IDEAS[eventType] ?? MESSAGE_IDEAS.autre).map((idea) => (
                    <button
                      key={idea.label}
                      type="button"
                      className={`s-idea ${v.inviteMessage === idea.text ? 'is-on' : ''}`}
                      onClick={() => pickIdea(idea.text)}
                      title={idea.text}
                    >
                      {idea.label}
                    </button>
                  ))}
                </span>
                <textarea className="s-input" name="inviteMessage" aria-labelledby="msg-label" rows={4} maxLength={1000} placeholder={`Exemple : ${MESSAGE_EXAMPLES[eventType] ?? MESSAGE_EXAMPLES.autre}`} />
                <small className="s-counter">{(v.inviteMessage ?? '').length} / 1000</small>
              </div>
              <label className="s-field full">
                <span>Citation (facultatif)</span>
                <textarea className="s-input" name="quoteText" rows={2} maxLength={400} placeholder="Ex. L’amour est patient, l’amour est bon." />
                <small>Un verset, un poème, un proverbe ou une phrase qui vous ressemble.</small>
              </label>
              <label className="s-field full">
                <span>Auteur ou source de la citation</span>
                <input className="s-input" name="quoteAuthor" maxLength={100} placeholder="Ex. 1 Corinthiens 13:4" />
              </label>
              {(couple || eventType === 'reussite') && (
                <label className="s-field full">
                  <span>{couple ? 'Votre histoire (facultatif)' : 'Quelques mots sur votre parcours (facultatif)'}</span>
                  <textarea className="s-input" name="storyText" rows={3} maxLength={2000} />
                </label>
              )}
              <label className="s-field full">
                <span>Cadeaux / cagnotte (facultatif)</span>
                <input className="s-input" name="giftsText" maxLength={500} placeholder="Ex. urne sur place, numéro MVola…" />
              </label>
            </div>
        </div>
          </details>
          <details className="s-acc" id="etape-famille">
            <summary>
              <span className="s-acc-title">
                <strong>Famille</strong>
                <small>Parents, témoins, parrain, marraine</small>
              </span>
              <span className={`s-acc-state ${extras.famille ? 'is-done' : ''}`}>{extras.famille ? 'Ajouté' : 'Ajouter'}</span>
            </summary>
            <div className="s-acc-body">
              <p>Parents, témoins, parrain, marraine… Touchez une suggestion ou ajoutez vos propres lignes (facultatif).</p>
            <FamilyEditor eventType={eventType} members={family} onChange={setFamily} />
        </div>
          </details>
          <details className="s-acc" id="etape-photos">
            <summary>
              <span className="s-acc-title">
                <strong>{couple ? 'Photos de couple' : 'Photos'} et musique</strong>
                <small>Jusqu’à {MAX_PHOTOS} photos, la chanson d’ouverture</small>
              </span>
              <span className={`s-acc-state ${extras.photos ? 'is-done' : ''}`}>{extras.photos ? 'Ajouté' : 'Ajouter'}</span>
            </summary>
            <div className="s-acc-body">
              <p>
            Jusqu’à {MAX_PHOTOS} photos, affichées en mosaïque dans l’invitation. Les photos ne sont pas gardées dans le brouillon : ajoutez-les juste avant
            l’envoi.
          </p>
            <ImagePicker max={MAX_PHOTOS} files={photos} onChange={setPhotos} label="Ajouter" />

            <p className="s-subhead">Musique (facultatif)</p>
            <p>Elle démarre quand l’invité ouvre l’enveloppe. Envoyez le fichier, ou indiquez simplement la chanson : nous la trouvons pour vous.</p>
            <div className="s-music">
              {music ? (
                <div className="s-music-file">
                  <span className="s-music-icon" aria-hidden="true">
                    ♪
                  </span>
                  <div className="s-music-info">
                    <strong>{music.name}</strong>
                    <small>{(music.size / 1024 / 1024).toFixed(1)} Mo</small>
                    {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                    <audio controls preload="metadata" src={musicSrc} />
                  </div>
                  <button type="button" className="s-btn s-btn-outline s-btn-sm" onClick={() => setMusic(null)}>
                    Retirer
                  </button>
                </div>
              ) : (
                <label className="s-music-pick">
                  <input
                    type="file"
                    accept="audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      if (!/\.(mp3|m4a)$/i.test(file.name) && !/^audio\/(mpeg|mp3|mp4|x-m4a|aac)$/.test(file.type)) return setMusicError('Format accepté : MP3 ou M4A.');
                      if (file.size > 15 * 1024 * 1024) return setMusicError('Fichier trop lourd (15 Mo maximum).');
                      setMusicError('');
                      setMusic(file);
                    }}
                  />
                  <span className="s-music-icon" aria-hidden="true">
                    ♪
                  </span>
                  <span>
                    <strong>Choisir un fichier audio</strong>
                    <small>MP3 ou M4A, 15 Mo maximum</small>
                  </span>
                </label>
              )}
              {musicError && (
                <small className="s-field-error" role="alert">
                  {musicError}
                </small>
              )}
              <label className="s-field">
                <span>{music ? 'Titre de la chanson (facultatif)' : 'Ou la chanson souhaitée'}</span>
                <input className="s-input" name="musicTitle" maxLength={100} placeholder="Ex. Tsy Misy Toa Anao — Mahaleo" />
              </label>
            </div>
        </div>
          </details>
          <details className="s-acc" id="etape-tenue">
            <summary>
              <span className="s-acc-title">
                <strong>Dress code</strong>
                <small>Tenue, couleurs, photos d’inspiration</small>
              </span>
              <span className={`s-acc-state ${extras.tenue ? 'is-done' : ''}`}>{extras.tenue ? 'Ajouté' : 'Ajouter'}</span>
            </summary>
            <div className="s-acc-body">
              <p>La tenue souhaitée, votre palette de couleurs et, si vous voulez, {MAX_DRESS_PHOTOS} photos d’inspiration (une robe, un costume…).</p>
            <div className="s-fields">
              <label className="s-field full">
                <span>Consignes de tenue</span>
                <input className="s-input" name="dressCode" maxLength={300} placeholder="Ex. tenue de soirée, robe longue, costume clair" />
              </label>
              <div className="s-field full">
                <span>Palette de couleurs</span>
                <PalettePicker colors={dressColors} onChange={setDressColors} max={MAX_DRESS_COLORS} />
              </div>
              <div className="s-field full">
                <span>Photos d’inspiration</span>
                <ImagePicker max={MAX_DRESS_PHOTOS} files={dressPhotos} onChange={setDressPhotos} label="Ajouter" shape="arch" />
              </div>
            </div>
        </div>
          </details>
          </div>
        </section>

        {/* 5. Coordonnées */}
        <section className="s-form-block" id="etape-contact" hidden={step !== 4}>
          <h2>
            <span className="s-step-num">5</span> Vos coordonnées <span className="s-step-tag">Obligatoire</span>
          </h2>
          <p>Nous vous envoyons l’aperçu de votre invitation sur WhatsApp. Aucun paiement maintenant.</p>
          <div className="s-fields">
            <label className="s-field">
              <span>
                Votre nom <em>*</em>
              </span>
              <input className={cls('clientName')} name="clientName" maxLength={100} autoComplete="name" />
              {fieldErr('clientName')}
            </label>
            <label className="s-field">
              <span>
                Numéro WhatsApp <em>*</em>
              </span>
              <input className={cls('clientPhone')} name="clientPhone" type="tel" inputMode="tel" maxLength={30} placeholder="034 12 345 67" autoComplete="tel" />
              {fieldErr('clientPhone')}
            </label>
            <label className="s-field full">
              <span>
                E-mail <em>*</em>
              </span>
              <input className={cls('clientEmail')} name="clientEmail" type="email" inputMode="email" maxLength={120} autoComplete="email" placeholder="nom@gmail.com" />
              {fieldErr('clientEmail') ?? <small>Votre identifiant pour votre espace client : vous y retrouverez tous vos événements.</small>}
            </label>
            <label className="s-field full">
              <span>Remarques, demandes particulières</span>
              <textarea className="s-input" name="notes" rows={3} maxLength={2000} />
            </label>
            {/* Champ piège anti-robots, invisible pour les humains */}
            <input name="website" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
          </div>
        </section>

        {/* 6. Relecture : tout ce qui sera envoyé, avec « Modifier » à côté de chaque bloc */}
        <section className="s-form-block" id="etape-relecture" hidden={step !== LAST}>
          <h2>
            <span className="s-step-num">{LAST + 1}</span> Relisez avant d’envoyer
          </h2>
          <p>Vérifiez surtout les prénoms, la date et votre numéro WhatsApp.</p>
          <div className="s-review">
            {review.map((bloc) => (
              <div key={bloc.title} className="s-review-block">
                <h3>{bloc.title}</h3>
                <button
                  type="button"
                  onClick={() => {
                    setFromReview(true);
                    goTo(bloc.step);
                  }}
                  aria-label={`Modifier : ${bloc.title}`}
                >
                  Modifier
                </button>
                <dl>
                  {bloc.rows.map(([label, value, required]) => (
                    <div key={label} className={value ? '' : required ? 'is-missing' : 'is-empty'}>
                      <dt>{label}</dt>
                      <dd>{value || (required ? 'À remplir' : 'Non précisé')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          {/* Petit écran : ce qui rassure, juste avant d'envoyer (sur grand écran, c'est dans le récapitulatif) */}
          <ul className="s-trust">
            {TRUST.map((t) => (
              <li key={t}>
                <Check />
                {t}
              </li>
            ))}
          </ul>
        </section>

        {/* Navigation entre les étapes */}
        <div className="s-wiz-nav">
          {step > 0 ? (
            <button type="button" className="s-btn s-btn-outline" onClick={() => goTo(step - 1)}>
              Retour
            </button>
          ) : (
            <span />
          )}
          {step < LAST ? (
            <button type="button" className="s-btn s-btn-gold" onClick={next}>
              {fromReview ? 'Revenir à la relecture' : active === 'perso' && !Object.values(extras).some(Boolean) ? 'Passer cette étape' : `Continuer : ${STEPS[step + 1].label}`}
            </button>
          ) : (
            <button type="submit" className="s-btn s-btn-gold" disabled={sending}>
              Envoyer ma commande
            </button>
          )}
        </div>
      </div>

      {/* Récapitulatif */}
      <aside className="s-summary">
        {liveSrc && (
          <div
            className={`s-summary-preview ${previewOpen ? 'is-open' : ''}`}
            ref={previewRef}
            onClick={(e) => e.target === e.currentTarget && setPreviewOpen(false)}
          >
            <div className={`s-live-phone ${previewLoading ? 'is-loading' : ''}`}>
              <PhonePreview key={liveSrc} src={liveSrc} title="Aperçu de votre invitation" width={190} live />
              <span className="s-live-veil" aria-hidden="true">
                <i />
                Chargement du modèle…
              </span>
            </div>
            <div className="s-live-info">
              <p className="s-summary-kicker">
                <i className="s-live-dot" aria-hidden="true" /> Aperçu en direct
              </p>
              <p key={template} className="s-summary-model s-model-pop">
                {templates.find((t) => t.id === template)?.name}
              </p>
              <p className="s-summary-event">Ce que vous écrivez apparaît sur l’invitation.</p>
              <a href={demo} target="_blank" rel="noreferrer">
                Voir la démo complète ↗
              </a>
            </div>
            <button type="button" className="s-live-close" onClick={() => setPreviewOpen(false)}>
              Fermer l’aperçu
            </button>
          </div>
        )}
        <h3>Récapitulatif</h3>
        <div className="s-summary-line">
          <span>Offre</span>
          <span>
            {p.name} · {formatAr(p.price)}
          </span>
        </div>
        {packs100 > 0 && (
          <div className="s-summary-line">
            <span>
              {packs100} × +{EXTRA_PACKS[0].guests} invitations
            </span>
            <span>{formatAr(packs100 * EXTRA_PACKS[0].price)}</span>
          </div>
        )}
        {packs200 > 0 && (
          <div className="s-summary-line">
            <span>
              {packs200} × +{EXTRA_PACKS[1].guests} invitations
            </span>
            <span>{formatAr(packs200 * EXTRA_PACKS[1].price)}</span>
          </div>
        )}
        {p.perGuestLinks && (
          <div className="s-summary-line">
            <span>Invitations</span>
            <span>{wanted > 0 ? `${wanted} prévues · ${capacity} max` : `jusqu’à ${capacity}`}</span>
          </div>
        )}
        {(v.host1 || v.date) && (
          <div className="s-summary-line">
            <span>Pour</span>
            <span>
              {[v.host1, v.host2].filter(Boolean).join(' & ')}
              {v.date && ` · ${new Date(v.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`}
            </span>
          </div>
        )}
        {(photos.length > 0 || dressPhotos.length > 0 || dressColors.length > 0 || music) && (
          <div className="s-summary-line">
            <span>Médias</span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {photos.length + dressPhotos.length} photo(s)
              {music && ' · ♪ musique'}
              {dressColors.map((c, i) => (
                <i key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: c, display: 'inline-block', boxShadow: '0 0 0 1px rgba(255,255,255,.3)' }} />
              ))}
            </span>
          </div>
        )}
        <div className="s-summary-total">
          <span>Total</span>
          <strong key={total} className="s-total-pop">
            {formatAr(total)}
          </strong>
        </div>
        <div className="s-summary-progress">
          {doneCount === REQUIRED.length ? 'Tout est rempli : relisez, puis envoyez' : `${doneCount} / ${REQUIRED.length} étapes obligatoires`}
        </div>
        <button type="submit" className="s-btn s-btn-gold" disabled={sending} aria-busy={sending}>
          {sending ? (
            <>
              <Spinner /> Envoi en cours…
            </>
          ) : step === LAST ? (
            'Envoyer ma commande'
          ) : (
            'Relire et envoyer'
          )}
        </button>
        <ul className="s-reassure">
          {TRUST.map((t) => (
            <li key={t}>
              <Check />
              {t}
            </li>
          ))}
        </ul>
      </aside>

      {/* La démo d'un modèle, dans un téléphone, par-dessus le formulaire */}
      {demoOpen && (
        <div className="s-demo-modal" role="dialog" aria-modal="true" aria-label={`Démo du modèle ${demoOpen.name}`} onClick={(e) => e.target === e.currentTarget && setDemoOpen(null)}>
          <div className="s-demo-box">
            <PhonePreview src={demoOpen.src} title={`Démo ${demoOpen.name}`} width={300} live />
            <div className="s-demo-side">
              <p className="s-summary-kicker">Démo</p>
              <p className="s-demo-name">{demoOpen.name}</p>
              <p className="s-hint">Touchez l’enveloppe et faites défiler, comme vos invités.</p>
              <button
                type="button"
                className="s-btn s-btn-gold"
                onClick={() => {
                  setTemplate(demoOpen.id);
                  setDemoOpen(null);
                }}
              >
                {template === demoOpen.id ? 'Garder ce modèle' : 'Choisir ce modèle'}
              </button>
              <button type="button" className="s-btn s-btn-outline" onClick={() => setDemoOpen(null)}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Petit écran : aperçu, total et étape suivante toujours à portée de pouce */}
      <div className="s-mobilebar">
        {liveSrc && (
          <button type="button" className="s-mobilebar-preview" onClick={() => setPreviewOpen(true)}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Aperçu
          </button>
        )}
        <div>
          <small>
            {p.name} · étape {step + 1}/{STEPS.length}
          </small>
          <strong key={total} className="s-total-pop">
            {formatAr(total)}
          </strong>
        </div>
        {step < LAST ? (
          <button type="button" className="s-btn s-btn-gold" onClick={next}>
            {fromReview ? 'Relecture' : 'Suivant'}
          </button>
        ) : (
          <button type="submit" className="s-btn s-btn-gold" disabled={sending}>
            {sending ? 'Envoi…' : 'Envoyer'}
          </button>
        )}
      </div>

      {/* Envoi : la lettre glisse dans l'enveloppe, le rabat se ferme, le cachet scelle */}
      {sending && (
        <div className={`s-sendfx ${sent ? 'is-sent' : ''}`} role="status" aria-live="polite">
          <svg className="s-sendfx-env" viewBox="0 0 220 190" aria-hidden="true">
            <g transform="translate(10 60)">
              <rect className="env-back" width="200" height="124" rx="6" />
              <path className="env-flap-in" d="M0 0 L100 86 L200 0 Z" />
              <g className="env-letter">
                <rect x="16" y="6" width="168" height="112" rx="3" />
                <path d="M46 30 H154 M62 46 H138 M74 60 H126" />
              </g>
              <path className="env-front" d="M0 124 V0 L100 80 L200 0 V124 Z" />
              <path className="env-flap" d="M0 0 L100 86 L200 0 Z" />
              <g className="env-seal">
                <circle cx="100" cy="86" r="16" />
                <text x="100" y="92" textAnchor="middle">
                  B
                </text>
              </g>
            </g>
          </svg>
          <p className="s-sendfx-title">{sent ? 'Commande envoyée' : 'Nous scellons votre commande…'}</p>
          <p className="s-sendfx-sub">{sent ? 'Nous vous écrivons très vite sur WhatsApp.' : 'Un instant, nous envoyons vos informations.'}</p>
        </div>
      )}
    </form>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
      <path d="M4.8 8.3l2.2 2.2 4.2-4.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
