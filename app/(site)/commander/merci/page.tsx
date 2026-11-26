import type { Metadata } from 'next';
import Link from 'next/link';
import { store } from '@/lib/store';
import { getPlan, formatAr } from '@/lib/plans';
import { EVENT_TYPE_LABELS } from '@/lib/format';
import { SITE, whatsappLink } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Commande reçue — Blessed Invite', robots: { index: false } };

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const order = ref ? await store.getOrderByRef(ref) : null;

  if (!order) {
    return (
      <main className="s-section">
        <div className="s-wrap s-thanks">
          <h1>Commande introuvable</h1>
          <p className="s-lead" style={{ margin: '0 auto 2rem' }}>
            Contactez-nous sur WhatsApp, nous retrouverons votre demande.
          </p>
          <a className="s-btn s-btn-gold" href={whatsappLink()} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </main>
    );
  }

  const plan = getPlan(order.plan);
  const message = `Bonjour Blessed Invite ! Je viens de passer la commande ${order.ref} (${plan.name}, ${EVENT_TYPE_LABELS[order.eventType]} de ${order.hosts.join(' & ')}, ${formatAr(order.total)}).`;

  return (
    <main className="s-section">
      <div className="s-wrap s-thanks">
        <p className="s-kicker">Merci {order.clientName} !</p>
        <h1>Votre commande est bien reçue</h1>
        <p className="s-lead" style={{ margin: '0 auto' }}>
          Conservez votre numéro de commande :
        </p>
        <div className="s-ref">{order.ref}</div>

        <div className="s-pay">
          <h2>Récapitulatif</h2>
          <p style={{ margin: 0 }}>
            Offre <strong>{plan.name}</strong> · {EVENT_TYPE_LABELS[order.eventType]} de {order.hosts.join(' & ')}
          </p>
          <p style={{ margin: '0.3rem 0 0', fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-deep)', fontWeight: 600 }}>
            Total : {formatAr(order.total)}
          </p>
          <div className="s-pay-methods">
            {SITE.paymentMethods.map((m) => (
              <div key={m.name} className="s-pay-method">
                <strong>{m.name}</strong>
                <span>{m.number}</span>
                <small>{m.holder}</small>
              </div>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)' }}>
            Indiquez la référence <strong>{order.ref}</strong> dans le motif du paiement. Attendez notre confirmation sur WhatsApp avant de payer si vous avez des
            questions.
          </p>
        </div>

        <div className="s-pay s-next">
          <h2>La suite</h2>
          <ol>
            <li>Envoyez-nous un message WhatsApp avec votre référence (bouton ci-dessous), ainsi que vos photos et votre musique préférée.</li>
            <li>Nous créons votre invitation sous {SITE.deliveryDays} jours ouvrés environ et vous envoyons l’aperçu.</li>
            <li>Vous validez, puis vous recevez votre espace personnel pour ajouter vos invités, leur envoyer leur invitation et suivre les réponses.</li>
          </ol>
        </div>

        <div className="s-cta-actions">
          <a className="s-btn s-btn-gold" href={whatsappLink(message)} target="_blank" rel="noreferrer">
            Envoyer ma référence sur WhatsApp
          </a>
          <Link className="s-btn s-btn-outline" href="/">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
