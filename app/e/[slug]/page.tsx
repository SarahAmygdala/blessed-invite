import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { formatAr, getPlan } from '@/lib/plans';
import { paymentInfo } from '@/lib/payments';
import Watermark from '@/components/invite/Watermark';
import { getTemplate } from '@/lib/templates';
import TemplateFonts from '@/components/invite/TemplateFonts';
import FitNames from '@/components/invite/FitNames';
import MusicPause from '@/components/invite/MusicPause';
import { eventTitle, formatLongDate } from '@/lib/format';
import { accessFor } from '@/lib/accounts';
import ComingSoon from '@/components/invite/ComingSoon';
import { InviteLangProvider } from '@/components/invite/InviteLang';
import { eventLanguages } from '@/lib/i18n/invite';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await store.getEventBySlug(slug);
  if (!event) return {};
  // Pas encore publiée : l'aperçu du lien (WhatsApp, Facebook) ne dévoile rien
  if (event.status === 'draft' && !event.isDemo) return { title: 'Invitation bientôt disponible', robots: { index: false } };
  const title = `${eventTitle(event.content.hosts)} — ${event.content.headline}`;
  // Aperçu affiché quand le lien est partagé sur WhatsApp / Facebook
  return { title, description: `${formatLongDate(event.content.date)} · ${event.content.city}`, openGraph: { title } };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { g } = await searchParams;

  const event = await store.getEventBySlug(slug);
  if (!event) notFound();

  const plan = getPlan(event.plan);

  // Pas encore publiée : seuls le client connecté et l'admin voient l'aperçu ; les invités voient « bientôt disponible »
  const draft = event.status === 'draft' && !event.isDemo;
  if (draft && (await accessFor(event)).state !== 'ok') return <ComingSoon hosts={event.content.hosts} />;

  // Lien personnel : ?g=CODE. On vérifie que le code appartient bien à cet événement.
  let guest = null;
  if (plan.perGuestLinks && g) {
    const found = await store.getGuestByToken(g.toUpperCase());
    if (found && found.eventId === event.id) {
      guest = found;
      // Un aperçu du brouillon ne compte pas comme une ouverture par l'invité
      if (!found.openedAt && !draft) {
        guest = (await store.updateGuest(found.id, { openedAt: new Date().toISOString() })) ?? found;
      }
    }
  }

  // Aperçu d'une commande pas encore entièrement payée : filigrane « Blessed Invite » (retiré au paiement complet)
  let unpaid: number | null = null;
  if (draft) {
    const order = (await store.listOrders()).find((o) => o.eventId === event.id && o.status !== 'cancelled');
    const pay = order ? paymentInfo(order) : null;
    if (pay && pay.state !== 'paid') unpaid = pay.remaining;
  }

  const Template = getTemplate(event.template).component;
  const langs = eventLanguages(event.content);
  return (
    <>
      {draft && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: '#2e2b26', color: '#fff', textAlign: 'center', fontSize: 13, padding: '6px', fontFamily: 'var(--font-sans)' }}>
          {unpaid !== null
            ? `Aperçu réservé à vous — le filigrane disparaît après le paiement complet (reste ${formatAr(unpaid)})`
            : 'Aperçu réservé à vous — vos invités verront l’invitation sans filigrane après sa publication'}
        </div>
      )}
      {/* Tout aperçu (démo, brouillon) porte le filigrane ; une invitation publiée n'en a jamais */}
      {!guest && (!!event.isDemo || draft) && <Watermark label={unpaid !== null ? 'APERÇU NON PAYÉ' : 'APERÇU'} />}
      {/* Sans lien personnel, la démo et l'aperçu du brouillon montrent un formulaire RSVP d'exemple */}
      {/* Sélecteur FR · MG · EN pour les invités */}
      <InviteLangProvider main={langs.main} offered={langs.offered} offset={draft}>
        <TemplateFonts template={event.template} />
        <Template event={event} plan={plan} guest={guest} preview={!guest && (!!event.isDemo || draft)} />
        <FitNames hosts={event.content.hosts} />
        <MusicPause />
      </InviteLangProvider>
    </>
  );
}
