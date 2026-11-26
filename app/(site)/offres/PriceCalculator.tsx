'use client';
import Link from 'next/link';
import { useState } from 'react';
import { PLANS, extraGuestsOf, formatAr, packsFor, quote, type PlanId } from '@/lib/plans';

export default function PriceCalculator() {
  const [plan, setPlan] = useState<Exclude<PlanId, 'essentiel'>>('premium');
  const [count, setCount] = useState(150);

  const { packs100, packs200 } = packsFor(count);
  const total = quote(plan, packs100, packs200);
  const capacity = 200 + extraGuestsOf(packs100, packs200);

  return (
    <div className="s-calc">
      <div>
        <div className="s-options" style={{ marginBottom: '1.4rem' }}>
          {(['rsvp', 'premium'] as const).map((id) => (
            <label key={id} className={`s-option ${plan === id ? 'is-selected' : ''}`}>
              <input type="radio" name="calc-plan" checked={plan === id} onChange={() => setPlan(id)} />
              <strong>{PLANS[id].name}</strong>
              <span className="s-option-price">{formatAr(PLANS[id].price)}</span>
            </label>
          ))}
        </div>
        <label className="s-field">
          <span>Nombre d’invitations : {count}</span>
          <input type="range" min={10} max={800} step={10} value={count} onChange={(e) => setCount(Number(e.target.value))} />
          <small>Une invitation = un lien personnel (une personne, un couple ou une famille).</small>
        </label>
      </div>
      <div className="s-calc-total">
        <div className="s-kicker">Total estimé</div>
        <div className="s-price">{formatAr(total)}</div>
        <p style={{ margin: '0 0 1.2rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
          Offre {PLANS[plan].name} (200 incluses)
          {packs200 > 0 && ` + ${packs200} pack(s) de 200`}
          {packs100 > 0 && ` + ${packs100} pack(s) de 100`}
          <br />
          Jusqu’à {capacity} invitations
        </p>
        <Link href={`/commander?offre=${plan}&invitations=${count}`} className="s-btn s-btn-gold">
          Commander
        </Link>
      </div>
    </div>
  );
}
