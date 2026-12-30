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
import './lanterne.css';

const IMG = '/templates/lanterne';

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

/** Une illustration du modèle (détourée) */
function Art({ name, className = '' }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={`${IMG}/${name}.webp`} alt="" aria-hidden="true" loading="lazy" />;
}

function Icon({ name }: { name: 'calendar' | 'clock' | 'pin' }) {
  const p = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'ln-icon' };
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
  return (
    <svg {...p}>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </svg>
  );
}

/** Filet de titre : deux traits fins qui se tracent depuis un petit soleil lilas */
function Rule({ light = false }: { light?: boolean }) {
  return (
    <span className={`ln-rule ${light ? 'is-light' : ''}`} aria-hidden="true">
      <i />
      <Art name="sun-lilac" className="ln-rule-sun" />
      <i />
    </span>
  );
}

/** Titre animé mot à mot : chaque mot monte derrière un cache (quand son bloc apparaît) */
function Words({ text }: { text: string }) {
  const words = text.split(' ').filter(Boolean);
  return (
    <>
      {words.flatMap((w, i) => [
        i > 0 ? ' ' : null,
        <span key={i} className="ln-w">
          <span style={{ '--w': i } as React.CSSProperties}>{w}</span>
        </span>,
      ])}
    </>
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

/**
 * Lanternes de papier qui montent dans le ciel du soir, à trois profondeurs :
 * les lointaines sont petites, floues et pâles ; les proches plus grandes et plus vives.
 */
function Lanterns({ count = 14, seed = 3, className = '' }: { count?: number; seed?: number; className?: string }) {
  const r = seeded(seed);
  return (
    <span className={`ln-lanterns ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const depth = r();
        const size = depth < 0.55 ? 7 + r() * 7 : depth < 0.88 ? 15 + r() * 9 : 26 + r() * 10;
        return (
          <i
            key={i}
            style={
              {
                left: `${3 + r() * 94}%`,
                '--size': `${size.toFixed(1)}px`,
                '--d': `${(depth < 0.55 ? 30 : depth < 0.88 ? 24 : 19) + r() * 10}s`,
                '--dl': `${(-r() * 30).toFixed(1)}s`,
                '--sway': `${((r() - 0.5) * 70).toFixed(0)}px`,
                '--blur': depth < 0.55 ? '1.2px' : depth < 0.88 ? '0.4px' : '0px',
                '--op': depth < 0.55 ? 0.55 : depth < 0.88 ? 0.8 : 1,
                '--tilt': `${((r() - 0.5) * 10).toFixed(1)}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

/** Étoiles fixes qui scintillent dans le ciel */
function Stars({ count = 40, seed = 9 }: { count?: number; seed?: number }) {
  const r = seeded(seed);
  return (
    <span className="ln-stars" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${r() * 100}%`,
              top: `${r() * 70}%`,
              '--s': `${(1 + r() * 1.8).toFixed(1)}px`,
              '--d': `${(2.5 + r() * 4).toFixed(1)}s`,
              '--dl': `${(-r() * 6).toFixed(1)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Réponse « oui » : une volée de lanternes s'élève du bas de l'écran, avec des étincelles d'or */
function Release({ seed }: { seed: number }) {
  const r = seeded(seed);
  return (
    <div className="ln-release" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${4 + r() * 92}%`,
              '--size': `${(16 + r() * 22).toFixed(0)}px`,
              '--dl': `${(r() * 1.2).toFixed(2)}s`,
              '--d': `${(3.6 + r() * 2.4).toFixed(2)}s`,
              '--sway': `${((r() - 0.5) * 90).toFixed(0)}px`,
            } as React.CSSProperties
          }
        />
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <b
          key={i}
          style={
            {
              left: `${r() * 100}%`,
              '--dl': `${(r() * 1.6).toFixed(2)}s`,
              '--h': `${(40 + r() * 50).toFixed(0)}svh`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Compte à rebours : quatre chiffres fins séparés par des filets d'or */
function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(date).getTime();
  if (now !== null && target <= now) return <p className="ln-today">{t.today}</p>;
  const diff = Math.max(0, target - (now ?? 0));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="ln-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u) => (
        <div key={u.l} className="ln-cd-unit">
          <span key={now === null ? 'x' : u.v} className="ln-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="ln-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/** Photos : une galerie qui défile à l'horizontale, chaque photo dans une fenêtre en arche cerclée d'or */
function Gallery({ photos, focus, title }: { photos: string[]; focus?: Record<string, string>; title: string }) {
  const { t } = useInviteText();
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const items = Array.from(el.children) as HTMLElement[];
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      items.forEach((it, i) => {
        const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setCur(best);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const go = (i: number) => {
    const el = track.current;
    const it = el?.children[Math.max(0, Math.min(photos.length - 1, i))] as HTMLElement | undefined;
    if (el && it) el.scrollTo({ left: it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2, behavior: 'smooth' });
  };
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <section data-sp className="ln-sec ln-night ln-gallery-sec">
      <Stars count={30} seed={71} />
      <div className="ln-inner">
        <Reveal>
          <h2 className="ln-title is-light">
            <Words text={title} />
          </h2>
          <Rule light />
        </Reveal>
      </div>
      <Reveal className="ln-gallery-reveal">
        <div className="ln-gallery" ref={track}>
          {photos.map((src, i) => (
            <figure key={src} className={`ln-photo ${i === cur ? 'is-active' : ''}`} style={{ '--i': i } as React.CSSProperties}>
              <span className="ln-photo-arch">
                <FocusImg src={src} focus={focus?.[src]} className="ln-photo-img" alt="" />
              </span>
            </figure>
          ))}
        </div>
      </Reveal>
      {photos.length > 1 && (
        <div className="ln-gallery-nav">
          <button type="button" className="ln-arrow" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={t.prevPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="ln-gallery-count">
            {pad(cur + 1)}
            <i aria-hidden="true" />
            {pad(photos.length)}
          </span>
          <button type="button" className="ln-arrow" onClick={() => go(cur + 1)} disabled={cur === photos.length - 1} aria-label={t.nextPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </section>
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
      document.querySelectorAll<HTMLElement>('.tpl-lanterne [data-sp]').forEach((el) => {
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

export default function LanternePage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [release, setRelease] = useState(0);
  useScrollMotion();

  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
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
    if (status === 'yes') setRelease((b) => b + 1);
  };

  const names = c.hosts.map((h, i) => (
    <span key={i}>
      {i > 0 && <span className="ln-amp">&amp;</span>}
      {h}
    </span>
  ));

  return (
    <main className="tpl-lanterne">
      {/* Ouverture : l'enveloppe violette au cachet de soleil ; ses quatre rabats s'ouvrent et une lanterne s'en échappe */}
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        hint={t.envelopeVelvet}
        duration={3300}
        decoration={
          <>
            {/* Gerbe d'étincelles dorées qui jaillit de l'enveloppe à l'ouverture */}
            <span className="ln-env-burst">
              {Array.from({ length: 18 }, (_, i) => (
                <i key={i} style={{ ['--a' as string]: `${i * 20 + (i % 3) * 6}deg`, ['--r' as string]: `${110 + (i % 4) * 34}px` }} />
              ))}
            </span>
            <Stars count={50} seed={5} />
            <Lanterns count={16} seed={5} />
          </>
        }
      />

      {release > 0 && <Release key={release} seed={release + 11} />}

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

      {/* Accueil : la tour de la princesse sur fond lilas, les lanternes qui montent, le diadème au-dessus du prénom */}
      <section data-sp className="ln-hero">
        <span className="ln-hero-tower" aria-hidden="true" />
        <Lanterns count={14} seed={9} className="ln-hero-lanterns" />
        <div className="ln-hero-inner">
          <Art name="tiara" className="ln-hero-tiara ln-in" />
          <p className="ln-hero-kicker ln-in" style={{ '--i': 1 } as React.CSSProperties}>
            {t.youreInvited}
          </p>
          <h1 className="ln-hero-name ln-in" style={{ '--i': 2 } as React.CSSProperties}>
            {names}
          </h1>
          {c.headline && (
            <p className="ln-hero-headline ln-in" style={{ '--i': 3.4 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <p className="ln-hero-date ln-in" style={{ '--i': 4.4 } as React.CSSProperties}>
            <span>{d.long(c.date)}</span>
          </p>
        </div>
        <a className="ln-scroll ln-in" style={{ '--i': 6 } as React.CSSProperties} href="#ln-hello">
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Mot d'accueil : papier lilas, le texte sous une arche cerclée d'or */}
      <section data-sp className="ln-sec ln-lilac ln-hello" id="ln-hello">
        <Art name="lily-stem" className="ln-hello-lily" />
        <div className="ln-inner">
          <Reveal>
            <h2 className="ln-title">
              <Words text={t.dearGuests} />
            </h2>
            <Rule />
            {c.hostsFull?.some(Boolean) && <p className="ln-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
          </Reveal>
          <Reveal className="ln-arch-card" delay={120}>
            {c.intro && <p className="ln-intro">{c.intro}</p>}
            <div className="ln-facts">
              <div className="ln-fact">
                <Icon name="calendar" />
                <span className="ln-fact-label">{d.dayName(c.date)}</span>
                <span className="ln-fact-value">{d.dayMonthYear(c.date)}</span>
              </div>
              <div className="ln-fact">
                <Icon name="clock" />
                <span className="ln-fact-label">{t.at}</span>
                <span className="ln-fact-value">{d.time(c.date)}</span>
              </div>
              <div className="ln-fact">
                <Icon name="pin" />
                <span className="ln-fact-label">{c.city || t.venue}</span>
                <span className="ln-fact-value">{c.venue.name}</span>
              </div>
            </div>
          </Reveal>
          {c.quote?.text && (
            <Reveal className="ln-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          )}
        </div>
      </section>

      {/* Faites un vœu : la date dans le cadre aux lanternes, puis le temps qui reste */}
      <section data-sp className="ln-sec ln-night ln-wish">
        <Stars count={40} seed={27} />
        <Lanterns count={10} seed={27} className="is-far" />
        <div className="ln-inner">
          <Reveal className="ln-wish-reveal">
            <p className="ln-kicker is-light">{t.lanternWish}</p>
            <div className="ln-plaque">
              <Art name="frame" className="ln-plaque-img" />
              <span className="ln-plaque-text">
                <span className="ln-plaque-dayname">{d.dayName(c.date)}</span>
                <span className="ln-plaque-date">
                  {cal.day} {cal.monthName}
                </span>
                <span className="ln-plaque-year">{cal.year}</span>
              </span>
            </div>
            <p className="ln-wish-time">
              {d.time(c.date)} · {c.venue.name}
            </p>
            <Rule light />
            <p className="ln-cd-kicker">{t.untilLanterns}</p>
            <Countdown date={c.date} />
            <a className="ln-btn is-ghost" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              <Icon name="calendar" />
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos */}
      {photos.length > 0 && <Gallery photos={photos} focus={c.photoFocus} title={t.moments(c.hosts.length > 1)} />}

      {/* Programme : un sentier doré qui serpente, chaque étape accrochée à une lanterne qui s'allume */}
      {c.program.length > 0 && (
        <section data-sp className="ln-sec ln-lilac ln-program-sec">
          <div className="ln-inner">
            <Reveal>
              <p className="ln-kicker">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="ln-title">
                <Words text={t.theProgram} />
              </h2>
              <Rule />
            </Reveal>
            {/* Le sentier des lanternes : un chemin doré qui serpente, une lanterne par étape, et le caméléon qui descend avec le défilement */}
            <div className="ln-trail">
              <span className="ln-trail-path" aria-hidden="true" />
              <Art name="pascal" className="ln-trail-pascal" />
              <ol className="ln-trail-steps">
                {c.program.map((p, i) => (
                  <li key={`${p.time}-${p.title}-${i}`} className={`ln-trail-li ${i % 2 ? 'is-right' : 'is-left'}`}>
                    <Reveal delay={i * 120} className="ln-trail-step">
                      <span className="ln-trail-lantern" style={{ ['--i' as string]: i }}>
                        <span className="ln-trail-time">{p.time}</span>
                        {p.icon ? <ProgramIcon name={p.icon} size={14} strokeWidth={1.5} /> : null}
                      </span>
                      <span className="ln-trail-body">
                        <span className="ln-trail-title">{p.title}</span>
                        {p.place && <span className="ln-trail-place">{p.place}</span>}
                        {p.description && <span className="ln-trail-place">{p.description}</span>}
                      </span>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section data-sp className="ln-sec ln-lilac ln-family-sec">
          <div className="ln-inner">
            <Reveal>
              <h2 className="ln-title">
                <Words text={t.families(c.hosts.length > 1)} />
              </h2>
              <Rule />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section data-sp className="ln-sec ln-violet ln-story-sec">
          <div className="ln-inner">
            <Reveal>
              <h2 className="ln-title is-light">
                <Words text={storyTitle(event.type, c.hosts, lang)} />
              </h2>
              <Rule light />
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

      {/* Lieu : la carte sous une arche cerclée d'or */}
      <section data-sp className="ln-sec ln-lilac ln-venue-sec">
        <div className="ln-inner">
          <Reveal>
            <p className="ln-kicker">{c.city || t.venue}</p>
            <h2 className="ln-title">
              <Words text={t.venue} />
            </h2>
            <Rule />
          </Reveal>
          <Reveal className="ln-map" delay={120}>
            <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </Reveal>
          <Reveal className="ln-venue-card">
            <p className="ln-venue">{c.venue.name}</p>
            <p className="ln-venue-address">{c.venue.address}</p>
            <a className="ln-btn" href={mapsLink} target="_blank" rel="noreferrer">
              <Icon name="pin" />
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue */}
      {c.dressCode && (
        <section data-sp className="ln-sec ln-violet section-dress ln-dress-sec">
          <div className="ln-inner">
            <Reveal>
              <p className="ln-kicker is-light">{t.dressWanted}</p>
              <h2 className="ln-title is-light">
                <Words text={t.dressCode} />
              </h2>
              <Rule light />
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux et réponse : cartes lilas sous le ciel du soir, un lys au coin et le caméléon sur le bord */}
      <section data-sp className="ln-sec ln-night ln-rsvp-sec" id="rsvp">
        <Stars count={40} seed={41} />
        <Lanterns count={12} seed={41} className="is-far" />
        <div className="ln-inner">
          {c.gifts && (
            <Reveal className="ln-card ln-gift">
              <h2 className="ln-title">
                <Words text={t.gifts} />
              </h2>
              <Rule />
              <p className="ln-text">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          )}
          <Reveal className="ln-card ln-rsvp" delay={120}>
            <Art name="lily-stem" className="ln-card-lily is-tl" />
            <Art name="pascal" className="ln-pascal is-card" />
            <h2 className="ln-title">
              <Words text={plan.rsvp ? t.rsvpLong : t.question} />
            </h2>
            <Rule />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="ln-muted">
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
              <p className="ln-text">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="ln-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : le ciel rempli de lanternes, le prénom à l'encre d'or */}
      <footer data-sp className="ln-closing">
        <span className="ln-sky is-late" aria-hidden="true" />
        <Stars count={60} seed={51} />
        <Lanterns count={26} seed={51} />
        <div className="ln-inner">
          <Reveal className="ln-closing-reveal">
            <Art name="sun" className="ln-closing-sun" />
            <p className="ln-closing-text">{c.closing ?? t.closing}</p>
            <p className="ln-closing-name">{names}</p>
            <p className="ln-closing-date">{d.dots(c.date)}</p>
          </Reveal>
        </div>
        <p className="ln-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
