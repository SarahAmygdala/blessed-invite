'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import DressCode from '@/components/invite/DressCode';
import Quote from '@/components/invite/Quote';
import Family from '@/components/invite/Family';
import SeeMore from '@/components/invite/SeeMore';
import FocusImg from '@/components/invite/FocusImg';
import ProgramIcon from '@/components/invite/ProgramIcon';
import { eventTitle } from '@/lib/format';
import { useInvite, useInviteText } from '@/components/invite/InviteLang';
import { storyTitle } from '@/lib/i18n/invite';
import type { EventContent } from '@/lib/types';
import type { TemplateProps } from '../types';
import { realPhotos } from '@/lib/photos';
import './minuit.css';

const IMG = '/templates/minuit';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** Lien « Ajouter à Google Agenda » (6 h de durée) */
function calendarUrl(c: EventContent) {
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 6 * 3600 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventTitle(c.hosts)} — ${c.headline}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: [c.venue.name, c.venue.address].filter(Boolean).join(', '),
    details: c.intro ?? '',
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const Img = ({ name, className }: { name: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={className} src={`${IMG}/${name}`} alt="" aria-hidden="true" loading="lazy" />
);

/** Petites icônes au trait (calendrier, horloge, repère) */
function Icon({ name }: { name: 'calendar' | 'clock' | 'pin' }) {
  const paths = {
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.3" />
      </>
    ),
  };
  return (
    <svg className="mn-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/** Ornement de titre : deux filets, deux volutes et une perle ; il se dessine à l'apparition */
function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg className={`mn-orn ${className}`} viewBox="0 0 180 18" aria-hidden="true">
      <path className="mn-orn-line" d="M6 9 H70 M110 9 H174" pathLength={1} />
      <path className="mn-orn-curl" d="M70 9 c4 -6 10 -6 12 0 M110 9 c-4 -6 -10 -6 -12 0" pathLength={1} />
      <circle cx="90" cy="9" r="2" />
    </svg>
  );
}

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let a = seed * 9301;
  return () => (a = (a * 9301 + 49297) % 233280) / 233280;
}

/** Poussière d'étoiles : petites lueurs dorées et bleutées qui montent doucement en scintillant */
function Stardust({ count = 30, seed = 3, className = '' }: { count?: number; seed?: number; className?: string }) {
  const rnd = seeded(seed);
  return (
    <span className={`mn-dust ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className={rnd() > 0.55 ? 'is-gold' : ''}
          style={
            {
              left: `${(rnd() * 100).toFixed(1)}%`,
              top: `${(8 + rnd() * 90).toFixed(1)}%`,
              '--s': `${(2 + rnd() * 3.2).toFixed(1)}px`,
              '--dur': `${(6 + rnd() * 8).toFixed(2)}s`,
              '--delay': `${(-rnd() * 12).toFixed(2)}s`,
              '--dx': `${((rnd() - 0.5) * 60).toFixed(0)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Étoiles à quatre branches qui scintillent, à des endroits précis (en % du décor) ou au hasard */
function Twinkles({ spots, count = 8, seed = 5, className = '' }: { spots?: [number, number, number?][]; count?: number; seed?: number; className?: string }) {
  const rnd = seeded(seed);
  const list = spots ?? Array.from({ length: count }, () => [4 + rnd() * 92, 4 + rnd() * 92] as [number, number]);
  return (
    <span className={`mn-twinkles ${className}`} aria-hidden="true">
      {list.map(([x, y, s], i) => (
        <i
          key={i}
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              '--s': `${s ?? Math.round(12 + rnd() * 16)}px`,
              '--dur': `${(2.4 + rnd() * 2.8).toFixed(2)}s`,
              '--delay': `${(rnd() * 4).toFixed(2)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Pluie d'étoiles quand l'invité répond « oui » : elles jaillissent du centre puis retombent */
function StarBurst({ seed }: { seed: number }) {
  const rnd = seeded(seed);
  return (
    <div className="mn-burst" aria-hidden="true">
      <Img name="flare.webp" className="mn-burst-flare" />
      {Array.from({ length: 70 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const r = 120 + rnd() * 260;
        return (
          <i
            key={i}
            className={rnd() > 0.5 ? 'is-gold' : ''}
            style={
              {
                '--x': `${(Math.cos(a) * r).toFixed(0)}px`,
                '--y': `${(Math.sin(a) * r * 0.8 - 40).toFixed(0)}px`,
                '--s': `${Math.round(8 + rnd() * 16)}px`,
                '--dur': `${(1.8 + rnd() * 1.6).toFixed(2)}s`,
                '--delay': `${(rnd() * 0.35).toFixed(2)}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/**
 * Horloge de minuit, dessinée : cadran nuit, chiffres romains, aiguilles ciselées arrêtées à minuit moins cinq.
 * Quand elle apparaît, les aiguilles tournent jusqu'à leur place ; la trotteuse avance ensuite seconde après seconde.
 */
function MagicClock() {
  return (
    <div className="mn-clock">
      <Img name="flare.webp" className="mn-clock-flare" />
      <svg className="mn-clock-svg" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id="mn-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#aebbd6" />
            <stop offset="0.5" stopColor="#f3f6fc" />
            <stop offset="0.7" stopColor="#8796b6" />
            <stop offset="1" stopColor="#e9eef8" />
          </linearGradient>
          <radialGradient id="mn-face" cx="0.5" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#24427f" />
            <stop offset="0.7" stopColor="#0f2350" />
            <stop offset="1" stopColor="#081633" />
          </radialGradient>
          <radialGradient id="mn-gem" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#bcd3fb" />
            <stop offset="1" stopColor="#5a7fc4" />
          </radialGradient>
        </defs>
        {/* Couronne de perles autour du cadran */}
        <g className="mn-clock-pearls">
          {Array.from({ length: 48 }, (_, i) => {
            const a = (i / 48) * Math.PI * 2;
            return <circle key={i} cx={(100 + Math.sin(a) * 95).toFixed(2)} cy={(100 - Math.cos(a) * 95).toFixed(2)} r={i % 4 === 0 ? 1.9 : 1.1} />;
          })}
        </g>
        <circle cx="100" cy="100" r="89" fill="url(#mn-face)" stroke="url(#mn-silver)" strokeWidth="3.2" />
        <circle cx="100" cy="100" r="83" fill="none" stroke="rgba(214,226,250,0.45)" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="52" fill="none" stroke="rgba(214,226,250,0.22)" strokeWidth="0.6" strokeDasharray="1 3" />
        {/* Graduations */}
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const big = i % 5 === 0;
          const r1 = big ? 75 : 78.5;
          return (
            <line
              key={i}
              x1={(100 + Math.sin(a) * r1).toFixed(2)}
              y1={(100 - Math.cos(a) * r1).toFixed(2)}
              x2={(100 + Math.sin(a) * 81).toFixed(2)}
              y2={(100 - Math.cos(a) * 81).toFixed(2)}
              stroke={big ? '#f1d9a8' : 'rgba(214,226,250,0.55)'}
              strokeWidth={big ? 1.4 : 0.6}
            />
          );
        })}
        {/* Chiffres romains */}
        {ROMAN.map((r, i) => {
          const a = ((i + 1) / 12) * Math.PI * 2;
          return (
            <text key={r} className="mn-clock-num" x={(100 + Math.sin(a) * 64).toFixed(2)} y={(100 - Math.cos(a) * 64 + 3.6).toFixed(2)} textAnchor="middle">
              {r}
            </text>
          );
        })}
        {/* Aiguilles : heures, minutes, trotteuse */}
        <g className="mn-hand mn-hand-h" style={{ '--a': '357.5deg' } as React.CSSProperties}>
          <path d="M100 108 L97.6 98 Q95.5 84 100 60 Q104.5 84 102.4 98 Z" fill="url(#mn-silver)" />
          <circle cx="100" cy="76" r="3.4" fill="none" stroke="url(#mn-silver)" strokeWidth="1.3" />
        </g>
        <g className="mn-hand mn-hand-m" style={{ '--a': '330deg' } as React.CSSProperties}>
          <path d="M100 110 L98.8 98 L98.4 40 L100 26 L101.6 40 L101.2 98 Z" fill="url(#mn-silver)" />
          <path d="M100 44 L103.4 50 L100 56 L96.6 50 Z" fill="#f1d9a8" />
        </g>
        <g className="mn-hand mn-hand-s">
          <line x1="100" y1="116" x2="100" y2="24" stroke="#f1d9a8" strokeWidth="0.7" />
          <circle cx="100" cy="112" r="2.2" fill="#f1d9a8" />
        </g>
        <circle cx="100" cy="100" r="5" fill="url(#mn-gem)" stroke="#fff" strokeWidth="0.8" />
      </svg>
      <span className="mn-pendulum" aria-hidden="true">
        <i />
      </span>
    </div>
  );
}

/** Compte à rebours : quatre nombres de cristal séparés par un espace */
function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && target <= now) return <p className="mn-today">{t.today}</p>;
  const diff = Math.max(0, target - (now ?? target));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="mn-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u, i) => (
        <div key={u.l} className="mn-cd-unit" style={{ '--i': i } as React.CSSProperties}>
          <span key={now === null ? 'x' : u.v} className="mn-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="mn-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Diaporama plein écran : chaque photo occupe tout l'écran, la suivante arrive en fondu avec un lent zoom.
 * Défile seul quand il est à l'écran (pause au survol), se balaie du doigt, flèches et points pour naviguer.
 * En écran large, la photo est montrée entière sur un fond flou de la même photo (les visages ne sont jamais coupés).
 */
function Slideshow({ photos, focus, title }: { photos: string[]; focus?: Record<string, string>; title: string }) {
  const { t } = useInviteText();
  const [cur, setCur] = useState(0);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const running = n > 1 && seen && !hover;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setCur((v) => (v + 1) % n), 6000);
    return () => clearTimeout(id);
  }, [cur, n, running]);
  const go = (d: number) => setCur((v) => (v + d + n) % n);
  const pad = (v: number) => String(v).padStart(2, '0');
  const chevron = (d: 'l' | 'r') => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d === 'l' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  );
  return (
    <section
      ref={ref}
      className={`mn-show ${seen ? 'is-seen' : ''}`}
      aria-roledescription="carousel"
      aria-label={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      {photos.map((p, k) => (
        <div key={p} className={`mn-show-slide ${k === cur ? 'is-active' : ''}`} aria-hidden={k !== cur}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mn-show-bg" src={p} alt="" loading="lazy" />
          <FocusImg className="mn-show-img" src={p} focus={focus?.[p]} anchor={[0.5, 0.42]} fallback="50% 30%" loading="lazy" />
        </div>
      ))}
      <span className="mn-show-veil" aria-hidden="true" />
      <Stardust count={16} seed={71} />
      <Reveal className="mn-show-head">
        <h2 className="mn-title mn-title-light"><Words text={title} /></h2>
        <Ornament className="is-gold" />
      </Reveal>
      {n > 1 && (
        <>
          <button type="button" className="mn-show-arrow is-prev" onClick={() => go(-1)} aria-label={t.prevPhoto}>
            {chevron('l')}
          </button>
          <button type="button" className="mn-show-arrow is-next" onClick={() => go(1)} aria-label={t.nextPhoto}>
            {chevron('r')}
          </button>
          <div className="mn-show-foot">
            <span className="mn-show-count">
              {pad(cur + 1)}
              <i aria-hidden="true" />
              {pad(n)}
            </span>
            <div className="mn-show-dots">
              {photos.map((p, k) => (
                <button key={p} type="button" className={k === cur ? 'is-active' : ''} onClick={() => setCur(k)} aria-label={`${k + 1} / ${n}`} aria-current={k === cur}>
                  <i key={k === cur ? `on-${cur}` : 'off'} style={{ animationPlayState: running ? 'running' : 'paused' }} />
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

/** Titre animé mot à mot : chaque mot monte derrière un cache, l'un après l'autre (quand sa section apparaît) */
function Words({ text }: { text: string }) {
  const words = text.split(' ').filter(Boolean);
  // L'espace reste hors du mot animé (dans un bloc en ligne, il serait avalé)
  return (
    <>
      {words.flatMap((w, i) => [
        i > 0 ? ' ' : null,
        <span key={i} className="mn-w">
          <span style={{ '--w': i } as React.CSSProperties}>{w}</span>
        </span>,
      ])}
    </>
  );
}

/**
 * Mouvement lié au défilement : chaque élément [data-sp] reçoit --sp, de -1 (sous l'écran) à 1 (au-dessus),
 * que le CSS utilise pour les décors en parallaxe. Rien si l'utilisateur préfère réduire les animations.
 */
function useScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.tpl-minuit [data-sp]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
        el.style.setProperty('--sp', p.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
}

/**
 * Socle de la boule de cristal, dessiné : coupe, col et pied tournés en étain sombre aux reflets d'argent,
 * avec la tache de lumière que la boule concentre sur le pied et l'ombre portée.
 */
function OrbStand() {
  return (
    <svg className="mn-orb-stand" viewBox="0 0 200 84" aria-hidden="true">
      <defs>
        <linearGradient id="mn-pewter" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141924" />
          <stop offset="0.16" stopColor="#3d465a" />
          <stop offset="0.33" stopColor="#aab4c8" />
          <stop offset="0.41" stopColor="#eef2f9" />
          <stop offset="0.5" stopColor="#7f899e" />
          <stop offset="0.72" stopColor="#2a3142" />
          <stop offset="0.88" stopColor="#4a5468" />
          <stop offset="1" stopColor="#11151f" />
        </linearGradient>
        <linearGradient id="mn-pewter-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <radialGradient id="mn-caustic" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#dbe8ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#9fbcf0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mn-contact" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Ombre portée sur la table */}
      <ellipse cx="100" cy="78" rx="92" ry="6" fill="url(#mn-contact)" />
      {/* Pied : plateau, épaisseur, moulure */}
      <path d="M24 66 L176 66 L176 71 Q100 78 24 71 Z" fill="url(#mn-pewter)" />
      <path d="M24 66 L176 66 L176 71 Q100 78 24 71 Z" fill="url(#mn-pewter-shade)" />
      <path d="M58 46 L142 46 C152 52 168 58 176 66 L24 66 C32 58 48 52 58 46 Z" fill="url(#mn-pewter)" />
      <path d="M58 46 L142 46 C152 52 168 58 176 66 L24 66 C32 58 48 52 58 46 Z" fill="url(#mn-pewter-shade)" opacity="0.6" />
      <path d="M24 66 L176 66" stroke="rgba(235,241,250,0.55)" strokeWidth="0.6" />
      {/* Lumière concentrée par la boule sur le pied */}
      <ellipse className="mn-orb-caustic" cx="100" cy="56" rx="30" ry="4.2" fill="url(#mn-caustic)" />
      {/* Col */}
      <path d="M74 33 L126 33 L122 46 L78 46 Z" fill="url(#mn-pewter)" />
      <path d="M74 33 L126 33 L122 46 L78 46 Z" fill="url(#mn-pewter-shade)" opacity="0.5" />
      <rect x="70" y="44" width="60" height="3" rx="1.5" fill="url(#mn-pewter)" />
      {/* Coupe : la face avant passe devant le bas de la boule */}
      <path d="M46 8 C48 25 70 34 100 34 C130 34 152 25 154 8 A54 7 0 0 1 46 8 Z" fill="url(#mn-pewter)" />
      <path d="M46 8 C48 25 70 34 100 34 C130 34 152 25 154 8 A54 7 0 0 1 46 8 Z" fill="url(#mn-pewter-shade)" />
      <path d="M46 8 A54 7 0 0 0 154 8" fill="none" stroke="rgba(240,245,252,0.85)" strokeWidth="0.8" />
      <path d="M52 19 C64 27 80 30 100 30 C120 30 136 27 148 19" fill="none" stroke="rgba(235,241,250,0.35)" strokeWidth="0.6" />
    </svg>
  );
}

/** Positions (en % de l'illustration de nuit) des cristaux suspendus, des fleurs de cristal et des lumières de la branche */
const NIGHT_SPARKS: [number, number, number?][] = [
  [14.3, 22.6, 26],
  [25.3, 15.2, 18],
  [78.1, 16.3, 18],
  [85.9, 23.4, 28],
  [91, 29.9, 16],
  [7.4, 84.6, 30],
  [92.4, 84.6, 30],
  [22, 5.5, 12],
  [48, 2.6, 12],
  [66, 4.4, 12],
  [36, 7.8, 10],
];

/**
 * Modèle « Minuit » (mariage) : un conte de fées en bleu nuit et cristal.
 * Le rideau de scène s'ouvre sur l'invitation ; la nuit est traversée de poussière d'étoiles et d'étoiles filantes,
 * les prénoms s'écrivent à la main, une horloge de minuit compte les jours, le programme se lit en chapitres,
 * et une pluie d'étoiles salue chaque « oui ». Les sections vides sont masquées.
 */
export default function MinuitPage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [burst, setBurst] = useState(0);
  useScrollMotion();

  const title = eventTitle(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const heroPhoto = photos.find((p) => !p.toLowerCase().endsWith('.svg'));
  const cal = d.calendar(c.date);

  function startMusic() {
    const a = audioRef.current;
    if (!a) return;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }
  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) startMusic();
    else {
      a.pause();
      setPlaying(false);
    }
  }
  const onAnswered = (status: string) => {
    if (status === 'yes') setBurst((b) => b + 1);
  };

  return (
    <main className="tpl-minuit">
      {/* Ouverture : le rideau de scène, qu'on touche pour l'ouvrir sur la lumière */}
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        hint={t.curtainHint}
        decoration={
          <>
            <span className="mn-env-beam" />
            <Stardust count={26} seed={2} />
            <Twinkles count={9} seed={13} />
            <span className="mn-env-once">{t.onceUpon}…</span>
            <Img name="flare.webp" className="mn-env-flare" />
          </>
        }
      />

      {burst > 0 && <StarBurst key={burst} seed={burst + 7} />}

      {c.musicUrl && (
        <>
          <audio ref={audioRef} src={c.musicUrl} loop preload="auto" />
          <button className={`music-btn ${playing ? 'is-playing' : ''}`} onClick={toggleMusic} title={c.musicTitle} aria-label={playing ? t.musicOff : t.musicOn}>
            <span />
            <span />
            <span />
          </button>
        </>
      )}

      {/* Accueil : la nuit bleue, la branche aux lumières dorées et les cristaux suspendus qui scintillent,
          le miroir magique avec la photo, les prénoms qui s'écrivent */}
      <section className="mn-hero">
        <span className="mn-hero-blur" aria-hidden="true" />
        <div className="mn-hero-art" aria-hidden="true">
          <Img name="night.webp" className="mn-hero-img" />
          <Twinkles spots={NIGHT_SPARKS} seed={4} />
          <span className="mn-horizon" />
          <Img name="flare.webp" className="mn-hero-flare" />
        </div>
        <Stardust count={34} seed={9} />
        <span className="mn-shooting" aria-hidden="true" />
        <span className="mn-shooting is-late" aria-hidden="true" />
        <h1 className="sr-only">{title}</h1>
        <div className="mn-hero-content">
          <p className="mn-once mn-in" style={{ '--i': 0 } as React.CSSProperties}>
            {t.onceUpon}
          </p>
          {heroPhoto && (
            <div className="mn-mirror mn-in" style={{ '--i': 1 } as React.CSSProperties}>
              <div className="mn-mirror-glass">
                <FocusImg src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.38]} fallback="50% 30%" aria-hidden="true" fetchPriority="high" />
                <span className="mn-mirror-shine" />
              </div>
            </div>
          )}
          <p className="mn-names">
            {c.hosts.map((h, i) => (
              <span key={i} className="mn-names-row">
                {i > 0 && <span className="mn-amp mn-in" style={{ '--i': 2 + i * 1.2 } as React.CSSProperties}>&amp;</span>}
                <span className="mn-write" style={{ '--i': 2 + i * 1.4 } as React.CSSProperties}>
                  {h}
                </span>
              </span>
            ))}
          </p>
          {c.headline && (
            <p className="mn-headline mn-in" style={{ '--i': 5 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <p className="mn-hero-date mn-in" style={{ '--i': 6 } as React.CSSProperties}>
            <span>{d.long(c.date)}</span>
          </p>
        </div>
        <a className="mn-scroll mn-in" style={{ '--i': 7.5 } as React.CSSProperties} href="#mn-hello">
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Mot d'accueil : papier bleu pâle aux fleurs et papillons, trois infos */}
      <section data-sp className="mn-sec mn-paper mn-flowers" id="mn-hello">
        <Img name="flowers-tl.webp" className="mn-flower mn-flower-tl" />
        <Img name="flowers-br.webp" className="mn-flower mn-flower-br" />
        <div className="mn-inner">
          <Reveal>
            <h2 className="mn-title"><Words text={t.dearGuests} /></h2>
            <Ornament />
            {c.hostsFull?.some(Boolean) && <p className="mn-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
            {c.intro && <p className="mn-intro mn-intro-lead">{c.intro}</p>}
          </Reveal>
          <Reveal className="mn-facts">
            <div className="mn-fact" style={{ '--i': 0 } as React.CSSProperties}>
              <span className="mn-gem-icon">
                <Icon name="calendar" />
              </span>
              <span className="mn-fact-label">{d.dayName(c.date)}</span>
              <span className="mn-fact-value">{d.dayMonthYear(c.date)}</span>
            </div>
            <div className="mn-fact" style={{ '--i': 1 } as React.CSSProperties}>
              <span className="mn-gem-icon">
                <Icon name="clock" />
              </span>
              <span className="mn-fact-label">{t.at}</span>
              <span className="mn-fact-value">{d.time(c.date)}</span>
            </div>
            <div className="mn-fact" style={{ '--i': 2 } as React.CSSProperties}>
              <span className="mn-gem-icon">
                <Icon name="pin" />
              </span>
              <span className="mn-fact-label">{c.city || t.venue}</span>
              <span className="mn-fact-value">{c.venue.name}</span>
            </div>
          </Reveal>
          {c.quote?.text && (
            <Reveal className="mn-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          )}
        </div>
      </section>

      {/* Horloge de minuit : la date, puis le temps qui reste, sur la nuit étoilée */}
      <section data-sp className="mn-sec mn-night mn-clock-sec">
        <Stardust count={22} seed={17} />
        <Twinkles count={7} seed={23} className="is-soft" />
        <div className="mn-inner">
          <Reveal className="mn-std">
            <p className="mn-std-kicker">{t.beforeMidnight}</p>
            <MagicClock />
            <p className="mn-std-date">
              <span className="mn-std-day">{d.dayName(c.date)}</span>
              <span className="mn-std-big">
                {cal.day} {cal.monthName} {cal.year}
              </span>
              <span className="mn-std-time">
                {d.time(c.date)} · {c.venue.name}
              </span>
            </p>
            <Countdown date={c.date} />
            <a className="mn-btn mn-btn-ghost" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              <Icon name="calendar" />
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos : diaporama plein écran, les photos se succèdent en fondu avec un lent zoom */}
      {photos.length > 0 && <Slideshow photos={photos} focus={c.photoFocus} title={t.moments(c.hosts.length > 1)} />}

      {/* Programme : le conte en chapitres, reliés par un fil d'or où court une étincelle */}
      {c.program.length > 0 && (
        <section data-sp className="mn-sec mn-night mn-program-sec">
          <Stardust count={20} seed={31} />
          <div className="mn-inner mn-inner-program">
            <Reveal>
              <p className="mn-kicker mn-kicker-light">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="mn-title mn-title-light"><Words text={t.theProgram} /></h2>
              <Ornament className="is-gold" />
            </Reveal>
            <div className="mn-chapters">
              <span className="mn-thread" aria-hidden="true">
                <i />
              </span>
              {c.program.map((p, i) => (
                <Reveal key={`${p.time}-${p.title}-${i}`} delay={i * 90} className={`mn-chapter ${i % 2 ? 'is-right' : 'is-left'}`}>
                  <span className="mn-chapter-star" aria-hidden="true" />
                  <div className="mn-chapter-card">
                    <span className="mn-chapter-no">
                      {t.chapter} {ROMAN[i] ?? i + 1}
                    </span>
                    {p.icon && (
                      <span className="mn-chapter-icon" aria-hidden="true">
                        <ProgramIcon name={p.icon} size={18} strokeWidth={1.4} />
                      </span>
                    )}
                    <span className="mn-chapter-time">{p.time}</span>
                    <span className="mn-chapter-title">{p.title}</span>
                    {p.place && <span className="mn-chapter-place">{p.place}</span>}
                    {p.description && <span className="mn-chapter-desc">{p.description}</span>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section data-sp className="mn-sec mn-paper">
          <div className="mn-inner">
            <Reveal>
              <h2 className="mn-title"><Words text={t.families(c.hosts.length > 1)} /></h2>
              <Ornament />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire : comme les pages d'un livre de contes, avec une lettrine */}
      {c.story && c.story.length > 0 && (
        <section data-sp className="mn-sec mn-paper mn-flowers mn-story-sec">
          <Img name="flowers-tr.webp" className="mn-flower mn-flower-tr" />
          <Img name="flowers-bl.webp" className="mn-flower mn-flower-bl" />
          <div className="mn-inner">
            <Reveal>
              <h2 className="mn-title"><Words text={storyTitle(event.type, c.hosts, lang)} /></h2>
              <Ornament />
            </Reveal>
            <SeeMore maxHeight={520}>
              <div className="story">
                {c.story.map((s, i) => (
                  <Reveal key={i} delay={i * 120} className="story-item">
                    {s.title && <h3>{s.title}</h3>}
                    <p>{s.text}</p>
                  </Reveal>
                ))}
              </div>
            </SeeMore>
          </div>
        </section>
      )}

      {/* Lieu : la carte apparaît dans une boule de cristal posée sur un socle d'argent, sur la nuit */}
      <section data-sp className="mn-sec mn-night mn-venue-sec">
        <Stardust count={22} seed={61} />
        <Twinkles count={6} seed={67} className="is-soft" />
        <div className="mn-inner">
          <Reveal>
            <p className="mn-kicker mn-kicker-light">{c.city || t.venue}</p>
            <h2 className="mn-title mn-title-light"><Words text={t.venue} /></h2>
            <Ornament className="is-gold" />
          </Reveal>
          <Reveal delay={120} className="mn-orb-reveal">
            <div
              className="mn-orb"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
                e.currentTarget.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty('--mx', '0');
                e.currentTarget.style.setProperty('--my', '0');
              }}
            >
              <span className="mn-orb-ambient" aria-hidden="true" />
              <div className="mn-orb-ball">
                <div className="mn-orb-glass">
                  <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="eager" referrerPolicy="no-referrer-when-downgrade" />
                  {/* Brume : épaisse à l'arrivée, elle se dissipe et révèle la carte, puis continue de tourner doucement */}
                  <span className="mn-orb-mist" aria-hidden="true" />
                </div>
                {/* Épaisseur du verre, lumière de bord, reflet de fenêtre : la carte reste manipulable au travers */}
                <span className="mn-orb-tint" aria-hidden="true" />
                <span className="mn-orb-rim" aria-hidden="true" />
                <span className="mn-orb-spec" aria-hidden="true" />
                <span className="mn-orb-spec2" aria-hidden="true" />
              </div>
              <OrbStand />
            </div>
          </Reveal>
          <Reveal delay={240} className="mn-venue-card">
            <span className="mn-venue-pin" aria-hidden="true">
              <Icon name="pin" />
            </span>
            <p className="mn-venue">{c.venue.name}</p>
            <p className="mn-venue-address">{c.venue.address}</p>
            <a className="mn-btn" href={mapsLink} target="_blank" rel="noreferrer">
              <Icon name="pin" />
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue : la pièce de cristal flotte à côté */}
      {c.dressCode && (
        <section data-sp className="mn-sec mn-paper section-dress mn-dress-sec">
          <Img name="queen.webp" className="mn-queen" />
          <div className="mn-inner">
            <Reveal>
              <p className="mn-kicker">{t.dressWanted}</p>
              <h2 className="mn-title"><Words text={t.dressCode} /></h2>
              <Ornament />
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux et réponse : cartes de porcelaine sur la nuit ; le point d'interrogation de verre attend la réponse */}
      <section data-sp className="mn-sec mn-night mn-rsvp-sec" id="rsvp">
        <Stardust count={26} seed={41} />
        <Twinkles count={6} seed={43} className="is-soft" />
        <div className="mn-inner">
          {c.gifts && (
            <Reveal className="mn-card mn-gift">
              <h2 className="mn-title"><Words text={t.gifts} /></h2>
              <Ornament />
              <p className="mn-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          )}
          <Reveal className="mn-card mn-rsvp" delay={120}>
            <Img name="question.webp" className="mn-question" />
            <h2 className="mn-title"><Words text={plan.rsvp ? t.rsvpLong : t.question} /></h2>
            <Ornament />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="mn-muted">
                {t.before} {d.long(c.rsvpDeadline)}
              </p>
            )}
            {plan.rsvp && guest ? (
              <RsvpForm
                token={guest.token}
                guestName={guest.name}
                maxSeats={guest.maxSeats}
                initialStatus={guest.status}
                initialSeats={guest.seatsConfirmed}
                initialMessage={guest.message}
                deadlinePassed={deadlinePassed}
                deadlineLabel={c.rsvpDeadline ? d.long(c.rsvpDeadline) : undefined}
                ticketEnabled={plan.qrTicket}
                table={plan.tables ? guest.table : undefined}
                onAnswered={onAnswered}
              />
            ) : plan.rsvp && preview ? (
              <>
                <p className="rsvp-preview-note">{t.previewNote}</p>
                <RsvpForm
                  token="APERCU"
                  guestName={t.exampleGuest}
                  maxSeats={2}
                  initialStatus="pending"
                  initialSeats={0}
                  deadlinePassed={false}
                  deadlineLabel={c.rsvpDeadline ? d.long(c.rsvpDeadline) : undefined}
                  ticketEnabled={plan.qrTicket}
                  preview
                  onAnswered={onAnswered}
                />
              </>
            ) : plan.rsvp ? (
              <p className="mn-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="mn-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : le rideau de scène, les prénoms en lumière */}
      <footer className="mn-closing">
        <span className="mn-closing-curtain" aria-hidden="true" />
        <Stardust count={24} seed={51} />
        <div className="mn-inner">
          <Reveal className="mn-closing-reveal">
            <Img name="flare.webp" className="mn-closing-flare" />
            <p className="mn-closing-text">{c.closing ?? t.closing}</p>
            <p className="mn-closing-name">
              {c.hosts.map((h, i) => (
                <span key={i}>
                  {i > 0 && <span className="mn-closing-amp">&amp;</span>}
                  {h}
                </span>
              ))}
            </p>
            <p className="mn-closing-date">{d.dots(c.date)}</p>
          </Reveal>
        </div>
        <p className="mn-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
