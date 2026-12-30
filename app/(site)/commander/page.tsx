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
  // Clés : « modèle:événement », « modèle » et « événement »
  for (const c of CATALOG) {
    if (!c.demoPath) continue;
    demos[`${c.template}:${c.type}`] = c.demoPath;
    demos[c.template] ??= c.demoPath;
    demos[c.type] ??= c.demoPath;
  }

  const templates = [
    ...Object.entries(TEMPLATES).map(([id, t]) => {
      // Vignette : l'affiche du modèle dans le catalogue (enveloppe fermée), s'il y en a une
      const c = CATALOG.find((x) => x.template === id && x.demoPath);
      const types = CATALOG.filter((x) => x.template === id && x.demoPath).map((x) => x.type as string);
      return { id, name: t.name, description: t.description, only: t.only, poster: c ? `/posters/${c.id}.webp` : undefined, catalogId: c?.id, style: c?.style, types, demo: c?.demoPath };
    }),
    { id: 'a-definir', name: 'Conseillez-moi', description: 'Nous vous proposons le modèle le plus adapté.' },
  ];

  return (
    <main className="s-order-page">
      <section className="s-wrap s-cat-head">
        <h1>
          Créons <span className="s-gold-text">votre</span> invitation
        </h1>
        <p>Environ 5 minutes. Aucun paiement maintenant.</p>
        {/* Comment ça se passe, en 3 temps */}
        <ol className="s-how">
          <li>
            <b>1</b>
            <span>
              <strong>Vous remplissez</strong> ce formulaire
            </span>
          </li>
          <li>
            <b>2</b>
            <span>
              <strong>Nous créons</strong> votre invitation et vous envoyons l’aperçu sur WhatsApp
            </span>
          </li>
          <li>
            <b>3</b>
            <span>
              <strong>Vous validez et payez</strong>, puis vous la partagez à vos invités
            </span>
          </li>
        </ol>
      </section>
      <div className="s-section" style={{ paddingTop: '1.6rem' }}>
      <div className="s-wrap">
        <OrderForm
          templates={templates}
          demos={demos}
          initial={{
            plan,
            template: sp.modele && sp.modele in TEMPLATES ? sp.modele : (TEMPLATES.elegance.only ?? []).includes(sp.type ?? 'mariage') ? 'elegance' : 'a-definir',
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
