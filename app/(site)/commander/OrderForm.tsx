'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EXTRA_PACKS, PLANS, extraGuestsOf, formatAr, packsFor, quote, type PlanId } from '@/lib/plans';
import { EVENT_TYPE_LABELS } from '@/lib/format';
import { MAX_DRESS_COLORS, MAX_DRESS_PHOTOS, MAX_PHOTOS } from '@/lib/order-labels';
import ImagePicker from '@/components/site/ImagePicker';
import PalettePicker from '@/components/site/PalettePicker';
import FamilyEditor from '@/components/site/FamilyEditor';
import PhonePreview from '@/components/site/PhonePreview';
import { EVENT_ILLUSTRATIONS } from '@/components/site/Illustrations';
import type { FamilyMember } from '@/lib/types';
import { startNavigationProgress } from '@/components/ui/navigation';
import { Spinner, useFeedback } from '@/components/ui/feedback';

interface Props {
  templates: { id: string; name: string; description: string }[];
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

const STEPS = [
  { id: 'offre', label: 'Offre' },
  { id: 'evenement', label: 'Événement' },
  { id: 'details', label: 'Détails' },
  { id: 'message', label: 'Message' },
  { id: 'famille', label: 'Famille' },
  { id: 'photos', label: 'Photos & musique' },
  { id: 'tenue', label: 'Dress code' },
  { id: 'contact', label: 'Coordonnées' },
] as const;
type StepId = (typeof STEPS)[number]['id'];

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
  const [musicError, setMusicError] = useState('');
  const musicSrc = useMemo(() => (music ? URL.createObjectURL(music) : ''), [music]);
  useEffect(() => () => void (musicSrc && URL.revokeObjectURL(musicSrc)), [musicSrc]);
  const [dressColors, setDressColors] = useState<string[]>([]);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  /** Nombre d'invitations (foyers) prévues : sert à proposer les packs */
  const [invitations, setInvitations] = useState<string>(initial.guestEstimate ? String(initial.guestEstimate) : '');
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState<StepId>('offre');
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const restored = useRef(false);

  const p = PLANS[plan];
  const total = quote(plan, packs100, packs200);
  const capacity = p.includedGuests + extraGuestsOf(packs100, packs200);
  const couple = eventType === 'mariage' || eventType === 'fiancailles';
  const demo = demos[eventType] ?? Object.values(demos)[0];
  const wanted = Math.max(0, Math.min(5000, parseInt(invitations, 10) || 0));
  const short = p.perGuestLinks && wanted > capacity;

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
      if (d.template) setTemplate(d.template);
      if (d.eventType) setEventType(d.eventType);
      if (typeof d.packs100 === 'number') setPacks100(d.packs100);
      if (typeof d.packs200 === 'number') setPacks200(d.packs200);
      if (Array.isArray(d.dressColors)) setDressColors(d.dressColors);
      if (Array.isArray(d.family)) setFamily(d.family);
      if (typeof d.invitations === 'string' && !new URLSearchParams(location.search).get('invitations')) setInvitations(d.invitations);
      if (d.values?.host2) setHost2(true);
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

  // ---- Brouillon : sauvegarde (après restauration) ----
  useEffect(() => {
    if (!restored.current) return;
    const id = setTimeout(() => {
      // On ne garde un brouillon que s'il contient quelque chose de saisi
      const hasContent = Object.keys(values).length > 0 || family.length > 0 || dressColors.length > 0 || invitations !== '';
      if (!hasContent) {
        localStorage.removeItem(DRAFT_KEY);
        setDraftSavedAt(null);
        return;
      }
      const savedAt = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ plan, template, eventType, packs100, packs200, dressColors, family, invitations, values, savedAt }));
      setDraftSavedAt(savedAt);
    }, 500);
    return () => clearTimeout(id);
  }, [plan, template, eventType, packs100, packs200, dressColors, family, invitations, values]);

  const { confirm } = useFeedback();
  async function clearDraft() {
    if (!(await confirm({ title: 'Tout recommencer ?', message: 'Toutes les informations saisies seront effacées de cet appareil.', confirmLabel: 'Effacer et recommencer', danger: true }))) return;
    localStorage.removeItem(DRAFT_KEY);
    window.location.reload();
  }

  // ---- Étape visible à l'écran ----
  useEffect(() => {
    const els = STEPS.map((s) => document.getElementById(`etape-${s.id}`)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id.replace('etape-', '') as StepId);
      },
      { rootMargin: '-140px 0px -55% 0px' },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.querySelector(`.s-steps-nav a[data-step="${active}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  // ---- Étapes complétées ----
  const v = values;
  const done: Record<StepId, boolean> = {
    offre: true,
    evenement: Boolean(eventType && template),
    details: Boolean(v.host1 && v.host1Full && v.date && v.city && v.venueName),
    message: Boolean(v.inviteMessage || v.quoteText),
    famille: family.some((m) => m.role && m.names),
    photos: photos.length > 0 || !!music || Boolean(v.musicTitle),
    tenue: Boolean(v.dressCode || dressColors.length || dressPhotos.length),
    contact: Boolean(v.clientName && (v.clientPhone ?? '').replace(/\D/g, '').length >= 9 && /\S+@\S+\.\S+/.test(v.clientEmail ?? '')),
  };
  const doneCount = Object.values(done).filter(Boolean).length;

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

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const vals = readValues();
    const er = validate(vals);
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      const el = formRef.current?.elements.namedItem(first) as HTMLElement | null;
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el?.focus({ preventScroll: true }), 400);
      return;
    }
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '');
    setSending(true);
    setError('');
    try {
      const payload = new FormData();
      photos.forEach((file) => payload.append('photos', file));
      dressPhotos.forEach((file) => payload.append('dressPhotos', file));
      if (music) payload.append('music', music);
      payload.append(
        'data',
        JSON.stringify({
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
      const res = await fetch('/api/orders', { method: 'POST', body: payload });
      const data = await res.json().catch(() => ({ error: 'Envoi impossible (connexion ou photos trop lourdes).' }));
      if (!res.ok) throw new Error(data.error || 'Erreur');
      localStorage.removeItem(DRAFT_KEY);
      startNavigationProgress();
      router.push(`/commander/merci?ref=${data.ref}`);
    } catch (err) {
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
    <form ref={formRef} className="s-order" onSubmit={submit} onInput={onInput} noValidate>
      <div className="s-order-main">
        {/* Progression */}
        <nav className="s-steps-nav" aria-label="Étapes de la commande">
          <div className="s-steps-bar">
            <span style={{ width: `${(doneCount / STEPS.length) * 100}%` }} />
          </div>
          <div className="s-steps-list">
            {STEPS.map((s, i) => (
              <a
                key={s.id}
                href={`#etape-${s.id}`}
                data-step={s.id}
                className={`${active === s.id ? 'is-active' : ''} ${done[s.id] ? 'is-done' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(`etape-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <i>{done[s.id] ? '✓' : i + 1}</i>
                {s.label}
              </a>
            ))}
          </div>
        </nav>

        {draftSavedAt && (
          <p className="s-draft">
            Brouillon enregistré sur cet appareil à {draftSavedAt}.{' '}
            <button type="button" onClick={clearDraft}>
              Recommencer
            </button>
          </p>
        )}

        {error && (
          <div className="s-error" id="erreur-envoi" role="alert">
            {error}
          </div>
        )}

        {/* 1. Offre */}
        <section className="s-form-block" id="etape-offre">
          <h2>
            <span className="s-step-num">1</span> Votre offre
          </h2>
          <p>Tous nos modèles sont disponibles avec chaque offre. Vous pourrez encore changer avec nous sur WhatsApp.</p>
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
            <>
              <div className="s-invitations">
                <label className="s-field">
                  <span>Nombre d’invitations à envoyer</span>
                  <input
                    className="s-input"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={5000}
                    placeholder="Ex. 150"
                    value={invitations}
                    onChange={(e) => changeInvitations(e.target.value)}
                  />
                </label>
                <p className="s-invitations-help">
                  <strong>Une invitation = un lien = un foyer.</strong> Un couple ou une famille reçoit une seule invitation pour plusieurs places. Comptez donc
                  les foyers, pas les personnes. {p.includedGuests} invitations sont incluses ; au-delà, les packs s’ajoutent automatiquement.
                </p>
              </div>
              <div className="s-packs">
                {EXTRA_PACKS.map((pk, idx) => (
                  <div key={pk.guests} className="s-pack">
                    <span>
                      +{pk.guests} invitations
                      <br />
                      <small style={{ color: 'var(--muted)' }}>{formatAr(pk.price)}</small>
                    </span>
                    <Stepper value={idx === 0 ? packs100 : packs200} onChange={idx === 0 ? setPacks100 : setPacks200} />
                  </div>
                ))}
              </div>
              <p className={`s-capacity ${short ? 'is-short' : ''}`}>
                {short ? (
                  <>
                    Capacité : <strong>{capacity} invitations</strong>, c’est moins que les {wanted} prévues. Ajoutez un pack.
                  </>
                ) : (
                  <>
                    Capacité : <strong>{capacity} invitations</strong>
                    {wanted > 0 && ` pour ${wanted} prévues`}
                    {packs100 + packs200 > 0 && ` (${packs100 + packs200} pack${packs100 + packs200 > 1 ? 's' : ''} ajouté${packs100 + packs200 > 1 ? 's' : ''})`}.
                  </>
                )}
              </p>
            </>
          )}
        </section>

        {/* 2. Événement & modèle */}
        <section className="s-form-block" id="etape-evenement">
          <h2>
            <span className="s-step-num">2</span> Événement & modèle
          </h2>
          <p>Quel moment célébrez-vous ?</p>
          <div className="s-options s-options-types">
            {TYPES.map((t) => {
              const Illu = EVENT_ILLUSTRATIONS[t];
              return (
                <label key={t} className={`s-option s-option-type ${eventType === t ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="eventType"
                    checked={eventType === t}
                    onChange={() => {
                      setEventType(t);
                      setHost2(t === 'mariage' || t === 'fiancailles');
                    }}
                  />
                  <Illu size={44} className="s-option-illu" />
                  <strong>{EVENT_TYPE_LABELS[t]}</strong>
                </label>
              );
            })}
          </div>
          <p className="s-subhead">Modèle</p>
          <div className="s-options s-options-wide">
            {templates.map((t) => (
              <label key={t.id} className={`s-option ${template === t.id ? 'is-selected' : ''}`}>
                <input type="radio" name="template" checked={template === t.id} onChange={() => setTemplate(t.id)} />
                <strong>{t.name}</strong>
                <small>{t.description}</small>
              </label>
            ))}
          </div>
        </section>

        {/* 3. Détails */}
        <section className="s-form-block" id="etape-details">
          <h2>
            <span className="s-step-num">3</span> Les détails
          </h2>
          <p>Ce qui apparaîtra sur l’invitation. Les champs marqués d’une étoile sont obligatoires.</p>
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
              <span>Adresse ou repère</span>
              <input className="s-input" name="venueAddress" maxLength={200} placeholder="Quartier, route, repère connu" />
            </label>
            <label className="s-field full">
              <span>Programme</span>
              <textarea className="s-input" name="programText" rows={4} maxLength={2000} placeholder={'14:00 Cérémonie religieuse\n16:30 Cocktail\n19:00 Dîner et soirée'} />
              <small>Une étape par ligne, avec l’heure au début.</small>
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
        </section>

        {/* 4. Message */}
        <section className="s-form-block" id="etape-message">
          <h2>
            <span className="s-step-num">4</span> Votre message
          </h2>
          <p>Écrivez avec vos mots la phrase qui accueillera vos invités. Si vous la laissez vide, nous vous en proposerons une.</p>
          <div className="s-fields">
            <label className="s-field full">
              <span>Message d’invitation</span>
              <textarea className="s-input" name="inviteMessage" rows={4} maxLength={1000} placeholder={`Exemple : ${MESSAGE_EXAMPLES[eventType] ?? MESSAGE_EXAMPLES.autre}`} />
              <small className="s-counter">{(v.inviteMessage ?? '').length} / 1000</small>
            </label>
            <label className="s-field full">
              <span>Citation (facultatif)</span>
              <textarea className="s-input" name="quoteText" rows={2} maxLength={400} placeholder="Ex. L’amour est patient, l’amour est bon." />
              <small>Un verset, un poème, un proverbe ou une phrase qui vous ressemble.</small>
            </label>
            <label className="s-field full">
              <span>Auteur ou source de la citation</span>
              <input className="s-input" name="quoteAuthor" maxLength={100} placeholder="Ex. 1 Corinthiens 13:4" />
            </label>
          </div>
        </section>

        {/* 5. Famille */}
        <section className="s-form-block" id="etape-famille">
          <h2>
            <span className="s-step-num">5</span> Membres de la famille
          </h2>
          <p>Parents, témoins, parrain, marraine… Touchez une suggestion ou ajoutez vos propres lignes (facultatif).</p>
          <FamilyEditor eventType={eventType} members={family} onChange={setFamily} />
        </section>

        {/* 6. Photos */}
        <section className="s-form-block" id="etape-photos">
          <h2>
            <span className="s-step-num">6</span> {couple ? 'Vos photos de couple' : 'Vos photos'} & musique
          </h2>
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
        </section>

        {/* 7. Dress code */}
        <section className="s-form-block" id="etape-tenue">
          <h2>
            <span className="s-step-num">7</span> Dress code
          </h2>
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
        </section>

        {/* 8. Coordonnées */}
        <section className="s-form-block" id="etape-contact">
          <h2>
            <span className="s-step-num">8</span> Vos coordonnées
          </h2>
          <p>Pour vous envoyer l’aperçu et finaliser la commande.</p>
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
      </div>

      {/* Récapitulatif */}
      <aside className="s-summary">
        {demo && (
          <div className="s-summary-preview">
            <PhonePreview key={demo} src={demo} title="Aperçu du modèle" width={128} />
            <div>
              <p className="s-summary-kicker">Votre modèle</p>
              <p className="s-summary-model">{templates.find((t) => t.id === template)?.name}</p>
              <p className="s-summary-event">{EVENT_TYPE_LABELS[eventType]}</p>
              <a href={demo} target="_blank" rel="noreferrer">
                Voir la démo ↗
              </a>
            </div>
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
            <span style={short ? { color: '#f0a08c' } : undefined}>{wanted > 0 ? `${wanted} prévues · ${capacity} max` : `jusqu’à ${capacity}`}</span>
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
          <strong>{formatAr(total)}</strong>
        </div>
        <div className="s-summary-progress">
          {doneCount} / {STEPS.length} étapes complétées
        </div>
        <button className="s-btn s-btn-gold" disabled={sending} aria-busy={sending}>
          {sending ? (
            <>
              <Spinner /> Envoi en cours…
            </>
          ) : (
            'Envoyer ma commande'
          )}
        </button>
        <ul className="s-reassure">
          <li>Aucun paiement maintenant</li>
          <li>Aperçu à valider avant l’envoi aux invités</li>
          <li>Modifications possibles après l’envoi</li>
          <li>Réponse et suivi sur WhatsApp</li>
        </ul>
      </aside>

      {/* Mobile : total toujours visible en bas d'écran */}
      <div className="s-mobilebar">
        <div>
          <small>
            {p.name} · {doneCount}/{STEPS.length} étapes
          </small>
          <strong>{formatAr(total)}</strong>
        </div>
        <button className="s-btn s-btn-gold" disabled={sending}>
          {sending ? 'Envoi…' : 'Envoyer'}
        </button>
      </div>
    </form>
  );
}

function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="s-stepper">
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label="Retirer">
        −
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(Math.min(20, value + 1))} aria-label="Ajouter">
        +
      </button>
    </div>
  );
}
