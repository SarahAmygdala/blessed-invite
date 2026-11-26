import Link from 'next/link';
import PhonePreview from '@/components/site/PhonePreview';
import PricingCards from '@/components/site/PricingCards';
import Faq from '@/components/site/Faq';
import Reveal from '@/components/invite/Reveal';
import { Champagne, EVENT_ILLUSTRATIONS, Envelope, FloralBranch, Rings } from '@/components/site/Illustrations';
import { EXTRA_PACKS, formatAr } from '@/lib/plans';
import { whatsappLink } from '@/lib/site';

const EVENT_TYPES = [
  { type: 'mariage', label: 'Mariage', sub: 'Le grand jour' },
  { type: 'anniversaire', label: 'Anniversaire', sub: '18, 30, 50 ans…' },
  { type: 'bapteme', label: 'Baptême', sub: 'Accueillir la vie' },
  { type: 'reussite', label: 'Réussite', sub: 'Diplôme, concours' },
  { type: 'fiancailles', label: 'Fiançailles', sub: 'La promesse' },
  { type: 'autre', label: 'Et bien plus', sub: 'Communion, retraite…' },
] as const;

const FEATURES = [
  { n: '01', title: 'Enveloppe & musique', text: 'Une enveloppe scellée au nom de chaque invité. Elle s’ouvre, votre chanson commence : l’émotion dès la première seconde.', plans: 'Toutes les offres' },
  { n: '02', title: 'Photos & dress code', text: 'Jusqu’à 5 photos en mosaïque, votre palette de couleurs et deux inspirations de tenue pour des invités parfaitement accordés.', plans: 'Toutes les offres' },
  { n: '03', title: 'Confirmation en direct', text: 'Chaque invité répond en un toucher depuis son lien personnel. Vous voyez qui vient, combien ils sont, qui n’a pas encore ouvert.', plans: 'RSVP · Premium' },
  { n: '04', title: 'Billet QR code', text: 'Un billet d’entrée unique par invité confirmé, scanné à la porte avec un simple téléphone. Aucun invité surprise.', plans: 'Premium' },
  { n: '05', title: 'Placement des tables', text: 'Attribuez une table à chacun : elle s’affiche sur son billet et vos hôtesses la voient au scan.', plans: 'Premium' },
  { n: '06', title: 'Partage WhatsApp', text: 'Un message prêt pour chaque invité, l’export Excel des réponses, et des modifications visibles instantanément.', plans: 'Toutes les offres' },
];

const STEPS = [
  { title: 'Choisissez', text: 'Votre modèle et l’offre qui vous ressemble.' },
  { title: 'Racontez', text: 'Noms, date, lieu, photos, dress code : tout en un formulaire.' },
  { title: 'Nous créons', text: 'Votre invitation sur mesure. Vous validez l’aperçu.' },
  { title: 'Partagez', text: 'Les liens partent sur WhatsApp, les réponses arrivent.' },
  { title: 'Célébrez', text: 'Billets scannés à l’entrée. Vous, vous profitez.' },
];

const MARQUEE = ['Mariage', 'Anniversaire', 'Baptême', 'Réussite', 'Fiançailles', 'Communion', 'Gala', 'Retraite'];

export default function Home() {
  return (
    <main>
      {/* ===== Hero ===== */}
      <section className="s-hero s-dark">
        <FloralBranch className="s-hero-floral s-hero-floral-l" size={260} />
        <FloralBranch className="s-hero-floral s-hero-floral-r" size={200} />
        <div className="s-wrap s-hero-grid">
          <div className="s-hero-text">
            <p className="s-kicker s-fade-up">Maison d’invitations digitales · Madagascar</p>
            <h1 className="s-fade-up" style={{ animationDelay: '0.15s' }}>
              Des invitations qui font <span className="s-gold-text">briller</span> vos plus beaux jours
            </h1>
            <p className="s-lead s-fade-up" style={{ animationDelay: '0.3s' }}>
              Enveloppe animée, musique, photos, dress code, confirmation de chaque invité et billet QR code pour l’entrée. Le luxe d’une belle invitation, la
              simplicité de WhatsApp.
            </p>
            <div className="s-hero-actions s-fade-up" style={{ animationDelay: '0.45s' }}>
              <Link href="/modeles" className="s-btn s-btn-gold">
                Découvrir les modèles
              </Link>
              <Link href="/offres" className="s-btn s-btn-ghost">
                Nos offres
              </Link>
            </div>
            <ul className="s-hero-points s-fade-up" style={{ animationDelay: '0.6s' }}>
              <li>Dès {formatAr(60000)}</li>
              <li>Sans application</li>
              <li>Prête en quelques jours</li>
            </ul>
          </div>

          <div className="s-hero-visual s-fade-in">
            <div className="s-halo" aria-hidden="true" />
            <PhonePreview src="/e/rina-et-tojo?g=RAKOTO2027" title="Exemple d’invitation de mariage" width={270} />
            <div className="s-float s-float-1">
              <span className="s-float-dot s-float-dot-green" />
              <div>
                <strong>Famille Rakoto</strong>
                <small>4 personnes confirmées</small>
              </div>
            </div>
            <div className="s-float s-float-2">
              <span className="s-float-icon">QR</span>
              <div>
                <strong>Billet validé</strong>
                <small>Table 3 · 18:42</small>
              </div>
            </div>
            <div className="s-float s-float-3">
              <span className="s-float-icon">♪</span>
              <small>Votre chanson</small>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Bandeau défilant ===== */}
      <div className="s-marquee" aria-hidden="true">
        <div className="s-marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>
              {m} <i />
            </span>
          ))}
        </div>
      </div>

      {/* ===== Événements ===== */}
      <section className="s-section">
        <div className="s-wrap">
          <Reveal className="s-section-head">
            <p className="s-kicker">Pour chaque célébration</p>
            <h2>Un écrin pour chaque moment béni</h2>
          </Reveal>
          <div className="s-types">
            {EVENT_TYPES.map((t, i) => {
              const Illu = EVENT_ILLUSTRATIONS[t.type];
              return (
                <Reveal key={t.type} delay={i * 80}>
                  <Link href={`/modeles?type=${t.type}`} className="s-type">
                    <Illu size={78} className="s-type-illu" />
                    <strong>{t.label}</strong>
                    <small>{t.sub}</small>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Expérience ===== */}
      <section className="s-section s-dark s-features-section">
        <div className="s-wrap">
          <Reveal className="s-section-head">
            <p className="s-kicker">L’expérience Blessed</p>
            <h2>Bien plus qu’une invitation</h2>
            <p className="s-lead">Tout ce qu’il faut pour recevoir vos invités avec élégance, du premier message jusqu’à la porte d’entrée.</p>
          </Reveal>
          <div className="s-features">
            {FEATURES.map((f, i) => (
              <Reveal key={f.n} delay={(i % 3) * 120} className="s-feature">
                <span className="s-feature-num">{f.n}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <span className="s-chip">{f.plans}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Étapes ===== */}
      <section className="s-section" id="comment-ca-marche">
        <div className="s-wrap">
          <Reveal className="s-section-head">
            <p className="s-kicker">Simple et rapide</p>
            <h2>Comment ça marche</h2>
          </Reveal>
          <ol className="s-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 120}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="s-steps-illu">
            <Envelope size={70} />
            <span className="s-steps-line" />
            <Rings size={70} />
            <span className="s-steps-line" />
            <Champagne size={70} />
          </Reveal>
        </div>
      </section>

      {/* ===== Offres ===== */}
      <section className="s-section s-dark" id="offres">
        <div className="s-wrap">
          <Reveal className="s-section-head">
            <p className="s-kicker">Tarifs</p>
            <h2>Trois offres, une même exigence</h2>
            <p className="s-lead">Un paiement unique par événement, sans abonnement.</p>
          </Reveal>
          <PricingCards />
          <p className="s-extra">
            Plus de 200 invités ? +{EXTRA_PACKS[0].guests} invitations pour {formatAr(EXTRA_PACKS[0].price)} · +{EXTRA_PACKS[1].guests} pour{' '}
            {formatAr(EXTRA_PACKS[1].price)}. <Link href="/offres">Comparer en détail →</Link>
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="s-section" id="faq">
        <div className="s-wrap">
          <Reveal className="s-section-head">
            <p className="s-kicker">Questions fréquentes</p>
            <h2>Vous vous demandez…</h2>
          </Reveal>
          <Faq />
        </div>
      </section>

      {/* ===== Appel final ===== */}
      <section className="s-wrap">
        <Reveal className="s-cta">
          <Champagne size={72} className="s-cta-illu" />
          <p className="s-kicker">Prêts à inviter ?</p>
          <h2>
            Créons ensemble <span className="s-gold-text">votre</span> invitation
          </h2>
          <p>Commandez en ligne en quelques minutes, ou écrivez-nous : nous répondons à toutes vos questions sur WhatsApp.</p>
          <div className="s-cta-actions">
            <Link href="/commander" className="s-btn s-btn-gold">
              Commander mon invitation
            </Link>
            <a href={whatsappLink('Bonjour, je souhaite créer une invitation digitale.')} className="s-btn s-btn-ghost" target="_blank" rel="noreferrer">
              Discuter sur WhatsApp
            </a>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
