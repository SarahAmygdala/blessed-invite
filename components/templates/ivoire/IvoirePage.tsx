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
import './ivoire.css';

/** Lien « Ajouter à Google Agenda » (5 h de durée) */
function calendarUrl(c: EventContent) {
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 5 * 3600 * 1000);
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventTitle(c.hosts)}${c.headline ? ` — ${c.headline}` : ''}`,
    dates: `${f(start)}/${f(end)}`,
    location: `${c.venue.name}, ${c.venue.address}`,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Ornement d'angle au trait d'or : volutes et filets (posé dans les quatre coins) */
function Corner({ className = '' }: { className?: string }) {
  return (
    <svg className={`iv-corner ${className}`} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path pathLength={1} d="M4 116V30C4 15 15 4 30 4h86" strokeWidth="1" />
      <path pathLength={1} d="M12 116V36c0-13 11-24 24-24h80" strokeWidth="0.6" opacity=".7" />
      <path pathLength={1} d="M22 60c0-22 16-38 38-38M30 52c4-12 12-20 24-22M22 60c-4-8 2-16 9-13 5 2 4 9-1 9M60 22c-8-4-16 2-13 9 2 5 9 4 9-1" strokeWidth="1" />
      <circle cx="30" cy="30" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Nœud d'or posé sur la jonction de deux cartouches : un médaillon ajouré et deux filets */
function Knot() {
  return (
    <span className="iv-knot" aria-hidden="true">
      <i />
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="20" cy="20" r="17" />
        <circle cx="20" cy="20" r="12.5" opacity=".6" />
        <path d="M20 9l4.2 11L20 31l-4.2-11z" fill="currentColor" stroke="none" />
      </svg>
      <i />
    </span>
  );
}

/** Titre qui monte mot à mot quand son bloc apparaît */
function Words({ text }: { text: string }) {
  return (
    <>
      {text
        .split(' ')
        .filter(Boolean)
        .flatMap((w, i) => [
          i > 0 ? ' ' : null,
          <span key={i} className="iv-w">
            <span style={{ '--w': i } as React.CSSProperties}>{w}</span>
          </span>,
        ])}
    </>
  );
}

/** Fil d'or en haut de l'écran : avance avec la lecture de l'invitation */
function ReadingThread() {
  useEffect(() => {
    let raf = 0;
    const set = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--iv-read', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <span className="iv-thread" aria-hidden="true" />;
}

type IconName = 'calendar' | 'clock' | 'pin' | 'gift' | 'envelope' | 'heart';
function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'iv-icon' };
  if (name === 'calendar')
    return (
      <svg {...p}>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    );
  if (name === 'clock')
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    );
  if (name === 'gift')
    return (
      <svg {...p}>
        <rect x="3.5" y="9" width="17" height="4" rx="0.8" />
        <path d="M5 13v7.5h14V13M12 9v11.5" />
        <path d="M12 9c-1.6-3.6-5.8-4.4-6-2.2C5.8 8.7 9.4 9 12 9zM12 9c1.6-3.6 5.8-4.4 6-2.2.2 1.9-3.4 2.2-6 2.2z" />
      </svg>
    );
  if (name === 'heart')
    return (
      <svg {...p}>
        <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
      </svg>
    );
  if (name === 'envelope')
    return (
      <svg {...p}>
        <rect x="3" y="6" width="18" height="13" rx="1.2" />
        <path d="M3.4 6.6 12 13.2l8.6-6.6" />
        <circle cx="12" cy="13.6" r="1.9" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </svg>
  );
}

/** Robe longue au trait (illustration originale pour la carte « tenue ») */
function GownArt() {
  return (
    <svg className="iv-dress-art" viewBox="0 0 120 170" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength={1} d="M50 14c3 4 6 6 10 6s7-2 10-6" />
      <path pathLength={1} d="M50 14c-3 9-4 20-3 32 1 7 4 12 13 12s12-5 13-12c1-12 0-23-3-32" />
      <path pathLength={1} d="M47 46c4 2 8.5 3 13 3s9-1 13-3" />
      <path pathLength={1} d="M48 58c-8 22-20 52-30 100 13 5 27 7 42 7s29-2 42-7c-10-48-22-78-30-100" />
      <path pathLength={1} d="M60 60c-2 24-5 58-12 104M60 60c2 24 5 58 12 104M54 59c-8 22-15 54-24 101M66 59c8 22 15 54 24 101" opacity=".45" />
      <path pathLength={1} d="M53 30c2 2 4.5 3 7 3s5-1 7-3" opacity=".6" />
    </svg>
  );
}

/** Costume au trait, nœud papillon (illustration originale pour la carte « tenue ») */
function SuitArt() {
  return (
    <svg className="iv-dress-art" viewBox="0 0 120 170" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength={1} d="M46 12h28l-2 8H48z" />
      <path pathLength={1} d="M48 20 36 26c-9 4-13 10-14 20l-4 62h12l4-50" />
      <path pathLength={1} d="M72 20l12 6c9 4 13 10 14 20l4 62H90l-4-50" />
      <path pathLength={1} d="M34 58v50c8 4 16 6 26 6s18-2 26-6V58" />
      <path pathLength={1} d="M48 20l12 40 12-40" />
      <path pathLength={1} d="M48 20l-6 16 8 4-6 6 16 14M72 20l6 16-8 4 6 6-16 14" />
      <path pathLength={1} d="M54 25l6 3 6-3v6l-6-3-6 3z" />
      <circle cx="60" cy="74" r="1" fill="currentColor" />
      <circle cx="60" cy="86" r="1" fill="currentColor" />
      <path pathLength={1} d="M41 82h9M72 70l7-2" />
      <path pathLength={1} d="M40 114l-2 44h17l5-40 5 40h17l-2-44" />
    </svg>
  );
}

/** Fioriture au trait : deux volutes de part et d'autre d'un losange */
function Flourish() {
  return (
    <svg className="iv-flourish" viewBox="0 0 200 28" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
      <path d="M100 14c-8-9-20-10-27-3-5 5-1 12 5 10 4-1 4-6 0-7M100 14c8-9 20-10 27-3 5 5 1 12-5 10-4-1-4-6 0-7" />
      <path d="M70 14H8M130 14h62M78 18c-14 5-30 3-44-2M122 18c14 5 30 3 44-2" opacity=".6" />
      <path d="M100 9l4 5-4 5-4-5z" fill="currentColor" />
    </svg>
  );
}

/** Filet de titre : deux traits dorés qui se tracent de part et d'autre d'un petit losange */
function Rule({ light = false }: { light?: boolean }) {
  return (
    <span className={`iv-rule ${light ? 'is-light' : ''}`} aria-hidden="true">
      <i />
      <b />
      <i />
    </span>
  );
}

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Paillettes d'or qui scintillent doucement dans le décor */
function Glints({ count = 18, seed = 3 }: { count?: number; seed?: number }) {
  const r = seeded(seed);
  return (
    <span className="iv-glints" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${r() * 100}%`,
              top: `${r() * 100}%`,
              '--s': `${(3 + r() * 5).toFixed(1)}px`,
              '--d': `${(3 + r() * 4).toFixed(1)}s`,
              '--dl': `${(-r() * 7).toFixed(1)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Réponse « oui » : une pluie de feuilles et de paillettes d'or */
function Celebrate({ seed }: { seed: number }) {
  const r = seeded(seed);
  return (
    <div className="iv-celebrate" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <i
          key={i}
          className={i % 3 === 0 ? 'is-leaf' : ''}
          style={
            {
              left: `${r() * 100}%`,
              '--size': `${(i % 3 === 0 ? 16 + r() * 14 : 5 + r() * 6).toFixed(0)}px`,
              '--dl': `${(r() * 1.4).toFixed(2)}s`,
              '--d': `${(3 + r() * 2.4).toFixed(2)}s`,
              '--sway': `${((r() - 0.5) * 120).toFixed(0)}px`,
              '--rot': `${(r() * 720 - 360).toFixed(0)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Accueil photo : toutes les photos en plein écran, qui défilent à l'horizontale
 * (glisser du doigt, flèches sur ordinateur, défilement automatique qui s'arrête dès qu'on touche).
 */
function HeroSlides({ photos, focus }: { photos: string[]; focus?: Record<string, string> }) {
  const { t } = useInviteText();
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const touched = useRef(0);
  // Largeur d'une photo : tout l'écran sur téléphone, un panneau vertical sur grand écran
  const step = (el: HTMLDivElement) => (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth;
  const atEnd = (el: HTMLDivElement) => el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + photos.length) % photos.length;
    el.scrollTo({ left: n * step(el), behavior: 'smooth' });
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setCur(atEnd(el) ? photos.length - 1 : Math.round(el.scrollLeft / Math.max(1, step(el))));
    const onTouch = () => (touched.current = Date.now());
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointerdown', onTouch);
    el.addEventListener('wheel', onTouch, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', onTouch);
      el.removeEventListener('wheel', onTouch);
    };
  }, []);
  useEffect(() => {
    if (photos.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      // L'invité vient de toucher les photos : on le laisse regarder
      if (Date.now() - touched.current < 9000 || document.hidden) return;
      const el = track.current;
      if (!el || el.getBoundingClientRect().bottom < 0) return;
      go(atEnd(el) ? 0 : Math.round(el.scrollLeft / Math.max(1, step(el))) + 1);
    }, 5200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos.length]);
  const click = (i: number) => {
    touched.current = Date.now();
    const el = track.current;
    // Flèche suivante sur la dernière vue : on revient au début
    if (el && i > cur && atEnd(el)) go(0);
    else go(i);
  };
  return (
    <>
      <div className="iv-slides" ref={track}>
        {photos.map((src, i) => (
          <div key={src} className={`iv-slide ${i === cur ? 'is-active' : ''}`}>
            <FocusImg src={src} focus={focus?.[src]} alt="" className="iv-slide-img" loading={i === 0 ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <button type="button" className="iv-slide-arrow is-prev" onClick={() => click(cur - 1)} aria-label={t.prevPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="iv-slide-arrow is-next" onClick={() => click(cur + 1)} aria-label={t.nextPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="iv-slide-dots">
            {photos.map((src, i) => (
              <button key={src} type="button" className={i === cur ? 'is-active' : ''} onClick={() => click(i)} aria-label={`${i + 1} / ${photos.length}`} aria-current={i === cur ? true : undefined} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** Compte à rebours : quatre médaillons ivoire cerclés d'or */
function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(date).getTime();
  if (now !== null && target <= now) return <p className="iv-today">{t.today}</p>;
  const diff = Math.max(0, target - (now ?? 0));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="iv-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u) => (
        <div key={u.l} className="iv-cd-unit">
          <span key={now === null ? 'x' : u.v} className="iv-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="iv-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/** Mouvement lié au défilement : chaque [data-sp] reçoit --sp (-1 sous l'écran → 1 au-dessus) pour la parallaxe */
function useScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.tpl-ivoire [data-sp]').forEach((el) => {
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

export default function IvoirePage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [party, setParty] = useState(0);
  useScrollMotion();

  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const photos = realPhotos(c.gallery);
  const cal = d.calendar(c.date);
  const initial = (c.hosts[0] ?? '').trim().charAt(0).toUpperCase();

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
    if (status === 'yes') setParty((b) => b + 1);
  };

  const names = c.hosts.map((h, i) => (
    <span key={i}>
      {i > 0 && <span className="iv-amp">&amp;</span>}
      {h}
    </span>
  ));

  return (
    <main className="tpl-ivoire" style={{ '--ini': JSON.stringify(initial || '·') } as React.CSSProperties}>
      {/* Ouverture : la photo d'une enveloppe ivoire scellée de cire ; on touche le cachet, la photo plonge vers lui et la carte en sort */}
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        duration={3400}
        decoration={
          <>
            {/* La photo de l'enveloppe scellée : le vrai cachet de cire est au centre de l'écran */}
            <span className="iv-env-photo" />
            <span className="iv-env-veil" />
            <span className="iv-env-glow" />
            <Glints count={14} seed={5} />
          </>
        }
      />

      <ReadingThread />
      {party > 0 && <Celebrate key={party} seed={party + 7} />}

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

      {photos.length > 0 ? (
        /* Accueil : les photos en plein écran défilent à l'horizontale, cadre d'or, prénom et date posés sur un voile ivoire */
        <section data-sp className="iv-hero is-photo">
          <HeroSlides photos={photos} focus={c.photoFocus} />
          <span className="iv-hero-veil" aria-hidden="true" />
          <span className="iv-hero-border" aria-hidden="true" />
          <div className="iv-hero-top">
            <p className="iv-hero-kicker iv-in">{t.youreInvited}</p>
          </div>
          <div className="iv-hero-inner iv-hero-bottom">
          <h1 className="iv-hero-name iv-in" style={{ '--i': 1.4 } as React.CSSProperties}>
            {names}
          </h1>
          {c.headline && (
            <p className="iv-hero-headline iv-in" style={{ '--i': 3 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <div className="iv-dateline iv-in" style={{ '--i': 3.8 } as React.CSSProperties}>
            <span className="iv-dateline-month">{cal.monthName}</span>
            <span className="iv-dateline-row">
              <span className="iv-dateline-side">{d.dayName(c.date)}</span>
              <span className="iv-dateline-day">{cal.day}</span>
              <span className="iv-dateline-side">{cal.year}</span>
            </span>
            <span className="iv-dateline-time">
              {t.at} {d.time(c.date)}
            </span>
          </div>
          </div>
        </section>
      ) : (
        /* Accueil sans photo : le médaillon ovale cerclé d'or, à l'initiale */
        <section data-sp className="iv-hero">
          <Glints count={22} seed={9} />
          <div className="iv-hero-inner">
            <p className="iv-hero-kicker iv-in">{t.youreInvited}</p>
            <div className="iv-medallion iv-in" style={{ '--i': 1 } as React.CSSProperties}>
              <span className="iv-medallion-frame">
                <span className="iv-medallion-photo">
                  <span className="iv-medallion-ini" aria-hidden="true" />
                </span>
              </span>
            </div>
          <h1 className="iv-hero-name iv-in" style={{ '--i': 1.4 } as React.CSSProperties}>
            {names}
          </h1>
          {c.headline && (
            <p className="iv-hero-headline iv-in" style={{ '--i': 3 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <div className="iv-dateline iv-in" style={{ '--i': 3.8 } as React.CSSProperties}>
            <span className="iv-dateline-month">{cal.monthName}</span>
            <span className="iv-dateline-row">
              <span className="iv-dateline-side">{d.dayName(c.date)}</span>
              <span className="iv-dateline-day">{cal.day}</span>
              <span className="iv-dateline-side">{cal.year}</span>
            </span>
            <span className="iv-dateline-time">
              {t.at} {d.time(c.date)}
            </span>
          </div>
          </div>
          <a className="iv-scroll iv-in" style={{ '--i': 5 } as React.CSSProperties} href="#iv-hello">
            <span>{t.discover}</span>
            <i aria-hidden="true" />
          </a>
        </section>
      )}

      {/* Mot d'accueil : un cartouche ivoire à coins rentrants */}
      <section data-sp className="iv-sec iv-hello" id="iv-hello">
        <div className="iv-inner">
          <Reveal>
            <h2 className="iv-title">
              <Words text={t.dearGuests} />
            </h2>
            <Rule />
            {c.hostsFull?.some(Boolean) && <p className="iv-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
          </Reveal>
          <Reveal className="iv-cart iv-hello-card" delay={120}>
            <span className="iv-seal" aria-hidden="true" />
            {c.intro && <p className="iv-intro">{c.intro}</p>}
            <div className="iv-facts">
              <div className="iv-fact">
                <Icon name="calendar" />
                <span className="iv-fact-label">{d.dayName(c.date)}</span>
                <span className="iv-fact-value">{d.dayMonthYear(c.date)}</span>
              </div>
              <div className="iv-fact">
                <Icon name="clock" />
                <span className="iv-fact-label">{t.at}</span>
                <span className="iv-fact-value">{d.time(c.date)}</span>
              </div>
              <div className="iv-fact">
                <Icon name="pin" />
                <span className="iv-fact-label">{c.city || t.venue}</span>
                <span className="iv-fact-value">{c.venue.name}</span>
              </div>
            </div>
          </Reveal>
          {c.quote?.text && (
            <Reveal className="iv-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          )}
        </div>
      </section>

      {/* Le temps qui reste, sur une bande vert-or */}
      <section data-sp className="iv-sec iv-olive iv-count-sec">
        <div className="iv-inner">
          <Reveal>
            <p className="iv-kicker is-light">{t.untilParty}</p>
            <Countdown date={c.date} />
            <a className="iv-pill is-light" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              <Icon name="calendar" />
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Détails, tenue, cadeaux : une colonne de cartouches à coins rentrants, reliés par des nœuds d'or */}
      {(c.program.length > 0 || c.dressCode || c.gifts) && (
        <section data-sp className="iv-sec iv-board">
          <div className="iv-inner iv-stack">
            {c.program.length > 0 && (
              <Reveal className="iv-cart iv-details">
                <span className="iv-crest" aria-hidden="true" />
                <p className="iv-cart-over">{eventTitle(c.hosts)}</p>
                <h2 className="iv-script">{t.theProgram}</h2>
                <ol className="iv-rows">
                  {c.program.map((p, k) => (
                    <li key={`${p.time}-${p.title}-${k}`} className="iv-row">
                      <span className="iv-row-icon">{p.icon ? <ProgramIcon name={p.icon} size={40} strokeWidth={1} /> : <Icon name="clock" size={36} />}</span>
                      <span className="iv-row-body">
                        <span className="iv-row-head">
                          <span className="iv-row-title">{p.title}</span>
                          <span className="iv-row-time">{p.time}</span>
                        </span>
                        {p.place && (
                          <span className="iv-row-place">
                            <Icon name="heart" size={12} />
                            {p.place}
                          </span>
                        )}
                        {p.description && <span className="iv-row-place">{p.description}</span>}
                        {p.place && (
                          <a className="iv-tag" href={mapsSearch(`${p.place}${c.city ? `, ${c.city}` : ''}`)} target="_blank" rel="noreferrer">
                            {t.seeMap}
                          </a>
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {c.dressCode && (
              <Reveal className="iv-cart is-olive section-dress iv-dress">
                <Knot />
                <h2 className="iv-script is-light">{t.dressCode}</h2>
                {!c.dressCode.photos?.length && (
                  <div className="iv-dress-arts">
                    <GownArt />
                    <i aria-hidden="true" />
                    <SuitArt />
                  </div>
                )}
                <p className="iv-dress-sub">{t.dressWanted}</p>
                <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
                <Flourish />
              </Reveal>
            )}

            {c.gifts && (
              <Reveal className="iv-cart iv-gift">
                <span className="iv-crest" aria-hidden="true" />
                <h2 className="iv-script">{t.gifts}</h2>
                {(() => {
                  // La première phrase en capitales, le reste en texte courant
                  const m = c.gifts.text.match(/^(.+?[.!?…])\s+([\s\S]+)$/);
                  return m ? (
                    <>
                      <p className="iv-gift-lead">{m[1]}</p>
                      <p className="iv-text">{m[2]}</p>
                    </>
                  ) : (
                    <p className="iv-gift-lead">{c.gifts.text}</p>
                  );
                })()}
                {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
                <span className="iv-gift-icons" aria-hidden="true">
                  <Icon name="gift" size={64} />
                  <Icon name="envelope" size={64} />
                </span>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Famille : un faire-part classique dans un cartouche */}
      {c.family && c.family.length > 0 && (
        <section data-sp className="iv-sec iv-family-sec">
          <div className="iv-inner">
            <Reveal>
              <h2 className="iv-title">
                <Words text={t.families(c.hosts.length > 1)} />
              </h2>
              <Rule />
            </Reveal>
            {/* Un faire-part : une seule carte ivoire, chaque rôle et ses noms séparés par un filet d'or */}
            <Reveal className="iv-cart iv-family-card" delay={120}>
              <span className="iv-crest" aria-hidden="true" />
              <p className="iv-family-kicker">{t.blessing}</p>
              <Family members={c.family} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section data-sp className="iv-sec iv-cream iv-story-sec">
          <div className="iv-inner">
            <Reveal>
              <h2 className="iv-title">
                <Words text={storyTitle(event.type, c.hosts, lang)} />
              </h2>
              <Rule />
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

      {/* Lieu : la carte dans une arche cerclée d'or */}
      <section data-sp className="iv-sec iv-venue-sec">
        <div className="iv-inner">
          <Reveal>
            <p className="iv-kicker">{c.city || t.venue}</p>
            <h2 className="iv-title">
              <Words text={t.venue} />
            </h2>
            <Rule />
          </Reveal>
          <Reveal className="iv-cart iv-venue" delay={120}>
            <div className="iv-map">
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <p className="iv-venue-name">{c.venue.name}</p>
            <p className="iv-venue-address">{c.venue.address}</p>
            <a className="iv-pill" href={mapsSearch(mapQuery)} target="_blank" rel="noreferrer">
              <Icon name="pin" />
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Réponse */}
      <section data-sp className="iv-sec iv-rsvp-sec" id="rsvp">
        <div className="iv-inner">
          <Reveal className="iv-cart iv-rsvp" delay={120}>
            <h2 className="iv-script">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            <Rule />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="iv-muted">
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
              <p className="iv-text">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="iv-pill" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : le monogramme dans un anneau d'or qui se trace, puis le prénom à l'encre d'or */}
      <footer data-sp className="iv-closing">
        <Glints count={30} seed={51} />
        <Corner className="is-tl" />
        <Corner className="is-tr" />
        <div className="iv-inner">
          <Reveal className="iv-closing-reveal">
            <span className="iv-monogram" aria-hidden="true">
              <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <circle pathLength={1} cx="50" cy="50" r="46" strokeWidth="0.8" />
                <circle pathLength={1} cx="50" cy="50" r="41" strokeWidth="0.4" />
              </svg>
            </span>
            <p className="iv-closing-text">{c.closing ?? t.closing}</p>
            <p className="iv-closing-name">{names}</p>
            <p className="iv-closing-date">{d.dots(c.date)}</p>
          </Reveal>
        </div>
        <p className="iv-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
