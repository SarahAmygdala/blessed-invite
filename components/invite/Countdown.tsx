'use client';
import { useEffect, useState } from 'react';
import { useInviteText } from './InviteLang';

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    jours: Math.floor(ms / 86400000),
    heures: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    secondes: Math.floor((ms / 1000) % 60),
  };
}

export default function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  // Rendu vide côté serveur pour éviter un écart d'heure à l'hydratation.
  const [left, setLeft] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setLeft(diff(target));
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (left && target <= Date.now()) return <p className="countdown-done">{t.today}</p>;

  return (
    <div className="countdown" aria-label={t.countdownAria}>
      {(['jours', 'heures', 'minutes', 'secondes'] as const).map((k) => (
        <div key={k} className="countdown-cell">
          {/* key = valeur : le chiffre est recréé à chaque changement, ce qui permet aux modèles de l'animer */}
          <span key={left ? left[k] : '-'} className="countdown-num">
            {left ? String(left[k]).padStart(2, '0') : '--'}
          </span>
          <span className="countdown-label">{t.countdown[k]}</span>
        </div>
      ))}
    </div>
  );
}
