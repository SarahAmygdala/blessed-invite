'use client';
import { useEffect, useMemo, useState } from 'react';
import Watermark from '@/components/invite/Watermark';
import { getTemplate } from '@/lib/templates';
import TemplateFonts from '@/components/invite/TemplateFonts';
import FitNames from '@/components/invite/FitNames';
import MusicPause from '@/components/invite/MusicPause';
import { getPlan, type PlanId } from '@/lib/plans';
import { InviteLangProvider } from '@/components/invite/InviteLang';
import type { EventRecord, EventType, FamilyMember, ProgramItem } from '@/lib/types';

/** Ce que le formulaire de commande envoie à l'aperçu */
export interface LiveData {
  template?: string;
  eventType?: string;
  plan?: PlanId;
  host1?: string;
  host1Full?: string;
  host2?: string;
  host2Full?: string;
  date?: string;
  time?: string;
  city?: string;
  venueName?: string;
  venueAddress?: string;
  programText?: string;
  inviteMessage?: string;
  quoteText?: string;
  quoteAuthor?: string;
  giftsText?: string;
  dressCode?: string;
  dressColors?: string[];
  family?: FamilyMember[];
  /** Photos choisies par le client (adresses blob: locales) */
  gallery?: string[];
}

/** Petite phrase au-dessus des noms quand le client change de type d'événement */
const HEADLINES: Record<string, string> = {
  mariage: 'Notre mariage',
  fiancailles: 'Nos fiançailles',
  bapteme: 'Baptême',
  anniversaire: 'Mon anniversaire',
  reussite: 'Ma réussite',
  autre: 'Invitation',
};

/** « 14:00 Cérémonie » ou « 14h Cérémonie » → une étape du programme */
function parseProgram(text: string): ProgramItem[] {
  const out: ProgramItem[] = [];
  for (const line of text.split('\n')) {
    const m = line.trim().match(/^(\d{1,2})\s*[h:]\s*(\d{2})?\s*[-–:·]?\s*(.+)$/i);
    if (m) out.push({ time: `${m[1].padStart(2, '0')}:${m[2] ?? '00'}`, title: m[3].trim() });
  }
  return out;
}

/** Applique la saisie du client sur la démo : ce qui n'est pas encore rempli garde le texte de la démo */
function merge(base: EventRecord, d: LiveData): EventRecord {
  const c = base.content;
  const t = (s?: string) => (s && s.trim() ? s.trim() : undefined);
  const type = (d.eventType && d.eventType !== base.type ? d.eventType : base.type) as EventType;

  const hosts = t(d.host1) ? [t(d.host1)!, ...(t(d.host2) ? [t(d.host2)!] : [])] : c.hosts;
  const hostsFull = t(d.host1Full) || t(d.host1) ? [t(d.host1Full) ?? t(d.host1)!, ...(t(d.host2) ? [t(d.host2Full) ?? t(d.host2)!] : [])] : c.hostsFull;

  let date = c.date;
  if (d.date) {
    const demoTime = c.date.slice(11, 16) || '14:00';
    date = `${d.date}T${d.time || demoTime}:00+03:00`;
  } else if (d.time) date = `${c.date.slice(0, 10)}T${d.time}:00+03:00`;

  const program = d.programText ? parseProgram(d.programText) : [];
  const family = (d.family ?? []).filter((m) => m.role.trim() && m.names.trim());

  return {
    ...base,
    type,
    template: d.template && d.template !== 'a-definir' ? d.template : base.template,
    content: {
      ...c,
      hosts,
      hostsFull,
      headline: type !== base.type ? HEADLINES[type] ?? c.headline : c.headline,
      date,
      city: t(d.city) ?? c.city,
      venue: t(d.venueName) ? { name: t(d.venueName)!, address: t(d.venueAddress) ?? '', mapQuery: undefined } : c.venue,
      intro: t(d.inviteMessage) ?? c.intro,
      quote: t(d.quoteText) ? { text: t(d.quoteText)!, author: t(d.quoteAuthor) } : c.quote,
      program: program.length ? program : c.program,
      family: family.length ? family : c.family,
      gallery: d.gallery?.length ? d.gallery : c.gallery,
      gifts: t(d.giftsText) ? { text: t(d.giftsText)! } : c.gifts,
      dressCode:
        t(d.dressCode) || d.dressColors?.length
          ? { text: t(d.dressCode) ?? c.dressCode?.text ?? '', colors: d.dressColors?.length ? d.dressColors : c.dressCode?.colors ?? [],
              // Le nuancier de la démo montre ses propres couleurs : il laisse la place à celles du client
              photos: d.dressColors?.length ? c.dressCode?.photos?.filter((p) => !p.includes('nuancier')) : c.dressCode?.photos,
              fabrics: c.dressCode?.fabrics,
            }
          : c.dressCode,
      // Traductions de la démo : elles ne correspondent plus au texte saisi
      translations: undefined,
      languages: { main: 'fr', offered: ['fr'] },
    },
  };
}

export default function LivePreview({ event }: { event: EventRecord }) {
  const [data, setData] = useState<LiveData>({});

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      // Uniquement la page de commande du même site
      if (e.origin !== window.location.origin || e.data?.type !== 'bi-live') return;
      setData(e.data.data as LiveData);
    }
    window.addEventListener('message', onMessage);
    // Prévient le formulaire que l'aperçu est prêt à recevoir la saisie
    window.parent?.postMessage({ type: 'bi-live-ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const merged = useMemo(() => merge(event, data), [event, data]);
  const plan = getPlan(data.plan ?? event.plan);
  const Template = getTemplate(merged.template).component;

  return (
    <InviteLangProvider main="fr" offered={['fr']}>
      <TemplateFonts template={merged.template} />
      <Watermark />
      <MusicPause />
      {/* key : un autre modèle repart de zéro (enveloppe, animations) */}
      <Template key={merged.template} event={merged} plan={plan} guest={null} preview />
      <FitNames key={`fit-${merged.template}`} hosts={merged.content.hosts} />
    </InviteLangProvider>
  );
}
