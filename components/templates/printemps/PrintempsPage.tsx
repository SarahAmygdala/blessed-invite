'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import Gallery from '@/components/invite/Gallery';
import DressCode from '@/components/invite/DressCode';
import Quote from '@/components/invite/Quote';
import Family from '@/components/invite/Family';
import FocusImg from '@/components/invite/FocusImg';
import SeeMore from '@/components/invite/SeeMore';
import ProgramIcon from '@/components/invite/ProgramIcon';
import FallingPetals from '@/components/invite/FallingPetals';
import { eventTitle } from '@/lib/format';
import { useInvite, useInviteText } from '@/components/invite/InviteLang';
import { storyTitle } from '@/lib/i18n/invite';
import type { EventContent, ProgramItem } from '@/lib/types';
import type { TemplateProps } from '../types';
import { realPhotos } from '@/lib/photos';
import './printemps.css';

const IMG = '/templates/printemps';
/** Fleurs des champs à l'aquarelle qui tombent doucement */
const BLOOMS = [1, 2, 3, 4].map((n) => `${IMG}/bloom-${n}.webp`);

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

type Art = 'arch' | 'roses-top' | 'roses-bottom' | 'crest' | 'garland';
/** Aquarelle détourée, placée par sa classe CSS */
const Pic = ({ art, className = '', eager = false }: { art: Art; className?: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`pr-art ${className}`} src={`${IMG}/${art}.webp`} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} decoding="async" />
);

/** Filet de section : la guirlande au nœud rose */
const Garland = ({ className = '' }: { className?: string }) => <Pic art="garland" className={`pr-garland ${className}`} />;

/** Prénoms, l'un sous l'autre, reliés par une esperluette */
function Names({ hosts, className = '' }: { hosts: string[]; className?: string }) {
  return (
    <p className={`pr-names ${className}`}>
      {hosts.map((h, i) => (
        <span key={h + i} className="pr-name">
          {i > 0 && <span className="pr-amp">&amp;</span>}
          {h}
        </span>
      ))}
    </p>
  );
}

/** Initiales des prénoms (deux au plus) */
const initials = (hosts: string[]) => hosts.map((h) => h.trim().charAt(0).toUpperCase()).filter(Boolean).slice(0, 2);

/**
 * Monogramme : médaillon à double filet (rose et lavande) qui se dessine, petites perles en haut et en bas,
 * initiales en Bodoni italique qui se chevauchent en diagonale (la première en bleu, la seconde en rose),
 * séparées par un halo crème qui donne l'effet entrelacé.
 */
function Monogram({ hosts, className = '' }: { hosts: string[]; className?: string }) {
  const [a, b] = initials(hosts);
  return (
    <span className={`pr-mono ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <circle className="pr-mono-ring" cx="60" cy="60" r="55" pathLength={1} />
        <circle className="pr-mono-ring pr-mono-ring-2" cx="60" cy="60" r="50.5" pathLength={1} />
        <path className="pr-mono-pearl" d="M60 1.5l2.2 3.5-2.2 3.5-2.2-3.5z M60 111.5l2.2 3.5-2.2 3.5-2.2-3.5z" />
        <circle className="pr-mono-dot" cx="5" cy="60" r="1.4" />
        <circle className="pr-mono-dot" cx="115" cy="60" r="1.4" />
        {b ? (
          <>
            <text className="pr-mono-l pr-mono-a" x="47" y="68" textAnchor="middle">
              {a}
            </text>
            <text className="pr-mono-l pr-mono-b" x="74" y="91" textAnchor="middle">
              {b}
            </text>
          </>
        ) : (
          <text className="pr-mono-l pr-mono-a" x="60" y="80" textAnchor="middle">
            {a}
          </text>
        )}
      </svg>
    </span>
  );
}

/**
 * Programme « chemin de ruban » : chaque étape est un médaillon (l'heure au centre, une fleur des champs posée dessus,
 * un lavis d'aquarelle derrière), placé tour à tour à gauche puis à droite, avec son texte sur une étiquette de papier.
 * Un ruban rose serpente de médaillon en médaillon et se déroule au fil du défilement ; une fleur voyage à sa pointe
 * et chaque étape éclot quand le ruban l'atteint. Le ruban se termine par un nœud.
 */
function ProgramPath({ items }: { items: ProgramItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);

  // Tracé : recalculé selon la taille réelle des étapes
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const r = box.getBoundingClientRect();
      const pts = [...box.querySelectorAll<HTMLElement>('.pr-stop-medal')].map((n) => {
        const b = n.getBoundingClientRect();
        return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] as const;
      });
      const end = box.querySelector<HTMLElement>('.pr-path-bow');
      if (!pts.length || !end) return;
      const eb = end.getBoundingClientRect();
      const all: (readonly [number, number])[] = [[r.width / 2, 0], ...pts, [r.width / 2, eb.top - r.top + eb.height * 0.2]];
      let d = `M${all[0][0].toFixed(1)} ${all[0][1].toFixed(1)}`;
      for (let i = 1; i < all.length; i++) {
        const [x1, y1] = all[i - 1];
        const [x2, y2] = all[i];
        const k = (y2 - y1) * 0.6;
        d += ` C${x1.toFixed(1)} ${(y1 + k).toFixed(1)} ${x2.toFixed(1)} ${(y2 - k).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      setGeo({ w: r.width, h: r.height, d });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [items]);

  // Déroulé au défilement : longueur visible du ruban, fleur à la pointe, étapes atteintes
  useEffect(() => {
    const box = ref.current;
    const line = box?.querySelector<SVGPathElement>('.pr-path-line');
    if (!box || !line || !geo) return;
    const total = line.getTotalLength();
    const tip = box.querySelector<HTMLElement>('.pr-path-tip');
    const stops = [...box.querySelectorAll<HTMLElement>('.pr-stop')];
    // Position de chaque médaillon le long du ruban (en part de la longueur totale)
    const top0 = box.getBoundingClientRect().top;
    const at = stops.map((s) => {
      const b = s.querySelector<HTMLElement>('.pr-stop-medal')!.getBoundingClientRect();
      const y = b.top - top0 + b.height / 2;
      let lo = 0,
        hi = total;
      for (let k = 0; k < 18; k++) {
        const mid = (lo + hi) / 2;
        if (line.getPointAtLength(mid).y < y) lo = mid;
        else hi = mid;
      }
      return lo / total;
    });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight;
      // Le ruban suit le milieu bas de l'écran ; tout est déroulé quand la fin de la section arrive
      const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.72 - r.top) / (r.height + vh * 0.05)));
      box.style.setProperty('--p', p.toFixed(4));
      if (tip) {
        const pt = line.getPointAtLength(p * total);
        tip.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
        tip.classList.toggle('is-hidden', p <= 0.01 || p >= 0.995);
      }
      stops.forEach((s, i) => s.classList.toggle('is-on', p >= at[i] - 0.015));
      box.classList.toggle('is-done', p >= 0.96);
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
  }, [geo]);

  return (
    <div ref={ref} className="pr-path">
      {geo && (
        <svg className="pr-path-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
          <path className="pr-path-guide" d={geo.d} />
          <path className="pr-path-wash" d={geo.d} pathLength={1} />
          <path className="pr-path-line" d={geo.d} pathLength={1} />
        </svg>
      )}
      {/* Fleur qui voyage à la pointe du ruban */}
      <span className="pr-path-tip" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BLOOMS[1]} alt="" />
      </span>
      <ol className="pr-stops">
        {items.map((p, i) => (
          <li key={`${p.time}-${p.title}-${i}`} className={`pr-stop ${i % 2 ? 'is-right' : 'is-left'}`} style={{ '--i': i } as React.CSSProperties}>
            <span className="pr-stop-medal" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pr-stop-bloom" src={BLOOMS[i % BLOOMS.length]} alt="" loading="lazy" />
              <span className="pr-stop-time">{p.time}</span>
            </span>
            <div className="pr-stop-text">
              <span className="sr-only">{p.time} — </span>
              {p.icon && (
                <span className="pr-stop-icon" aria-hidden="true">
                  <ProgramIcon name={p.icon} size={16} strokeWidth={1.6} />
                </span>
              )}
              <p className="pr-stop-title">{p.title}</p>
              {p.place && <p className="pr-stop-place">{p.place}</p>}
              {p.description && <p className="pr-stop-desc">{p.description}</p>}
            </div>
          </li>
        ))}
      </ol>
      {/* Le ruban se termine par un nœud */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pr-path-bow" src={`${IMG}/bow.webp`} alt="" aria-hidden="true" loading="lazy" />
    </div>
  );
}

/**
 * Compte à rebours « médaillons » : jours, heures, minutes, secondes dans quatre ronds de papier ;
 * un anneau rose se remplit selon la part écoulée (heures sur 24, minutes et secondes sur 60, jours sur l'année),
 * un lavis d'aquarelle derrière chacun, une fleur posée sur les jours.
 * Rendu vide côté serveur (évite un écart d'heure à l'hydratation).
 */
function BloomCountdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && target <= now) return <p className="countdown-done">{t.today}</p>;
  const ms = now === null ? 0 : Math.max(0, target - now);
  const v = {
    jours: Math.floor(ms / 86400000),
    heures: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    secondes: Math.floor((ms / 1000) % 60),
  };
  const max = { jours: 365, heures: 24, minutes: 60, secondes: 60 };
  return (
    <div className="pr-cd" aria-label={t.countdownAria}>
      {(['jours', 'heures', 'minutes', 'secondes'] as const).map((k) => {
        const frac = now === null ? 0 : Math.min(1, v[k] / max[k]);
        return (
          <div key={k} className={`pr-cd-cell pr-cd-${k}`}>
            <span className="pr-cd-medal">
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle className="pr-cd-track" cx="40" cy="40" r="34" />
                {/* La clé change quand l'anneau repart de zéro : pas d'animation à l'envers */}
                <circle key={k === 'secondes' && v[k] === 59 ? 'reset' : 'run'} className="pr-cd-ring" cx="40" cy="40" r="34" pathLength={1} style={{ strokeDashoffset: 1 - frac }} />
              </svg>
              {k === 'jours' && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="pr-cd-bloom" src={BLOOMS[0]} alt="" aria-hidden="true" />
              )}
              <span key={now === null ? '-' : v[k]} className="pr-cd-num">
                {now === null ? '--' : String(v[k]).padStart(2, '0')}
              </span>
            </span>
            <span className="pr-cd-label">{t.countdown[k]}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Blason bleu fleuri : initiales dans l'écu, date sur le ruban */
function Crest({ hosts, date, className = '' }: { hosts: string[]; date: string; className?: string }) {
  const letters = initials(hosts);
  return (
    <div className={`pr-crest ${className}`}>
      <Pic art="crest" className="pr-crest-img" />
      {/* Monogramme : grande esperluette en script très pâle derrière, initiales entrelacées en Bodoni italique,
          trait de plume fleuri dessous qui se dessine, perles en haut */}
      <svg className="pr-crest-mono" viewBox="0 0 160 140" aria-hidden="true">
        <text className="pr-cm-amp" x="80" y="106" textAnchor="middle">
          &amp;
        </text>
        <path className="pr-cm-pearls" d="M80 6l2.4 3.6L80 13.2l-2.4-3.6z" />
        <circle className="pr-cm-dot" cx="69" cy="10" r="1.3" />
        <circle className="pr-cm-dot" cx="91" cy="10" r="1.3" />
        {letters[1] ? (
          <>
            <text className="pr-cm-l pr-cm-a" x="60" y="80" textAnchor="middle">
              {letters[0]}
            </text>
            <text className="pr-cm-l pr-cm-b" x="99" y="106" textAnchor="middle">
              {letters[1]}
            </text>
          </>
        ) : (
          <text className="pr-cm-l pr-cm-a" x="80" y="96" textAnchor="middle">
            {letters[0]}
          </text>
        )}
        {/* Trait de plume : une arabesque qui s'enroule aux deux bouts, petites feuilles */}
        <path
          className="pr-cm-swash"
          pathLength={1}
          d="M22 122 C40 112, 58 132, 80 122 C102 112, 120 132, 138 122 M22 122 c-6 -3 -6 -10 1 -10 c4 0 5 5 1 6 M138 122 c6 -3 6 -10 -1 -10 c-4 0 -5 5 -1 6"
        />
        <ellipse className="pr-cm-leaf" cx="50" cy="118.5" rx="4.2" ry="1.6" transform="rotate(-25 50 118.5)" />
        <ellipse className="pr-cm-leaf" cx="110" cy="125.5" rx="4.2" ry="1.6" transform="rotate(25 110 125.5)" />
        <circle className="pr-cm-dot" cx="80" cy="122" r="1.6" />
      </svg>
      <span className="pr-crest-ribbon">{date}</span>
    </div>
  );
}

/**
 * Modèle « Printemps » : fleurs des champs à l'aquarelle (rose poudré, lavande, bleu ciel), hirondelles et rubans,
 * enveloppe de papier artisanal au cachet doré. Les sections vides sont masquées.
 */
export default function PrintempsPage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const heroPhoto = photos.find((p) => !p.toLowerCase().endsWith('.svg'));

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

  return (
    <main className="tpl-printemps">
      <Envelope recipient={guest?.name} onOpen={startMusic} decoration={<FallingPetals count={10} seed={21} sprites={BLOOMS} bokehRatio={0.2} className="pr-blooms" />} />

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

      {/* Accueil */}
      {heroPhoto ? (
        /* Avec photo : la photo en plein écran, la date en haut, les initiales dans une petite arche en bas */
        <section className="pr-hero pr-hero-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pr-hero-blur" src={heroPhoto} alt="" aria-hidden="true" />
          <FocusImg className="pr-hero-img" src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.35]} fallback="50% 25%" aria-hidden="true" fetchPriority="high" />
          <span className="pr-hero-veil" aria-hidden="true" />
          <FallingPetals count={7} seed={5} sprites={BLOOMS} bokehRatio={0} className="pr-blooms" />
          <h1 className="sr-only">{title}</h1>
          <p className="pr-hero-top pr-in">{d.dots(c.date)}</p>
          <div className="pr-arch pr-arch-mini pr-in" style={{ '--i': 1 } as React.CSSProperties}>
            <Pic art="arch" className="pr-arch-img" eager />
            <Monogram hosts={c.hosts} className="pr-arch-mono" />
          </div>
        </section>
      ) : (
        /* Sans photo : arche fleurie aux hirondelles, les prénoms au centre */
        <section className="pr-hero">
          <FallingPetals count={9} seed={5} sprites={BLOOMS} bokehRatio={0.2} className="pr-blooms" />
          <div className="pr-hero-inner">
            {c.headline && <p className="pr-kicker pr-hero-kicker pr-in">{c.headline}</p>}
            <div className="pr-arch pr-in">
              <Pic art="arch" className="pr-arch-img" eager />
              <div className="pr-arch-text">
                <Names hosts={c.hosts} />
              </div>
            </div>
            <h1 className="sr-only">{title}</h1>
            <p className="pr-hero-date pr-in" style={{ '--i': 2 } as React.CSSProperties}>
              {d.dots(c.date)}
            </p>
            {c.city && (
              <p className="pr-label pr-in" style={{ '--i': 3 } as React.CSSProperties}>
                {c.city}
              </p>
            )}
          </div>
          <span className="pr-meadow" aria-hidden="true" />
        </section>
      )}

      {/* Faire-part : carte de papier entre deux bouquets de roses */}
      <section className="pr-sec pr-announce">
        <div className="pr-inner">
          <Reveal>
            <div className="pr-bouquet-card">
              <Pic art="roses-top" className="pr-roses pr-roses-top" />
              <div className="pr-card">
                {c.headline && <p className="pr-kicker">{c.headline}</p>}
                <Names hosts={c.hosts} className="is-inline" />
                {c.hostsFull?.some(Boolean) && <p className="pr-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
                <p className="pr-date-long">{d.long(c.date)}</p>
                <p className="pr-label">
                  {t.at} {d.time(c.date)}
                </p>
                <p className="pr-venue">{c.venue.name}</p>
                <a className="pr-address" href={mapsLink} target="_blank" rel="noreferrer">
                  {c.venue.address}
                </a>
                {c.intro && <p className="pr-intro">{c.intro}</p>}
                {c.quote?.text && (
                  <div className="pr-quote">
                    <Quote text={c.quote.text} author={c.quote.author} />
                  </div>
                )}
              </div>
              <Pic art="roses-bottom" className="pr-roses pr-roses-bottom" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compte à rebours */}
      <section className="pr-sec pr-wash pr-countdown-sec">
        <div className="pr-inner">
          <Reveal>
            <p className="pr-label">{t.bigDayNear}</p>
            <h2 className="pr-title">{t.countdownLeft}</h2>
            <Garland />
            <BloomCountdown date={c.date} />
            <p className="pr-countdown-when">
              {d.long(c.date)} · {t.at} {d.time(c.date)}
            </p>
            <a className="pr-btn" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Familles */}
      {c.family && c.family.length > 0 && (
        <section className="pr-sec">
          <div className="pr-inner">
            <Reveal>
              <h2 className="pr-title">{t.families(c.hosts.length > 1)}</h2>
              <Garland />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="pr-sec pr-wash">
          <div className="pr-inner">
            <Reveal>
              <h2 className="pr-title">{storyTitle(event.type, c.hosts, lang)}</h2>
              <Garland />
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

      {/* Photos */}
      {photos.length > 0 && (
        <section className="pr-sec section-photos">
          <div className="pr-inner">
            <Reveal>
              <h2 className="pr-title">{t.moments(c.hosts.length > 1)}</h2>
              <Garland />
            </Reveal>
            <Gallery photos={photos} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Programme : un chemin de ruban qui serpente de fleur en fleur */}
      {c.program.length > 0 && (
        <section className="pr-sec pr-wash pr-program-sec">
          <div className="pr-inner">
            <Reveal>
              <h2 className="pr-title">{t.theProgram}</h2>
              <Garland />
              <p className="pr-sub">{t.programSub(c.hosts.length > 1)}</p>
            </Reveal>
            <ProgramPath items={c.program} />
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="pr-sec pr-venue-sec">
        <div className="pr-inner">
          <Reveal>
            <h2 className="pr-title">{t.venue}</h2>
            <Garland />
            <p className="pr-venue pr-venue-lg">{c.venue.name}</p>
            <p className="pr-muted">{c.venue.address}</p>
            <p className="pr-muted">
              {t.from} {d.time(c.date)}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="pr-map">
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="pr-btn" href={mapsLink} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Dress code */}
      {c.dressCode && (
        <section className="pr-sec pr-wash section-dress">
          <div className="pr-inner">
            <Reveal>
              <div className="pr-card pr-card-soft">
                <p className="pr-label">{t.dressWanted}</p>
                <h2 className="pr-title">{t.dressCode}</h2>
                <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="pr-sec">
          <div className="pr-inner">
            <Reveal>
              <h2 className="pr-title">{t.gifts}</h2>
              <Garland />
              <p className="pr-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP */}
      <section className="pr-sec pr-wash pr-rsvp-sec" id="rsvp">
        <div className="pr-inner">
          <Reveal>
            <h2 className="pr-title">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            <Garland />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="pr-muted">
                {t.before} {d.long(c.rsvpDeadline)}
              </p>
            )}
          </Reveal>
          <Reveal delay={120}>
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
                />
              </>
            ) : plan.rsvp ? (
              <p className="pr-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="pr-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : le blason, puis la prairie */}
      <footer className="pr-sec pr-closing">
        <FallingPetals count={8} seed={13} sprites={BLOOMS} bokehRatio={0.2} className="pr-blooms" />
        <div className="pr-inner">
          <Reveal>
            <Crest hosts={c.hosts} date={d.dots(c.date)} />
            <p className="pr-closing-text">{c.closing ?? t.closing}</p>
            <p className="pr-names is-inline">{title}</p>
            {c.city && <p className="pr-label">{c.city}</p>}
          </Reveal>
        </div>
        <span className="pr-meadow" aria-hidden="true" />
        <p className="pr-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
