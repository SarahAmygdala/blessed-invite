import type { Metadata } from 'next';
import OrderForm from './OrderForm';
import { CATALOG } from '@/lib/catalog';
import { PLANS, packsFor, type PlanId } from '@/lib/plans';
import { TEMPLATE_META as TEMPLATES } from '@/lib/template-meta';

export const metadata: Metadata = {
  title: 'Commander mon invitation — Blessed Invite',
  description: 'Commandez votre invitation digitale en quelques minutes.',
};

type SP = { offre?: string; modele?: string; type?: string; invitations?: string };

export default async function OrderPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const plan: PlanId = sp.offre && sp.offre in PLANS ? (sp.offre as PlanId) : 'premium';
  const invitations = Number(sp.invitations) || 0;
  const packs = packsFor(invitations);

  // Démo à afficher dans l'aperçu selon le type d'événement choisi
  const demos: Record<string, string> = {};
  for (const c of CATALOG) if (c.demoPath && !demos[c.type]) demos[c.type] = c.demoPath;

  const templates = [
    ...Object.entries(TEMPLATES).map(([id, t]) => ({ id, name: t.name, description: t.description })),
    { id: 'a-definir', name: 'Conseillez-moi', description: 'Nous vous proposons le modèle le plus adapté.' },
  ];

  return (
    <main>
      <section className="s-page-hero s-dark">
        <div className="s-wrap" style={{ position: 'relative' }}>
          <p className="s-kicker s-fade-up">Commande</p>
          <h1 className="s-fade-up" style={{ animationDelay: '0.1s' }}>
            Créons <span className="s-gold-text">votre</span> invitation
          </h1>
          <p className="s-lead s-fade-up" style={{ animationDelay: '0.2s' }}>
            Remplissez ce formulaire en 5 minutes. Nous vous recontactons sur WhatsApp pour valider les détails et le paiement.
          </p>
        </div>
      </section>
      <div className="s-section" style={{ paddingTop: '3rem' }}>
      <div className="s-wrap">
        <OrderForm
          templates={templates}
          demos={demos}
          initial={{
            plan,
            template: sp.modele && sp.modele in TEMPLATES ? sp.modele : 'elegance',
            eventType: sp.type ?? 'mariage',
            packs100: packs.packs100,
            packs200: packs.packs200,
            guestEstimate: invitations || undefined,
          }}
        />
      </div>
      </div>
    </main>
  );
}
