'use client';
import { useEffect, useState } from 'react';

/** Compte à rebours en direct jusqu'au jour J (jours, heures, minutes). */
export default function Countdown({ date }: { date: string }) {
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Avant hydratation : on n'affiche rien de faux
  const diff = now === null ? null : Math.max(0, target - now);
  const d = diff === null ? '–' : Math.floor(diff / 86_400_000);
  const h = diff === null ? '–' : Math.floor((diff % 86_400_000) / 3_600_000);
  const m = diff === null ? '–' : Math.floor((diff % 3_600_000) / 60_000);

  if (diff === 0)
    return (
      <div className="db-count is-today" role="timer">
        <strong>C’est le grand jour ✨</strong>
      </div>
    );
  return (
    <div className="db-count" role="timer" aria-label={`${d} jours, ${h} heures et ${m} minutes avant le jour J`}>
      <div>
        <strong>{d}</strong>
        <span>jours</span>
      </div>
      <i aria-hidden="true">:</i>
      <div>
        <strong>{String(h).padStart(2, '0')}</strong>
        <span>heures</span>
      </div>
      <i aria-hidden="true">:</i>
      <div>
        <strong>{String(m).padStart(2, '0')}</strong>
        <span>min</span>
      </div>
    </div>
  );
}
