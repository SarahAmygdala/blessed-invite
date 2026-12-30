import Link from 'next/link';
import { PLANS, formatAr } from '@/lib/plans';

/** Les trois offres ; `night` : version pour les fonds sombres */
export default function PricingCards({ night = false }: { night?: boolean }) {
  return (
    <div className={`s-pricing ${night ? 'is-night' : ''}`}>
      {Object.values(PLANS).map((p) => (
        <div key={p.id} className={`s-price-card ${p.id === 'premium' ? 'is-featured' : ''}`}>
          {p.id === 'premium' && <span className="s-price-tag">Le plus complet</span>}
          <h3>{p.name}</h3>
          <p className="s-price-tagline">{p.tagline}</p>
          <div className="s-price">{formatAr(p.price)}</div>
          <ul>
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <Link href={`/commander?offre=${p.id}`} className={`s-btn ${p.id === 'premium' ? 's-btn-gold' : 's-btn-outline'}`}>
            Choisir {p.name}
          </Link>
        </div>
      ))}
    </div>
  );
}
